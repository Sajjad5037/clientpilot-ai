
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.campaign import (
    CampaignCreate,
    CampaignResponse,
    CompanyEligibilityUpdate,
)
from app.services import campaign_service


router = APIRouter(
    prefix="/api/campaigns",
    tags=["Campaigns"],
)


@router.get("/", response_model=list[CampaignResponse])
def read_campaigns(db: Session = Depends(get_db)):
    return campaign_service.get_campaigns(db)


@router.get("/{campaign_id}", response_model=CampaignResponse)
def read_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
):
    campaign = campaign_service.get_campaign_by_id(db, campaign_id)

    if campaign is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    return campaign

@router.put("/{campaign_id}/companies/{company_id}/eligibility")
def update_company_eligibility(
    campaign_id: int,
    company_id: int,
    eligibility_data: CompanyEligibilityUpdate,
    db: Session = Depends(get_db),
):
    campaign = campaign_service.get_campaign_by_id(db, campaign_id)

    if campaign is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    campaign_company = campaign_service.update_company_eligibility(
        db,
        campaign_id,
        company_id,
        eligibility_data,
    )

    if campaign_company is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found in this campaign",
        )

    return {
        "message": "Company eligibility updated successfully",
        "eligibility_status": campaign_company.eligibility_status,
        "ineligibility_reason": campaign_company.ineligibility_reason,
    }
@router.post(
    "/",
    response_model=CampaignResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_campaign(
    campaign_data: CampaignCreate,
    db: Session = Depends(get_db),
):
    return campaign_service.create_campaign(db, campaign_data)


@router.put("/{campaign_id}", response_model=CampaignResponse)
def update_campaign(
    campaign_id: int,
    campaign_data: CampaignCreate,
    db: Session = Depends(get_db),
):
    campaign = campaign_service.update_campaign(
        db,
        campaign_id,
        campaign_data,
    )

    if campaign is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    return campaign


@router.delete("/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
):
    deleted = campaign_service.delete_campaign(db, campaign_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    return None

@router.get("/{campaign_id}/companies")
def read_campaign_companies(
    campaign_id: int,
    db: Session = Depends(get_db),
):
    campaign = campaign_service.get_campaign_by_id(db, campaign_id)

    if campaign is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    return campaign_service.get_campaign_companies(db, campaign_id)


@router.post("/{campaign_id}/launch", response_model=CampaignResponse)
def launch_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
):
    campaign = campaign_service.launch_campaign(db, campaign_id)

    if campaign is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Campaign not found",
        )

    return campaign
