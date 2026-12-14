from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, EmailStr, Field


# --- Auth & Users ---
class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=6, max_length=128)
    organization: str = "BioRiver Research Consortium"


class UserAdminUpdate(BaseModel):
    role: Optional[str] = None
    is_active: Optional[bool] = None
    organization: Optional[str] = None


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    organization: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Regions / AOI ---
class RegionCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    reach_label: str = Field(default="Custom Ganga Reach", max_length=255)
    description: str = ""
    geometry: Dict[str, Any]


class RegionUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=255)
    reach_label: Optional[str] = None
    description: Optional[str] = None
    geometry: Optional[Dict[str, Any]] = None


class RegionOut(BaseModel):
    id: int
    name: str
    slug: str
    reach_label: str
    description: str
    geometry: Dict[str, Any]
    area_ha: float
    center_lat: float
    center_lon: float
    is_default: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Satellite Explorer ---
class SceneSearchRequest(BaseModel):
    region_id: Optional[int] = None
    geometry: Optional[Dict[str, Any]] = None
    start_date: str
    end_date: str
    max_cloud_cover: float = Field(default=30.0, ge=0.0, le=100.0)
    provider: str = Field(default="earth_search_stac")
    limit: int = Field(default=12, ge=1, le=50)


class SatelliteSceneOut(BaseModel):
    id: int
    scene_id: str
    provider: str
    collection: str
    acquisition_date: datetime
    cloud_cover: Optional[float] = None
    bbox: Optional[List[float]] = None
    geometry: Optional[Dict[str, Any]] = None
    assets_json: Dict[str, Any]
    properties_json: Dict[str, Any]
    status: str

    model_config = {"from_attributes": True}


# --- Detection Studio ---
class DetectionParameters(BaseModel):
    ndwi_water_threshold: float = Field(default=0.0, ge=-0.5, le=0.8)
    mndwi_water_threshold: float = Field(default=0.0, ge=-0.5, le=0.8)
    min_ndvi: float = Field(default=0.20, ge=-0.2, le=0.9)
    min_fai: float = Field(default=0.008, ge=-0.2, le=0.5)
    water_buffer_m: float = Field(default=30.0, ge=0.0, le=500.0)
    min_patch_area_ha: float = Field(default=0.05, ge=0.01, le=20.0)
    use_cloud_mask: bool = True


class DetectionRunRequest(BaseModel):
    region_id: int
    scene_id: int
    provider: Optional[str] = None
    target_class: str = Field(
        default="water_hyacinth",
        pattern="^(water_hyacinth|floating_vegetation|open_water|shoreline_sediment)$",
    )
    parameters: DetectionParameters = Field(default_factory=DetectionParameters)


class CandidatePatchOut(BaseModel):
    id: int
    detection_run_id: int
    patch_code: str
    geometry: Dict[str, Any]
    area_ha: float
    perimeter_m: float
    centroid_lat: float
    centroid_lon: float
    mean_ndvi: Optional[float]
    mean_ndwi: Optional[float]
    mean_mndwi: Optional[float]
    mean_fai: Optional[float]
    confidence_score: float
    density_class: str
    target_class: str = "water_hyacinth"
    classification_label: str = "Potential Water Hyacinth"
    validation_status: str
    reviewer_notes: Optional[str]
    reviewed_at: Optional[datetime]

    model_config = {"from_attributes": True}


class DetectionRunOut(BaseModel):
    id: int
    region_id: int
    scene_id: int
    provider_used: str
    target_class: str = "water_hyacinth"
    algorithm_version: str
    parameters_json: Dict[str, Any]
    aoi_area_ha: float
    water_area_ha: float
    vegetation_area_ha: float
    candidate_hyacinth_area_ha: float
    patch_count: int
    mean_ndvi: Optional[float]
    mean_ndwi: Optional[float]
    mean_mndwi: Optional[float]
    mean_fai: Optional[float]
    overlay_paths_json: Dict[str, Any]
    data_quality_label: str
    provenance_json: Dict[str, Any]
    validation_summary_json: Dict[str, Any]
    created_at: datetime
    patches: List[CandidatePatchOut] = []

    model_config = {"from_attributes": True}


class PatchReviewRequest(BaseModel):
    validation_status: str = Field(pattern="^(unvalidated_candidate|confirmed_hyacinth|rejected_false_positive|uncertain)$")
    reviewer_notes: Optional[str] = None


class AnalysisJobOut(BaseModel):
    id: int
    job_type: str
    status: str
    progress: int
    stage_message: str
    error_message: Optional[str]
    region_id: int
    scene_id: Optional[int]
    result_id: Optional[int]
    created_at: datetime
    started_at: Optional[datetime]
    completed_at: Optional[datetime]

    model_config = {"from_attributes": True}


# --- Change Monitoring ---
class ChangeCompareRequest(BaseModel):
    region_id: int
    baseline_run_id: int
    target_run_id: int
    comparison_period: str = Field(default="two_date", pattern="^(two_date|monthly|seasonal|annual)$")


class ChangeAnalysisOut(BaseModel):
    id: int
    region_id: int
    baseline_run_id: int
    target_run_id: int
    baseline_date: datetime
    target_date: datetime
    baseline_area_ha: float
    target_area_ha: float
    area_diff_ha: float
    percent_change: Optional[float]
    new_patches_count: int
    disappeared_patches_count: int
    persistent_patches_count: int
    expanded_patches_count: int = 0
    reduced_patches_count: int = 0
    comparison_period: str = "two_date"
    new_area_ha: float
    disappeared_area_ha: float
    persistent_area_ha: float
    diff_geojson: Dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Ground Truth ---
class GroundTruthCreate(BaseModel):
    region_id: int
    candidate_patch_id: Optional[int] = None
    latitude: float = Field(ge=-90.0, le=90.0)
    longitude: float = Field(ge=-180.0, le=180.0)
    observed_at: datetime
    plant_species: str = "Eichhornia crassipes"
    coverage_percent: float = Field(ge=0.0, le=100.0)
    quadrat_area_m2: float = Field(default=1.0, gt=0.0)
    fresh_biomass_kg: Optional[float] = Field(default=None, ge=0.0)
    moisture_percent: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    ts_percent: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    vs_percent_of_ts: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    verification_decision: str = Field(
        default="confirmed_hyacinth",
        pattern="^(confirmed_hyacinth|rejected_false_positive|uncertain)$",
    )
    notes: str = ""


class GroundTruthOut(BaseModel):
    id: int
    region_id: int
    candidate_patch_id: Optional[int]
    operator_id: Optional[int]
    latitude: float
    longitude: float
    observed_at: datetime
    plant_species: str
    coverage_percent: float
    quadrat_area_m2: float
    fresh_biomass_kg: Optional[float]
    moisture_percent: Optional[float]
    ts_percent: Optional[float]
    vs_percent_of_ts: Optional[float]
    verification_decision: str
    notes: str
    photo_path: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Downstream Models ---
class DownstreamEvaluateRequest(BaseModel):
    detection_run_id: int
    basis_mode: str = Field(default="all_candidates", pattern="^(all_candidates|confirmed_only)$")
    coverage_fraction: float = Field(default=1.0, gt=0.05, le=1.0)
    biomass_density_t_ha: Optional[float] = Field(default=None, gt=0.0, le=500.0)
    moisture_percent: float = Field(default=92.0, gt=50.0, le=98.0)
    vs_percent_of_ts: float = Field(default=72.3, gt=20.0, le=95.0)
    bmp_ml_ch4_per_g_vs: float = Field(default=312.0, gt=50.0, le=600.0)
    bmp_source_mode: str = Field(default="literature_reference", pattern="^(literature_reference|laboratory_measured)$")
    removal_efficiency_percent: float = Field(default=75.0, gt=10.0, le=100.0)
    harvesters_count: int = Field(default=2, ge=1, le=50)
    collection_cost_inr_per_t: float = Field(default=420.0, ge=0.0, le=5000.0)
    processing_cost_inr_per_t: float = Field(default=350.0, ge=0.0, le=5000.0)
    biocng_price_inr_per_kg: float = Field(default=72.0, ge=0.0, le=500.0)
    compost_price_inr_per_t: float = Field(default=6500.0, ge=0.0, le=50000.0)


class DownstreamEvaluationOut(BaseModel):
    id: int
    detection_run_id: int
    region_id: int
    basis_mode: str
    effective_area_ha: float
    biomass_density_t_ha: float
    biomass_source_tag: str
    fresh_biomass_t: float
    dry_solids_t: float
    volatile_solids_t: float
    harvesting_json: Dict[str, Any]
    bioenergy_json: Dict[str, Any]
    circularity_json: Dict[str, Any]
    lca_json: Dict[str, Any]
    economics_json: Dict[str, Any]
    uncertainty_json: Dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Reports ---
class ReportGenerateRequest(BaseModel):
    title: Optional[str] = None
    region_id: int
    detection_run_id: Optional[int] = None
    change_analysis_id: Optional[int] = None
    downstream_eval_id: Optional[int] = None
    sections: List[str] = Field(
        default_factory=lambda: [
            "satellite_metadata",
            "detection_spatial",
            "ground_truth",
            "change_monitoring",
            "biomass_bioenergy",
            "environment_economics",
        ]
    )


class ReportOut(BaseModel):
    id: int
    title: str
    region_id: int
    detection_run_id: Optional[int]
    change_analysis_id: Optional[int]
    downstream_eval_id: Optional[int]
    sections_json: List[str]
    report_markdown: str
    report_html: str
    provenance_json: Dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Harvesting Management ---
class HarvestingPlanCreate(BaseModel):
    region_id: int
    detection_run_id: Optional[int] = None
    plan_name: str = Field(min_length=2, max_length=255)
    target_patch_ids: List[int] = Field(default_factory=list)
    estimated_area_ha: float = Field(ge=0.0)
    estimated_recoverable_t: float = Field(ge=0.0)
    actual_harvested_t: Optional[float] = Field(default=None, ge=0.0)
    priority_level: str = Field(default="High", pattern="^(High|Medium|Low)$")
    equipment_assigned: str = "2 Mechanical Harvesters"
    labor_assigned: int = Field(default=16, ge=1, le=200)
    removal_efficiency_pct: float = Field(default=75.0, gt=0.0, le=100.0)
    access_notes: str = ""
    safety_status: str = Field(default="pending_field_check", pattern="^(pending_field_check|cleared|restricted)$")
    status: str = Field(default="planned", pattern="^(planned|in_progress|completed)$")


class HarvestingPlanUpdate(BaseModel):
    actual_harvested_t: Optional[float] = Field(default=None, ge=0.0)
    safety_status: Optional[str] = Field(default=None, pattern="^(pending_field_check|cleared|restricted)$")
    status: Optional[str] = Field(default=None, pattern="^(planned|in_progress|completed)$")
    access_notes: Optional[str] = None


class HarvestingPlanOut(BaseModel):
    id: int
    region_id: int
    detection_run_id: Optional[int]
    plan_name: str
    target_patch_ids_json: List[int]
    estimated_area_ha: float
    estimated_recoverable_t: float
    actual_harvested_t: Optional[float]
    priority_level: str
    equipment_assigned: str
    labor_assigned: int
    removal_efficiency_pct: float
    access_notes: str
    safety_status: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Water Quality Field / Lab Samples ---
class WaterQualitySampleCreate(BaseModel):
    region_id: int
    station_name: str = Field(min_length=2, max_length=255)
    latitude: float = Field(ge=-90.0, le=90.0)
    longitude: float = Field(ge=-180.0, le=180.0)
    sampled_at: datetime
    ph: Optional[float] = Field(default=None, ge=0.0, le=14.0)
    dissolved_oxygen_mg_l: Optional[float] = Field(default=None, ge=0.0, le=25.0)
    bod_mg_l: Optional[float] = Field(default=None, ge=0.0)
    cod_mg_l: Optional[float] = Field(default=None, ge=0.0)
    tss_mg_l: Optional[float] = Field(default=None, ge=0.0)
    turbidity_ntu: Optional[float] = Field(default=None, ge=0.0)
    heavy_metals_json: Dict[str, float] = Field(default_factory=dict)
    lab_source: str = "Field & Laboratory Measurement"
    qc_status: str = "verified"


class WaterQualitySampleOut(BaseModel):
    id: int
    region_id: int
    station_name: str
    latitude: float
    longitude: float
    sampled_at: datetime
    ph: Optional[float]
    dissolved_oxygen_mg_l: Optional[float]
    bod_mg_l: Optional[float]
    cod_mg_l: Optional[float]
    tss_mg_l: Optional[float]
    turbidity_ntu: Optional[float]
    heavy_metals_json: Dict[str, float]
    lab_source: str
    qc_status: str
    data_classification: str
    created_at: datetime

    model_config = {"from_attributes": True}

