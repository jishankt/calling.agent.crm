from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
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

    active_schema = getattr(db, "active_schema", "public")
    if active_schema == "public":
        raise HTTPException(400, "Tenant company context is required to create area mappings")

    unique_user_ids = list(dict.fromkeys(data.user_ids or []))
    if not unique_user_ids:
        raise HTTPException(400, "At least one user_id is required")

    tenant_users = db.query(models.User.id).filter(models.User.id.in_(unique_user_ids)).all()
    valid_user_ids = {row[0] for row in tenant_users}
    if len(valid_user_ids) != len(unique_user_ids):
        raise HTTPException(400, "One or more selected users are invalid for this company")

    norm_region = (data.region or "").strip().lower()
    norm_countries = sorted({str(c).strip().lower() for c in (data.countries or []) if str(c).strip()})
    norm_territories = sorted({str(t).strip().lower() for t in (data.territories or []) if str(t).strip()})

    existing_rows = db.query(models.UserAreaMapping).filter(
        models.UserAreaMapping.user_id.in_(unique_user_ids)
    ).all()
    existing_keys = {
        (
            row.user_id,
            (row.region or "").strip().lower(),
            tuple(sorted({str(c).strip().lower() for c in (row.countries or []) if str(c).strip()})),
            tuple(sorted({str(t).strip().lower() for t in (row.territories or []) if str(t).strip()})),
        )
        for row in existing_rows
    }

    created_count = 0
    for uid in unique_user_ids:
        key = (uid, norm_region, tuple(norm_countries), tuple(norm_territories))
        if key in existing_keys:
            continue
        mapping = models.UserAreaMapping(
            user_id=uid,
            region=data.region,
            countries=data.countries,
            territories=data.territories
        )
        db.add(mapping)
        existing_keys.add(key)
        created_count += 1

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(400, "Invalid user or mapping data for this company")
    return {"success": True, "message": f"Added {created_count} new mappings.", "created": created_count}

@router.get("/api/user-area-mapping", response_model=list[schemas.UserAreaMappingResponse])
def get_user_area_mappings(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Territory", "read"):
        raise HTTPException(403, "No permission to view area mappings")

    if getattr(db, "active_schema", "public") == "public":
        return []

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

    if getattr(db, "active_schema", "public") == "public":
        raise HTTPException(404, "Mapping not found")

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