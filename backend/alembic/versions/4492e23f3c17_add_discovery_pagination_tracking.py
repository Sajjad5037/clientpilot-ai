"""add discovery pagination tracking

Revision ID: 4492e23f3c17
Revises: b40a8cfa820e
Create Date: 2026-12-25 17:45:28.673399

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '4492e23f3c17'
down_revision: Union[str, Sequence[str], None] = 'b40a8cfa820e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None



def upgrade() -> None:
    op.add_column(
        'agent_executions',
        sa.Column('page_number', sa.Integer(), nullable=True)
    )

    op.add_column(
        'agent_executions',
        sa.Column(
            'companies_received',
            sa.Integer(),
            nullable=False,
            server_default='0'
        )
    )

    op.add_column(
        'agent_executions',
        sa.Column(
            'new_companies_saved',
            sa.Integer(),
            nullable=False,
            server_default='0'
        )
    )

    op.add_column(
        'agent_executions',
        sa.Column(
            'new_campaign_links',
            sa.Integer(),
            nullable=False,
            server_default='0'
        )
    )

    op.add_column(
        'campaign_companies',
        sa.Column('discovery_execution_id', sa.Integer(), nullable=True)
    )

    op.create_index(
        op.f('ix_campaign_companies_discovery_execution_id'),
        'campaign_companies',
        ['discovery_execution_id'],
        unique=False
    )

    op.create_foreign_key(
        'fk_campaign_companies_discovery_execution',
        'campaign_companies',
        'agent_executions',
        ['discovery_execution_id'],
        ['id'],
        ondelete='SET NULL'
    )


def downgrade() -> None:
    op.drop_constraint(
        'fk_campaign_companies_discovery_execution',
        'campaign_companies',
        type_='foreignkey'
    )

    op.drop_index(
        op.f('ix_campaign_companies_discovery_execution_id'),
        table_name='campaign_companies'
    )

    op.drop_column('campaign_companies', 'discovery_execution_id')
    op.drop_column('agent_executions', 'new_campaign_links')
    op.drop_column('agent_executions', 'new_companies_saved')
    op.drop_column('agent_executions', 'companies_received')
    op.drop_column('agent_executions', 'page_number')
