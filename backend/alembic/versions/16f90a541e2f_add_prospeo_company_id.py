"""add prospeo company id

Revision ID: 16f90a541e2f
Revises: 3f83db6305ad
Create Date: 2026-12-25 01:51:58.746861

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '16f90a541e2f'
down_revision: Union[str, Sequence[str], None] = '3f83db6305ad'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'companies',
        sa.Column('prospeo_company_id', sa.String(length=100), nullable=True)
    )
    op.create_unique_constraint(
        'uq_companies_prospeo_company_id',
        'companies',
        ['prospeo_company_id']
    )


def downgrade() -> None:
    op.drop_constraint(
        'uq_companies_prospeo_company_id',
        'companies',
        type_='unique'
    )
    op.drop_column('companies', 'prospeo_company_id')