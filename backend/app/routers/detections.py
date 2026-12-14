from datetime import datetime, timezone
import csv
import io
from typing import List, Optional
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session, joinedload

from app.core.config import get_settings
from app.core.database import SessionLocal, get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import (
    AnalysisJob,
    CandidatePatch,
    DetectionRun,
    RegionAOI,
    SatelliteScene,
    User,
)
from app.schemas.schemas import (
    AnalysisJobOut,
    CandidatePatchOut,
    DetectionRunOut,
    DetectionRunRequest,
    PatchReviewRequest,
)
from app.services.detection.spectral_engine import run_spectral_detection
from app.services.satellite.registry import get_satellite_provider

router = APIRouter(prefix="/detections", tags=["Detection Studio"])


def _recompute_validation_summary(db: Session, run: DetectionRun) -> None:
    patches = db.query(CandidatePatch).filter(CandidatePatch.detection_run_id == run.id).all()
    counts = {
        "total_patches": len(patches),
        "unvalidated_candidate": 0,
        "confirmed_hyacinth": 0,
        "rejected_false_positive": 0,
        "uncertain": 0,
        "confirmed_area_ha": 0.0,
        "rejected_area_ha": 0.0,
    }
    for p in patches:
        counts[p.validation_status] = counts.get(p.validation_status, 0) + 1
        if p.validation_status == "confirmed_hyacinth":
            counts["confirmed_area_ha"] = round(counts["confirmed_area_ha"] + p.area_ha, 4)
        elif p.validation_status == "rejected_false_positive":
            counts["rejected_area_ha"] = round(counts["rejected_area_ha"] + p.area_ha, 4)

    if counts["confirmed_hyacinth"] > 0 and counts["unvalidated_candidate"] == 0:
        run.data_quality_label = "field_validated"
    elif counts["confirmed_hyacinth"] > 0 or counts["rejected_false_positive"] > 0:
        run.data_quality_label = "partially_validated"
    else:
        run.data_quality_label = "unvalidated_heuristic_candidate"
    run.validation_summary_json = counts


def execute_detection_pipeline(job_id: int) -> None:
    """Executes spectral hyacinth detection synchronously or in FastAPI BackgroundTasks."""
    db = SessionLocal()
    settings = get_settings()
    try:
        job = db.query(AnalysisJob).filter(AnalysisJob.id == job_id).first()
        if not job:
            return
        job.status = "running"
        job.progress = 15
        job.stage_message = "Fetching Sentinel-2 spectral bands clipped to AOI..."
        job.started_at = datetime.now(timezone.utc)
        db.commit()

        region = db.query(RegionAOI).filter(RegionAOI.id == job.region_id).first()
        scene = db.query(SatelliteScene).filter(SatelliteScene.id == job.scene_id).first()
        if not region or not scene:
            raise ValueError("Region or SatelliteScene no longer exists.")

        provider_name = job.parameters_json.get("provider") or scene.provider
        provider = get_satellite_provider(provider_name)
        bundle = provider.fetch_clipped_bands(
            scene={
                "scene_id": scene.scene_id,
                "acquisition_date": scene.acquisition_date.isoformat(),
                "cloud_cover": scene.cloud_cover,
                "assets_json": scene.assets_json,
                "properties_json": scene.properties_json,
            },
            aoi_geometry=region.geometry,
            max_dim=512,
        )

        job.progress = 60
        job.stage_message = "Computing NDVI, NDWI, MNDWI, FAI & candidate polygons..."
        db.commit()

        overlay_dir = settings.storage_path / "overlays"
        run_tag = f"job_{job.id}_r{region.id}_s{scene.id}"
        det_params = job.parameters_json.get("detection_params", {})
        target_class = job.parameters_json.get("target_class", "water_hyacinth")
        result = run_spectral_detection(
            bundle=bundle,
            parameters=det_params,
            overlay_dir=overlay_dir,
            run_tag=run_tag,
            target_class=target_class,
        )

        job.progress = 88
        job.stage_message = "Persisting candidate polygons & spatial extent..."
        db.commit()

        run = DetectionRun(
            region_id=region.id,
            scene_id=scene.id,
            provider_used=provider.provider_name,
            target_class=target_class,
            algorithm_version=settings.DETECTION_ALGORITHM_VERSION,
            parameters_json=det_params,
            aoi_area_ha=result["aoi_area_ha"],
            water_area_ha=result["water_area_ha"],
            vegetation_area_ha=result["vegetation_area_ha"],
            candidate_hyacinth_area_ha=result["candidate_hyacinth_area_ha"],
            patch_count=result["patch_count"],
            mean_ndvi=result["mean_ndvi"],
            mean_ndwi=result["mean_ndwi"],
            mean_mndwi=result["mean_mndwi"],
            mean_fai=result["mean_fai"],
            overlay_paths_json=result["overlay_paths"],
            data_quality_label="unvalidated_heuristic_candidate",
            provenance_json={
                **bundle.provenance,
                "cloud_masked_fraction": result["cloud_masked_fraction"],
                "validation_note": "Heuristic optical candidates; requires ground-truth confirmation.",
            },
            validation_summary_json={
                "total_patches": result["patch_count"],
                "unvalidated_candidate": result["patch_count"],
                "confirmed_hyacinth": 0,
                "rejected_false_positive": 0,
                "uncertain": 0,
                "confirmed_area_ha": 0.0,
                "rejected_area_ha": 0.0,
            },
            created_by_id=job.created_by_id,
        )
        db.add(run)
        db.flush()

        for p in result["patches"]:
            db.add(
                CandidatePatch(
                    detection_run_id=run.id,
                    patch_code=p["patch_code"],
                    geometry=p["geometry"],
                    area_ha=p["area_ha"],
                    perimeter_m=p["perimeter_m"],
                    centroid_lat=p["centroid_lat"],
                    centroid_lon=p["centroid_lon"],
                    mean_ndvi=p["mean_ndvi"],
                    mean_ndwi=p["mean_ndwi"],
                    mean_mndwi=p["mean_mndwi"],
                    mean_fai=p["mean_fai"],
                    confidence_score=p["confidence_score"],
                    density_class=p["density_class"],
                    target_class=p.get("target_class", target_class),
                    classification_label=p.get("classification_label", "Potential Water Hyacinth"),
                    validation_status="unvalidated_candidate",
                )
            )

        job.status = "completed"
        job.progress = 100
        job.stage_message = f"Completed: {result['patch_count']} candidate patches ({result['candidate_hyacinth_area_ha']} ha)."
        job.result_id = run.id
        job.completed_at = datetime.now(timezone.utc)
        db.commit()

    except Exception as exc:
        db.rollback()
        job = db.query(AnalysisJob).filter(AnalysisJob.id == job_id).first()
        if job:
            job.status = "failed"
            job.stage_message = "Detection pipeline failed"
            job.error_message = str(exc)
            job.completed_at = datetime.now(timezone.utc)
            db.commit()
    finally:
        db.close()


@router.post("/run", response_model=AnalysisJobOut, status_code=status.HTTP_202_ACCEPTED)
def start_detection_job(
    payload: DetectionRunRequest,
    background_tasks: BackgroundTasks,
    sync: bool = Query(default=False, description="Execute synchronously for testing if true"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
):
    region = db.query(RegionAOI).filter(RegionAOI.id == payload.region_id).first()
    scene = db.query(SatelliteScene).filter(SatelliteScene.id == payload.scene_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region AOI not found.")
    if not scene:
        raise HTTPException(status_code=404, detail="Satellite scene not found.")

    job = AnalysisJob(
        job_type="hyacinth_detection",
        status="pending",
        progress=0,
        stage_message="Queued for Sentinel-2 spectral processing",
        region_id=region.id,
        scene_id=scene.id,
        parameters_json={
            "provider": payload.provider or scene.provider,
            "target_class": payload.target_class,
            "detection_params": payload.parameters.model_dump(),
        },
        created_by_id=current_user.id,
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    if sync:
        execute_detection_pipeline(job.id)
        db.refresh(job)
    else:
        background_tasks.add_task(execute_detection_pipeline, job.id)

    return job


@router.get("/jobs", response_model=List[AnalysisJobOut])
def list_jobs(
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    return db.query(AnalysisJob).order_by(AnalysisJob.created_at.desc()).limit(limit).all()


@router.get("/jobs/{job_id}", response_model=AnalysisJobOut)
def get_job_status(
    job_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    job = db.query(AnalysisJob).filter(AnalysisJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Analysis job not found.")
    return job


@router.get("", response_model=List[DetectionRunOut])
def list_detection_runs(
    region_id: Optional[int] = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    q = db.query(DetectionRun).options(joinedload(DetectionRun.patches))
    if region_id is not None:
        q = q.filter(DetectionRun.region_id == region_id)
    return q.order_by(DetectionRun.created_at.desc()).limit(limit).all()


@router.get("/{run_id}", response_model=DetectionRunOut)
def get_detection_run(
    run_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    run = (
        db.query(DetectionRun)
        .options(joinedload(DetectionRun.patches))
        .filter(DetectionRun.id == run_id)
        .first()
    )
    if not run:
        raise HTTPException(status_code=404, detail="Detection run not found.")
    return run


@router.get("/{run_id}/geojson")
def export_detection_geojson(
    run_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    run = (
        db.query(DetectionRun)
        .options(joinedload(DetectionRun.patches))
        .filter(DetectionRun.id == run_id)
        .first()
    )
    if not run:
        raise HTTPException(status_code=404, detail="Detection run not found.")

    features = []
    for p in run.patches:
        features.append(
            {
                "type": "Feature",
                "properties": {
                    "patch_id": p.id,
                    "patch_code": p.patch_code,
                    "area_ha": p.area_ha,
                    "perimeter_m": p.perimeter_m,
                    "mean_ndvi": p.mean_ndvi,
                    "mean_ndwi": p.mean_ndwi,
                    "mean_mndwi": p.mean_mndwi,
                    "mean_fai": p.mean_fai,
                    "confidence_score": p.confidence_score,
                    "density_class": p.density_class,
                    "validation_status": p.validation_status,
                    "reviewer_notes": p.reviewer_notes,
                    "algorithm_version": run.algorithm_version,
                },
                "geometry": p.geometry,
            }
        )

    return {
        "type": "FeatureCollection",
        "properties": {
            "detection_run_id": run.id,
            "region_id": run.region_id,
            "scene_id": run.scene_id,
            "provider_used": run.provider_used,
            "target_class": run.target_class,
            "algorithm_version": run.algorithm_version,
            "data_quality_label": run.data_quality_label,
            "provenance": run.provenance_json,
        },
        "features": features,
    }


@router.get("/{run_id}/csv")
def export_detection_csv(
    run_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    run = (
        db.query(DetectionRun)
        .options(joinedload(DetectionRun.patches))
        .filter(DetectionRun.id == run_id)
        .first()
    )
    if not run:
        raise HTTPException(status_code=404, detail="Detection run not found.")

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow([
        "run_id", "patch_code", "target_class", "classification_label",
        "area_ha", "perimeter_m", "centroid_lat", "centroid_lon",
        "mean_ndvi", "mean_ndwi", "mean_mndwi", "mean_fai",
        "confidence_score", "density_class", "validation_status", "algorithm_version",
    ])
    for p in run.patches:
        writer.writerow([
            run.id, p.patch_code, p.target_class, p.classification_label,
            p.area_ha, p.perimeter_m, p.centroid_lat, p.centroid_lon,
            p.mean_ndvi, p.mean_ndwi, p.mean_mndwi, p.mean_fai,
            p.confidence_score, p.density_class, p.validation_status, run.algorithm_version,
        ])
    return Response(
        content=buf.getvalue(),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="bioriver_run_{run.id}_patches.csv"'},
    )


@router.patch("/patches/{patch_id}/review", response_model=CandidatePatchOut)
def review_candidate_patch(
    patch_id: int,
    payload: PatchReviewRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher", "field_operator")),
):
    patch = db.query(CandidatePatch).filter(CandidatePatch.id == patch_id).first()
    if not patch:
        raise HTTPException(status_code=404, detail="Candidate patch not found.")

    patch.validation_status = payload.validation_status
    if payload.reviewer_notes is not None:
        patch.reviewer_notes = payload.reviewer_notes
    patch.reviewed_by_id = current_user.id
    patch.reviewed_at = datetime.now(timezone.utc)
    db.flush()

    run = db.query(DetectionRun).filter(DetectionRun.id == patch.detection_run_id).first()
    if run:
        _recompute_validation_summary(db, run)

    db.commit()
    db.refresh(patch)
    return patch

