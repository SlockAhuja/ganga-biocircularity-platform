"""master platform extensions

Revision ID: 0002_master_platform
Revises: 0001_initial_bioriver
Create Date: 2026-12-11
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0002_master_platform"
down_revision: Union[str, None] = "0001_initial_bioriver"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("detection_runs", sa.Column("target_class", sa.String(length=80), nullable=False, server_default="water_hyacinth"))
    op.add_column("candidate_patches", sa.Column("target_class", sa.String(length=80), nullable=False, server_default="water_hyacinth"))
    op.add_column("candidate_patches", sa.Column("classification_label", sa.String(length=120), nullable=False, server_default="Potential Water Hyacinth"))
    op.add_column("change_analyses", sa.Column("expanded_patches_count", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("change_analyses", sa.Column("reduced_patches_count", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("change_analyses", sa.Column("comparison_period", sa.String(length=40), nullable=False, server_default="two_date"))

    op.create_table(
        "harvesting_plans",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions_aoi.id"), nullable=False),
        sa.Column("detection_run_id", sa.Integer(), sa.ForeignKey("detection_runs.id"), nullable=True),
        sa.Column("plan_name", sa.String(length=255), nullable=False),
        sa.Column("target_patch_ids_json", sa.JSON(), nullable=False),
        sa.Column("estimated_area_ha", sa.Float(), nullable=False),
        sa.Column("estimated_recoverable_t", sa.Float(), nullable=False),
        sa.Column("actual_harvested_t", sa.Float(), nullable=True),
        sa.Column("priority_level", sa.String(length=30), nullable=False),
        sa.Column("equipment_assigned", sa.String(length=255), nullable=True),
        sa.Column("labor_assigned", sa.Integer(), nullable=False),
        sa.Column("removal_efficiency_pct", sa.Float(), nullable=False),
        sa.Column("access_notes", sa.Text(), nullable=True),
        sa.Column("safety_status", sa.String(length=50), nullable=False),
        sa.Column("status", sa.String(length=40), nullable=False),
        sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "water_quality_samples",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions_aoi.id"), nullable=False),
        sa.Column("station_name", sa.String(length=255), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("sampled_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ph", sa.Float(), nullable=True),
        sa.Column("dissolved_oxygen_mg_l", sa.Float(), nullable=True),
        sa.Column("bod_mg_l", sa.Float(), nullable=True),
        sa.Column("cod_mg_l", sa.Float(), nullable=True),
        sa.Column("tss_mg_l", sa.Float(), nullable=True),
        sa.Column("turbidity_ntu", sa.Float(), nullable=True),
        sa.Column("heavy_metals_json", sa.JSON(), nullable=False),
        sa.Column("lab_source", sa.String(length=255), nullable=True),
        sa.Column("qc_status", sa.String(length=50), nullable=True),
        sa.Column("data_classification", sa.String(length=40), nullable=False),
        sa.Column("recorded_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("water_quality_samples")
    op.drop_table("harvesting_plans")
    op.drop_column("change_analyses", "comparison_period")
    op.drop_column("change_analyses", "reduced_patches_count")
    op.drop_column("change_analyses", "expanded_patches_count")
    op.drop_column("candidate_patches", "classification_label")
    op.drop_column("candidate_patches", "target_class")
    op.drop_column("detection_runs", "target_class")

