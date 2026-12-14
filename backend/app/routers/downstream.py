from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import (
    DetectionRun,
    DownstreamEvaluation,
    GroundTruthRecord,
    MonitoringStation,
    RegionAOI,
    User,
    WaterQualitySample,
)
from app.schemas.schemas import (
    DownstreamEvaluateRequest,
    DownstreamEvaluationOut,
    WaterQualitySampleCreate,
    WaterQualitySampleOut,
)
from app.services.environmental.downstream_models import evaluate_downstream_pipeline
from app.services.environmental.external_data import (
    fetch_open_meteo_hydro_context,
    get_reference_water_quality,
)

router = APIRouter(prefix="/downstream", tags=["Downstream Scientific Modules"])


@router.post("/evaluate", response_model=DownstreamEvaluationOut, status_code=status.HTTP_201_CREATED)
def evaluate_downstream(
    payload: DownstreamEvaluateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
):
    run = (
        db.query(DetectionRun)
        .options(joinedload(DetectionRun.patches))
        .filter(DetectionRun.id == payload.detection_run_id)
        .first()
    )
    if not run:
        raise HTTPException(status_code=404, detail="Detection run not found.")

    if payload.basis_mode == "confirmed_only":
        effective_area_ha = round(
            sum(p.area_ha for p in run.patches if p.validation_status == "confirmed_hyacinth"),
            4,
        )
    else:
        effective_area_ha = round(
            sum(p.area_ha for p in run.patches if p.validation_status != "rejected_false_positive"),
            4,
        )

    gt_records = (
        db.query(GroundTruthRecord)
        .filter(GroundTruthRecord.region_id == run.region_id)
        .all()
    )
    quadrat_dicts = [
        {
            "fresh_biomass_kg": r.fresh_biomass_kg,
            "quadrat_area_m2": r.quadrat_area_m2,
        }
        for r in gt_records
    ]

    result = evaluate_downstream_pipeline(
        effective_area_ha=effective_area_ha,
        basis_mode=payload.basis_mode,
        field_quadrats=quadrat_dicts,
        coverage_fraction=payload.coverage_fraction,
        override_density_t_ha=payload.biomass_density_t_ha,
        moisture_percent=payload.moisture_percent,
        vs_percent_of_ts=payload.vs_percent_of_ts,
        bmp_ml_ch4_per_g_vs=payload.bmp_ml_ch4_per_g_vs,
        bmp_source_mode=payload.bmp_source_mode,
        removal_efficiency_percent=payload.removal_efficiency_percent,
        harvesters_count=payload.harvesters_count,
        collection_cost_inr_per_t=payload.collection_cost_inr_per_t,
        processing_cost_inr_per_t=payload.processing_cost_inr_per_t,
        biocng_price_inr_per_kg=payload.biocng_price_inr_per_kg,
        compost_price_inr_per_t=payload.compost_price_inr_per_t,
    )

    eval_row = DownstreamEvaluation(
        detection_run_id=run.id,
        region_id=run.region_id,
        basis_mode=result["basis_mode"],
        effective_area_ha=result["effective_area_ha"],
        biomass_density_t_ha=result["biomass_density_t_ha"],
        biomass_source_tag=result["biomass_source_tag"],
        fresh_biomass_t=result["fresh_biomass_t"],
        dry_solids_t=result["dry_solids_t"],
        volatile_solids_t=result["volatile_solids_t"],
        harvesting_json=result["harvesting_json"],
        bioenergy_json=result["bioenergy_json"],
        circularity_json=result["circularity_json"],
        lca_json=result["lca_json"],
        economics_json=result["economics_json"],
        uncertainty_json=result["uncertainty_json"],
        created_by_id=current_user.id,
    )
    db.add(eval_row)
    db.commit()
    db.refresh(eval_row)
    return eval_row


@router.get("/evaluations", response_model=List[DownstreamEvaluationOut])
def list_evaluations(
    region_id: Optional[int] = Query(default=None),
    detection_run_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    q = db.query(DownstreamEvaluation)
    if region_id is not None:
        q = q.filter(DownstreamEvaluation.region_id == region_id)
    if detection_run_id is not None:
        q = q.filter(DownstreamEvaluation.detection_run_id == detection_run_id)
    return q.order_by(DownstreamEvaluation.created_at.desc()).all()


@router.get("/water-quality")
def get_water_quality_context(
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    ref = get_reference_water_quality()
    db_stations = db.query(MonitoringStation).order_by(MonitoringStation.id.asc()).all()
    stations_out = [
        {
            "id": s.id,
            "station_code": s.station_code,
            "name": s.name,
            "source": s.source,
            "latitude": s.latitude,
            "longitude": s.longitude,
            "parameters": s.parameters_json,
            "data_classification": "reference_baseline",
        }
        for s in db_stations
    ]
    return {
        "provenance": ref["provenance"],
        "stations": stations_out or ref["stations"],
        "heavy_metals": ref["heavy_metals"],
    }


@router.get("/water-quality/samples", response_model=List[WaterQualitySampleOut])
def list_water_quality_samples(
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    q = db.query(WaterQualitySample)
    if region_id is not None:
        q = q.filter(WaterQualitySample.region_id == region_id)
    return q.order_by(WaterQualitySample.sampled_at.desc()).all()


@router.post("/water-quality/samples", response_model=WaterQualitySampleOut, status_code=status.HTTP_201_CREATED)
def create_water_quality_sample(
    payload: WaterQualitySampleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher", "field_operator")),
):
    row = WaterQualitySample(
        region_id=payload.region_id,
        station_name=payload.station_name,
        latitude=payload.latitude,
        longitude=payload.longitude,
        sampled_at=payload.sampled_at,
        ph=payload.ph,
        dissolved_oxygen_mg_l=payload.dissolved_oxygen_mg_l,
        bod_mg_l=payload.bod_mg_l,
        cod_mg_l=payload.cod_mg_l,
        tss_mg_l=payload.tss_mg_l,
        turbidity_ntu=payload.turbidity_ntu,
        heavy_metals_json=payload.heavy_metals_json,
        lab_source=payload.lab_source,
        qc_status=payload.qc_status,
        data_classification="OBSERVED",
        recorded_by_id=current_user.id,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/weather")
def get_weather_context(
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    lat, lon = 25.4358, 81.8463
    if region_id is not None:
        region = db.query(RegionAOI).filter(RegionAOI.id == region_id).first()
        if region:
            lat, lon = region.center_lat, region.center_lon
    return fetch_open_meteo_hydro_context(lat=lat, lon=lon)

