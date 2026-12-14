from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.entities import HarvestingPlan, RegionAOI, User
from app.schemas.schemas import HarvestingPlanCreate, HarvestingPlanOut, HarvestingPlanUpdate

router = APIRouter(prefix="/harvesting", tags=["Harvesting Management"])


@router.get("/plans", response_model=List[HarvestingPlanOut])
def list_harvesting_plans(
    region_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    q = db.query(HarvestingPlan)
    if region_id is not None:
        q = q.filter(HarvestingPlan.region_id == region_id)
    return q.order_by(HarvestingPlan.created_at.desc()).all()


@router.post("/plans", response_model=HarvestingPlanOut, status_code=status.HTTP_201_CREATED)
def create_harvesting_plan(
    payload: HarvestingPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher", "field_operator")),
):
    region = db.query(RegionAOI).filter(RegionAOI.id == payload.region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region AOI not found.")

    plan = HarvestingPlan(
        region_id=payload.region_id,
        detection_run_id=payload.detection_run_id,
        plan_name=payload.plan_name,
        target_patch_ids_json=payload.target_patch_ids,
        estimated_area_ha=payload.estimated_area_ha,
        estimated_recoverable_t=payload.estimated_recoverable_t,
        actual_harvested_t=payload.actual_harvested_t,
        priority_level=payload.priority_level,
        equipment_assigned=payload.equipment_assigned,
        labor_assigned=payload.labor_assigned,
        removal_efficiency_pct=payload.removal_efficiency_pct,
        access_notes=payload.access_notes,
        safety_status=payload.safety_status,
        status=payload.status,
        created_by_id=current_user.id,
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


@router.patch("/plans/{plan_id}", response_model=HarvestingPlanOut)
def update_harvesting_plan(
    plan_id: int,
    payload: HarvestingPlanUpdate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_roles("admin", "researcher", "field_operator")),
):
    plan = db.query(HarvestingPlan).filter(HarvestingPlan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Harvesting plan not found.")
    if payload.actual_harvested_t is not None:
        plan.actual_harvested_t = payload.actual_harvested_t
    if payload.safety_status is not None:
        plan.safety_status = payload.safety_status
    if payload.status is not None:
        plan.status = payload.status
    if payload.access_notes is not None:
        plan.access_notes = payload.access_notes
    db.commit()
    db.refresh(plan)
    return plan

