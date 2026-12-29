import json

from datetime import datetime, timezone
from time import perf_counter

from openai import OpenAI
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.data.portfolio_projects import PORTFOLIO_PROJECTS

from app.db.models import (
    AgentExecution,
    Campaign,
    CampaignCompany,
    Company,
    CompanyResearch,
    CompanyOpportunity,
    QualificationAssessment,
    Contact,
    OutreachDraft,
)

from app.schemas.outreach import OutreachDraftSchema

from app.services.agent_logging_service import log_agent_event


class OutreachAgentService:

    def __init__(self):

        if not settings.OPENAI_API_KEY:
            raise ValueError(
                "OPENAI_API_KEY is not configured"
            )

        self.client = OpenAI(
            api_key=settings.OPENAI_API_KEY
        )
    def generate_draft(
        self,
        db: Session,
        campaign_id: int,
        campaign_company_id: int,
        contact_id: int,
        execution_id: int,
    ):
        context = self.load_outreach_context(
            db=db,
            campaign_id=campaign_id,
            campaign_company_id=campaign_company_id,
            contact_id=contact_id,
        )

        prompt_context = self.build_prompt_context(context)

        log_agent_event(
            db=db,
            execution_id=execution_id,
            event="outreach_context_loaded",
            message="Company, contact, research and qualification context loaded.",
        )

        system_prompt = """
    You are an expert B2B outreach specialist.

    Your task is to write a personalised, professional first-contact
    email to a decision-maker at a prospective business.

    Use the supplied campaign, company research, opportunity analysis,
    qualification assessment, contact details and portfolio information.

    Requirements:

    1. Address the contact naturally using their name where available.
    2. Demonstrate that you understand the company's business.
    3. Connect a specific, evidence-supported business opportunity
    to a relevant service offered by the campaign.
    4. Use the portfolio information only where it genuinely supports
    the proposed solution.
    5. Do not invent company facts, achievements, technologies,
    problems or business needs.
    6. Do not claim that the prospect has a problem unless the
    supplied evidence supports that claim.
    7. Keep the email concise, natural and professional.
    8. Avoid generic sales language and exaggerated claims.
    9. Do not make unsupported promises.
    10. End with a low-pressure call to action.

    Return:
    - A suitable email subject.
    - The complete email body.
    - Key personalisation points.
    - References to the identified opportunities.
    - A short summary of the draft.
    - Any warnings about missing or weak supporting information.

    Do not send the email. Generate a draft for human review.
    """

        user_prompt = f"""
    Generate a personalised outreach email using this context:

    {json.dumps(prompt_context, indent=2, default=str)}
    """

        response = self.client.responses.parse(
            model=settings.OPENAI_MODEL,
            input=[
                {
                    "role": "system",
                    "content": system_prompt,
                },
                {
                    "role": "user",
                    "content": user_prompt,
                },
            ],
            text_format=OutreachDraftSchema,
        )

        parsed = response.output_parsed

        if not parsed:
            raise ValueError(
                "The AI model did not return a valid outreach draft."
            )

        draft = OutreachDraft(
            campaign_company_id=campaign_company_id,
            contact_id=contact_id,
            execution_id=execution_id,
            subject=parsed.subject,
            body=parsed.body,
            original_subject=parsed.subject,
            original_body=parsed.body,
            status="Draft",
        )

        db.add(draft)
        db.commit()
        db.refresh(draft)

        log_agent_event(
            db=db,
            execution_id=execution_id,
            event="outreach_draft_created",
            message="AI-generated outreach draft saved successfully.",
            details={
                "draft_id": draft.id,
                "contact_id": contact_id,
                "personalisation_points": parsed.personalisation_points,
                "opportunity_references": parsed.opportunity_references,
                "draft_summary": parsed.draft_summary,
                "warnings": parsed.warnings,
            },
        )

        return draft
    def build_prompt_context(self, context: dict):
        campaign = context["campaign"]
        company = context["company"]
        contact = context["contact"]
        research = context["research"]
        opportunity = context["opportunity"]
        assessment = context["assessment"]

        portfolio_context = []

        selected_projects = campaign.portfolio_projects or []

        for project_id in selected_projects:
            project = PORTFOLIO_PROJECTS.get(project_id)

            if project:
                portfolio_context.append({
                    "id": project_id,
                    "details": project,
                })

        if not portfolio_context:
            raise ValueError(
                "No valid portfolio project found for this campaign."
            )

        return {
            "campaign": {
                "name": campaign.name,
                "description": campaign.description,
                "industry": campaign.industry,
                "location": campaign.location,
                "target_businesses": campaign.target_businesses,
                "services": campaign.services,
            },
            "company": {
                "name": company.name,
                "website": company.website,
                "location": company.location,
                "industry": company.industry,
            },
            "contact": {
                "name": contact.full_name,
                "job_title": contact.job_title,
                "email": contact.email,
            },
            "research": {
                "profile": research.profile,
                "evidence": research.evidence,
                "findings": research.findings,
                "summary": research.research_summary,
                "warnings": research.research_warnings,
            },
            "opportunity_analysis": {
                "outcome": opportunity.outcome,
                "opportunities": opportunity.opportunities,
                "summary": opportunity.analysis_summary,
                "warnings": opportunity.analysis_warnings,
            },
            "qualification": {
                "recommendation": assessment.recommendation,
                "score": assessment.qualification_score,
                "assessment": assessment.assessment,
            },
            "portfolio_projects": portfolio_context,
        }
    def load_outreach_context(
        self,
        db: Session,
        campaign_id: int,
        campaign_company_id: int,
        contact_id: int,
    ):
        campaign_company = db.get(
            CampaignCompany,
            campaign_company_id,
        )

        if not campaign_company:
            raise ValueError("Campaign company not found.")

        if campaign_company.campaign_id != campaign_id:
            raise ValueError(
                "Company does not belong to the specified campaign."
            )

        if campaign_company.eligibility_status == "Ineligible":
            raise ValueError(
                "This company has been marked as Ineligible."
            )

        if campaign_company.qualification_status != "Qualified":
            raise ValueError(
                "Outreach is only allowed for Qualified companies."
            )

        campaign = db.get(Campaign, campaign_id)

        if not campaign:
            raise ValueError("Campaign not found.")

        company = db.get(
            Company,
            campaign_company.company_id,
        )

        if not company:
            raise ValueError("Company record not found.")

        contact = db.get(Contact, contact_id)

        if not contact:
            raise ValueError("Contact not found.")

        if contact.campaign_company_id != campaign_company_id:
            raise ValueError(
                "Contact does not belong to this campaign company."
            )

        research = db.execute(
            select(CompanyResearch)
            .where(
                CompanyResearch.campaign_company_id
                == campaign_company_id
            )
            .order_by(
                CompanyResearch.created_at.desc()
            )
            .limit(1)
        ).scalars().first()

        if not research or research.research_status != "Completed":
            raise ValueError(
                "Completed company research is required."
            )

        opportunity = db.execute(
            select(CompanyOpportunity)
            .where(
                CompanyOpportunity.campaign_company_id
                == campaign_company_id
            )
            .order_by(
                CompanyOpportunity.created_at.desc()
            )
            .limit(1)
        ).scalars().first()

        if not opportunity or opportunity.analysis_status != "Completed":
            raise ValueError(
                "Completed opportunity analysis is required."
            )

        assessment = db.execute(
            select(QualificationAssessment)
            .where(
                QualificationAssessment.campaign_company_id
                == campaign_company_id
            )
            .order_by(
                QualificationAssessment.created_at.desc()
            )
        ).scalars().first()

        if not assessment:
            raise ValueError(
                "Qualification assessment not found."
            )

        return {
            "campaign": campaign,
            "campaign_company": campaign_company,
            "company": company,
            "contact": contact,
            "research": research,
            "opportunity": opportunity,
            "assessment": assessment,
        }
    def execute(
        self,
        db: Session,
        campaign_id: int,
        campaign_company_id: int,
        contact_id: int,
    ):
        started_at = perf_counter()

        execution = AgentExecution(
            agent_name="Outreach Agent",
            campaign_id=campaign_id,
            company_id=None,
            task=f"Generate outreach draft for campaign company {campaign_company_id}",
            status="Running",
            started_at=datetime.now(timezone.utc),
        )

        db.add(execution)
        db.commit()
        db.refresh(execution)

        try:
            log_agent_event(
                db=db,
                execution_id=execution.id,
                event="outreach_started",
                message="Outreach Agent execution started.",
            )

            # Draft generation will be implemented in the next step.
            draft = self.generate_draft(
                db=db,
                campaign_id=campaign_id,
                campaign_company_id=campaign_company_id,
                contact_id=contact_id,
                execution_id=execution.id,
            )

            execution.status = "Completed"
            execution.completed_at = datetime.now(timezone.utc)
            execution.duration_seconds = round(
                perf_counter() - started_at,
                2,
            )
            execution.result_summary = (
                f"Outreach draft generated successfully. "
                f"Draft ID: {draft.id}"
            )

            db.commit()
            db.refresh(execution)

            log_agent_event(
                db=db,
                execution_id=execution.id,
                event="outreach_completed",
                message="Outreach draft generated successfully.",
                details={
                    "draft_id": draft.id,
                    "contact_id": contact_id,
                },
            )

            return draft

        except Exception as exc:
            db.rollback()

            execution = db.get(AgentExecution, execution.id)

            if execution:
                execution.status = "Failed"
                execution.completed_at = datetime.now(timezone.utc)
                execution.duration_seconds = round(
                    perf_counter() - started_at,
                    2,
                )
                execution.error_message = str(exc)

                db.commit()

                log_agent_event(
                    db=db,
                    execution_id=execution.id,
                    event="outreach_failed",
                    message="Outreach Agent execution failed.",
                    level="ERROR",
                    details={
                        "error": str(exc),
                    },
                )

            raise