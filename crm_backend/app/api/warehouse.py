from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.models import Warehouse
from app.schemas import WarehouseCreate, WarehouseUpdate, WarehouseResponse

router = APIRouter(prefix="/api/warehouses", tags=["Warehouses"])


def get_wh_or_404(wh_id: str, db: Session) -> Warehouse:
    wh = db.query(Warehouse).filter(Warehouse.id == wh_id).first()
    if not wh:
        raise HTTPException(404, f"Warehouse '{wh_id}' not found")
    return wh


def _validate_parent(parent_id: str, company: str, db: Session):
    parent = get_wh_or_404(parent_id, db)
    if not parent.is_group:
        raise HTTPException(400, f"Parent warehouse '{parent.warehouse_name}' is not a group warehouse")
    if parent.company != company:
        raise HTTPException(400, "Parent warehouse belongs to a different company")
    return parent


@router.post("", response_model=WarehouseResponse, status_code=201)
@router.post("/", response_model=WarehouseResponse, status_code=201)
def create_warehouse(
    payload: WarehouseCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Warehouse", "create")
    if payload.parent_warehouse:
        _validate_parent(payload.parent_warehouse, payload.company, db)
    else:
        if not payload.is_group:
            raise HTTPException(400, "Root warehouse must be a group")

    existing = db.query(Warehouse).filter(
        Warehouse.warehouse_name == payload.warehouse_name,
        Warehouse.company        == payload.company,
    ).first()
    if existing:
        raise HTTPException(400, f"Warehouse '{payload.warehouse_name}' already exists for this company")

    wh = Warehouse(**payload.model_dump())
    db.add(wh)
    db.commit()
    db.refresh(wh)
    return wh


@router.get("", response_model=List[WarehouseResponse])
@router.get("/", response_model=List[WarehouseResponse])
def list_warehouses(
    company:        Optional[str]  = Query(None),
    is_group:       Optional[bool] = Query(None),
    disabled:       Optional[bool] = Query(None),
    warehouse_type: Optional[str]  = Query(None),
    search:         Optional[str]  = Query(None),
    skip:  int = Query(0,   ge=0),
    limit: int = Query(200, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Warehouse", "read")
    q = db.query(Warehouse)
    q = filter_query_by_owner(db, current_user, "Warehouse", q, Warehouse)
    if company:              q = q.filter(Warehouse.company        == company)
    if is_group is not None: q = q.filter(Warehouse.is_group       == is_group)
    if disabled is not None: q = q.filter(Warehouse.disabled       == disabled)
    if warehouse_type:       q = q.filter(Warehouse.warehouse_type == warehouse_type)
    if search:               q = q.filter(Warehouse.warehouse_name.ilike(f"%{search}%"))
    return q.order_by(Warehouse.warehouse_name).offset(skip).limit(limit).all()


@router.get("/{wh_id}", response_model=WarehouseResponse)
def get_warehouse(
    wh_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    wh = get_wh_or_404(wh_id, db)
    check_doc_permission(db, current_user, "Warehouse", "read", record=wh)
    return wh


@router.put("/{wh_id}", response_model=WarehouseResponse)
def update_warehouse(
    wh_id: str,
    payload: WarehouseUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    wh = get_wh_or_404(wh_id, db)
    check_doc_permission(db, current_user, "Warehouse", "write", record=wh)

    if payload.parent_warehouse and payload.parent_warehouse != wh.parent_warehouse:
        if payload.parent_warehouse == wh_id:
            raise HTTPException(400, "Warehouse cannot be its own parent")
        _validate_parent(payload.parent_warehouse, wh.company, db)

    if payload.is_group is False and wh.is_group:
        has_children = db.query(Warehouse).filter(Warehouse.parent_warehouse == wh_id).first()
        if has_children:
            raise HTTPException(400, "Cannot convert to ledger — child warehouses exist")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(wh, field, value)

    db.commit()
    db.refresh(wh)
    return wh


@router.delete("/{wh_id}", status_code=204)
def delete_warehouse(
    wh_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    wh = get_wh_or_404(wh_id, db)
    check_doc_permission(db, current_user, "Warehouse", "delete", record=wh)
    if not wh.parent_warehouse:
        raise HTTPException(400, "Root warehouse cannot be deleted")
    has_children = db.query(Warehouse).filter(Warehouse.parent_warehouse == wh_id).first()
    if has_children:
        raise HTTPException(400, "Cannot delete — child warehouses exist")
    db.delete(wh)
    db.commit()

