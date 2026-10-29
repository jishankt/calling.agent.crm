from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/api")

# --- User Section Permissions ---

@router.get("/users/{user_id}/section-permissions", response_model=List[schemas.UserSectionPermissionResponse])
async def get_user_section_permissions(
    user_id: int,
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    perms = db.query(models.UserSectionPermission).filter(
        models.UserSectionPermission.user_id == user_id,
        models.UserSectionPermission.doctype == doctype
    ).all()
    return perms

@router.put("/users/{user_id}/section-permissions", response_model=List[schemas.UserSectionPermissionResponse])
async def update_user_section_permissions(
    user_id: int,
    request: schemas.BulkUserSectionPermissionRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check if user exists
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    doctype = request.doctype

    # Update or Create permissions
    result = []
    for perm_data in request.permissions:
        perm = db.query(models.UserSectionPermission).filter(
            models.UserSectionPermission.user_id == user_id,
            models.UserSectionPermission.doctype == doctype,
            models.UserSectionPermission.section == perm_data.section
        ).first()

        if perm:
            perm.can_view = perm_data.can_view
            perm.can_edit = perm_data.can_edit
        else:
            perm = models.UserSectionPermission(
                user_id=user_id,
                doctype=doctype,
                section=perm_data.section,
                can_view=perm_data.can_view,
                can_edit=perm_data.can_edit
            )
            db.add(perm)
        
        result.append(perm)
    
    db.commit()
    return result

# --- Current User Permissions ---

@router.get("/users/me/field-permissions", response_model=dict)
async def get_my_field_permissions(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("user_id")
    
    # Get permissions for the user
    perms = db.query(models.UserFieldPermission).filter(
        models.UserFieldPermission.user_id == user_id,
        models.UserFieldPermission.doctype == doctype
    ).all()
    
    # Format response as a dict: { "first_name": { "can_view": True, "can_edit": True } }
    formatted = {}
    for p in perms:
        formatted[p.field_name] = {"can_view": not p.is_hidden, "can_edit": not p.is_hidden}
        
    return formatted

# --- User Field Permissions ---

@router.get("/users/{user_id}/field-permissions", response_model=List[schemas.UserFieldPermissionResponse])
async def get_user_field_permissions(
    user_id: int,
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    perms = db.query(models.UserFieldPermission).filter(
        models.UserFieldPermission.user_id == user_id,
        models.UserFieldPermission.doctype == doctype
    ).all()
    return perms

@router.put("/users/{user_id}/field-permissions", response_model=List[schemas.UserFieldPermissionResponse])
async def update_user_field_permissions(
    user_id: int,
    request: schemas.BulkUserFieldPermissionRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Delete existing
    db.query(models.UserFieldPermission).filter(
        models.UserFieldPermission.user_id == user_id,
        models.UserFieldPermission.doctype == request.doctype
    ).delete()
    
    # Insert new
    result = []
    for p in request.permissions:
        perm = models.UserFieldPermission(
            user_id=user_id,
            doctype=request.doctype,
            field_name=p.field_name,
            is_hidden=p.is_hidden
        )
        db.add(perm)
        result.append(perm)
    
    db.commit()
    return result

# --- Role Field Permissions ---

@router.get("/roles/{role_name}/field-permissions", response_model=List[schemas.RoleFieldPermissionResponse])
async def get_role_field_permissions(
    role_name: str,
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    perms = db.query(models.RoleFieldPermission).filter(
        models.RoleFieldPermission.role_name == role_name,
        models.RoleFieldPermission.doctype == doctype
    ).all()
    return perms

@router.put("/roles/{role_name}/field-permissions", response_model=List[schemas.RoleFieldPermissionResponse])
async def update_role_field_permissions(
    role_name: str,
    request: schemas.BulkRoleFieldPermissionRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    doctype = request.doctype

    result = []
    for perm_data in request.permissions:
        perm = db.query(models.RoleFieldPermission).filter(
            models.RoleFieldPermission.role_name == role_name,
            models.RoleFieldPermission.doctype == doctype,
            models.RoleFieldPermission.field_name == perm_data.field_name
        ).first()

        if perm:
            perm.can_view = perm_data.can_view
            perm.can_edit = perm_data.can_edit
        else:
            perm = models.RoleFieldPermission(
                role_name=role_name,
                doctype=doctype,
                field_name=perm_data.field_name,
                can_view=perm_data.can_view,
                can_edit=perm_data.can_edit
            )
            db.add(perm)
        
        result.append(perm)
    
    db.commit()
    return result
