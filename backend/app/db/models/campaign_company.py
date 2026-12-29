
from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CampaignCompany(Base):
    __tablename__ = "campaign_companies"

    __table_args__ = (
        UniqueConstraint(
            "campaign_id",
            "company_id",
            name="uq_campaign_company",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    campaign_id: Mapped[int] = mapped_column(
        ForeignKey("campaigns.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    company_id: Mapped[int] = mapped_column(
        ForeignKey("companies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    discovery_execution_id: Mapped[int | None] = mapped_column(
        ForeignKey("agent_executions.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    discovery_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Discovered",
    )

    qualification_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Pending",
    )
    eligibility_status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Pending",
    )

    ineligibility_reason: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    qualification_score: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    source: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    discovered_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
