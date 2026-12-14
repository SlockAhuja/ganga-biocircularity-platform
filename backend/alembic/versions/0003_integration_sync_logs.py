"""integration sync logs

Revision ID: 0003_integration_sync_logs
Revises: 0002_master_platform
Create Date: 2026-12-11
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0003_integration_sync_logs"
down_revision: Union[str, None] = "0002_master_platform"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "integration_sync_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("provider_key", sa.String(length=80), nullable=False),
        sa.Column("category", sa.String(length=80), nullable=False),
        sa.Column("action", sa.String(length=40), nullable=False),
        sa.Column("status", sa.String(length=40), nullable=False),
        sa.Column("records_fetched", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("records_saved", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("duplicates_skipped", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("message", sa.Text(), nullable=True),
        sa.Column("metadata_json", sa.JSON(), nullable=False),
        sa.Column("triggered_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("synced_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_integration_sync_logs_provider_key", "integration_sync_logs", ["provider_key"])


def downgrade() -> None:
    op.drop_index("ix_integration_sync_logs_provider_key", table_name="integration_sync_logs")
    op.drop_table("integration_sync_logs")

