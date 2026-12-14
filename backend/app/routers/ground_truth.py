from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import CandidatePatch, DetectionRun, GroundTruthRecord, RegionAOI, User
from app.routers.detections import _recompute_validation_summary
from app.schemas.schemas import GroundTruthCreate, GroundTruthOut

router = APIRouter(prefix="/ground-truth", tags=["Ground Truth & Field Validation"])


def _persist_ground_truth(
    db: Session,
    current_user: User,
    region_id: int,
    candidate_patch_id: Optional[int],
    latitude: float,
    longitude: float,
    observed_at: datetime,
    plant_species: str,
    coverage_percent: float,
    quadrat_area_m2: float,
    fresh_biomass_kg: Optional[float],
    moisture_percent: Optional[float],
    ts_percent: Optional[float],
    vs_percent_of_ts: Optional[float],
    verification_decision: str,
    notes: str,
    photo_path: Optional[str],
) -> GroundTruthRecord:
    region = db.query(RegionAOI).filter(RegionAOI.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found.")

    patch = None
    if candidate_patch_id is not None:
        patch = db.query(CandidatePatch).filter(CandidatePatch.id == candidate_patch_id).first()
        if not patch:
            raise HTTPException(status_code=404, detail="Linked candidate patch not found.")

    record = GroundTruthRecord(
        region_id=region_id,
        candidate_patch_id=candidate_patch_id,
        operator_id=current_user.id,
        latitude=latitude,
        longitude=longitude,
        geometry={"type": "Point", "coordinates": [longitude, latitude]},
        observed_at=observed_at,
        plant_species=plant_species,
        coverage_percent=coverage_percent,
        quadrat_area_m2=quadrat_area_m2,
        fresh_biomass_kg=fresh_biomass_kg,
        moisture_percent=moisture_percent,
        ts_percent=ts_percent,
        vs_percent_of_ts=vs_percent_of_ts,
        verification_decision=verification_decision,
        notes=notes,
        photo_path=photo_path,
    )
    db.add(record)

    if patch is not None:
        patch.validation_status = verification_decision
        patch.reviewed_by_id = current_user.id
        patch.reviewed_at = datetime.now(timezone.utc)
        if notes:
            patch.reviewer_notes = notes
        db.flush()
        run = db.query(DetectionRun).filter(DetectionRun.id == patch.detection_run_id).first()
        if run:
            _recompute_validation_summary(db, run)

    db.commit()
    db.refresh(record)
    return record


@router.post("", response_model=GroundTruthOut, status_code=status.HTTP_201_CREATED)
def create_ground_truth_json(
    payload: GroundTruthCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher", "field_operator")),
):
    return _persist_ground_truth(
        db=db,
        current_user=current_user,
        region_id=payload.region_id,
        candidate_patch_id=payload.candidate_patch_id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        observed_at=payload.observed_at,
        plant_species=payload.plant_species,
        coverage_percent=payload.coverage_percent,
        quadrat_area_m2=payload.quadrat_area_m2,
        fresh_biomass_kg=payload.fresh_biomass_kg,
        moisture_percent=payload.moisture_percent,
        ts_percent=payload.ts_percent,
        vs_percent_of_ts=payload.vs_percent_of_ts,
        verification_decision=payload.verification_decision,
        notes=payload.notes,
        photo_path=None,
    )


@router.post("/upload", response_model=GroundTruthOut, status_code=status.HTTP_201_CREATED)
async def create_ground_truth_multipart(
    region_id: int = Form(...),
    candidate_patch_id: Optional[int] = Form(default=None),
    latitude: float = Form(...),
    longitude: float = Form(...),
    observed_at: str = Form(...),
    plant_species: str = Form(default="Eichhornia crassipes"),
    coverage_percent: float = Form(...),
    quadrat_area_m2: float = Form(default=1.0),
    fresh_biomass_kg: Optional[float] = Form(default=None),
    moisture_percent: Optional[float] = Form(default=None),
    ts_percent: Optional[float] = Form(default=None),
    vs_percent_of_ts: Optional[float] = Form(default=None),
    verification_decision: str = Form(default="confirmed_hyacinth"),
    notes: str = Form(default=""),
    photo: Optional[UploadFile] = File(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher", "field_operator")),
):
    photo_rel: Optional[str] = None
    if photo and photo.filename:
        settings = get_settings()
        ext = Path(photo.filename).suffix.lower()
        if ext not in (".jpg", ".jpeg", ".png", ".webp"):
            raise HTTPException(status_code=400, detail="Photo must be JPG, PNG, or WEBP.")
        fname = f"gt_{uuid.uuid4().hex[:12]}{ext}"
        dest = settings.storage_path / "uploads" / fname
        content = await photo.read()
        dest.write_bytes(content)
        photo_rel = f"/api/storage/uploads/{fname}"

    obs_dt = datetime.fromisoformat(observed_at.replace("Z", "+00:00"))
    return _persist_ground_truth(
        db=db,
        current_user=current_user,
        region_id=region_id,
        candidate_patch_id=candidate_patch_id,
        latitude=latitude,
        longitude=longitude,
        observed_at=obs_dt,
        plant_species=plant_species,
        coverage_percent=coverage_percent,
        quadrat_area_m2=quadrat_area_m2,
        fresh_biomass_kg=fresh_biomass_kg,
        moisture_percent=moisture_percent,
        ts_percent=ts_percent,
        vs_percent_of_ts=vs_percent_of_ts,
        verification_decision=verification_decision,
        notes=notes,
        photo_path=photo_rel,
    )


@router.get("", response_model=List[GroundTruthOut])
def list_ground_truth(
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    q = db.query(GroundTruthRecord)
    if region_id is not None:
        q = q.filter(GroundTruthRecord.region_id == region_id)
    return q.order_by(GroundTruthRecord.observed_at.desc()).all()


@router.get("/accuracy")
def ground_truth_accuracy_metrics(
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    gt_q = db.query(GroundTruthRecord)
    if region_id is not None:
        gt_q = gt_q.filter(GroundTruthRecord.region_id == region_id)
    records = gt_q.all()

    confirmed = sum(1 for r in records if r.verification_decision == "confirmed_hyacinth")
    rejected = sum(1 for r in records if r.verification_decision == "rejected_false_positive")
    uncertain = sum(1 for r in records if r.verification_decision == "uncertain")
    decided = confirmed + rejected
    precision = round((confirmed / decided) * 100.0, 2) if decided > 0 else None

    # False negatives: standalone confirmed field points (coverage >= 25%) NOT linked to a detected patch
    standalone_confirmed = sum(
        1 for r in records
        if r.verification_decision == "confirmed_hyacinth" and r.candidate_patch_id is None and r.coverage_percent >= 25.0
    )
    linked_confirmed = sum(
        1 for r in records
        if r.verification_decision == "confirmed_hyacinth" and r.candidate_patch_id is not None
    )
    tp = linked_confirmed
    fp = rejected
    fn = standalone_confirmed
    recall = round((tp / (tp + fn)) * 100.0, 2) if (tp + fn) > 0 else None
    f1 = (
        round((2 * precision * recall) / (precision + recall), 2)
        if (precision is not None and recall is not None and (precision + recall) > 0)
        else None
    )
    overall_acc = round((tp / (tp + fp + fn)) * 100.0, 2) if (tp + fp + fn) > 0 else None

    quadrat_densities = [
        (r.fresh_biomass_kg / r.quadrat_area_m2) * 10.0
        for r in records
        if r.fresh_biomass_kg is not None and r.quadrat_area_m2 > 0
    ]
    mean_density = round(sum(quadrat_densities) / len(quadrat_densities), 2) if quadrat_densities else None

    return {
        "total_records": len(records),
        "confirmed_hyacinth": confirmed,
        "rejected_false_positive": rejected,
        "uncertain": uncertain,
        "candidate_precision_percent": precision,
        "recall_percent": recall,
        "f1_score_percent": f1,
        "overall_accuracy_percent": overall_acc,
        "confusion_matrix": {
            "true_positives_linked": tp,
            "false_positives_rejected": fp,
            "false_negatives_unmatched": fn,
        },
        "calibrated_biomass_density_t_ha": mean_density,
        "calibration_sample_count": len(quadrat_densities),
        "data_classification": "OBSERVED" if decided > 0 else "UNVALIDATED",
        "note": (
            "Precision/Recall/F1 computed strictly from labeled field records linked to satellite candidates."
            if decided > 0
            else "No confirmed/rejected field observations recorded yet; accuracy metrics cannot be claimed."
        ),
    }

