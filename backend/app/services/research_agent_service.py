from datetime import datetime, timezone
from time import perf_counter

from sqlalchemy import select
from sqlalchemy.orm import Session
from app.services.campaign_service import get_campaign_by_id
from app.db.models import (
    AgentExecution,
    CampaignCompany,
    Company,
    CompanyResearch,
)

from app.services.firecrawl_client import FirecrawlClient
from app.services.research_page_selector import select_relevant_pages
from app.services.research_analysis_service import ResearchAnalysisService
from app.services.agent_logging_service import log_agent_event

class ResearchAgentService:

    def __init__(self):
        self.firecrawl = FirecrawlClient()
        self.research_analyzer = ResearchAnalysisService()

    def log_event(
        self,
        db: Session,
        execution_id: int,
        event: str,
        message: str,
        details: dict | None = None,
        level: str = "INFO",
    ):
        try:
            log_agent_event(
                db=db,
                execution_id=execution_id,
                event=event,
                message=message,
                details=details,
                level=level,
            )
        except Exception:
            db.rollback()

    def build_campaign_context(self, campaign):
        return {
            "industry": campaign.industry,
            "target_businesses": campaign.target_businesses or [],
            "services": campaign.services or [],
            "research_instructions": (
                "Identify the company's business activities, services, "
                "target audience, delivery model, digital products, "
                "and evidence of relevant industry activities. "
                "Identify potential opportunities and research gaps "
                "based on the campaign context. Use only evidence "
                "supported by the supplied website content."
            ),
        }
    def get_campaign_company(
        self,
        db: Session,
        campaign_id: int,
        company_id: int,
    ):
        statement = (
            select(Company, CampaignCompany)
            .join(
                CampaignCompany,
                CampaignCompany.company_id == Company.id,
            )
            .where(
                CampaignCompany.campaign_id == campaign_id,
                CampaignCompany.company_id == company_id,
            )
        )

        result = db.execute(statement).first()

        if not result:
            return None, None

        company, campaign_company = result

        return company, campaign_company
    def save_research_result(
        self,
        db: Session,
        campaign_company_id: int,
        result,
    ):
        statement = (
            select(CompanyResearch)
            .where(
                CompanyResearch.campaign_company_id
                == campaign_company_id
            )
            .order_by(CompanyResearch.id.desc())
        )

        research = db.scalars(statement).first()

        if research is None:
            research = CompanyResearch(
                campaign_company_id=campaign_company_id,
            )
            db.add(research)

        research.research_status = result.research_status
        research.profile = result.profile.model_dump(mode="json")
        research.evidence = [
            item.model_dump(mode="json")
            for item in result.evidence
        ]
        research.findings = [
            item.model_dump(mode="json")
            for item in result.findings
        ]
        research.research_summary = result.research_summary
        research.research_warnings = list(result.research_warnings)

        research.updated_at = datetime.now(timezone.utc)

        db.commit()
        db.refresh(research)

        return research
    def research_company_website(
        self,
        company,
        campaign,
        db: Session,
        execution_id: int,
    ):
        website = company.website

        if not website:
            raise ValueError(
                f"No website available for {company.name}"
            )

        self.log_event(
            db,
            execution_id,
            "WEBSITE_MAPPING_STARTED",
            f"Discovering website pages for {company.name}.",
            {"website": website},
        )

        # 1. Discover website URLs
        website_pages = self.firecrawl.map_website(
            website,
            limit=50,
        )
        print("\n--- DISCOVERED WEBSITE PAGES ---")

        for page in website_pages:
            print({
                "url": page.get("url"),
                "title": page.get("title"),
                "description": page.get("description"),
            })

        print("--- END DISCOVERED PAGES ---\n")

        if not website_pages:
            raise ValueError(
                f"No website pages found for {company.name}"
            )

        self.log_event(
            db,
            execution_id,
            "WEBSITE_MAPPING_COMPLETED",
            "Website pages discovered successfully.",
            {"total_pages": len(website_pages)},
        )

        # 2. Select relevant pages
        campaign_context = self.build_campaign_context(campaign)

        selected_pages = select_relevant_pages(
            pages=website_pages,
            campaign=campaign_context,
            limit=10,
        )

        if not selected_pages:
            raise ValueError(
                f"No relevant website pages found for {company.name}"
            )

        self.log_event(
            db,
            execution_id,
            "PAGE_SELECTION_COMPLETED",
            "Relevant website pages selected.",
            {"selected_pages": len(selected_pages)},
        )

        # 3. Scrape selected pages
        research_pages = self.firecrawl.scrape_multiple_pages(
            selected_pages
        )
        print("\n--- FIRECRAWL SCRAPING RESULTS ---")

        for page in research_pages:
            print({
                "url": page.get("url"),
                "status": page.get("status"),
                "markdown_length": len(page.get("markdown", "")),
                "error": page.get("error"),
            })

        print("--- END FIRECRAWL RESULTS ---\n")

        successful_pages = [
            page
            for page in research_pages
            if page["status"] == "Success"
            and page["markdown"].strip()
        ]

        if not successful_pages:
            raise ValueError(
                f"Unable to extract website content for {company.name}"
            )

        self.log_event(
            db,
            execution_id,
            "WEBSITE_SCRAPING_COMPLETED",
            "Website pages extracted successfully.",
            {
                "selected_pages": len(selected_pages),
                "successful_pages": len(successful_pages),
                "failed_pages": (
                    len(research_pages) - len(successful_pages)
                ),
            },
        )

        # 4. Analyse extracted content using OpenAI
        result = self.research_analyzer.analyze_company_website(
            company_name=company.name,
            campaign=campaign_context,
            research_pages=research_pages,
        )

        self.log_event(
            db,
            execution_id,
            "AI_ANALYSIS_COMPLETED",
            "Company website analysis completed.",
            {
                "research_status": result.research_status,
                "evidence_count": len(result.evidence),
                "findings_count": len(result.findings),
            },
        )

        return result
    def execute_research(
        self,
        db: Session,
        campaign_id: int,
        company_id: int,
    ):
        started_at = perf_counter()

        execution = AgentExecution(
            agent_name="Research Agent",
            campaign_id=campaign_id,
            company_id=company_id,
            task=f"Research company ID {company_id}",
            status="Running",
            companies_received=1,
        )

        db.add(execution)
        db.commit()
        db.refresh(execution)

        execution_id = execution.id

        try:
            self.log_event(
                db,
                execution_id,
                "RESEARCH_STARTED",
                "Company research execution started.",
            )

            # 1. Retrieve campaign
            campaign = get_campaign_by_id(db, campaign_id)

            if not campaign:
                raise ValueError(
                    f"Campaign {campaign_id} not found."
                )

            # 2. Retrieve company and campaign association
            company, campaign_company = self.get_campaign_company(
                db,
                campaign_id,
                company_id,
            )

            if not company or not campaign_company:
                raise ValueError(
                    "Company is not associated with this campaign."
                )

            # 3. Research company website
            result = self.research_company_website(
                company=company,
                campaign=campaign,
                db=db,
                execution_id=execution_id,
            )

            # 4. Save research result
            research = self.save_research_result(
                db=db,
                campaign_company_id=campaign_company.id,
                result=result,
            )

            # 5. Mark execution as completed
            execution.status = "Completed"
            execution.result_summary = result.research_summary
            execution.completed_at = datetime.now(timezone.utc)
            execution.duration_seconds = round(
                perf_counter() - started_at,
                2,
            )

            db.commit()
            db.refresh(execution)

            self.log_event(
                db,
                execution_id,
                "RESEARCH_COMPLETED",
                "Company research completed and saved.",
                {
                    "research_id": research.id,
                    "research_status": research.research_status,
                },
            )

            return {
                "execution_id": execution_id,
                "company_id": company_id,
                "campaign_id": campaign_id,
                "execution_status": execution.status,
                "research_status": research.research_status,
                "research_id": research.id,
                "result_summary": research.research_summary,
            }

        except Exception as exc:
            db.rollback()

            execution = db.get(AgentExecution, execution_id)

            if execution:
                execution.status = "Failed"
                execution.error_message = str(exc)
                execution.completed_at = datetime.now(timezone.utc)
                execution.duration_seconds = round(
                    perf_counter() - started_at,
                    2,
                )
                db.commit()

            self.log_event(
                db,
                execution_id,
                "RESEARCH_FAILED",
                str(exc),
                level="ERROR",
            )

            raise