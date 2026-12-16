from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import models, schemas
from app.auth import get_current_user
from app.database import get_db
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/brands", tags=["Brands"])


def _get_brand_or_404(brand_id: int, db: Session, company_id: Optional[str] = None) -> models.Brand:
    q = db.query(models.Brand).filter(models.Brand.id == brand_id)
    if company_id:
        q = q.filter(models.Brand.company_id == company_id)
    brand = q.first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    return brand


@router.post("/", response_model=schemas.BrandResponse, status_code=201)
@router.post("", response_model=schemas.BrandResponse, status_code=201)
def create_brand(
    payload: schemas.BrandCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Brand", "create")

    brand_name = (payload.brand_name or "").strip()
    if not brand_name:
        raise HTTPException(status_code=400, detail="Brand Name is required")

    brand = models.Brand(
        brand_name=brand_name,
        description=payload.description,
        company_id=current_user.get("company_id"),
        user_id=current_user.get("email"),
        custom_fields=payload.custom_fields or {},
    )

    for idx, row in enumerate(payload.brand_defaults, start=1):
        row_data = row.model_dump()
        row_data["idx"] = row.idx or idx
        brand.brand_defaults.append(models.BrandDefault(**row_data))

    try:
        db.add(brand)
        db.commit()
        db.refresh(brand)
        return brand
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Brand '{brand_name}' already exists.")


@router.get("/", response_model=List[schemas.BrandResponse])
@router.get("", response_model=List[schemas.BrandResponse])
def list_brands(
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(200, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Brand", "read")
    q = db.query(models.Brand)
    company_id = current_user.get("company_id")
    if company_id:
        q = q.filter(models.Brand.company_id == company_id)
    q = filter_query_by_owner(db, current_user, "Brand", q, models.Brand)
    if search:
        q = q.filter(models.Brand.brand_name.ilike(f"%{search}%"))
    return q.order_by(models.Brand.brand_name.asc()).offset(skip).limit(limit).all()


@router.get("/{brand_id}", response_model=schemas.BrandResponse)
def get_brand(
    brand_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    brand = _get_brand_or_404(brand_id, db, current_user.get("company_id"))
    check_doc_permission(db, current_user, "Brand", "read", record=brand)
    return brand


@router.put("/{brand_id}", response_model=schemas.BrandResponse)
def update_brand(
    brand_id: int,
    payload: schemas.BrandUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    brand = _get_brand_or_404(brand_id, db, current_user.get("company_id"))
    check_doc_permission(db, current_user, "Brand", "write", record=brand)

    if payload.brand_name is not None:
        trimmed = payload.brand_name.strip()
        if not trimmed:
            raise HTTPException(status_code=400, detail="Brand Name cannot be empty")
        brand.brand_name = trimmed
    if payload.description is not None:
        brand.description = payload.description
    if payload.custom_fields is not None:
        brand.custom_fields = payload.custom_fields

    if payload.brand_defaults is not None:
        brand.brand_defaults.clear()
        for idx, row in enumerate(payload.brand_defaults, start=1):
            row_data = row.model_dump()
            row_data["idx"] = row.idx or idx
            brand.brand_defaults.append(models.BrandDefault(**row_data))

    try:
        db.commit()
        db.refresh(brand)
        return brand
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A Brand with this name already exists.")


@router.delete("/{brand_id}", status_code=204)
def delete_brand(
    brand_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    brand = _get_brand_or_404(brand_id, db, current_user.get("company_id"))
    check_doc_permission(db, current_user, "Brand", "delete", record=brand)
    db.delete(brand)
    db.commit()
    return None
