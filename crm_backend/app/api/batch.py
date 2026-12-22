from datetime import date
from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Batch, BatchBalance, ItemMaster, User
from app.permissions import check_doc_permission, filter_query_by_owner
from app.schemas import BatchCreate, BatchResponse, BatchUpdate, BatchWarehouseBalance

router = APIRouter()


def _resolve_item_details(db: Session, item_code: str) -> tuple[Optional[str], Optional[str]]:
    item = db.query(ItemMaster).filter(ItemMaster.item_code == item_code).first()
    if not item:
        return None, None
    uom_name = None
    if getattr(item, "stock_uom", None):
        uom_name = getattr(item.stock_uom, "uom_name", None) or getattr(item.stock_uom, "name", None)
    return item.item_name, uom_name


def _serialize_batch(db: Session, batch: Batch) -> BatchResponse:
    bb_query = db.query(BatchBalance).filter(
        BatchBalance.batch_id == batch.batch_id,
        BatchBalance.item_code == batch.item_code,
    )
    if batch.company:
        bb_query = bb_query.filter(
            or_(BatchBalance.company == batch.company, BatchBalance.company.is_(None), BatchBalance.company == "")
        )
    balances = bb_query.order_by(BatchBalance.warehouse.asc()).all()
    wh_balances = [
        BatchWarehouseBalance(warehouse=b.warehouse, actual_qty=float(b.actual_qty or 0.0))
        for b in balances
    ]
    total_qty = sum(wb.actual_qty for wb in wh_balances)

    return BatchResponse(
        id=batch.id,
        batch_id=batch.batch_id,
        item_code=batch.item_code,
        item_name=batch.item_name,
        manufacturing_date=batch.manufacturing_date,
        expiry_date=batch.expiry_date,
        disabled=bool(batch.disabled),
        company=batch.company,
        supplier=batch.supplier,
        supplier_batch_no=batch.supplier_batch_no,
        stock_uom=batch.stock_uom,
        use_batchwise_valuation=bool(getattr(batch, "use_batchwise_valuation", False)),
        reference_doctype=getattr(batch, "reference_doctype", None),
        reference_name=getattr(batch, "reference_name", None),
        produced_qty=float(getattr(batch, "produced_qty", 0.0) or 0.0),
        description=batch.description,
        batch_qty=total_qty,
        warehouse_balances=wh_balances,
        created_by=batch.created_by,
        created_at=batch.created_at,
        updated_at=batch.updated_at,
    )


def _validate_dates(mfg_date: Optional[date], exp_date: Optional[date]) -> None:
    if mfg_date and exp_date and exp_date < mfg_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Expiry Date cannot be before Manufacturing Date.",
        )


@router.get("/lookup")
def lookup_batches(
    item_code: Optional[str] = Query(default=None),
    company: Optional[str] = Query(default=None),
    include_disabled: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    allowed = (
        check_doc_permission(db, current_user, "Batch", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "StockEntry", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "PurchaseReceipt", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "StockReconciliation", "read", raise_exception=False)
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="Not authorized to look up Batches")

    query = db.query(Batch)
    if not include_disabled:
        query = query.filter(Batch.disabled == False)  # noqa: E712
    if item_code:
        query = query.filter(Batch.item_code == item_code.strip())
    if company:
        query = query.filter(or_(Batch.company == company.strip(), Batch.company.is_(None), Batch.company == ""))

    rows = query.order_by(Batch.batch_id.asc()).all()
    return [
        {
            "id": r.id,
            "batch_id": r.batch_id,
            "item_code": r.item_code,
            "item_name": r.item_name,
            "expiry_date": r.expiry_date.isoformat() if r.expiry_date else None,
            "disabled": bool(r.disabled),
        }
        for r in rows
    ]


@router.get("/", response_model=List[BatchResponse])
def list_batches(
    skip: int = 0,
    limit: int = 200,
    search: Optional[str] = None,
    item_code: Optional[str] = None,
    company: Optional[str] = None,
    disabled: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = filter_query_by_owner(db.query(Batch), Batch, db, current_user, "Batch", "read")
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Batch.batch_id.ilike(term),
                Batch.item_code.ilike(term),
                Batch.item_name.ilike(term),
                Batch.supplier.ilike(term),
                Batch.supplier_batch_no.ilike(term),
            )
        )
    if item_code:
        query = query.filter(Batch.item_code == item_code.strip())
    if company:
        query = query.filter(Batch.company == company.strip())
    if disabled is not None:
        query = query.filter(Batch.disabled == disabled)

    batches = query.order_by(Batch.created_at.desc(), Batch.batch_id.asc()).offset(skip).limit(limit).all()
    return [_serialize_batch(db, b) for b in batches]


@router.post("/", response_model=BatchResponse, status_code=status.HTTP_201_CREATED)
def create_batch(
    payload: BatchCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Batch", "create")

    clean_batch_id = payload.batch_id.strip()
    clean_item_code = payload.item_code.strip()
    clean_company = payload.company.strip() if payload.company else None
    _validate_dates(payload.manufacturing_date, payload.expiry_date)

    dup_query = db.query(Batch).filter(
        func.lower(Batch.batch_id) == clean_batch_id.lower(),
        Batch.item_code == clean_item_code,
    )
    if clean_company:
        dup_query = dup_query.filter(Batch.company == clean_company)
    else:
        dup_query = dup_query.filter(or_(Batch.company.is_(None), Batch.company == ""))
    if dup_query.first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Batch '{clean_batch_id}' already exists for item '{clean_item_code}'.",
        )

    fetched_name, fetched_uom = _resolve_item_details(db, clean_item_code)
    user_email = (
        current_user.get("email") if isinstance(current_user, dict) else getattr(current_user, "email", None)
    )

    db_batch = Batch(
        id=str(uuid.uuid4()),
        batch_id=clean_batch_id,
        item_code=clean_item_code,
        item_name=(payload.item_name.strip() if payload.item_name else None) or fetched_name,
        manufacturing_date=payload.manufacturing_date,
        expiry_date=payload.expiry_date,
        disabled=bool(payload.disabled),
        company=clean_company,
        supplier=payload.supplier.strip() if payload.supplier else None,
        supplier_batch_no=payload.supplier_batch_no.strip() if payload.supplier_batch_no else None,
        stock_uom=(payload.stock_uom.strip() if payload.stock_uom else None) or fetched_uom,
        use_batchwise_valuation=bool(payload.use_batchwise_valuation),
        reference_doctype=payload.reference_doctype.strip() if payload.reference_doctype else None,
        reference_name=payload.reference_name.strip() if payload.reference_name else None,
        produced_qty=payload.produced_qty or 0.0,
        description=payload.description,
        created_by=user_email,
    )
    db.add(db_batch)
    db.commit()
    db.refresh(db_batch)
    return _serialize_batch(db, db_batch)


@router.get("/{id}", response_model=BatchResponse)
def get_batch(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db_batch = db.query(Batch).filter(or_(Batch.id == id, Batch.batch_id == id)).first()
    if not db_batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    check_doc_permission(db, current_user, "Batch", "read", record=db_batch)
    return _serialize_batch(db, db_batch)


@router.put("/{id}", response_model=BatchResponse)
def update_batch(
    id: str,
    payload: BatchUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db_batch = db.query(Batch).filter(Batch.id == id).first()
    if not db_batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    check_doc_permission(db, current_user, "Batch", "write", record=db_batch)

    updates = payload.model_dump(exclude_unset=True)
    new_mfg = updates.get("manufacturing_date", db_batch.manufacturing_date)
    new_exp = updates.get("expiry_date", db_batch.expiry_date)
    _validate_dates(new_mfg, new_exp)

    if "item_code" in updates and updates["item_code"]:
        updates["item_code"] = updates["item_code"].strip()
        fetched_name, fetched_uom = _resolve_item_details(db, updates["item_code"])
        if not updates.get("item_name") and fetched_name:
            updates["item_name"] = fetched_name
        if not updates.get("stock_uom") and fetched_uom:
            updates["stock_uom"] = fetched_uom

    if "batch_id" in updates and updates["batch_id"]:
        updates["batch_id"] = updates["batch_id"].strip()

    for key, value in updates.items():
        setattr(db_batch, key, value)

    db.commit()
    db.refresh(db_batch)
    return _serialize_batch(db, db_batch)


@router.delete("/{id}")
def delete_batch(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db_batch = db.query(Batch).filter(Batch.id == id).first()
    if not db_batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    check_doc_permission(db, current_user, "Batch", "delete", record=db_batch)

    db.delete(db_batch)
    db.commit()
    return {"message": "Batch deleted successfully"}
