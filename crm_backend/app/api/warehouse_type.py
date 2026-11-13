from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.models import WarehouseType
from app.schemas import WarehouseTypeCreate, WarehouseTypeUpdate, WarehouseTypeResponse

router = APIRouter(prefix="/api/warehouse-types", tags=["Warehouse Types"])


def get_wt_or_404(wt_id: str, db: Session) -> WarehouseType:
    wt = db.query(WarehouseType).filter(WarehouseType.id == wt_id).first()
    if not wt:
        raise HTTPException(404, f"Warehouse Type '{wt_id}' not found")
    return wt


@router.post("/", response_model=WarehouseTypeResponse, status_code=201)
def create_warehouse_type(
    payload: WarehouseTypeCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "WarehouseType", "create")
    existing = db.query(WarehouseType).filter(
        WarehouseType.warehouse_type_name == payload.warehouse_type_name
    ).first()
    if existing:
        raise HTTPException(400, f"Warehouse Type '{payload.warehouse_type_name}' already exists")
    wt = WarehouseType(**payload.model_dump())
    db.add(wt)
    db.commit()
    db.refresh(wt)
    return wt


@router.get("/", response_model=List[WarehouseTypeResponse])
def list_warehouse_types(
    search: Optional[str] = Query(None),
    skip:   int = Query(0,   ge=0),
    limit:  int = Query(200, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "WarehouseType", "read")
    q = db.query(WarehouseType)
    q = filter_query_by_owner(db, current_user, "WarehouseType", q, WarehouseType)
    if search:
        q = q.filter(WarehouseType.warehouse_type_name.ilike(f"%{search}%"))
    return q.order_by(WarehouseType.warehouse_type_name).offset(skip).limit(limit).all()


@router.get("/{wt_id}", response_model=WarehouseTypeResponse)
def get_warehouse_type(
    wt_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    wt = get_wt_or_404(wt_id, db)
    check_doc_permission(db, current_user, "WarehouseType", "read", record=wt)
    return wt


@router.put("/{wt_id}", response_model=WarehouseTypeResponse)
def update_warehouse_type(
    wt_id: str,
    payload: WarehouseTypeUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    wt = get_wt_or_404(wt_id, db)
    check_doc_permission(db, current_user, "WarehouseType", "write", record=wt)
    if payload.warehouse_type_name and payload.warehouse_type_name != wt.warehouse_type_name:
        conflict = db.query(WarehouseType).filter(
            WarehouseType.warehouse_type_name == payload.warehouse_type_name
        ).first()
        if conflict:
            raise HTTPException(400, f"Warehouse Type '{payload.warehouse_type_name}' already exists")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(wt, field, value)
    db.commit()
    db.refresh(wt)
    return wt


@router.delete("/{wt_id}", status_code=204)
def delete_warehouse_type(
    wt_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    wt = get_wt_or_404(wt_id, db)
    check_doc_permission(db, current_user, "WarehouseType", "delete", record=wt)
    db.delete(wt)
    db.commit()