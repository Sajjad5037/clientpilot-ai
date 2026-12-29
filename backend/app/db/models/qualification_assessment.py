from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    JSON,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class QualificationAssessment(Base):
    __tablename__ = "qualification_assessments"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    campaign_company_id: Mapped[int] = mapped_column(
        ForeignKey("campaign_companies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    execution_id: Mapped[int | None] = mapped_column(
        ForeignKey("agent_executions.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    recommendation: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    qualification_score: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    assessment: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )