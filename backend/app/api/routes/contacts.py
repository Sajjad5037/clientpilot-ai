
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.models import Contact, CampaignCompany, Company


router = APIRouter()


def serialize_contact(contact, campaign_company, company):
    return {
        "id": contact.id,
        "full_name": contact.full_name,
        "job_title": contact.job_title,
        "email": contact.email,
        "email_status": contact.email_status,
        "linkedin_url": contact.linkedin_url,
        "source": contact.source,
        "created_at": contact.created_at,
        "campaign_id": campaign_company.campaign_id,
        "campaign_id": campaign_company.campaign_id,
        "campaign_company_id": campaign_company.id,
        "company_id": company.id,
        "company_id": company.id,
        "company_name": company.name,
        "company_location": company.location,
        "company_website": company.website,
    }


@router.get("/")
def get_contacts(
    campaign_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    statement = (
        select(Contact, CampaignCompany, Company)
        .join(
            CampaignCompany,
            Contact.campaign_company_id == CampaignCompany.id,
        )
        .join(
            Company,
            CampaignCompany.company_id == Company.id,
        )
        .order_by(Contact.created_at.desc())
    )

    if campaign_id is not None:
        statement = statement.where(
            CampaignCompany.campaign_id == campaign_id
        )

    results = db.execute(statement).all()

    return [
        serialize_contact(contact, campaign_company, company)
        for contact, campaign_company, company in results
    ]


@router.get("/{contact_id}")
def get_contact(
    contact_id: int,
    db: Session = Depends(get_db),
):
    statement = (
        select(Contact, CampaignCompany, Company)
        .join(
            CampaignCompany,
            Contact.campaign_company_id == CampaignCompany.id,
        )
        .join(
            Company,
            CampaignCompany.company_id == Company.id,
        )
        .where(Contact.id == contact_id)
    )

    result = db.execute(statement).first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Contact not found.",
        )

    contact, campaign_company, company = result

    return serialize_contact(
        contact,
        campaign_company,
        company,
    )
