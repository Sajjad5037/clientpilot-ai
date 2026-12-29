from pydantic import BaseModel, Field


class OutreachDraftSchema(BaseModel):
    subject: str = Field(
        min_length=3,
        max_length=500,
    )

    body: str = Field(
        min_length=50,
    )

    personalisation_points: list[str] = Field(
        default_factory=list
    )

    opportunity_references: list[str] = Field(
        default_factory=list
    )

    draft_summary: str

    warnings: list[str] = Field(
        default_factory=list
    )

from typing import Literal, Optional


class OutreachDraftUpdateSchema(BaseModel):
    subject: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=500,
    )

    body: Optional[str] = Field(
        default=None,
        min_length=50,
    )

    status: Optional[Literal["Draft", "Approved", "Rejected"]] = None