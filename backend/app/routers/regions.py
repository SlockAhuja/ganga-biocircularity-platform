import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from shapely.geometry import shape
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import RegionAOI, User
from app.schemas.schemas import RegionCreate, RegionOut, RegionUpdate
from app.services.seed import compute_geojson_area_ha_and_center

router = APIRouter(prefix="/regions", tags=["Ganga Regions & AOIs"])


@router.get("", response_model=List[RegionOut])
def list_regions(
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    return db.query(RegionAOI).order_by(RegionAOI.is_default.desc(), RegionAOI.id.asc()).all()


@router.post("", response_model=RegionOut, status_code=status.HTTP_201_CREATED)
def create_region(
    payload: RegionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
):
    try:
        geom = shape(payload.geometry)
        if geom.is_empty or geom.geom_type not in ("Polygon", "MultiPolygon"):
            raise ValueError("AOI geometry must be a valid non-empty GeoJSON Polygon or MultiPolygon.")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid AOI geometry: {exc}")

    area_ha, clat, clon = compute_geojson_area_ha_and_center(payload.geometry)
    if area_ha <= 0 or area_ha > 250000:
        raise HTTPException(status_code=400, detail="AOI area must be between 0.01 ha and 250,000 ha.")

    base_slug = re.sub(r"[^a-z0-9]+", "-", payload.name.lower()).strip("-") or "custom-aoi"
    slug = base_slug
    idx = 1
    while db.query(RegionAOI).filter(RegionAOI.slug == slug).first():
        idx += 1
        slug = f"{base_slug}-{idx}"

    region = RegionAOI(
        name=payload.name,
        slug=slug,
        reach_label=payload.reach_label,
        description=payload.description,
        geometry=payload.geometry,
        area_ha=area_ha,
        center_lat=clat,
        center_lon=clon,
        is_default=False,
        created_by_id=current_user.id,
    )
    db.add(region)
    db.commit()
    db.refresh(region)
    return region


@router.put("/{region_id}", response_model=RegionOut)
def update_region(
    region_id: int,
    payload: RegionUpdate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_roles("admin", "researcher")),
):
    region = db.query(RegionAOI).filter(RegionAOI.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found.")
    if payload.name is not None:
        region.name = payload.name
    if payload.reach_label is not None:
        region.reach_label = payload.reach_label
    if payload.description is not None:
        region.description = payload.description
    if payload.geometry is not None:
        try:
            geom = shape(payload.geometry)
            if geom.is_empty or geom.geom_type not in ("Polygon", "MultiPolygon"):
                raise ValueError("Invalid Polygon/MultiPolygon.")
            area_ha, clat, clon = compute_geojson_area_ha_and_center(payload.geometry)
            region.geometry = payload.geometry
            region.area_ha = area_ha
            region.center_lat = clat
            region.center_lon = clon
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Invalid AOI geometry: {exc}")
    db.commit()
    db.refresh(region)
    return region


@router.delete("/{region_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_region(
    region_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(require_roles("admin", "researcher")),
):
    region = db.query(RegionAOI).filter(RegionAOI.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found.")
    if region.is_default:
        raise HTTPException(status_code=400, detail="Default Ganga reference reaches cannot be deleted.")
    db.delete(region)
    db.commit()

