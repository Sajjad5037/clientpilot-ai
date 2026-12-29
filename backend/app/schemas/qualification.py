from pydantic import BaseModel, Field
from typing import Literal


class QualificationAssessmentSchema(BaseModel):
    recommendation: Literal[
        "Qualified",
        "Not Qualified",
        "Further Investigation Required",
    ]

    target_alignment_score: int = Field(ge=0, le=20)
    opportunity_relevance_score: int = Field(ge=0, le=25)
    evidence_strength_score: int = Field(ge=0, le=25)
    commercial_potential_score: int = Field(ge=0, le=20)
    delivery_feasibility_score: int = Field(ge=0, le=10)

    qualification_score: int = Field(ge=0, le=100)

    commercial_potential: str
    relevance_reasoning: str
    evidence_strength: str
    feasibility_assessment: str

    supporting_research_evidence_indices: list[int] = Field(
        default_factory=list
    )

    supporting_opportunity_indices: list[int] = Field(
        default_factory=list
    )

    strengths: list[str] = Field(default_factory=list)
    risks: list[str] = Field(default_factory=list)
    information_gaps: list[str] = Field(default_factory=list)

    assessment_summary: str

    assessment_warnings: list[str] = Field(
        default_factory=list
    )