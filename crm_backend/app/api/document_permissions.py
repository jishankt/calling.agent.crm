from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter()

@router.get("/api/document-permissions/{doc_type}/{doc_id}", response_model=List[schemas.DocumentPermissionResponse])
async def get_document_permissions(
    doc_type: str,
    doc_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    permissions = db.query(models.DocumentPermission).filter(
        models.DocumentPermission.doc_type == doc_type,
        models.DocumentPermission.doc_id == doc_id
    ).all()
    return permissions

@router.post("/api/document-permissions/{doc_type}/{doc_id}", response_model=schemas.DocumentPermissionResponse)
async def create_document_permission(
    doc_type: str,
    doc_id: str,
    perm_data: schemas.DocumentPermissionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check if permission already exists
    existing = db.query(models.DocumentPermission).filter(
        models.DocumentPermission.doc_type == doc_type,
        models.DocumentPermission.doc_id == doc_id,
        models.DocumentPermission.user_id == perm_data.user_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Permission already exists for this user")

    new_perm = models.DocumentPermission(
        doc_type=doc_type,
        doc_id=doc_id,
        user_id=perm_data.user_id,
        user_email=perm_data.user_email,
        can_read=perm_data.can_read,
        can_write=perm_data.can_write,
        can_submit=perm_data.can_submit,
        can_share=perm_data.can_share
    )
    db.add(new_perm)
    db.commit()
    db.refresh(new_perm)
    return new_perm

@router.put("/api/document-permissions/{doc_type}/{doc_id}/{permission_id}", response_model=schemas.DocumentPermissionResponse)
async def update_document_permission(
    doc_type: str,
    doc_id: str,
    permission_id: int,
    perm_data: schemas.DocumentPermissionUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    perm = db.query(models.DocumentPermission).filter(
        models.DocumentPermission.id == permission_id,
        models.DocumentPermission.doc_type == doc_type,
        models.DocumentPermission.doc_id == doc_id
    ).first()
    
    if not perm:
        raise HTTPException(status_code=404, detail="Permission not found")

    if perm_data.can_read is not None: perm.can_read = perm_data.can_read
    if perm_data.can_write is not None: perm.can_write = perm_data.can_write
    if perm_data.can_submit is not None: perm.can_submit = perm_data.can_submit
    if perm_data.can_share is not None: perm.can_share = perm_data.can_share

    db.commit()
    db.refresh(perm)
    return perm

@router.delete("/api/document-permissions/{doc_type}/{doc_id}/{permission_id}")
async def delete_document_permission(
    doc_type: str,
    doc_id: str,
    permission_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    perm = db.query(models.DocumentPermission).filter(
        models.DocumentPermission.id == permission_id,
        models.DocumentPermission.doc_type == doc_type,
        models.DocumentPermission.doc_id == doc_id
    ).first()
    
    if not perm:
        raise HTTPException(status_code=404, detail="Permission not found")

    db.delete(perm)
    db.commit()
    return {"message": "Permission deleted successfully"}
