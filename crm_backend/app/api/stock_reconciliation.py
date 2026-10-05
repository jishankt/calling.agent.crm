from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
import uuid
from datetime import date, datetime

from app.database import get_db
from app.models import StockReconciliation, StockReconciliationItem, ItemMaster, Warehouse, User, StockBalance
from app.schemas import StockReconciliationCreate, StockReconciliationUpdate, StockReconciliationResponse
from app.auth import get_current_user
from app.services.stock_service import make_stock_ledger_entry, cancel_stock_ledger_entries
from app.api.naming_series import make_autoname

router = APIRouter()

@router.post("/", response_model=StockReconciliationResponse, status_code=status.HTTP_201_CREATED)
def create_stock_reconciliation(entry: StockReconciliationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if entry.series:
        entry_id = make_autoname(entry.series, db)
    else:
        entry_id = str(uuid.uuid4())

    if not entry.company and hasattr(current_user, "get"):
        company = current_user.get("company_name")
    else:
        company = entry.company

    if not company:
        raise HTTPException(status_code=400, detail="Company is required")

    db_entry = StockReconciliation(
        id=entry_id,
        series=entry.series,
        posting_date=entry.posting_date,
        posting_time=entry.posting_time,
        edit_posting_date_and_time=entry.edit_posting_date_and_time,
        company=company,
        purpose=entry.purpose,
        default_warehouse=entry.default_warehouse,
        difference_account=entry.difference_account,
        cost_center=entry.cost_center,
        project=entry.project,
        status="Draft",
        amended_from=entry.amended_from,
        created_by=current_user.get("email") if hasattr(current_user, "get") else None
    )
    db.add(db_entry)
    db.commit()

    for item in entry.items:
        balance_record = db.query(StockBalance).filter(StockBalance.item_code == item.item_code, StockBalance.warehouse == item.warehouse).first()
        system_qty = float(balance_record.actual_qty) if balance_record else 0.0
        difference_qty = item.actual_qty - system_qty
        amount = difference_qty * item.valuation_rate
        
        db_item = StockReconciliationItem(
            id=str(uuid.uuid4()),
            stock_reconciliation_id=db_entry.id,
            item_code=item.item_code,
            warehouse=item.warehouse,
            system_qty=system_qty,
            actual_qty=item.actual_qty,
            difference_qty=difference_qty,
            valuation_rate=item.valuation_rate,
            amount=amount,
            uom=item.uom
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_entry)
    return db_entry

@router.get("/", response_model=List[StockReconciliationResponse])
def list_stock_reconciliations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(StockReconciliation).order_by(StockReconciliation.created_at.desc()).offset(skip).limit(limit).all()

@router.get("/{id}", response_model=StockReconciliationResponse)
def get_stock_reconciliation(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    return entry

@router.put("/{id}", response_model=StockReconciliationResponse)
def update_stock_reconciliation(id: str, entry_update: StockReconciliationUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    
    if db_entry.status != "Draft":
        raise HTTPException(status_code=400, detail="Only Draft entries can be updated")

    update_data = entry_update.dict(exclude_unset=True)
    if 'items' in update_data:
        del update_data['items']

    for key, value in update_data.items():
        setattr(db_entry, key, value)

    if entry_update.items is not None:
        db.query(StockReconciliationItem).filter(StockReconciliationItem.stock_reconciliation_id == id).delete()
        for item in entry_update.items:
            balance_record = db.query(StockBalance).filter(StockBalance.item_code == item.item_code, StockBalance.warehouse == item.warehouse).first()
            system_qty = float(balance_record.actual_qty) if balance_record else 0.0
            difference_qty = item.actual_qty - system_qty
            amount = difference_qty * item.valuation_rate

            db_item = StockReconciliationItem(
                id=str(uuid.uuid4()),
                stock_reconciliation_id=db_entry.id,
                item_code=item.item_code,
                warehouse=item.warehouse,
                system_qty=system_qty,
                actual_qty=item.actual_qty,
                difference_qty=difference_qty,
                valuation_rate=item.valuation_rate,
                amount=amount,
                uom=item.uom
            )
            db.add(db_item)

    db.commit()
    db.refresh(db_entry)
    return db_entry

@router.post("/{id}/submit", response_model=StockReconciliationResponse)
def submit_stock_reconciliation(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    
    if db_entry.status != "Draft":
        raise HTTPException(status_code=400, detail="Only Draft entries can be submitted")

    if not db_entry.items:
        raise HTTPException(status_code=400, detail="Cannot submit Stock Reconciliation without items")

    if not db_entry.posting_date:
        raise HTTPException(status_code=400, detail="Posting Date required")

    if not db_entry.purpose:
        raise HTTPException(status_code=400, detail="Purpose required")

    if not db_entry.company:
        raise HTTPException(status_code=400, detail="Company required")

    for item in db_entry.items:
        if not item.item_code:
            raise HTTPException(status_code=400, detail="Item Code is required for all items")
        if not item.warehouse:
            raise HTTPException(status_code=400, detail="Warehouse is required for all items")
        if item.actual_qty < 0:
            raise HTTPException(status_code=400, detail="Actual Qty must be non-negative")
            
        balance_record = db.query(StockBalance).filter(StockBalance.item_code == item.item_code, StockBalance.warehouse == item.warehouse).first()
        system_qty = float(balance_record.actual_qty) if balance_record else 0.0
        
        actual_qty_float = float(item.actual_qty or 0)
        system_qty_float = float(system_qty or 0)
        valuation_rate_float = float(item.valuation_rate or 0)
        
        difference_qty = actual_qty_float - system_qty_float
        
        item.system_qty = system_qty_float
        item.difference_qty = difference_qty
        item.amount = difference_qty * valuation_rate_float

    db_entry.status = "Submitted"
    
    for item in db_entry.items:
        if item.difference_qty != 0:
            make_stock_ledger_entry(
                db=db,
                item_code=item.item_code,
                warehouse=item.warehouse,
                posting_date=db_entry.posting_date,
                posting_time=db_entry.posting_time,
                voucher_type="Stock Reconciliation",
                voucher_no=db_entry.id,
                actual_qty=float(item.difference_qty),
                incoming_rate=float(item.valuation_rate or 0),
                company=db_entry.company,
                created_by=current_user.get("email") if hasattr(current_user, "get") else None
            )
            
    db.commit()
    db.refresh(db_entry)
    return db_entry

@router.post("/{id}/cancel", response_model=StockReconciliationResponse)
def cancel_stock_reconciliation(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    
    if db_entry.status != "Submitted":
        raise HTTPException(status_code=400, detail="Only Submitted entries can be cancelled")

    db_entry.status = "Cancelled"
    
    cancel_stock_ledger_entries(
        db=db, 
        voucher_type="Stock Reconciliation", 
        voucher_no=db_entry.id, 
        created_by=current_user.get("email") if hasattr(current_user, "get") else None
    )
    
    db.commit()
    db.refresh(db_entry)
    return db_entry

@router.delete("/{id}")
def delete_stock_reconciliation(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
        
    if db_entry.status not in ["Draft", "Cancelled"]:
        raise HTTPException(status_code=400, detail="Only Draft or Cancelled entries can be deleted")
        
    from app.models import StockLedgerEntry
    db.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == id, 
        StockLedgerEntry.voucher_type == "Stock Reconciliation"
    ).delete(synchronize_session=False)
        
    db.delete(db_entry)
    db.commit()
    return {"message": "Stock Reconciliation deleted successfully"}
