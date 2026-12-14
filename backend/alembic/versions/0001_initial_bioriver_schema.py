"""initial bioriver schema

Revision ID: 0001_initial_bioriver
Revises:
Create Date: 2026-12-11
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from app.core.database import SpatialGeoJSON

revision: str = "0001_initial_bioriver"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("CREATE EXTENSION IF NOT EXISTS postgis")

    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("email", sa.String(length=255), nullable=False, unique=True),
        sa.Column("full_name", sa.String(length=255), nullable=False),
        sa.Column("organization", sa.String(length=255), nullable=True),
        sa.Column("role", sa.String(length=50), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "regions_aoi",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("slug", sa.String(length=120), nullable=False, unique=True),
        sa.Column("reach_label", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("geometry", SpatialGeoJSON("GEOMETRY", srid=4326), nullable=False),
        sa.Column("area_ha", sa.Float(), nullable=False),
        sa.Column("center_lat", sa.Float(), nullable=False),
        sa.Column("center_lon", sa.Float(), nullable=False),
        sa.Column("is_default", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "satellite_scenes",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("scene_id", sa.String(length=255), nullable=False, unique=True),
        sa.Column("provider", sa.String(length=80), nullable=False),
        sa.Column("collection", sa.String(length=120), nullable=False),
        sa.Column("acquisition_date", sa.DateTime(timezone=True), nullable=False),
        sa.Column("cloud_cover", sa.Float(), nullable=True),
        sa.Column("bbox", sa.JSON(), nullable=True),
        sa.Column("geometry", SpatialGeoJSON("GEOMETRY", srid=4326), nullable=True),
        sa.Column("assets_json", sa.JSON(), nullable=False),
        sa.Column("properties_json", sa.JSON(), nullable=False),
        sa.Column("status", sa.String(length=50), nullable=False),
        sa.Column("fetched_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "analysis_jobs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("job_type", sa.String(length=80), nullable=False),
        sa.Column("status", sa.String(length=40), nullable=False),
        sa.Column("progress", sa.Integer(), nullable=False),
        sa.Column("stage_message", sa.String(length=255), nullable=True),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions_aoi.id"), nullable=False),
        sa.Column("scene_id", sa.Integer(), sa.ForeignKey("satellite_scenes.id"), nullable=True),
        sa.Column("parameters_json", sa.JSON(), nullable=False),
        sa.Column("result_id", sa.Integer(), nullable=True),
        sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "detection_runs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions_aoi.id"), nullable=False),
        sa.Column("scene_id", sa.Integer(), sa.ForeignKey("satellite_scenes.id"), nullable=False),
        sa.Column("provider_used", sa.String(length=80), nullable=False),
        sa.Column("algorithm_version", sa.String(length=80), nullable=False),
        sa.Column("parameters_json", sa.JSON(), nullable=False),
        sa.Column("aoi_area_ha", sa.Float(), nullable=False),
        sa.Column("water_area_ha", sa.Float(), nullable=False),
        sa.Column("vegetation_area_ha", sa.Float(), nullable=False),
        sa.Column("candidate_hyacinth_area_ha", sa.Float(), nullable=False),
        sa.Column("patch_count", sa.Integer(), nullable=False),
        sa.Column("mean_ndvi", sa.Float(), nullable=True),
        sa.Column("mean_ndwi", sa.Float(), nullable=True),
        sa.Column("mean_mndwi", sa.Float(), nullable=True),
        sa.Column("mean_fai", sa.Float(), nullable=True),
        sa.Column("overlay_paths_json", sa.JSON(), nullable=False),
        sa.Column("data_quality_label", sa.String(length=80), nullable=False),
        sa.Column("provenance_json", sa.JSON(), nullable=False),
        sa.Column("validation_summary_json", sa.JSON(), nullable=False),
        sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "candidate_patches",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("detection_run_id", sa.Integer(), sa.ForeignKey("detection_runs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("patch_code", sa.String(length=64), nullable=False),
        sa.Column("geometry", SpatialGeoJSON("GEOMETRY", srid=4326), nullable=False),
        sa.Column("area_ha", sa.Float(), nullable=False),
        sa.Column("perimeter_m", sa.Float(), nullable=False),
        sa.Column("centroid_lat", sa.Float(), nullable=False),
        sa.Column("centroid_lon", sa.Float(), nullable=False),
        sa.Column("mean_ndvi", sa.Float(), nullable=True),
        sa.Column("mean_ndwi", sa.Float(), nullable=True),
        sa.Column("mean_mndwi", sa.Float(), nullable=True),
        sa.Column("mean_fai", sa.Float(), nullable=True),
        sa.Column("confidence_score", sa.Float(), nullable=False),
        sa.Column("density_class", sa.String(length=40), nullable=False),
        sa.Column("validation_status", sa.String(length=40), nullable=False),
        sa.Column("reviewer_notes", sa.Text(), nullable=True),
        sa.Column("reviewed_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        "change_analyses",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions_aoi.id"), nullable=False),
        sa.Column("baseline_run_id", sa.Integer(), sa.ForeignKey("detection_runs.id"), nullable=False),
        sa.Column("target_run_id", sa.Integer(), sa.ForeignKey("detection_runs.id"), nullable=False),
        sa.Column("baseline_date", sa.DateTime(timezone=True), nullable=False),
        sa.Column("target_date", sa.DateTime(timezone=True), nullable=False),
        sa.Column("baseline_area_ha", sa.Float(), nullable=False),
        sa.Column("target_area_ha", sa.Float(), nullable=False),
        sa.Column("area_diff_ha", sa.Float(), nullable=False),
        sa.Column("percent_change", sa.Float(), nullable=True),
        sa.Column("new_patches_count", sa.Integer(), nullable=False),
        sa.Column("disappeared_patches_count", sa.Integer(), nullable=False),
        sa.Column("persistent_patches_count", sa.Integer(), nullable=False),
        sa.Column("new_area_ha", sa.Float(), nullable=False),
        sa.Column("disappeared_area_ha", sa.Float(), nullable=False),
        sa.Column("persistent_area_ha", sa.Float(), nullable=False),
        sa.Column("diff_geojson", sa.JSON(), nullable=False),
        sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "ground_truth_records",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions_aoi.id"), nullable=False),
        sa.Column("candidate_patch_id", sa.Integer(), sa.ForeignKey("candidate_patches.id"), nullable=True),
        sa.Column("operator_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("geometry", SpatialGeoJSON("POINT", srid=4326), nullable=True),
        sa.Column("observed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("plant_species", sa.String(length=120), nullable=False),
        sa.Column("coverage_percent", sa.Float(), nullable=False),
        sa.Column("quadrat_area_m2", sa.Float(), nullable=False),
        sa.Column("fresh_biomass_kg", sa.Float(), nullable=True),
        sa.Column("moisture_percent", sa.Float(), nullable=True),
        sa.Column("ts_percent", sa.Float(), nullable=True),
        sa.Column("vs_percent_of_ts", sa.Float(), nullable=True),
        sa.Column("verification_decision", sa.String(length=40), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("photo_path", sa.String(length=500), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "downstream_evaluations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("detection_run_id", sa.Integer(), sa.ForeignKey("detection_runs.id"), nullable=False),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions_aoi.id"), nullable=False),
        sa.Column("basis_mode", sa.String(length=40), nullable=False),
        sa.Column("effective_area_ha", sa.Float(), nullable=False),
        sa.Column("biomass_density_t_ha", sa.Float(), nullable=False),
        sa.Column("biomass_source_tag", sa.String(length=80), nullable=False),
        sa.Column("fresh_biomass_t", sa.Float(), nullable=False),
        sa.Column("dry_solids_t", sa.Float(), nullable=False),
        sa.Column("volatile_solids_t", sa.Float(), nullable=False),
        sa.Column("harvesting_json", sa.JSON(), nullable=False),
        sa.Column("bioenergy_json", sa.JSON(), nullable=False),
        sa.Column("circularity_json", sa.JSON(), nullable=False),
        sa.Column("lca_json", sa.JSON(), nullable=False),
        sa.Column("economics_json", sa.JSON(), nullable=False),
        sa.Column("uncertainty_json", sa.JSON(), nullable=False),
        sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "report_records",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions_aoi.id"), nullable=False),
        sa.Column("detection_run_id", sa.Integer(), sa.ForeignKey("detection_runs.id"), nullable=True),
        sa.Column("change_analysis_id", sa.Integer(), sa.ForeignKey("change_analyses.id"), nullable=True),
        sa.Column("downstream_eval_id", sa.Integer(), sa.ForeignKey("downstream_evaluations.id"), nullable=True),
        sa.Column("sections_json", sa.JSON(), nullable=False),
        sa.Column("report_markdown", sa.Text(), nullable=False),
        sa.Column("report_html", sa.Text(), nullable=False),
        sa.Column("provenance_json", sa.JSON(), nullable=False),
        sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "monitoring_stations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("station_code", sa.String(length=64), nullable=False, unique=True),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("source", sa.String(length=120), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("parameters_json", sa.JSON(), nullable=False),
        sa.Column("last_updated", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("monitoring_stations")
    op.drop_table("report_records")
    op.drop_table("downstream_evaluations")
    op.drop_table("ground_truth_records")
    op.drop_table("change_analyses")
    op.drop_table("candidate_patches")
    op.drop_table("detection_runs")
    op.drop_table("analysis_jobs")
    op.drop_table("satellite_scenes")
    op.drop_table("regions_aoi")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")

