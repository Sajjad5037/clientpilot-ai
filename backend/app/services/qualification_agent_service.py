import json

from datetime import datetime, timezone
from time import perf_counter

from openai import OpenAI
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.data.portfolio_projects import PORTFOLIO_PROJECTS
from app.core.config import settings

from app.db.models import (
    AgentExecution,
    Campaign,
    CampaignCompany,
    Company,
    CompanyResearch,
    CompanyOpportunity,
    QualificationAssessment,
)

from app.schemas.qualification import QualificationAssessmentSchema

from app.services.agent_logging_service import log_agent_event


class QualificationAgentService:

    SCORING_WEIGHTS = {
        "target_alignment": 20,
        "opportunity_relevance": 25,
        "evidence_strength": 25,
        "commercial_potential": 20,
        "delivery_feasibility": 10,
    }

    def __init__(self):

        if not settings.OPENAI_API_KEY:
            raise ValueError(
                "OPENAI_API_KEY is not configured"
            )

        self.client = OpenAI(
            api_key=settings.OPENAI_API_KEY
        )
    def get_portfolio_context(self, campaign: Campaign):

        selected_projects = campaign.portfolio_projects or []

        if len(selected_projects) != 1:
            raise ValueError(
                "Campaign must have exactly one selected portfolio project."
            )

        portfolio_name = selected_projects[0]
        if not isinstance(portfolio_name, str) or not portfolio_name.strip():
            raise ValueError(
                "Selected portfolio project name is invalid."
            )

        portfolio_capabilities = PORTFOLIO_PROJECTS.get(portfolio_name)

        if portfolio_capabilities is None:
            raise ValueError(
                f"Portfolio project '{portfolio_name}' not found."
            )

        return {
            "name": portfolio_name,
            "capabilities": portfolio_capabilities,
        }
    def get_campaign_company(
        self,
        db: Session,
        campaign_id: int,
        company_id: int,
    ):
        statement = (
            select(Company, CampaignCompany, Campaign)
            .join(
                CampaignCompany,
                CampaignCompany.company_id == Company.id,
            )
            .join(
                Campaign,
                Campaign.id == CampaignCompany.campaign_id,
            )
            .where(
                CampaignCompany.campaign_id == campaign_id,
                CampaignCompany.company_id == company_id,
            )
        )

        result = db.execute(statement).first()

        if not result:
            return None, None, None

        company, campaign_company, campaign = result

        return company, campaign_company, campaign

    def get_company_research(
        self,
        db: Session,
        campaign_company_id: int,
    ):
        statement = (
            select(CompanyResearch)
            .where(
                CompanyResearch.campaign_company_id
                == campaign_company_id
            )
        )

        return db.scalars(statement).first()

    def get_latest_opportunity_result(
        self,
        db: Session,
        campaign_company_id: int,
    ):
        statement = (
            select(CompanyOpportunity)
            .where(
                CompanyOpportunity.campaign_company_id
                == campaign_company_id
            )
            .order_by(
                CompanyOpportunity.created_at.desc()
            )
            .limit(1)
        )

        return db.execute(statement).scalar_one_or_none()

    def validate_inputs(
        self,
        research: CompanyResearch,
        opportunity: CompanyOpportunity,
    ):

        if research is None:
            raise ValueError(
                "Company research not found. "
                "Run the Research Agent first."
            )

        if research.research_status == "Failed":
            raise ValueError(
                "Company research failed. "
                "Run the Research Agent again."
            )

        if (
            research.research_status == "Insufficient"
            and (
                opportunity is None
                or opportunity.outcome != "insufficient_research"
            )
        ):
            raise ValueError(
                "Company research is insufficient. "
                "The opportunity analysis must identify "
                "insufficient research before qualification."
            )

        if not research.profile:
            raise ValueError(
                "Company research profile is missing."
            )

        if opportunity is None:
            raise ValueError(
                "Opportunity analysis not found. "
                "Run the Opportunity Analysis Agent first."
            )

        if opportunity.analysis_status != "Completed":
            raise ValueError(
                "Opportunity analysis is not completed."
            )

        if not opportunity.outcome:
            raise ValueError(
                "Opportunity analysis outcome is missing."
            )

        return research, opportunity

    def build_assessment_context(
        self,
        company: Company,
        campaign: Campaign,
        research: CompanyResearch,
        opportunity: CompanyOpportunity,
        portfolio_context: dict,
    ):
        return {
            "company": {
                "name": company.name,
                "website": company.website,
                "location": company.location,
                "industry": company.industry,
            },

            "campaign_criteria": {
                "name": campaign.name,
                "description": campaign.description,
                "industry": campaign.industry,
                "location": campaign.location,
                "target_businesses": campaign.target_businesses or [],
                "services": campaign.services or [],
                "portfolio_projects": campaign.portfolio_projects or [],
            },

            "selected_portfolio_project": portfolio_context,

            "research": {
                "research_status": research.research_status,
                "profile": research.profile or {},
                "evidence": research.evidence or [],
                "findings": research.findings or [],
                "research_summary": research.research_summary or "",
                "research_warnings": research.research_warnings or [],
            },

            "opportunity_analysis": {
                "outcome": opportunity.outcome,
                "opportunities": opportunity.opportunities or [],
                "analysis_summary": opportunity.analysis_summary or "",
                "analysis_warnings": opportunity.analysis_warnings or [],
            },

            "scoring_weights": self.SCORING_WEIGHTS,
        }
    def validate_assessment(
        self,
        assessment: QualificationAssessmentSchema,
        research: CompanyResearch,
        opportunity: CompanyOpportunity,
    ):
        # 1. Validate total score.
        calculated_score = (
            assessment.target_alignment_score
            + assessment.opportunity_relevance_score
            + assessment.evidence_strength_score
            + assessment.commercial_potential_score
            + assessment.delivery_feasibility_score
        )

        if assessment.qualification_score != calculated_score:
            raise ValueError(
                "Qualification score does not equal "
                "the sum of its component scores."
            )

        # 2. Validate research evidence references.
        evidence = research.evidence or []
        evidence_count = len(evidence)

        for index in assessment.supporting_research_evidence_indices:
            if index < 0 or index >= evidence_count:
                raise ValueError(
                    f"Invalid research evidence index: {index}"
                )

        # 3. Validate opportunity references.
        opportunities = opportunity.opportunities or []
        opportunity_count = len(opportunities)

        for index in assessment.supporting_opportunity_indices:
            if index < 0 or index >= opportunity_count:
                raise ValueError(
                    f"Invalid opportunity index: {index}"
                )

        # 4. Check whether selected opportunities are supported
        # by verified research evidence.

        selected_research_indices = set(
            assessment.supporting_research_evidence_indices
        )

        selected_opportunities = [
            opportunities[index]
            for index in assessment.supporting_opportunity_indices
        ]

        has_verified_linked_evidence = False

        for selected_opportunity in selected_opportunities:
            opportunity_evidence_indices = set(
                selected_opportunity.get(
                    "supporting_evidence_indices",
                    []
                )
            )

            linked_evidence_indices = (
                selected_research_indices
                & opportunity_evidence_indices
            )

            for index in linked_evidence_indices:
                evidence_item = evidence[index]

                if (
                    isinstance(evidence_item, dict)
                    and evidence_item.get("classification")
                    == "Verified Fact"
                ):
                    has_verified_linked_evidence = True
                    break

            if has_verified_linked_evidence:
                break

        # 5. Determine recommendation using backend rules.

        if opportunity.outcome == "no_convincing_match":
            recommendation = "Not Qualified"

        elif opportunity.outcome == "insufficient_research":
            recommendation = "Further Investigation Required"

        elif opportunity.outcome not in (
            "opportunity_identified",
            "further_investigation_required",
        ):
            recommendation = "Further Investigation Required"

        elif (
            assessment.qualification_score >= 60
            and selected_opportunities
            and has_verified_linked_evidence
        ):
            recommendation = "Qualified"

        elif assessment.qualification_score >= 40:
            recommendation = "Further Investigation Required"

        else:
            recommendation = "Not Qualified"

        assessment.recommendation = recommendation

        return assessment
    def execute_qualification(
        self,
        db: Session,
        campaign_id: int,
        company_id: int,
    ):
        start_time = perf_counter()
        now = datetime.now(timezone.utc)


        execution = AgentExecution(
            agent_name="Qualification Agent",
            campaign_id=campaign_id,
            company_id=company_id,
            task="Evaluate company commercial qualification",
            status="Running",
            started_at=now,
        )

        db.add(execution)
        db.commit()
        db.refresh(execution)

        execution_id = execution.id

        log_agent_event(
            db=db,
            execution_id=execution.id,
            event="qualification_started",
            message="Qualification Agent execution started.",
        )

        try:
            # 1. Retrieve company and campaign.
            company, campaign_company, campaign = (
                self.get_campaign_company(
                    db,
                    campaign_id,
                    company_id,
                )
            )

            if not company or not campaign_company or not campaign:
                raise ValueError(
                    "Company was not found in the specified campaign."
                )

            # 2. Retrieve saved research and opportunity analysis.
            research = self.get_company_research(
                db,
                campaign_company.id,
            )

            opportunity = self.get_latest_opportunity_result(
                db,
                campaign_company.id,
            )

            # 3. Validate inputs.
            self.validate_inputs(research, opportunity)

            # 4. Retrieve selected portfolio project.
            portfolio_context = self.get_portfolio_context(campaign)

            # 5. Build assessment context.
            assessment_context = self.build_assessment_context(
                company,
                campaign,
                research,
                opportunity,
                portfolio_context,
            )

            # 6. Generate AI assessment.
            assessment = self.assess_company(
                assessment_context
            )

            # 6. Validate assessment.
            assessment = self.validate_assessment(
                assessment,
                research,
                opportunity,
            )

            # 7. Save assessment.
            qualification_record = self.save_assessment(
                db,
                campaign_company,
                assessment,
                execution,
            )

            # 8. Mark execution as completed.
            execution.status = "Completed"
            execution.completed_at = datetime.now(timezone.utc)
            execution.duration_seconds = round(
                perf_counter() - start_time,
                2,
            )
            execution.result_summary = (
                f"Recommendation: {assessment.recommendation}. "
                f"Score: {assessment.qualification_score}/100."
            )

            db.commit()
            db.refresh(execution)

            db.refresh(qualification_record)

            log_agent_event(
                db=db,
                execution_id=execution.id,
                event="qualification_completed",
                message="Qualification assessment completed successfully.",
                details={
                    "recommendation": assessment.recommendation,
                    "qualification_score": assessment.qualification_score,
                    "assessment_id": qualification_record.id,
                },
            )

            return qualification_record

        except Exception as exc:
            db.rollback()

            try:
                execution = db.get(
                    AgentExecution,
                    execution_id,
                )

                if execution:
                    execution.status = "Failed"
                    execution.completed_at = datetime.now(timezone.utc)
                    execution.duration_seconds = round(
                        perf_counter() - start_time,
                        2,
                    )
                    execution.error_message = str(exc)

                    db.commit()

                    log_agent_event(
                        db=db,
                        execution_id=execution_id,
                        event="qualification_failed",
                        message="Qualification Agent execution failed.",
                        level="ERROR",
                        details={"error": str(exc)},
                    )

            except Exception:
                db.rollback()

            raise
    def save_assessment(
        self,
        db: Session,
        campaign_company: CampaignCompany,
        assessment: QualificationAssessmentSchema,
        execution: AgentExecution | None = None,
    ):
        qualification_record = QualificationAssessment(
            campaign_company_id=campaign_company.id,
            execution_id=execution.id if execution else None,
            recommendation=assessment.recommendation,
            qualification_score=assessment.qualification_score,
            assessment=assessment.model_dump(mode="json"),
        )

        campaign_company.qualification_status = (
            assessment.recommendation
        )

        campaign_company.qualification_score = (
            assessment.qualification_score
        )

        db.add(qualification_record)
        db.flush()

        return qualification_record
    def assess_company(
        self,
        assessment_context: dict,
    ):
        response = self.client.responses.parse(
            model=settings.OPENAI_MODEL,
            input=[
                {
                    "role": "system",
                    "content": self.build_system_prompt(),
                },
                {
                    "role": "user",
                    "content": f"""
Evaluate this company for commercial qualification.

ASSESSMENT DATA:

{json.dumps(assessment_context, indent=2, ensure_ascii=False)}

SCORING WEIGHTS:

{json.dumps(self.SCORING_WEIGHTS, indent=2)}

Calculate each individual score within its specified
maximum. The final qualification_score must equal the
sum of all five individual scores.

Return a structured qualification assessment.
""",
                },
            ],
            text_format=QualificationAssessmentSchema,
        )

        if response.output_parsed is None:
            raise ValueError(
                "OpenAI returned no structured qualification assessment."
            )

        return response.output_parsed
    def build_system_prompt(self):

        return """
    You are the Qualification Agent for ClientPilot AI.

    Your responsibility is to evaluate whether a discovered
    company represents a credible commercial opportunity
    worth approaching.

    You will receive:
    - Company information
    - Campaign targeting criteria
    - Saved company research
    - Opportunity analysis based on the selected portfolio project
    - Selected portfolio project and its capabilities
    - Supporting research evidence
    - Scoring weights

    EVALUATION CRITERIA

    1. Target Alignment — maximum 20 points

    Evaluate how closely the company matches the campaign's
    target businesses, industry, and intended market.

    2. Opportunity Relevance — maximum 25 points

    Evaluate how relevant and credible the identified
    opportunity is to the company's actual activities
    and potential needs.

    3. Evidence Strength — maximum 25 points

    Evaluate the quality, reliability, and relevance of
    the supporting research evidence.

    Distinguish verified facts from inferences and unknowns.
    Do not treat an inference or an unknown as a verified fact.

    4. Commercial Potential — maximum 20 points

    Evaluate whether the opportunity presents a plausible
    business value and a credible reason for approaching
    the company.

    Do not invent budgets, purchasing intentions, demand,
    or willingness to buy.

    5. Delivery Feasibility — maximum 10 points

    Evaluate whether the proposed solution is realistically
    deliverable using the documented capabilities and
    experience of the selected portfolio project.

    Do not assume capabilities that are not documented
    in the supplied portfolio context.

    SCORING RULES

    - Respect the maximum points for each criterion.
    - The final score must equal the sum of all five scores.
    - Never award points based on unsupported assumptions.
    - Explain the reasoning behind the assessment.
    - Identify material risks and missing information.

    RECOMMENDATION RULES

    - Scores of 60–100: Qualified, only when there is a
    credible opportunity supported by sufficient evidence.
    - Scores of 40–59: Further Investigation Required.
    - Scores of 0–39: Not Qualified.

    Additional mandatory rules:

    - If opportunity outcome is no_convincing_match,
    recommend Not Qualified.
    - If opportunity outcome is insufficient_research,
    recommend Further Investigation Required.
    - If opportunity outcome is further_investigation_required,
    do not automatically recommend Further Investigation Required.
    - Evaluate whether the identified potential opportunity is
    supported by verified company evidence and relevant portfolio
    capabilities.
    - A company may be Qualified for exploratory outreach when
    the qualification score is at least 60, selected opportunities
    exist, and verified supporting evidence is present.
    - Qualification does not mean that the company has confirmed
    a software requirement or purchasing intention.
    - An opportunity_identified outcome does not automatically
    mean the company is Qualified.
    - Strong scores must never override weak evidence or
    an unsupported commercial opportunity.

    EVIDENCE REFERENCES

    - supporting_research_evidence_indices must refer only
    to evidence items supplied in the research data.
    - supporting_opportunity_indices must refer only
    to opportunity items supplied in the opportunity analysis.
    - Do not invent evidence references.

    OUTPUT

    Return a complete structured qualification assessment.
    Be objective, conservative, transparent, and evidence-based.
    """
