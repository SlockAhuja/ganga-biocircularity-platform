from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import VALID_ROLES, get_current_user, require_roles
from app.models.entities import AnalysisJob, User
from app.schemas.schemas import AnalysisJobOut, UserAdminUpdate, UserOut
from app.services.satellite.registry import list_provider_statuses

router = APIRouter(prefix="/admin", tags=["Administration"])


@router.get("/users", response_model=List[UserOut])
def list_users(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    return db.query(User).order_by(User.id.asc()).all()


@router.patch("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    payload: UserAdminUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    if payload.role is not None:
        if payload.role not in VALID_ROLES:
            raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of {VALID_ROLES}")
        user.role = payload.role
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.organization is not None:
        user.organization = payload.organization
    db.commit()
    db.refresh(user)
    return user


@router.get("/providers")
def get_providers_status(_user: User = Depends(get_current_user)):
    return {"providers": list_provider_statuses()}


@router.get("/jobs", response_model=List[AnalysisJobOut])
def list_all_jobs(
    limit: int = 30,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    return db.query(AnalysisJob).order_by(AnalysisJob.created_at.desc()).limit(limit).all()

