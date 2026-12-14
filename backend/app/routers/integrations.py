import csv
import io
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import GroundTruthRecord, IntegrationSyncLog, RegionAOI, User, WaterQualitySample
from app.services.integrations.sync_service import (
    get_all_integration_statuses,
    sync_integration_provider,
    test_integration_provider,
)

router = APIRouter(prefix="/integrations", tags=["API Configuration & Synchronization"])


@router.get("/status")
def list_integrations_status(
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    return {"integrations": get_all_integration_statuses(db)}


@router.get("/logs")
def list_sync_logs(
    limit: int = Query(default=25, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    rows = db.query(IntegrationSyncLog).order_by(IntegrationSyncLog.synced_at.desc()).limit(limit).all()
    return [
        {
            "id": r.id,
            "provider_key": r.provider_key,
            "category": r.category,
            "action": r.action,
            "status": r.status,
            "records_fetched": r.records_fetched,
            "records_saved": r.records_saved,
            "duplicates_skipped": r.duplicates_skipped,
            "message": r.message,
            "synced_at": r.synced_at.isoformat(),
        }
        for r in rows
    ]


@router.post("/{provider_key}/test")
def test_provider(
    provider_key: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
):
    try:
        row = test_integration_provider(db, provider_key, user_id=current_user.id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    return {
        "provider_key": row.provider_key,
        "status": row.status,
        "message": row.message,
        "synced_at": row.synced_at.isoformat(),
    }


@router.post("/{provider_key}/sync")
def sync_provider(
    provider_key: str,
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
):
    try:
        row = sync_integration_provider(db, provider_key, region_id=region_id, user_id=current_user.id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    return {
        "provider_key": row.provider_key,
        "status": row.status,
        "records_fetched": row.records_fetched,
        "records_saved": row.records_saved,
        "duplicates_skipped": row.duplicates_skipped,
        "message": row.message,
        "synced_at": row.synced_at.isoformat(),
    }


@router.post("/import/water-quality-csv")
async def import_water_quality_csv(
    region_id: int = Form(...),
    source_label: str = Form(default="Imported Laboratory / CPCB CSV"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher", "field_operator")),
):
    region = db.query(RegionAOI).filter(RegionAOI.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found.")

    raw = (await file.read()).decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(raw))
    imported = 0
    skipped = 0

    for row in reader:
        station = (row.get("station_name") or row.get("station") or "").strip()
        if not station:
            skipped += 1
            continue
        date_str = (row.get("sampled_at") or row.get("date") or "").strip()
        try:
            sampled_at = datetime.fromisoformat(date_str.replace("Z", "+00:00")) if date_str else datetime.now(timezone.utc)
        except ValueError:
            sampled_at = datetime.now(timezone.utc)

        exists = (
            db.query(WaterQualitySample)
            .filter(
                WaterQualitySample.region_id == region.id,
                WaterQualitySample.station_name == station,
                WaterQualitySample.sampled_at == sampled_at,
            )
            .first()
        )
        if exists:
            skipped += 1
            continue

        def _f(keys):
            for k in keys:
                if row.get(k) not in (None, ""):
                    try:
                        return float(row[k])
                    except ValueError:
                        return None
            return None

        db.add(
            WaterQualitySample(
                region_id=region.id,
                station_name=station,
                latitude=_f(["latitude", "lat"]) or region.center_lat,
                longitude=_f(["longitude", "lon"]) or region.center_lon,
                sampled_at=sampled_at,
                ph=_f(["ph", "pH"]),
                dissolved_oxygen_mg_l=_f(["do", "dissolved_oxygen_mg_l", "DO"]),
                bod_mg_l=_f(["bod", "bod_mg_l", "BOD"]),
                cod_mg_l=_f(["cod", "cod_mg_l", "COD"]),
                tss_mg_l=_f(["tss", "tss_mg_l", "TSS"]),
                turbidity_ntu=_f(["turbidity", "turbidity_ntu"]),
                lab_source=source_label,
                data_classification="OBSERVED",
                recorded_by_id=current_user.id,
            )
        )
        imported += 1

    db.add(
        IntegrationSyncLog(
            provider_key="field_lab_importer",
            category="External Integrations",
            action="import",
            status="CONNECTED",
            records_fetched=imported + skipped,
            records_saved=imported,
            duplicates_skipped=skipped,
            message=f"Water Quality CSV import: {imported} saved, {skipped} skipped.",
            metadata_json={"filename": file.filename},
            triggered_by_id=current_user.id,
        )
    )
    db.commit()
    return {"imported": imported, "skipped": skipped, "filename": file.filename}


@router.post("/import/ground-truth-csv")
async def import_ground_truth_csv(
    region_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher", "field_operator")),
):
    region = db.query(RegionAOI).filter(RegionAOI.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found.")

    raw = (await file.read()).decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(raw))
    imported = 0
    skipped = 0

    for row in reader:
        try:
            lat = float(row.get("latitude") or row.get("lat") or 0)
            lon = float(row.get("longitude") or row.get("lon") or 0)
        except ValueError:
            skipped += 1
            continue
        if lat == 0 and lon == 0:
            skipped += 1
            continue

        date_str = (row.get("observed_at") or row.get("date") or "").strip()
        try:
            obs_dt = datetime.fromisoformat(date_str.replace("Z", "+00:00")) if date_str else datetime.now(timezone.utc)
        except ValueError:
            obs_dt = datetime.now(timezone.utc)

        def _f(key):
            v = row.get(key)
            if v in (None, ""):
                return None
            try:
                return float(v)
            except ValueError:
                return None

        dec = (row.get("verification_decision") or "confirmed_hyacinth").strip()
        if dec not in ("confirmed_hyacinth", "rejected_false_positive", "uncertain"):
            dec = "uncertain"

        db.add(
            GroundTruthRecord(
                region_id=region.id,
                operator_id=current_user.id,
                latitude=lat,
                longitude=lon,
                geometry={"type": "Point", "coordinates": [lon, lat]},
                observed_at=obs_dt,
                plant_species=(row.get("plant_species") or "Eichhornia crassipes").strip(),
                coverage_percent=_f("coverage_percent") or 50.0,
                quadrat_area_m2=_f("quadrat_area_m2") or 1.0,
                fresh_biomass_kg=_f("fresh_biomass_kg"),
                moisture_percent=_f("moisture_percent"),
                ts_percent=_f("ts_percent"),
                vs_percent_of_ts=_f("vs_percent_of_ts"),
                verification_decision=dec,
                notes=(row.get("notes") or "CSV import").strip(),
            )
        )
        imported += 1

    db.add(
        IntegrationSyncLog(
            provider_key="field_lab_importer",
            category="External Integrations",
            action="import",
            status="CONNECTED",
            records_fetched=imported + skipped,
            records_saved=imported,
            duplicates_skipped=skipped,
            message=f"Ground Truth CSV import: {imported} saved, {skipped} skipped.",
            metadata_json={"filename": file.filename},
            triggered_by_id=current_user.id,
        )
    )
    db.commit()
    return {"imported": imported, "skipped": skipped, "filename": file.filename}

