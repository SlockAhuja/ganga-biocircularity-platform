from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import RegionAOI, SatelliteScene, User
from app.schemas.schemas import SatelliteSceneOut, SceneSearchRequest
from app.services.detection.spectral_engine import _save_rgb_png
from app.services.satellite.registry import get_satellite_provider, list_provider_statuses

router = APIRouter(prefix="/satellite", tags=["Satellite Explorer"])


@router.get("/providers")
def provider_statuses(_user: User = Depends(get_current_user)):
    return {"providers": list_provider_statuses()}


@router.post("/scenes/search", response_model=List[SatelliteSceneOut])
def search_satellite_scenes(
    payload: SceneSearchRequest,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    geom = payload.geometry
    if payload.region_id is not None:
        region = db.query(RegionAOI).filter(RegionAOI.id == payload.region_id).first()
        if not region:
            raise HTTPException(status_code=404, detail="Region not found.")
        geom = region.geometry

    if not geom:
        raise HTTPException(status_code=400, detail="Either region_id or geometry must be provided.")

    try:
        provider = get_satellite_provider(payload.provider)
        discovered = provider.search_scenes(
            geometry=geom,
            start_date=payload.start_date,
            end_date=payload.end_date,
            max_cloud_cover=payload.max_cloud_cover,
            limit=payload.limit,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Satellite provider query failed: {exc}")

    saved_scenes: List[SatelliteScene] = []
    for item in discovered:
        acq_str = item.get("acquisition_date")
        acq_dt = datetime.fromisoformat(acq_str.replace("Z", "+00:00")) if acq_str else datetime.utcnow()

        existing = db.query(SatelliteScene).filter(SatelliteScene.scene_id == item["scene_id"]).first()
        if existing:
            existing.cloud_cover = item.get("cloud_cover")
            existing.assets_json = item.get("assets_json", {})
            existing.properties_json = item.get("properties_json", {})
            saved_scenes.append(existing)
        else:
            scene = SatelliteScene(
                scene_id=item["scene_id"],
                provider=item["provider"],
                collection=item["collection"],
                acquisition_date=acq_dt,
                cloud_cover=item.get("cloud_cover"),
                bbox=item.get("bbox"),
                geometry=item.get("geometry"),
                assets_json=item.get("assets_json", {}),
                properties_json=item.get("properties_json", {}),
                status=item.get("status", "available"),
            )
            db.add(scene)
            db.flush()
            saved_scenes.append(scene)

    db.commit()
    for s in saved_scenes:
        db.refresh(s)
    return saved_scenes


@router.get("/scenes", response_model=List[SatelliteSceneOut])
def list_cached_scenes(
    limit: int = Query(default=25, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    return db.query(SatelliteScene).order_by(SatelliteScene.acquisition_date.desc()).limit(limit).all()


@router.get("/scenes/{scene_db_id}", response_model=SatelliteSceneOut)
def get_scene(
    scene_db_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    scene = db.query(SatelliteScene).filter(SatelliteScene.id == scene_db_id).first()
    if not scene:
        raise HTTPException(status_code=404, detail="Satellite scene not found.")
    return scene


@router.post("/scenes/{scene_db_id}/clip-preview")
def generate_scene_clip_preview(
    scene_db_id: int,
    region_id: int = Query(...),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    scene = db.query(SatelliteScene).filter(SatelliteScene.id == scene_db_id).first()
    region = db.query(RegionAOI).filter(RegionAOI.id == region_id).first()
    if not scene or not region:
        raise HTTPException(status_code=404, detail="Scene or Region not found.")

    settings = get_settings()
    overlay_dir = settings.storage_path / "overlays"
    tag = f"preview_s{scene.id}_r{region.id}"
    tc_file = overlay_dir / f"{tag}_true_color.png"
    fc_file = overlay_dir / f"{tag}_false_color.png"

    if not (tc_file.exists() and fc_file.exists()):
        try:
            provider = get_satellite_provider(scene.provider)
            bundle = provider.fetch_clipped_bands(
                scene={
                    "scene_id": scene.scene_id,
                    "acquisition_date": scene.acquisition_date.isoformat(),
                    "cloud_cover": scene.cloud_cover,
                    "assets_json": scene.assets_json,
                    "properties_json": scene.properties_json,
                },
                aoi_geometry=region.geometry,
                max_dim=384,
            )
            _save_rgb_png(bundle.red, bundle.green, bundle.blue, bundle.valid_mask, tc_file)
            _save_rgb_png(bundle.nir, bundle.red, bundle.green, bundle.valid_mask, fc_file)
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"Failed to clip Sentinel-2 imagery: {exc}")

    return {
        "scene_id": scene.scene_id,
        "region_id": region.id,
        "true_color_url": f"/api/storage/overlays/{tc_file.name}",
        "false_color_url": f"/api/storage/overlays/{fc_file.name}",
        "bounds_wgs84": region.geometry["coordinates"][0],
        "bbox": scene.bbox,
    }

