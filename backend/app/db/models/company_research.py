
from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CompanyResearch(Base):
    __tablename__ = "company_research"

    __table_args__ = (
        UniqueConstraint(
            "campaign_company_id",
            name="uq_company_research_campaign_company",
        ),
    )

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

    research_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Pending",
    )

    profile: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True,
    )

    evidence: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True,
    )

    findings: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True,
    )

    research_summary: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    research_warnings: Mapped[list | None] = mapped_column(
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
