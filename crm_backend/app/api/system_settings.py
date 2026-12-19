from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db
from app.api.auth import get_current_user
from app.permissions import is_admin_user, resolve_user_effective_roles

def _require_admin(db: Session, current_user: dict):
    email = current_user.get("email") or current_user.get("sub")
    roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=email,
        jwt_roles=current_user.get("roles"),
    )
    if not is_admin_user(roles):
        raise HTTPException(status_code=403, detail="Not enough permissions")

router = APIRouter(tags=["System Settings"])

@router.get("/api/system-settings", response_model=schemas.SystemSettingsResponse)
def get_system_settings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    _require_admin(db, current_user)
    
    settings = db.query(models.SystemSettings).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Settings not found")
    return settings

@router.post("/api/system-settings", response_model=schemas.SystemSettingsResponse)
def update_system_settings(
    settings_in: schemas.SystemSettingsCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    _require_admin(db, current_user)
    
    settings = db.query(models.SystemSettings).first()
    if settings:
        settings_data = settings_in.model_dump(exclude_unset=True) if hasattr(settings_in, "model_dump") else settings_in.dict(exclude_unset=True)
        for key, value in settings_data.items():
            setattr(settings, key, value)
    else:
        # Use dict() for compatibility with older pydantic if model_dump is not available
        settings_data = settings_in.dict() if hasattr(settings_in, "dict") else settings_in.model_dump()
        settings = models.SystemSettings(**settings_data)
        db.add(settings)
    
    db.commit()
    db.refresh(settings)
    return settings