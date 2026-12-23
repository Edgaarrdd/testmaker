"""preguntas si/no: motivo por opcion y respuestas No

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-23 15:20:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0003'
down_revision: Union[str, Sequence[str], None] = '0002'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# ADD COLUMN directo (sin batch): SQLite no recrea la tabla, así que con las claves
# foráneas activas no se borran en cascada datos existentes.
def upgrade() -> None:
    op.add_column('options', sa.Column('explanation', sa.Text(), nullable=True))
    op.add_column('answers', sa.Column('no_option_ids', sa.JSON(), nullable=True))


def downgrade() -> None:
    op.drop_column('answers', 'no_option_ids')
    op.drop_column('options', 'explanation')
