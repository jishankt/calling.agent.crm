from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, text
from typing import List, Optional
import uuid
from datetime import date, datetime

from app.database import get_db
from app.models import StockEntry, StockEntryItem, ItemMaster, Warehouse, User, StockEntryType
from app.schemas import StockEntryCreate, StockEntryUpdate, StockEntryResponse
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.standard_reports.core.stock_balance.stock_balance import execute as get_stock_balance
from app.services.stock_service import make_stock_ledger_entry, cancel_stock_ledger_entries
from app.services.tracking_service import TrackingValidationError
from app.api.naming_series import make_autoname

router = APIRouter()

@router.post("/", response_model=StockEntryResponse, status_code=status.HTTP_201_CREATED)
def create_stock_entry(entry: StockEntryCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    check_doc_permission(db, current_user, "StockEntry", "create")
    try:
        # Generate ID based on series if available
        if entry.series:
            entry_id = make_autoname(entry.series, db)
        else:
            entry_id = str(uuid.uuid4())

        company_val = entry.company
        user_email = None
        if current_user:
            user_email = current_user.get("email") if isinstance(current_user, dict) else getattr(current_user, "email", None)
            if not company_val:
                company_val = current_user.get("company_name") if isinstance(current_user, dict) else getattr(current_user, "company_name", None)

        db_entry = StockEntry(
            id=entry_id,
            series=entry.series,
            entry_type=entry.entry_type,
            posting_date=entry.posting_date,
            posting_time=entry.posting_time,
            company=company_val,
            status="Draft",
            update_stock=False,
            is_opening=entry.is_opening,
            remarks=entry.remarks,
            project=entry.project,
            cost_center=entry.cost_center,
            add_to_transit=entry.add_to_transit,
            custom_fields=entry.custom_fields or {},
            created_by=user_email
        )
        db.add(db_entry)
        db.flush()

        for item in entry.items:
            db_item = StockEntryItem(
                id=str(uuid.uuid4()),
                stock_entry_id=db_entry.id,
                item_code=item.item_code,
                qty=item.qty,
                uom=item.uom,
                source_warehouse_id=item.source_warehouse_id,
                target_warehouse_id=item.target_warehouse_id,
                valuation_rate=item.valuation_rate,
                amount=item.amount,
                cost_center=item.cost_center,
                batch_no=item.batch_no,
                serial_no=item.serial_no,
                manufacturing_date=item.manufacturing_date,
                expiry_date=item.expiry_date
            )
            db.add(db_item)
        
        db.commit()
        db.refresh(db_entry)
        return db_entry
    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/", response_model=List[StockEntryResponse])
def list_stock_entries(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    check_doc_permission(db, current_user, "StockEntry", "read")
    q = db.query(StockEntry)
    q = filter_query_by_owner(db, current_user, "StockEntry", q, StockEntry)
    return q.order_by(StockEntry.created_at.desc()).offset(skip).limit(limit).all()

@router.get("/{id}", response_model=StockEntryResponse)
def get_stock_entry(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    entry = db.query(StockEntry).filter(StockEntry.id == id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Stock Entry not found")
    check_doc_permission(db, current_user, "StockEntry", "read", record=entry)
    return entry

@router.put("/{id}", response_model=StockEntryResponse)
def update_stock_entry(id: str, entry_update: StockEntryUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockEntry).filter(StockEntry.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Entry not found")
    check_doc_permission(db, current_user, "StockEntry", "write", record=db_entry)
    
    if db_entry.status != "Draft":
        raise HTTPException(status_code=400, detail="Only Draft entries can be updated")

    # Update basic fields
    update_data = entry_update.dict(exclude_unset=True)
    if 'items' in update_data:
        del update_data['items']

    for key, value in update_data.items():
        setattr(db_entry, key, value)

    # Update items if provided
    if entry_update.items is not None:
        db.query(StockEntryItem).filter(StockEntryItem.stock_entry_id == id).delete()
        for item in entry_update.items:
            db_item = StockEntryItem(
                id=str(uuid.uuid4()),
                stock_entry_id=db_entry.id,
                item_code=item.item_code,
                qty=item.qty,
                uom=item.uom,
                source_warehouse_id=item.source_warehouse_id,
                target_warehouse_id=item.target_warehouse_id,
                valuation_rate=item.valuation_rate,
                amount=item.amount,
                cost_center=item.cost_center,
                batch_no=item.batch_no,
                serial_no=item.serial_no,
                manufacturing_date=item.manufacturing_date,
                expiry_date=item.expiry_date
            )
            db.add(db_item)

    db.commit()
    db.refresh(db_entry)
    return db_entry

@router.post("/{id}/submit", response_model=StockEntryResponse)
def submit_stock_entry(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockEntry).filter(StockEntry.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Entry not found")
    check_doc_permission(db, current_user, "StockEntry", "submit", record=db_entry)
    
    if db_entry.status != "Draft":
        raise HTTPException(status_code=400, detail="Only Draft entries can be submitted")

    if not db_entry.items:
        raise HTTPException(status_code=400, detail="Cannot submit Stock Entry without items")

    try:
        # Fetch purpose from StockEntryType
        se_type = db.query(StockEntryType).filter(StockEntryType.name == db_entry.entry_type).first()
        purpose = se_type.purpose if se_type else db_entry.entry_type # fallback to old logic just in case

        # Validations and Purpose-based cleanup
        for item in db_entry.items:
            if purpose in ["Material Receipt"]:
                if not item.target_warehouse_id:
                    raise HTTPException(status_code=400, detail="Target Warehouse is required for Material Receipt")
                    
            elif purpose in ["Material Issue", "Material Consumption for Manufacture"]:
                if not item.source_warehouse_id:
                    raise HTTPException(status_code=400, detail="Source Warehouse is required")
                    
            elif purpose in ["Material Transfer", "Material Transfer for Manufacture", "Send to Subcontractor"]:
                if not item.source_warehouse_id or not item.target_warehouse_id:
                    raise HTTPException(status_code=400, detail="Both Source and Target Warehouses are required for Transfers")
                if item.source_warehouse_id == item.target_warehouse_id:
                    raise HTTPException(status_code=400, detail="Source and Target Warehouses cannot be the same")
                    
            elif purpose in ["Manufacture", "Stock Repacking", "Disassemble", "Stock Bundling", "Stock Unbuilding"]:
                if not item.source_warehouse_id and not item.target_warehouse_id:
                    raise HTTPException(status_code=400, detail="At least one warehouse (Source or Target) is required for Manufacturing/Repacking/Disassembly/Bundling")

            if not item.item_code:
                raise HTTPException(status_code=400, detail="Item Code is required for all items")

            if float(item.qty or 0) <= 0:
                raise HTTPException(status_code=400, detail=f"Quantity for item {item.item_code} must be greater than zero")

        db_entry.status = "Submitted"
        db_entry.update_stock = purpose not in ["Material Request", "Stock Hold"]

        user_email = None
        if current_user:
            user_email = current_user.get("email") if isinstance(current_user, dict) else getattr(current_user, "email", None)

        # Resolve authoritative company
        co = db_entry.company
        if not co:
            wh_check = db_entry.default_source_warehouse or db_entry.default_target_warehouse
            if not wh_check and db_entry.items:
                wh_check = db_entry.items[0].source_warehouse_id or db_entry.items[0].target_warehouse_id
            if wh_check:
                wh_obj = db.query(Warehouse).filter(Warehouse.id == wh_check).first()
                if wh_obj and wh_obj.company:
                    co = wh_obj.company

        # -------------------------------------------------------------
        # AMENDED ID UPDATE
        # -------------------------------------------------------------
        if db_entry.amended_from:
            import re
            base_id = db_entry.amended_from
            match = re.search(r'-([1-9]\d*)$', base_id)
            if match:
                base_id = base_id[:match.start()]

            max_suffix = 0
            all_ids = db.query(StockEntry.id).filter(StockEntry.id.like(f"{base_id}-%")).all()
            for (id_val,) in all_ids:
                if id_val:
                    s_match = re.search(r'-([1-9]\d*)$', id_val)
                    if s_match:
                        val = int(s_match.group(1))
                        if val > max_suffix:
                            max_suffix = val

            next_suffix = max_suffix + 1
            new_id = f"{base_id}-{next_suffix}"
            old_id = db_entry.id
            
            if new_id != old_id:
                new_entry_data = {c.name: getattr(db_entry, c.name) for c in StockEntry.__table__.columns if c.name != 'id'}
                new_entry_data['id'] = new_id
                
                new_items_data = []
                for item in db_entry.items:
                    new_item_data = {c.name: getattr(item, c.name) for c in StockEntryItem.__table__.columns if c.name not in ['id', 'stock_entry_id']}
                    new_item_data['id'] = str(uuid.uuid4())
                    new_item_data['stock_entry_id'] = new_id
                    new_items_data.append(new_item_data)
                    
                db.delete(db_entry)
                db.flush()
                
                db.execute(StockEntry.__table__.insert().values(**new_entry_data))
                for item_data in new_items_data:
                    db.execute(StockEntryItem.__table__.insert().values(**item_data))
                
                db.commit()
                db_entry = db.query(StockEntry).filter(StockEntry.id == new_id).first()

        # -------------------------------------------------------------
        # CREATE STOCK LEDGER ENTRIES
        # -------------------------------------------------------------
        if db_entry.update_stock:
            for item in db_entry.items:
                resolved_serials = item.serial_no
                if getattr(item, "auto_generate_serials", False) and not resolved_serials:
                    from app.services.tracking_service import generate_auto_serials
                    cnt = int(abs(float(item.qty or 0)))
                    if cnt > 0:
                        resolved_serials = "\n".join(generate_auto_serials(db, item.item_code, cnt, company=co))
                        item.serial_no = resolved_serials

                # OUT from source
                if item.source_warehouse_id:
                    make_stock_ledger_entry(
                        db=db,
                        item_code=item.item_code,
                        warehouse=item.source_warehouse_id,
                        posting_date=db_entry.posting_date,
                        posting_time=db_entry.posting_time,
                        voucher_type="Stock Entry",
                        voucher_no=db_entry.id,
                        actual_qty=-float(item.qty),
                        incoming_rate=float(item.valuation_rate or 0),
                        company=co,
                        batch_no=item.batch_no,
                        serial_no=resolved_serials,
                        created_by=user_email,
                        project=db_entry.project
                    )
                    
                # IN to target
                if item.target_warehouse_id:
                    make_stock_ledger_entry(
                        db=db,
                        item_code=item.item_code,
                        warehouse=item.target_warehouse_id,
                        posting_date=db_entry.posting_date,
                        posting_time=db_entry.posting_time,
                        voucher_type="Stock Entry",
                        voucher_no=db_entry.id,
                        actual_qty=float(item.qty),
                        incoming_rate=float(item.valuation_rate or 0),
                        company=co,
                        batch_no=item.batch_no,
                        serial_no=resolved_serials,
                        manufacturing_date=item.manufacturing_date,
                        expiry_date=item.expiry_date,
                        created_by=user_email,
                        project=db_entry.project
                    )
                
        db.commit()
        db.refresh(db_entry)
        return db_entry
    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{id}/cancel", response_model=StockEntryResponse)
def cancel_stock_entry(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockEntry).filter(StockEntry.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Entry not found")
    check_doc_permission(db, current_user, "StockEntry", "cancel", record=db_entry)
    
    if db_entry.status != "Submitted":
        raise HTTPException(status_code=400, detail="Only Submitted entries can be cancelled")

    try:
        db_entry.status = "Cancelled"
        db_entry.update_stock = False
        
        user_email = None
        if current_user:
            user_email = current_user.get("email") if isinstance(current_user, dict) else getattr(current_user, "email", None)

        # -------------------------------------------------------------
        # CANCEL STOCK LEDGER ENTRIES
        # -------------------------------------------------------------
        cancel_stock_ledger_entries(
            db=db, 
            voucher_type="Stock Entry", 
            voucher_no=db_entry.id, 
            created_by=user_email
        )
        
        db.commit()
        db.refresh(db_entry)
        return db_entry
    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error cancelling stock entry: {str(e)}")

@router.post("/{id}/amend", response_model=StockEntryResponse)
def amend_stock_entry(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Amend a Cancelled stock entry - reverts it back to Draft so it can be edited and re-submitted."""
    db_entry = db.query(StockEntry).filter(StockEntry.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Entry not found")
    check_doc_permission(db, current_user, "StockEntry", "write", record=db_entry)

    if db_entry.status != "Cancelled":
        raise HTTPException(status_code=400, detail="Only Cancelled stock entries can be amended")

    db_entry.status = "Draft"
    db_entry.amended_from = id   # record which entry this amendment originated from
    db.commit()
    db.refresh(db_entry)
    return db_entry

@router.delete("/{id}")
def delete_stock_entry(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockEntry).filter(StockEntry.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Entry not found")
    check_doc_permission(db, current_user, "StockEntry", "delete", record=db_entry)
        
    if db_entry.status not in ["Draft", "Cancelled"]:
        raise HTTPException(status_code=400, detail="Only Draft or Cancelled entries can be deleted")
        
    from app.models import StockLedgerEntry
    db.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == id, 
        StockLedgerEntry.voucher_type == "Stock Entry"
    ).delete(synchronize_session=False)
        
    db.delete(db_entry)
    db.commit()
    return {"message": "Stock Entry deleted successfully"}
