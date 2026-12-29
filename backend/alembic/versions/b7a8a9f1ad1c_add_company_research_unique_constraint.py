"""add company research unique constraint

Revision ID: b7a8a9f1ad1c
Revises: 98c3fb1a2fa7
Create Date: 2026-12-25 20:12:35.669556

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b7a8a9f1ad1c'
down_revision: Union[str, Sequence[str], None] = '98c3fb1a2fa7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    op.create_unique_constraint(
        "uq_company_research_campaign_company",
        "company_research",
        ["campaign_company_id"],
    )


def downgrade() -> None:
    op.drop_constraint(
        "uq_company_research_campaign_company",
        "company_research",
        type_="unique",
    )