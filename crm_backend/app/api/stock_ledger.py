from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import StockLedgerEntry, StockBalance, Warehouse, StockEntry
from app.auth import get_current_user

router = APIRouter()

@router.get("/ledger")
def get_stock_ledger(
    item_code: str = None, 
    warehouse: str = None, 
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(StockLedgerEntry).order_by(StockLedgerEntry.created_at.desc())
    if item_code:
        query = query.filter(StockLedgerEntry.item_code == item_code)
    if warehouse:
        query = query.filter(StockLedgerEntry.warehouse == warehouse)
        
    entries = query.offset(skip).limit(limit).all()
    
    result = []
    for entry in entries:
        # Convert SQLAlchemy model to dictionary
        entry_dict = {col_name: getattr(entry, col_name) for col_name in entry.__table__.columns.keys()}
        
        # Resolve Warehouse name
        original_wh = entry_dict.get('warehouse')
        if original_wh:
            warehouse = db.query(Warehouse).filter(Warehouse.id == original_wh).first()
            if warehouse:
                entry_dict['warehouse'] = warehouse.warehouse_name
                
        # Resolve Company Name
        comp_id = entry_dict.get('company')
        if not comp_id and original_wh:
            wh_rec = db.query(Warehouse).filter((Warehouse.id == original_wh) | (Warehouse.warehouse_name == original_wh)).first()
            if wh_rec:
                comp_id = wh_rec.company

        if comp_id:
            from app.models import Company
            company_rec = db.query(Company).filter(Company.id == comp_id).first()
            if company_rec:
                entry_dict['company'] = company_rec.company_name
                
        # Resolve UOM
        if entry_dict.get('item_code'):
            from app.models import ItemMaster, UOMMaster
            item = db.query(ItemMaster).filter(ItemMaster.item_code == entry_dict['item_code']).first()
            if item:
                uom_id = item.stock_uom_id
                if uom_id:
                    uom_rec = db.query(UOMMaster).filter(UOMMaster.id == uom_id).first()
                    if uom_rec:
                        entry_dict['uom'] = uom_rec.uom_name
                    else:
                        entry_dict['uom'] = uom_id
                        
        # Resolve Voucher No (Stock Entry Series)
        if entry_dict.get('voucher_type') == 'Stock Entry' and entry_dict.get('voucher_no'):
            stock_entry = db.query(StockEntry).filter(StockEntry.id == entry_dict['voucher_no']).first()
            if stock_entry and stock_entry.series:
                entry_dict['voucher_no'] = stock_entry.series
            elif stock_entry:
                # Fallback if no series is defined: format the UUID nicely
                entry_dict['voucher_no'] = f"STE-{str(stock_entry.id)[:8].upper()}"
                
        result.append(entry_dict)
        
    return result

@router.get("/balance")
def get_stock_balance(
    item_code: str = None, 
    warehouse: str = None, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(StockBalance)
    if item_code:
        query = query.filter(StockBalance.item_code == item_code)
    if warehouse:
        query = query.filter(StockBalance.warehouse == warehouse)
        
    return query.all()
