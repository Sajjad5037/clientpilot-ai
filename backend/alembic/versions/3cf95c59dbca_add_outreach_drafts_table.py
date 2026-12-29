"""add outreach drafts table

Revision ID: 3cf95c59dbca
Revises: fb2e05285b6f
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "3cf95c59dbca"
down_revision: Union[str, Sequence[str], None] = "fb2e05285b6f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "outreach_drafts",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("campaign_company_id", sa.Integer(), nullable=False),
        sa.Column("contact_id", sa.Integer(), nullable=False),
        sa.Column("execution_id", sa.Integer(), nullable=True),
        sa.Column("subject", sa.String(length=500), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("original_subject", sa.String(length=500), nullable=False),
        sa.Column("original_body", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=50), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(
            ["campaign_company_id"],
            ["campaign_companies.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["contact_id"],
            ["contacts.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["execution_id"],
            ["agent_executions.id"],
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_index(
        op.f("ix_outreach_drafts_id"),
        "outreach_drafts",
        ["id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_outreach_drafts_campaign_company_id"),
        "outreach_drafts",
        ["campaign_company_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_outreach_drafts_contact_id"),
        "outreach_drafts",
        ["contact_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_outreach_drafts_execution_id"),
        "outreach_drafts",
        ["execution_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_outreach_drafts_status"),
        "outreach_drafts",
        ["status"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index(
        op.f("ix_outreach_drafts_status"),
        table_name="outreach_drafts",
    )
    op.drop_index(
        op.f("ix_outreach_drafts_execution_id"),
        table_name="outreach_drafts",
    )
    op.drop_index(
        op.f("ix_outreach_drafts_contact_id"),
        table_name="outreach_drafts",
    )
    op.drop_index(
        op.f("ix_outreach_drafts_campaign_company_id"),
        table_name="outreach_drafts",
    )
    op.drop_index(
        op.f("ix_outreach_drafts_id"),
        table_name="outreach_drafts",
    )
    op.drop_table("outreach_drafts")