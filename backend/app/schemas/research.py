from pydantic import BaseModel, Field
from typing import Literal


class EvidenceItemSchema(BaseModel):
    source_url: str
    page_title: str | None = None
    supporting_excerpt: str
    classification: Literal[
        "Verified Fact",
        "Inference",
        "Unverified Statement",
    ]
    confidence: float = Field(ge=0, le=1)


class ResearchFindingSchema(BaseModel):
    finding_type: Literal[
        "Potential Opportunity",
        "Research Gap",
    ]
    title: str
    description: str
    classification: Literal[
        "Verified Fact",
        "Inference",
        "Unknown",
    ]
    evidence_indices: list[int] = Field(default_factory=list)
    related_campaign_services: list[str] = Field(default_factory=list)

class CompanyProfileSchema(BaseModel):
    company_name: str
    business_summary: str

    services: list[str] = Field(default_factory=list)
    target_audience: list[str] = Field(default_factory=list)
    programmes: list[str] = Field(default_factory=list)

    delivery_model: list[str] = Field(default_factory=list)
    geography: list[str] = Field(default_factory=list)

    visible_digital_products: list[str] = Field(default_factory=list)
    assessment_and_learning_activity: list[str] = Field(
        default_factory=list
    )
    technologies: list[str] = Field(default_factory=list)

class CompanyResearchResponseSchema(BaseModel):
    profile: CompanyProfileSchema
    research_status: Literal[
        "Completed",
        "Partial",
        "Insufficient",
        "Failed",
    ]

    evidence: list[EvidenceItemSchema] = Field(
        default_factory=list
    )

    findings: list[ResearchFindingSchema] = Field(
        default_factory=list
    )

    research_summary: str
    research_warnings: list[str] = Field(
        default_factory=list
    )