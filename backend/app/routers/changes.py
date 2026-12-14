from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import ChangeAnalysis, DetectionRun, User
from app.schemas.schemas import ChangeAnalysisOut, ChangeCompareRequest
from app.services.detection.change_engine import compute_change_analysis

router = APIRouter(prefix="/changes", tags=["Change Monitoring"])


@router.post("/compare", response_model=ChangeAnalysisOut, status_code=status.HTTP_201_CREATED)
def compare_detection_runs(
    payload: ChangeCompareRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
):
    if payload.baseline_run_id == payload.target_run_id:
        raise HTTPException(status_code=400, detail="Select two distinct detection runs to compare.")

    base_run = (
        db.query(DetectionRun)
        .options(joinedload(DetectionRun.patches), joinedload(DetectionRun.scene))
        .filter(DetectionRun.id == payload.baseline_run_id)
        .first()
    )
    targ_run = (
        db.query(DetectionRun)
        .options(joinedload(DetectionRun.patches), joinedload(DetectionRun.scene))
        .filter(DetectionRun.id == payload.target_run_id)
        .first()
    )
    if not base_run or not targ_run:
        raise HTTPException(status_code=404, detail="Baseline or target detection run not found.")
    if base_run.region_id != payload.region_id or targ_run.region_id != payload.region_id:
        raise HTTPException(status_code=400, detail="Both detection runs must belong to the selected region.")

    base_patches = [
        {"geometry": p.geometry, "area_ha": p.area_ha, "patch_code": p.patch_code, "validation_status": p.validation_status}
        for p in base_run.patches
    ]
    targ_patches = [
        {"geometry": p.geometry, "area_ha": p.area_ha, "patch_code": p.patch_code, "validation_status": p.validation_status}
        for p in targ_run.patches
    ]

    base_date = base_run.scene.acquisition_date if base_run.scene else base_run.created_at
    targ_date = targ_run.scene.acquisition_date if targ_run.scene else targ_run.created_at

    diff_res = compute_change_analysis(
        baseline_patches=base_patches,
        target_patches=targ_patches,
        baseline_meta={
            "run_id": base_run.id,
            "acquisition_date": base_date.isoformat(),
            "algorithm_version": base_run.algorithm_version,
        },
        target_meta={
            "run_id": targ_run.id,
            "acquisition_date": targ_date.isoformat(),
            "algorithm_version": targ_run.algorithm_version,
        },
    )

    record = ChangeAnalysis(
        region_id=payload.region_id,
        baseline_run_id=base_run.id,
        target_run_id=targ_run.id,
        baseline_date=base_date,
        target_date=targ_date,
        baseline_area_ha=diff_res["baseline_area_ha"],
        target_area_ha=diff_res["target_area_ha"],
        area_diff_ha=diff_res["area_diff_ha"],
        percent_change=diff_res["percent_change"],
        new_patches_count=diff_res["new_patches_count"],
        disappeared_patches_count=diff_res["disappeared_patches_count"],
        persistent_patches_count=diff_res["persistent_patches_count"],
        expanded_patches_count=diff_res.get("expanded_patches_count", 0),
        reduced_patches_count=diff_res.get("reduced_patches_count", 0),
        comparison_period=payload.comparison_period,
        new_area_ha=diff_res["new_area_ha"],
        disappeared_area_ha=diff_res["disappeared_area_ha"],
        persistent_area_ha=diff_res["persistent_area_ha"],
        diff_geojson=diff_res["diff_geojson"],
        created_by_id=current_user.id,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("", response_model=List[ChangeAnalysisOut])
def list_change_analyses(
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    q = db.query(ChangeAnalysis)
    if region_id is not None:
        q = q.filter(ChangeAnalysis.region_id == region_id)
    return q.order_by(ChangeAnalysis.created_at.desc()).all()

