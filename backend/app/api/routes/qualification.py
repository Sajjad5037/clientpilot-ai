from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.qualification_agent_service import (
    QualificationAgentService,
)
from sqlalchemy import select

from app.db.models import (
    CampaignCompany,
    QualificationAssessment,
)

router = APIRouter()


@router.get(
    "/campaigns/{campaign_id}/companies/{company_id}"
)
def get_company_qualification(
    campaign_id: int,
    company_id: int,
    db: Session = Depends(get_db),
):
    campaign_company_statement = select(CampaignCompany).where(
        CampaignCompany.campaign_id == campaign_id,
        CampaignCompany.company_id == company_id,
    )

    campaign_company = db.execute(
        campaign_company_statement
    ).scalar_one_or_none()

    if not campaign_company:
        raise HTTPException(
            status_code=404,
            detail="Company not found in this campaign.",
        )

    assessment_statement = (
        select(QualificationAssessment)
        .where(
            QualificationAssessment.campaign_company_id
            == campaign_company.id
        )
        .order_by(
            QualificationAssessment.created_at.desc(),
            QualificationAssessment.id.desc(),
        )
        .limit(1)
    )

    result = db.execute(
        assessment_statement
    ).scalar_one_or_none()

    if not result:
        return {
            "message": "No qualification assessment found.",
            "assessment": None,
        }

    return {
        "assessment_id": result.id,
        "campaign_company_id": result.campaign_company_id,
        "recommendation": result.recommendation,
        "qualification_score": result.qualification_score,
        "assessment": result.assessment,
        "created_at": result.created_at,
    }

@router.post(
    "/campaigns/{campaign_id}/companies/{company_id}/run"
)
def run_qualification_assessment(
    campaign_id: int,
    company_id: int,
    db: Session = Depends(get_db),
):
    try:
        qualification_agent = QualificationAgentService()

        result = qualification_agent.execute_qualification(
            db=db,
            campaign_id=campaign_id,
            company_id=company_id,
        )

        return {
            "message": "Qualification assessment completed successfully.",
            "assessment_id": result.id,
            "campaign_company_id": result.campaign_company_id,
            "recommendation": result.recommendation,
            "qualification_score": result.qualification_score,
            "assessment": result.assessment,
            "created_at": result.created_at,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An error occurred while running the Qualification Agent.",
        )