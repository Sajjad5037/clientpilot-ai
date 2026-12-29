
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Campaign
from app.schemas.campaign import CampaignCreate
from app.db.models import CampaignCompany, Company
from app.schemas.campaign import CompanyEligibilityUpdate


def get_campaigns(db: Session):
    statement = select(Campaign).order_by(Campaign.created_at.desc())
    return db.scalars(statement).all()


def get_campaign_by_id(db: Session, campaign_id: int):
    statement = select(Campaign).where(Campaign.id == campaign_id)
    return db.scalars(statement).first()


def create_campaign(db: Session, campaign_data: CampaignCreate):
    new_campaign = Campaign(
        **campaign_data.model_dump(),
        status="Draft",
    )

    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)

    return new_campaign


def update_company_eligibility(
    db: Session,
    campaign_id: int,
    company_id: int,
    eligibility_data: CompanyEligibilityUpdate,
):
    statement = select(CampaignCompany).where(
        CampaignCompany.campaign_id == campaign_id,
        CampaignCompany.company_id == company_id,
    )

    campaign_company = db.scalars(statement).first()

    if campaign_company is None:
        return None

    campaign_company.eligibility_status = (
        eligibility_data.eligibility_status
    )

    campaign_company.ineligibility_reason = (
        eligibility_data.ineligibility_reason
        if eligibility_data.eligibility_status == "Ineligible"
        else None
    )

    db.commit()
    db.refresh(campaign_company)

    return campaign_company
def launch_campaign(db: Session, campaign_id: int):
    campaign = get_campaign_by_id(db, campaign_id)

    if campaign is None:
        return None

    if campaign.status == "Draft":
        campaign.status = "Active"
        db.commit()
        db.refresh(campaign)

    return campaign

def update_campaign(db: Session, campaign_id: int, campaign_data: CampaignCreate):
    campaign = get_campaign_by_id(db, campaign_id)

    if campaign is None:
        return None

    update_data = campaign_data.model_dump()

    for field, value in update_data.items():
        setattr(campaign, field, value)

    db.commit()
    db.refresh(campaign)

    return campaign

def delete_campaign(db: Session, campaign_id: int):
    campaign = get_campaign_by_id(db, campaign_id)

    if campaign is None:
        return False

    db.delete(campaign)
    db.commit()

    return True


def get_campaign_companies(db: Session, campaign_id: int):
    statement = (
        select(Company, CampaignCompany)
        .join(
            CampaignCompany,
            CampaignCompany.company_id == Company.id,
        )
        .where(CampaignCompany.campaign_id == campaign_id)
        .order_by(CampaignCompany.discovered_at.desc())
    )

    results = db.execute(statement).all()

    return [
        {
            "id": company.id,
            "name": company.name,
            "domain": company.domain,
            "website": company.website,
            "location": company.location,
            "industry": company.industry,
            "description": company.description,
            "source": company.source,
            "discovery_status": campaign_company.discovery_status,
            "qualification_status": campaign_company.qualification_status,
            "qualification_score": campaign_company.qualification_score,
            "discovered_at": campaign_company.discovered_at,
            "eligibility_status": campaign_company.eligibility_status,
            "ineligibility_reason": campaign_company.ineligibility_reason,
        }
        for company, campaign_company in results
    ]