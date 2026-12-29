
from pydantic import BaseModel, Field
from typing import Literal


class OpportunityItemSchema(BaseModel):
    title: str
    company_need: str
    description: str

    portfolio_project: str
    relevant_capability: str

    proposed_solution: str
    reasoning: str

    supporting_evidence_indices: list[int] = Field(
        default_factory=list
    )

    confidence: float = Field(ge=0, le=1)


class OpportunityAnalysisResponseSchema(BaseModel):
    outcome: Literal[
        "opportunity_identified",
        "no_convincing_match",
        "insufficient_research",
        "further_investigation_required",
    ]

    opportunities: list[OpportunityItemSchema] = Field(
        default_factory=list
    )

    analysis_summary: str

    analysis_warnings: list[str] = Field(
        default_factory=list
    )
