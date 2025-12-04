"""Add estimated_delivery_date field and update type

Revision ID: 20241204_120000
Revises:
Create Date: 2024-12-04 12:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '20241204_120000'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Изменяем тип поля estimated_delivery_date с DateTime на Date
    op.alter_column('shipments', 'estimated_delivery_date',
                    type_=sa.Date(),
                    existing_type=sa.DateTime(timezone=True))


def downgrade() -> None:
    """Downgrade schema."""
    # Возвращаем обратно к DateTime
    op.alter_column('shipments', 'estimated_delivery_date',
                    type_=sa.DateTime(timezone=True),
                    existing_type=sa.Date())
