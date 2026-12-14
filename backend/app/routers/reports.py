from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import (
    ChangeAnalysis,
    DetectionRun,
    DownstreamEvaluation,
    GroundTruthRecord,
    RegionAOI,
    ReportRecord,
    User,
)
from app.schemas.schemas import ReportGenerateRequest, ReportOut
from app.services.environmental.report_generator import generate_scientific_report

router = APIRouter(prefix="/reports", tags=["Scientific Reports"])


@router.post("/generate", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
def generate_report(
    payload: ReportGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
):
    region = db.query(RegionAOI).filter(RegionAOI.id == payload.region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region AOI not found.")

    det_run = None
    if payload.detection_run_id:
        det_run = db.query(DetectionRun).filter(DetectionRun.id == payload.detection_run_id).first()
    else:
        det_run = (
            db.query(DetectionRun)
            .filter(DetectionRun.region_id == region.id)
            .order_by(DetectionRun.created_at.desc())
            .first()
        )

    change_row = None
    if payload.change_analysis_id:
        change_row = db.query(ChangeAnalysis).filter(ChangeAnalysis.id == payload.change_analysis_id).first()
    else:
        change_row = (
            db.query(ChangeAnalysis)
            .filter(ChangeAnalysis.region_id == region.id)
            .order_by(ChangeAnalysis.created_at.desc())
            .first()
        )

    eval_row = None
    if payload.downstream_eval_id:
        eval_row = db.query(DownstreamEvaluation).filter(DownstreamEvaluation.id == payload.downstream_eval_id).first()
    else:
        eval_row = (
            db.query(DownstreamEvaluation)
            .filter(DownstreamEvaluation.region_id == region.id)
            .order_by(DownstreamEvaluation.created_at.desc())
            .first()
        )

    gt_rows = db.query(GroundTruthRecord).filter(GroundTruthRecord.region_id == region.id).all()

    title = payload.title or f"BioRiver Scientific Assessment — {region.name}"

    generated = generate_scientific_report(
        title=title,
        region={
            "id": region.id,
            "name": region.name,
            "reach_label": region.reach_label,
            "area_ha": region.area_ha,
        },
        detection_run=(
            {
                "id": det_run.id,
                "provider_used": det_run.provider_used,
                "algorithm_version": det_run.algorithm_version,
                "aoi_area_ha": det_run.aoi_area_ha,
                "water_area_ha": det_run.water_area_ha,
                "vegetation_area_ha": det_run.vegetation_area_ha,
                "candidate_hyacinth_area_ha": det_run.candidate_hyacinth_area_ha,
                "patch_count": det_run.patch_count,
                "mean_ndvi": det_run.mean_ndvi,
                "mean_ndwi": det_run.mean_ndwi,
                "mean_mndwi": det_run.mean_mndwi,
                "mean_fai": det_run.mean_fai,
                "data_quality_label": det_run.data_quality_label,
                "provenance_json": det_run.provenance_json,
            }
            if det_run
            else None
        ),
        change_analysis=(
            {
                "id": change_row.id,
                "baseline_date": change_row.baseline_date.isoformat(),
                "target_date": change_row.target_date.isoformat(),
                "baseline_area_ha": change_row.baseline_area_ha,
                "target_area_ha": change_row.target_area_ha,
                "area_diff_ha": change_row.area_diff_ha,
                "percent_change": change_row.percent_change,
                "new_patches_count": change_row.new_patches_count,
                "disappeared_patches_count": change_row.disappeared_patches_count,
                "persistent_patches_count": change_row.persistent_patches_count,
                "new_area_ha": change_row.new_area_ha,
                "disappeared_area_ha": change_row.disappeared_area_ha,
                "persistent_area_ha": change_row.persistent_area_ha,
            }
            if change_row
            else None
        ),
        downstream_eval=(
            {
                "id": eval_row.id,
                "basis_mode": eval_row.basis_mode,
                "effective_area_ha": eval_row.effective_area_ha,
                "biomass_density_t_ha": eval_row.biomass_density_t_ha,
                "biomass_source_tag": eval_row.biomass_source_tag,
                "fresh_biomass_t": eval_row.fresh_biomass_t,
                "dry_solids_t": eval_row.dry_solids_t,
                "volatile_solids_t": eval_row.volatile_solids_t,
                "bioenergy_json": eval_row.bioenergy_json,
                "circularity_json": eval_row.circularity_json,
                "lca_json": eval_row.lca_json,
                "economics_json": eval_row.economics_json,
                "uncertainty_json": eval_row.uncertainty_json,
            }
            if eval_row
            else None
        ),
        ground_truth_records=[
            {"verification_decision": r.verification_decision} for r in gt_rows
        ],
        sections=payload.sections,
    )

    rec = ReportRecord(
        title=title,
        region_id=region.id,
        detection_run_id=det_run.id if det_run else None,
        change_analysis_id=change_row.id if change_row else None,
        downstream_eval_id=eval_row.id if eval_row else None,
        sections_json=payload.sections,
        report_markdown=generated["report_markdown"],
        report_html=generated["report_html"],
        provenance_json=generated["provenance_json"],
        created_by_id=current_user.id,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return rec


@router.get("", response_model=List[ReportOut])
def list_reports(
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    q = db.query(ReportRecord)
    if region_id is not None:
        q = q.filter(ReportRecord.region_id == region_id)
    return q.order_by(ReportRecord.created_at.desc()).all()


@router.get("/{report_id}/download")
def download_report(
    report_id: int,
    format: str = Query(default="html", pattern="^(html|md)$"),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    rec = db.query(ReportRecord).filter(ReportRecord.id == report_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Report not found.")

    if format == "md":
        return Response(
            content=rec.report_markdown,
            media_type="text/markdown; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="bioriver_report_{rec.id}.md"'},
        )
    return Response(
        content=rec.report_html,
        media_type="text/html; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="bioriver_report_{rec.id}.html"'},
    )

