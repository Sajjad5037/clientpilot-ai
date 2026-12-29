
from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CompanyOpportunity(Base):
    __tablename__ = "company_opportunities"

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

    analysis_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Pending",
    )

    outcome: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    opportunities: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True,
    )

    analysis_summary: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    analysis_warnings: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
