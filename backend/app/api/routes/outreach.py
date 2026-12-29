from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.schemas.outreach import OutreachDraftUpdateSchema
from app.db.session import get_db
from app.db.models import (
    OutreachDraft,
    Contact,
    CampaignCompany,
    Company,
    Campaign,
)
from app.services.outreach_service import OutreachAgentService


router = APIRouter()
@router.patch("/drafts/{draft_id}")
def update_outreach_draft(
    draft_id: int,
    payload: OutreachDraftUpdateSchema,
    db: Session = Depends(get_db),
):
    draft = (
        db.query(OutreachDraft)
        .filter(OutreachDraft.id == draft_id)
        .first()
    )

    if not draft:
        raise HTTPException(
            status_code=404,
            detail="Outreach draft not found",
        )

    if draft.status in ["Approved", "Rejected", "Sent"]:
        raise HTTPException(
            status_code=400,
            detail="This draft can no longer be modified.",
        )

    updates = payload.dict(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No update fields provided.",
        )

    for field, value in updates.items():
        setattr(draft, field, value)

    db.commit()
    db.refresh(draft)

    return {
        "success": True,
        "message": "Outreach draft updated successfully.",
        "draft": {
            "id": draft.id,
            "subject": draft.subject,
            "body": draft.body,
            "status": draft.status,
        },
    }
@router.get("/drafts")
def get_outreach_drafts(
    db: Session = Depends(get_db),
):
    statement = (
        select(
            OutreachDraft,
            Contact,
            CampaignCompany,
            Company,
            Campaign,
        )
        .join(
            Contact,
            OutreachDraft.contact_id == Contact.id,
        )
        .join(
            CampaignCompany,
            OutreachDraft.campaign_company_id == CampaignCompany.id,
        )
        .join(
            Company,
            CampaignCompany.company_id == Company.id,
        )
        .join(
            Campaign,
            CampaignCompany.campaign_id == Campaign.id,
        )
        .order_by(OutreachDraft.created_at.desc())
    )

    results = db.execute(statement).all()

    return [
        {
            "id": draft.id,
            "campaign_company_id": draft.campaign_company_id,
            "campaign": campaign.name,
            "contact_id": draft.contact_id,
            "campaign_id": campaign_company.campaign_id,
            "company_name": company.name,
            "contact_name": contact.full_name,
            "contact_email": contact.email,
            "subject": draft.subject,
            "body": draft.body,
            "original_subject": draft.original_subject,
            "original_body": draft.original_body,
            "status": draft.status,
            "created_at": draft.created_at,
        }
        for draft, contact, campaign_company, company, campaign in results
    ]


@router.get("/drafts/{draft_id}")
def get_outreach_draft(
    draft_id: int,
    db: Session = Depends(get_db),
):
    statement = (
        select(
            OutreachDraft,
            Contact,
            CampaignCompany,
            Company,
            Campaign,
        )
        .join(
            Contact,
            OutreachDraft.contact_id == Contact.id,
        )
        .join(
            CampaignCompany,
            OutreachDraft.campaign_company_id == CampaignCompany.id,
        )
        .join(
            Company,
            CampaignCompany.company_id == Company.id,
        )
        .join(
            Campaign,
            CampaignCompany.campaign_id == Campaign.id,
        )
        .where(OutreachDraft.id == draft_id)
    )

    result = db.execute(statement).first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Outreach draft not found.",
        )

    draft, contact, campaign_company, company, campaign = result

    return {
        "id": draft.id,
        "campaign_company_id": draft.campaign_company_id,
        "contact_id": draft.contact_id,
        "campaign_id": campaign_company.campaign_id,
        "campaign": campaign.name,
        "company": company.name,
        "contact": contact.full_name,
        "email": contact.email,
        "subject": draft.subject,
        "body": draft.body,
        "original_subject": draft.original_subject,
        "original_body": draft.original_body,
        "status": draft.status,
        "created_at": draft.created_at,
    }


@router.post(
    "/campaigns/{campaign_id}/companies/{campaign_company_id}/contacts/{contact_id}/generate-outreach"
)
def generate_outreach(
    campaign_id: int,
    campaign_company_id: int,
    contact_id: int,
    db: Session = Depends(get_db),
):
    try:
        service = OutreachAgentService()

        draft = service.execute(
            db=db,
            campaign_id=campaign_id,
            campaign_company_id=campaign_company_id,
            contact_id=contact_id,
        )

        return {
            "success": True,
            "message": "Outreach draft generated successfully.",
            "draft": {
                "id": draft.id,
                "campaign_company_id": draft.campaign_company_id,
                "contact_id": draft.contact_id,
                "subject": draft.subject,
                "body": draft.body,
                "original_subject": draft.original_subject,
                "original_body": draft.original_body,
                "status": draft.status,
                "created_at": draft.created_at,
            },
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