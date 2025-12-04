"""Add created_at and updated_at fields

Revision ID: 20241204_130000
Revises: 20241204_120000
Create Date: 2024-12-04 13:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '20241204_130000'
down_revision: Union[str, Sequence[str], None] = '20241204_120000'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Добавляем поле created_at в таблицу post_offices
    op.add_column('post_offices', sa.Column('created_at', sa.DateTime(timezone=True),
                  server_default=sa.text('now()'), nullable=False))

    # Добавляем поля created_at и updated_at в таблицу shipments
    op.add_column('shipments', sa.Column('created_at', sa.DateTime(timezone=True),
                  server_default=sa.text('now()'), nullable=False))
    op.add_column('shipments', sa.Column('updated_at', sa.DateTime(timezone=True),
                  server_default=sa.text('now()'), nullable=False))
    op.add_column('shipments', sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True))

    # Добавляем поле created_at в таблицу users
    op.add_column('users', sa.Column('created_at', sa.DateTime(timezone=True),
                  server_default=sa.text('now()'), nullable=False))


def downgrade() -> None:
    """Downgrade schema."""
    # Удаляем добавленные поля в обратном порядке
    op.drop_column('users', 'created_at')
    op.drop_column('shipments', 'deleted_at')
    op.drop_column('shipments', 'updated_at')
    op.drop_column('shipments', 'created_at')
    op.drop_column('post_offices', 'created_at')
