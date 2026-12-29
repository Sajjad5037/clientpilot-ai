
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.contact_discovery_service import (
    ContactDiscoveryService,
)


router = APIRouter()


@router.post(
    "/campaigns/{campaign_id}/companies/{company_id}/run"
)
def run_contact_discovery(
    campaign_id: int,
    company_id: int,
    db: Session = Depends(get_db),
):
    try:
        contact_discovery = ContactDiscoveryService()

        result = contact_discovery.execute_contact_discovery(
            db=db,
            campaign_id=campaign_id,
            company_id=company_id,
            allow_test_mode=False,
            dry_run=False,
        )

        return {
            "message": "Contact Discovery completed successfully.",
            "contact_id": result.id,
            "campaign_company_id": result.campaign_company_id,
            "full_name": result.full_name,
            "job_title": result.job_title,
            "email": result.email,
            "email_status": result.email_status,
            "linkedin_url": result.linkedin_url,
            "source": result.source,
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
            detail="An error occurred while running Contact Discovery.",
        )

@router.post(
    "/campaigns/{campaign_id}/companies/{company_id}/test"
)
def test_contact_discovery(
    campaign_id: int,
    company_id: int,
    db: Session = Depends(get_db),
):
    try:
        contact_discovery = ContactDiscoveryService()

        result = contact_discovery.execute_contact_discovery(
            db=db,
            campaign_id=campaign_id,
            company_id=company_id,
            allow_test_mode=True,
            dry_run=False,
        )

        return {
            "message": "Contact Discovery test completed successfully.",
            "contact_id": result.id,
            "campaign_company_id": result.campaign_company_id,
            "full_name": result.full_name,
            "job_title": result.job_title,
            "email": result.email,
            "email_status": result.email_status,
            "linkedin_url": result.linkedin_url,
            "source": result.source,
            "created_at": result.created_at,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )
