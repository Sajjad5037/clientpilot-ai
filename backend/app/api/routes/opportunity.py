
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.opportunity_analysis_service import (
    OpportunityAnalysisService,
)

router = APIRouter()


@router.post(
    "/campaigns/{campaign_id}/companies/{company_id}/run"
)
def run_gem_kids_opportunity_analysis(
    campaign_id: int,
    company_id: int,
    db: Session = Depends(get_db),
):
    try:
        opportunity_agent = OpportunityAnalysisService()

        result = opportunity_agent.execute_analysis(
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
            detail=(
                "An error occurred while running "
                "Gem Kids opportunity analysis."
            ),
        )




@router.get(
    "/campaigns/{campaign_id}/companies/{company_id}"
)
def get_gem_kids_opportunity_analysis(
    campaign_id: int,
    company_id: int,
    db: Session = Depends(get_db),
):
    try:
        opportunity_agent = OpportunityAnalysisService()

        company, campaign_company = (
            opportunity_agent.get_campaign_company(
                db,
                campaign_id,
                company_id,
            )
        )

        if not company or not campaign_company:
            raise HTTPException(
                status_code=404,
                detail="Company not found in the selected campaign.",
            )

        result = opportunity_agent.get_latest_opportunity_result(
            db=db,
            campaign_company_id=campaign_company.id,
        )

        if not result:
            raise HTTPException(
                status_code=404,
                detail="No opportunity analysis found for this company.",
            )

        return {
            "id": result.id,
            "campaign_company_id": result.campaign_company_id,
            "execution_id": result.execution_id,
            "analysis_status": result.analysis_status,
            "outcome": result.outcome,
            "opportunities": result.opportunities,
            "analysis_summary": result.analysis_summary,
            "analysis_warnings": result.analysis_warnings,
            "created_at": result.created_at,
            "updated_at": result.updated_at,
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An error occurred while retrieving opportunity analysis.",
        )
