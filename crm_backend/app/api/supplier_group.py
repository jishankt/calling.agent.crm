from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.permissions import has_permission
from app.auth import get_current_user
from app import models
from app import schemas

router = APIRouter(prefix="/api/supplier-groups", tags=["Procurement Category Controls"])

@router.post("", response_model=schemas.SupplierGroupResponseSchema, status_code=status.HTTP_201_CREATED)
def create_supplier_group(
    payload: schemas.SupplierGroupCreateSchema,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Supplier", "create"):
        raise HTTPException(status_code=403, detail="Insufficient execution permissions to create Supplier Group records.")

    # Collision Prevention Check
    duplicate = db.query(models.SupplierGroup).filter(
        models.SupplierGroup.supplier_group_name == payload.supplier_group_name.strip()
    ).first()
    
    if duplicate:
        raise HTTPException(status_code=400, detail="Supplier Group variant name already exists.")

    db_group = models.SupplierGroup(
        supplier_group_name=payload.supplier_group_name.strip(),
        parent_supplier_group=payload.parent_supplier_group.strip() if payload.parent_supplier_group else None,
        is_group=payload.is_group,
        default_payment_terms=payload.default_payment_terms.strip() if payload.default_payment_terms else None,
        custom_fields=payload.custom_fields or {}
    )
    
    db.add(db_group)
    db.commit()
    db.refresh(db_group)
    return db_group


@router.put("/{group_id}", response_model=schemas.SupplierGroupResponseSchema)
def update_supplier_group(
    group_id: int,
    payload: schemas.SupplierGroupUpdateSchema,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Supplier", "write"):
        raise HTTPException(status_code=403, detail="Write privileges refused for current context.")

    db_group = db.query(models.SupplierGroup).filter(models.SupplierGroup.id == group_id).first()
    if not db_group:
        raise HTTPException(status_code=404, detail="The requested supplier group details record could not be found.")

    if payload.supplier_group_name is not None:
        db_group.supplier_group_name = payload.supplier_group_name.strip()
    if payload.parent_supplier_group is not None:
        db_group.parent_supplier_group = payload.parent_supplier_group.strip() if payload.parent_supplier_group else None
    if payload.is_group is not None:
        db_group.is_group = payload.is_group
    if payload.default_payment_terms is not None:
        db_group.default_payment_terms = payload.default_payment_terms.strip() if payload.default_payment_terms else None
    if payload.custom_fields is not None:
        db_group.custom_fields = payload.custom_fields

    db.commit()
    db.refresh(db_group)
    return db_group


@router.get("", response_model=schemas.SupplierGroupListResponseSchema)
def list_supplier_groups(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=200),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Supplier", "read"):
        raise HTTPException(status_code=403, detail="Read privileges refused for current context.")

    total = db.query(models.SupplierGroup).count()
    records = db.query(models.SupplierGroup).offset(skip).limit(limit).all()
    
    return {"total_records": total, "data": records}


@router.get("/{group_id}", response_model=schemas.SupplierGroupResponseSchema)
def get_supplier_group(
    group_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Supplier", "read"):
        raise HTTPException(status_code=403, detail="Read privileges refused for current context.")

    db_group = db.query(models.SupplierGroup).filter(models.SupplierGroup.id == group_id).first()
    if not db_group:
        raise HTTPException(status_code=404, detail="The requested supplier group details record could not be found.")

    return db_group