
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class CampaignBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str | None = None
    industry: str = Field(min_length=1, max_length=150)
    location: str = Field(min_length=1, max_length=255)

    target_businesses: list[str] = Field(default_factory=list)
    services: list[str] = Field(default_factory=list)
    portfolio_projects: list[str] = Field(default_factory=list)


class CampaignCreate(CampaignBase):
    pass


class CampaignResponse(CampaignBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    created_at: datetime
    updated_at: datetime


class CompanyEligibilityUpdate(BaseModel):
    eligibility_status: str = Field(
        pattern="^(Eligible|Ineligible)$"
    )
    ineligibility_reason: str | None = None
