from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, models
from app.auth import get_current_user
from app.permissions import has_permission

router = APIRouter()

@router.post("/api/user-area-mapping")
def create_user_area_mapping(
    data: schemas.UserAreaMappingCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Only superadmins/admins should manage this, depending on your RBAC.
    if not has_permission(db, current_user["role"], "Territory", "create"):
        raise HTTPException(403, "No permission to create area mappings")
        
    created_count = 0
    for uid in data.user_ids:
        # Note: Since territories is now a list, checking for exact duplicates is complex.
        # We will just save the new mapping.
        existing = None
        
        if not existing:
            mapping = models.UserAreaMapping(
                user_id=uid,
                region=data.region,
                countries=data.countries,
                territories=data.territories
            )
            db.add(mapping)
            created_count += 1
            
    db.commit()
    return {"success": True, "message": f"Added {created_count} new mappings.", "created": created_count}

@router.get("/api/user-area-mapping", response_model=list[schemas.UserAreaMappingResponse])
def get_user_area_mappings(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Territory", "read"):
        raise HTTPException(403, "No permission to view area mappings")
        
    mappings = db.query(models.UserAreaMapping).all()
    return mappings

@router.delete("/api/user-area-mapping/{mapping_id}")
def delete_user_area_mapping(
    mapping_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Territory", "delete"):
        raise HTTPException(403, "No permission to delete area mappings")
        
    mapping = db.query(models.UserAreaMapping).filter(models.UserAreaMapping.id == mapping_id).first()
    if not mapping:
        raise HTTPException(404, "Mapping not found")
        
    db.delete(mapping)
    db.commit()
    return {"success": True, "message": "Mapping deleted successfully"}

# ============================================================
# LEAD SETTINGS (Manual Status Change Toggle, etc.)
# ============================================================

@router.get("/api/lead-settings", response_model=schemas.LeadSettingsResponse)
def get_lead_settings(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    settings = db.query(models.LeadSettings).filter(models.LeadSettings.id == 1).first()
    if not settings:
        settings = models.LeadSettings(id=1, allow_manual_status_change=True)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@router.post("/api/lead-settings", response_model=schemas.LeadSettingsResponse)
def update_lead_settings(
    data: schemas.LeadSettingsBase,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_role = current_user.get("role", "")
    if user_role not in ["System Manager", "Administrator"]:
        if not has_permission(db, user_role, "Lead", "write"):
            raise HTTPException(403, "No permission to update lead settings")

    settings = db.query(models.LeadSettings).filter(models.LeadSettings.id == 1).first()
    if not settings:
        settings = models.LeadSettings(id=1, allow_manual_status_change=data.allow_manual_status_change)
        db.add(settings)
    else:
        settings.allow_manual_status_change = data.allow_manual_status_change
    db.commit()
    db.refresh(settings)
    return settings