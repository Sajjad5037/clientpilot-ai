from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.db.models import CampaignCompany, CompanyResearch
from app.db.session import get_db
from app.services.research_agent_service import ResearchAgentService

router = APIRouter()


@router.post(
    "/campaigns/{campaign_id}/companies/{company_id}/run"
)
def run_company_research(
    campaign_id: int,
    company_id: int,
    db: Session = Depends(get_db),
):
    try:
        research_agent = ResearchAgentService()

        result = research_agent.execute_research(
            db=db,
            campaign_id=campaign_id,
            company_id=company_id,
        )

        return result

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An error occurred while running company research.",
        )


@router.get(
    "/campaigns/{campaign_id}/companies/{company_id}"
)
def get_company_research(
    campaign_id: int,
    company_id: int,
    db: Session = Depends(get_db),
):
    # Verify company belongs to this campaign
    campaign_company = db.scalar(
        select(CampaignCompany).where(
            CampaignCompany.campaign_id == campaign_id,
            CampaignCompany.company_id == company_id,
        )
    )

    if not campaign_company:
        raise HTTPException(
            status_code=404,
            detail="Company not found in this campaign.",
        )

    # Retrieve saved research
    research = db.scalar(
        select(CompanyResearch).where(
            CompanyResearch.campaign_company_id
            == campaign_company.id
        )
    )

    if not research:
        raise HTTPException(
            status_code=404,
            detail="Company research has not been completed yet.",
        )

    return {
        "id": research.id,
        "campaign_company_id": research.campaign_company_id,
        "research_status": research.research_status,
        "profile": research.profile,
        "evidence": research.evidence,
        "findings": research.findings,
        "research_summary": research.research_summary,
        "research_warnings": research.research_warnings,
        "created_at": research.created_at,
        "updated_at": research.updated_at,
    }