
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import Campaign
from app.schemas.campaign import CampaignCreate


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