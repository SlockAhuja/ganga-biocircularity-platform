from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import (
    AnalysisJob,
    ChangeAnalysis,
    DetectionRun,
    DownstreamEvaluation,
    GroundTruthRecord,
    HarvestingPlan,
    RegionAOI,
    SatelliteScene,
    User,
    WaterQualitySample,
)
from app.services.environmental.external_data import get_reference_water_quality
from app.services.satellite.registry import list_provider_statuses

router = APIRouter(prefix="/dashboard", tags=["Intelligence Dashboard"])


@router.get("/summary")
def dashboard_summary(
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    """
    Returns strictly factual database metrics, processing status, ground-truth validation state,
    and satellite provider statuses. Never emits fabricated live observations.
    """
    regions = db.query(RegionAOI).order_by(RegionAOI.is_default.desc(), RegionAOI.id.asc()).all()
    active_region = (
        next((r for r in regions if r.id == region_id), None)
        if region_id is not None
        else (regions[0] if regions else None)
    )

    latest_scene = db.query(SatelliteScene).order_by(SatelliteScene.acquisition_date.desc()).first()
    latest_job = db.query(AnalysisJob).order_by(AnalysisJob.created_at.desc()).first()
    failed_jobs_count = db.query(AnalysisJob).filter(AnalysisJob.status == "failed").count()

    det_q = db.query(DetectionRun)
    if active_region:
        det_q = det_q.filter(DetectionRun.region_id == active_region.id)
    runs = det_q.order_by(DetectionRun.created_at.desc()).all()
    latest_run = runs[0] if runs else None

    change_q = db.query(ChangeAnalysis)
    if active_region:
        change_q = change_q.filter(ChangeAnalysis.region_id == active_region.id)
    latest_change = change_q.order_by(ChangeAnalysis.created_at.desc()).first()

    gt_q = db.query(GroundTruthRecord)
    if active_region:
        gt_q = gt_q.filter(GroundTruthRecord.region_id == active_region.id)
    gt_records = gt_q.all()

    eval_q = db.query(DownstreamEvaluation)
    if active_region:
        eval_q = eval_q.filter(DownstreamEvaluation.region_id == active_region.id)
    latest_eval = eval_q.order_by(DownstreamEvaluation.created_at.desc()).first()

    harv_q = db.query(HarvestingPlan)
    if active_region:
        harv_q = harv_q.filter(HarvestingPlan.region_id == active_region.id)
    harv_plans = harv_q.all()
    actual_harvested_t = round(sum(p.actual_harvested_t or 0.0 for p in harv_plans), 2)

    wq_q = db.query(WaterQualitySample)
    if active_region:
        wq_q = wq_q.filter(WaterQualitySample.region_id == active_region.id)
    wq_samples = wq_q.order_by(WaterQualitySample.sampled_at.desc()).limit(5).all()

    confirmed_gt = sum(1 for g in gt_records if g.verification_decision == "confirmed_hyacinth")
    rejected_gt = sum(1 for g in gt_records if g.verification_decision == "rejected_false_positive")
    settings = get_settings()

    return {
        "database_backend": "postgresql_postgis" if settings.is_postgres else "sqlite_local",
        "active_region": (
            {
                "id": active_region.id,
                "name": active_region.name,
                "reach_label": active_region.reach_label,
                "area_ha": active_region.area_ha,
            }
            if active_region
            else None
        ),
        "latest_scene": (
            {
                "id": latest_scene.id,
                "scene_id": latest_scene.scene_id,
                "provider": latest_scene.provider,
                "acquisition_date": latest_scene.acquisition_date.isoformat(),
                "cloud_cover": latest_scene.cloud_cover,
            }
            if latest_scene
            else None
        ),
        "last_processing_job": (
            {
                "id": latest_job.id,
                "status": latest_job.status,
                "stage_message": latest_job.stage_message,
                "completed_at": latest_job.completed_at.isoformat() if latest_job.completed_at else None,
                "created_at": latest_job.created_at.isoformat(),
            }
            if latest_job
            else None
        ),
        "failed_jobs_count": failed_jobs_count,
        "latest_detection": (
            {
                "id": latest_run.id,
                "aoi_area_ha": latest_run.aoi_area_ha,
                "water_area_ha": latest_run.water_area_ha,
                "vegetation_area_ha": latest_run.vegetation_area_ha,
                "candidate_hyacinth_area_ha": latest_run.candidate_hyacinth_area_ha,
                "patch_count": latest_run.patch_count,
                "data_quality_label": latest_run.data_quality_label,
                "validation_summary": latest_run.validation_summary_json,
                "algorithm_version": latest_run.algorithm_version,
                "created_at": latest_run.created_at.isoformat(),
            }
            if latest_run
            else None
        ),
        "latest_change": (
            {
                "id": latest_change.id,
                "area_diff_ha": latest_change.area_diff_ha,
                "percent_change": latest_change.percent_change,
                "baseline_date": latest_change.baseline_date.isoformat(),
                "target_date": latest_change.target_date.isoformat(),
            }
            if latest_change
            else None
        ),
        "ground_truth_status": {
            "total_records": len(gt_records),
            "confirmed": confirmed_gt,
            "rejected": rejected_gt,
            "status_label": (
                "Field Observations Recorded" if len(gt_records) > 0 else "No Ground Truth Recorded Yet"
            ),
        },
        "latest_downstream_eval": (
            {
                "id": latest_eval.id,
                "effective_area_ha": latest_eval.effective_area_ha,
                "biomass_density_t_ha": latest_eval.biomass_density_t_ha,
                "fresh_biomass_t": latest_eval.fresh_biomass_t,
                "dry_solids_t": latest_eval.dry_solids_t,
                "volatile_solids_t": latest_eval.volatile_solids_t,
                "recoverable_biomass_t": latest_eval.harvesting_json.get("recoverable_fresh_biomass_t"),
                "biogas_yield_m3": latest_eval.bioenergy_json.get("raw_biogas_yield_m3"),
                "methane_content_pct": latest_eval.bioenergy_json.get("methane_content_percent"),
                "bio_cng_kg": latest_eval.bioenergy_json.get("upgraded_bio_cng_kg"),
                "vermicompost_t": latest_eval.circularity_json.get("vermicompost_output_t"),
                "vermiwash_l": latest_eval.circularity_json.get("vermiwash_output_l"),
                "nutrient_recovery_kg": latest_eval.circularity_json.get("nutrient_recovery_kg"),
                "value_added_products": latest_eval.circularity_json.get("value_added_products"),
                "ghg_reduction_tco2e": latest_eval.lca_json.get("net_ghg_reduction_tco2e"),
                "circularity_index_pct": latest_eval.lca_json.get("circularity_index_pct"),
                "economics": latest_eval.economics_json,
                "harvesting": latest_eval.harvesting_json,
                "bioenergy": latest_eval.bioenergy_json,
                "lca": latest_eval.lca_json,
                "biomass_source_tag": latest_eval.biomass_source_tag,
            }
            if latest_eval
            else None
        ),
        "harvesting_summary": {
            "plans_count": len(harv_plans),
            "actual_harvested_t": actual_harvested_t,
        },
        "water_quality_reference": get_reference_water_quality(),
        "observed_water_samples_count": len(wq_samples),
        "detection_history": [
            {
                "run_id": r.id,
                "date": (r.provenance_json or {}).get("acquisition_date", r.created_at.isoformat())[:10],
                "candidate_ha": r.candidate_hyacinth_area_ha,
                "vegetation_ha": r.vegetation_area_ha,
                "water_ha": r.water_area_ha,
                "patches": r.patch_count,
            }
            for r in reversed(runs[:10])
        ],
        "provider_statuses": list_provider_statuses(),
    }

