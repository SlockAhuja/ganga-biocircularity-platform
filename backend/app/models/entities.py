from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.core.database import Base, SpatialGeoJSON


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    organization = Column(String(255), default="BioRiver Research Consortium")
    role = Column(String(50), nullable=False, default="researcher")
    password_hash = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class RegionAOI(Base):
    __tablename__ = "regions_aoi"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(120), unique=True, index=True, nullable=False)
    reach_label = Column(String(255), nullable=False)
    description = Column(Text, default="")
    geometry = Column(SpatialGeoJSON("GEOMETRY", srid=4326), nullable=False)
    area_ha = Column(Float, nullable=False)
    center_lat = Column(Float, nullable=False)
    center_lon = Column(Float, nullable=False)
    is_default = Column(Boolean, default=False, nullable=False)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class SatelliteScene(Base):
    __tablename__ = "satellite_scenes"

    id = Column(Integer, primary_key=True, index=True)
    scene_id = Column(String(255), unique=True, index=True, nullable=False)
    provider = Column(String(80), nullable=False)  # earth_search_stac | gee_s2_sr_harmonized
    collection = Column(String(120), nullable=False)
    acquisition_date = Column(DateTime(timezone=True), index=True, nullable=False)
    cloud_cover = Column(Float, nullable=True)
    bbox = Column(JSON, nullable=True)
    geometry = Column(SpatialGeoJSON("GEOMETRY", srid=4326), nullable=True)
    assets_json = Column(JSON, default=dict, nullable=False)
    properties_json = Column(JSON, default=dict, nullable=False)
    status = Column(String(50), default="discovered", nullable=False)
    fetched_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class AnalysisJob(Base):
    __tablename__ = "analysis_jobs"

    id = Column(Integer, primary_key=True, index=True)
    job_type = Column(String(80), nullable=False, default="hyacinth_detection")
    status = Column(String(40), nullable=False, default="pending", index=True)
    progress = Column(Integer, nullable=False, default=0)
    stage_message = Column(String(255), default="Queued")
    error_message = Column(Text, nullable=True)
    region_id = Column(Integer, ForeignKey("regions_aoi.id"), nullable=False)
    scene_id = Column(Integer, ForeignKey("satellite_scenes.id"), nullable=True)
    parameters_json = Column(JSON, default=dict, nullable=False)
    result_id = Column(Integer, nullable=True)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    started_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)


class DetectionRun(Base):
    __tablename__ = "detection_runs"

    id = Column(Integer, primary_key=True, index=True)
    region_id = Column(Integer, ForeignKey("regions_aoi.id"), nullable=False)
    scene_id = Column(Integer, ForeignKey("satellite_scenes.id"), nullable=False)
    provider_used = Column(String(80), nullable=False)
    target_class = Column(String(80), nullable=False, default="water_hyacinth")
    algorithm_version = Column(String(80), nullable=False)
    parameters_json = Column(JSON, default=dict, nullable=False)

    aoi_area_ha = Column(Float, nullable=False, default=0.0)
    water_area_ha = Column(Float, nullable=False, default=0.0)
    vegetation_area_ha = Column(Float, nullable=False, default=0.0)
    candidate_hyacinth_area_ha = Column(Float, nullable=False, default=0.0)
    patch_count = Column(Integer, nullable=False, default=0)

    mean_ndvi = Column(Float, nullable=True)
    mean_ndwi = Column(Float, nullable=True)
    mean_mndwi = Column(Float, nullable=True)
    mean_fai = Column(Float, nullable=True)

    overlay_paths_json = Column(JSON, default=dict, nullable=False)
    data_quality_label = Column(String(80), default="unvalidated_heuristic_candidate", nullable=False)
    provenance_json = Column(JSON, default=dict, nullable=False)
    validation_summary_json = Column(JSON, default=dict, nullable=False)

    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    region = relationship("RegionAOI")
    scene = relationship("SatelliteScene")
    patches = relationship("CandidatePatch", back_populates="detection_run", cascade="all, delete-orphan")


class CandidatePatch(Base):
    __tablename__ = "candidate_patches"

    id = Column(Integer, primary_key=True, index=True)
    detection_run_id = Column(Integer, ForeignKey("detection_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    patch_code = Column(String(64), nullable=False)
    geometry = Column(SpatialGeoJSON("GEOMETRY", srid=4326), nullable=False)
    area_ha = Column(Float, nullable=False)
    perimeter_m = Column(Float, nullable=False)
    centroid_lat = Column(Float, nullable=False)
    centroid_lon = Column(Float, nullable=False)

    mean_ndvi = Column(Float, nullable=True)
    mean_ndwi = Column(Float, nullable=True)
    mean_mndwi = Column(Float, nullable=True)
    mean_fai = Column(Float, nullable=True)
    confidence_score = Column(Float, nullable=False)
    density_class = Column(String(40), nullable=False)
    target_class = Column(String(80), nullable=False, default="water_hyacinth")
    classification_label = Column(String(120), nullable=False, default="Potential Water Hyacinth")

    validation_status = Column(String(40), nullable=False, default="unvalidated_candidate")
    reviewer_notes = Column(Text, nullable=True)
    reviewed_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)

    detection_run = relationship("DetectionRun", back_populates="patches")


class ChangeAnalysis(Base):
    __tablename__ = "change_analyses"

    id = Column(Integer, primary_key=True, index=True)
    region_id = Column(Integer, ForeignKey("regions_aoi.id"), nullable=False)
    baseline_run_id = Column(Integer, ForeignKey("detection_runs.id"), nullable=False)
    target_run_id = Column(Integer, ForeignKey("detection_runs.id"), nullable=False)
    baseline_date = Column(DateTime(timezone=True), nullable=False)
    target_date = Column(DateTime(timezone=True), nullable=False)

    baseline_area_ha = Column(Float, nullable=False)
    target_area_ha = Column(Float, nullable=False)
    area_diff_ha = Column(Float, nullable=False)
    percent_change = Column(Float, nullable=True)

    new_patches_count = Column(Integer, nullable=False, default=0)
    disappeared_patches_count = Column(Integer, nullable=False, default=0)
    persistent_patches_count = Column(Integer, nullable=False, default=0)
    expanded_patches_count = Column(Integer, nullable=False, default=0)
    reduced_patches_count = Column(Integer, nullable=False, default=0)
    comparison_period = Column(String(40), nullable=False, default="two_date")
    new_area_ha = Column(Float, nullable=False, default=0.0)
    disappeared_area_ha = Column(Float, nullable=False, default=0.0)
    persistent_area_ha = Column(Float, nullable=False, default=0.0)

    diff_geojson = Column(JSON, default=dict, nullable=False)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class GroundTruthRecord(Base):
    __tablename__ = "ground_truth_records"

    id = Column(Integer, primary_key=True, index=True)
    region_id = Column(Integer, ForeignKey("regions_aoi.id"), nullable=False)
    candidate_patch_id = Column(Integer, ForeignKey("candidate_patches.id"), nullable=True)
    operator_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    geometry = Column(SpatialGeoJSON("POINT", srid=4326), nullable=True)
    observed_at = Column(DateTime(timezone=True), nullable=False)

    plant_species = Column(String(120), nullable=False, default="Eichhornia crassipes")
    coverage_percent = Column(Float, nullable=False, default=0.0)
    quadrat_area_m2 = Column(Float, nullable=False, default=1.0)
    fresh_biomass_kg = Column(Float, nullable=True)
    moisture_percent = Column(Float, nullable=True)
    ts_percent = Column(Float, nullable=True)
    vs_percent_of_ts = Column(Float, nullable=True)
    verification_decision = Column(String(40), nullable=False, default="confirmed_hyacinth")
    notes = Column(Text, default="")
    photo_path = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class DownstreamEvaluation(Base):
    __tablename__ = "downstream_evaluations"

    id = Column(Integer, primary_key=True, index=True)
    detection_run_id = Column(Integer, ForeignKey("detection_runs.id"), nullable=False)
    region_id = Column(Integer, ForeignKey("regions_aoi.id"), nullable=False)
    basis_mode = Column(String(40), nullable=False, default="all_candidates")
    effective_area_ha = Column(Float, nullable=False)
    biomass_density_t_ha = Column(Float, nullable=False)
    biomass_source_tag = Column(String(80), nullable=False)

    fresh_biomass_t = Column(Float, nullable=False)
    dry_solids_t = Column(Float, nullable=False)
    volatile_solids_t = Column(Float, nullable=False)

    harvesting_json = Column(JSON, default=dict, nullable=False)
    bioenergy_json = Column(JSON, default=dict, nullable=False)
    circularity_json = Column(JSON, default=dict, nullable=False)
    lca_json = Column(JSON, default=dict, nullable=False)
    economics_json = Column(JSON, default=dict, nullable=False)
    uncertainty_json = Column(JSON, default=dict, nullable=False)

    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class ReportRecord(Base):
    __tablename__ = "report_records"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    region_id = Column(Integer, ForeignKey("regions_aoi.id"), nullable=False)
    detection_run_id = Column(Integer, ForeignKey("detection_runs.id"), nullable=True)
    change_analysis_id = Column(Integer, ForeignKey("change_analyses.id"), nullable=True)
    downstream_eval_id = Column(Integer, ForeignKey("downstream_evaluations.id"), nullable=True)

    sections_json = Column(JSON, default=list, nullable=False)
    report_markdown = Column(Text, nullable=False)
    report_html = Column(Text, nullable=False)
    provenance_json = Column(JSON, default=dict, nullable=False)

    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class MonitoringStation(Base):
    __tablename__ = "monitoring_stations"

    id = Column(Integer, primary_key=True, index=True)
    station_code = Column(String(64), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    source = Column(String(120), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    parameters_json = Column(JSON, default=dict, nullable=False)
    last_updated = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class HarvestingPlan(Base):
    __tablename__ = "harvesting_plans"

    id = Column(Integer, primary_key=True, index=True)
    region_id = Column(Integer, ForeignKey("regions_aoi.id"), nullable=False)
    detection_run_id = Column(Integer, ForeignKey("detection_runs.id"), nullable=True)
    plan_name = Column(String(255), nullable=False)
    target_patch_ids_json = Column(JSON, default=list, nullable=False)
    estimated_area_ha = Column(Float, nullable=False, default=0.0)
    estimated_recoverable_t = Column(Float, nullable=False, default=0.0)
    actual_harvested_t = Column(Float, nullable=True)
    priority_level = Column(String(30), nullable=False, default="High")
    equipment_assigned = Column(String(255), default="2 Mechanical Harvesters")
    labor_assigned = Column(Integer, nullable=False, default=16)
    removal_efficiency_pct = Column(Float, nullable=False, default=75.0)
    access_notes = Column(Text, default="")
    safety_status = Column(String(50), nullable=False, default="pending_field_check")
    status = Column(String(40), nullable=False, default="planned")
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class WaterQualitySample(Base):
    __tablename__ = "water_quality_samples"

    id = Column(Integer, primary_key=True, index=True)
    region_id = Column(Integer, ForeignKey("regions_aoi.id"), nullable=False)
    station_name = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    sampled_at = Column(DateTime(timezone=True), nullable=False)
    ph = Column(Float, nullable=True)
    dissolved_oxygen_mg_l = Column(Float, nullable=True)
    bod_mg_l = Column(Float, nullable=True)
    cod_mg_l = Column(Float, nullable=True)
    tss_mg_l = Column(Float, nullable=True)
    turbidity_ntu = Column(Float, nullable=True)
    heavy_metals_json = Column(JSON, default=dict, nullable=False)
    lab_source = Column(String(255), default="Field & Laboratory Measurement")
    qc_status = Column(String(50), default="verified")
    data_classification = Column(String(40), default="OBSERVED", nullable=False)
    recorded_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class IntegrationSyncLog(Base):
    __tablename__ = "integration_sync_logs"

    id = Column(Integer, primary_key=True, index=True)
    provider_key = Column(String(80), nullable=False, index=True)
    category = Column(String(80), nullable=False)
    action = Column(String(40), nullable=False, default="test")  # test | sync | import
    status = Column(String(40), nullable=False)  # CONNECTED | NOT CONFIGURED | ERROR | OPTIONAL | REFERENCE DATA ONLY
    records_fetched = Column(Integer, nullable=False, default=0)
    records_saved = Column(Integer, nullable=False, default=0)
    duplicates_skipped = Column(Integer, nullable=False, default=0)
    message = Column(Text, default="")
    metadata_json = Column(JSON, default=dict, nullable=False)
    triggered_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    synced_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

