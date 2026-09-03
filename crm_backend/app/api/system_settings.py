from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db
from app.api.auth import get_current_user
from app.utils import ADMIN_ROLES

router = APIRouter(tags=["System Settings"])

@router.get("/api/system-settings", response_model=schemas.SystemSettingsResponse)
def get_system_settings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    role = current_user.get("role")
    if role not in ADMIN_ROLES and role != "admins":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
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
    role = current_user.get("role")
    if role not in ADMIN_ROLES and role != "admins":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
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