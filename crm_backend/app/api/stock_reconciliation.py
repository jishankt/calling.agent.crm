from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Optional
import uuid
from datetime import date, datetime

from app.database import get_db
from app.models import (
    StockReconciliation, StockReconciliationItem, ItemMaster, Warehouse,
    User, StockBalance, SerialNo, Batch, BatchBalance, StockLedgerEntry
)
from app.schemas import StockReconciliationCreate, StockReconciliationUpdate, StockReconciliationResponse
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.services.stock_service import make_stock_ledger_entry, cancel_stock_ledger_entries
from app.services.tracking_service import (
    TrackingValidationError,
    SerialNoRequiredError,
    SerialNoCountMismatchError,
    FractionalSerialQtyError,
    DuplicateSerialNoError,
    SerialNoNotAvailableError,
    BatchNoRequiredError,
    BatchExpiryRequiredError,
    BatchExpiredError,
    BatchDisabledError,
    InsufficientBatchStockError,
    parse_serial_nos,
    format_serial_nos,
    get_item_tracking_info
)
from app.api.naming_series import make_autoname

router = APIRouter()


def _get_user_info(current_user: Optional[User]):
    user_email = None
    user_company = None
    if current_user:
        if isinstance(current_user, dict):
            user_email = current_user.get("email")
            user_company = current_user.get("company_name")
        else:
            user_email = getattr(current_user, "email", None)
            user_company = getattr(current_user, "company_name", None)
    return user_email, user_company


def _calculate_item_system_qty(db: Session, item_code: str, warehouse: str, company: Optional[str], batch_no: Optional[str] = None) -> float:
    tracking = get_item_tracking_info(db, item_code)
    clean_batch = batch_no.strip() if batch_no and isinstance(batch_no, str) else None

    if tracking["has_serial_no"]:
        active_sns = db.query(SerialNo).filter(
            SerialNo.item_code == item_code,
            SerialNo.warehouse == warehouse,
            SerialNo.status == "Active"
        )
        if company:
            active_sns = active_sns.filter(or_(SerialNo.company == company, SerialNo.company == None, SerialNo.company == ""))
        return float(active_sns.count())
    elif tracking["has_batch_no"] and clean_batch:
        bb_query = db.query(BatchBalance).filter(
            BatchBalance.batch_id == clean_batch,
            BatchBalance.item_code == item_code,
            BatchBalance.warehouse == warehouse
        )
        if company:
            bb_query = bb_query.filter(or_(BatchBalance.company == company, BatchBalance.company == None, BatchBalance.company == ""))
        bb = bb_query.first()
        return float(bb.actual_qty) if bb else 0.0
    else:
        balance_record = db.query(StockBalance).filter(
            StockBalance.item_code == item_code,
            StockBalance.warehouse == warehouse
        ).first()
        return float(balance_record.actual_qty) if balance_record else 0.0


@router.post("/", response_model=StockReconciliationResponse, status_code=status.HTTP_201_CREATED)
def create_stock_reconciliation(entry: StockReconciliationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    check_doc_permission(db, current_user, "StockReconciliation", "create")
    user_email, user_company = _get_user_info(current_user)

    if entry.series:
        entry_id = make_autoname(entry.series, db)
    else:
        entry_id = str(uuid.uuid4())

    company = entry.company or user_company
    if not company and entry.default_warehouse:
        wh = db.query(Warehouse).filter(Warehouse.id == entry.default_warehouse).first()
        if wh and wh.company:
            company = wh.company
    if not company and entry.items:
        wh = db.query(Warehouse).filter(Warehouse.id == entry.items[0].warehouse).first()
        if wh and wh.company:
            company = wh.company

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
        custom_fields=entry.custom_fields or {},
        created_by=user_email
    )
    db.add(db_entry)
    db.commit()

    for item in entry.items:
        clean_batch = item.batch_no.strip() if item.batch_no and isinstance(item.batch_no, str) else None
        parsed_serials = parse_serial_nos(item.serial_no)

        system_qty = _calculate_item_system_qty(
            db=db,
            item_code=item.item_code,
            warehouse=item.warehouse,
            company=company,
            batch_no=clean_batch
        )
        actual_qty = float(item.actual_qty or 0.0)
        difference_qty = actual_qty - system_qty
        valuation_rate = float(item.valuation_rate or 0.0)
        amount = difference_qty * valuation_rate
        
        db_item = StockReconciliationItem(
            id=str(uuid.uuid4()),
            stock_reconciliation_id=db_entry.id,
            item_code=item.item_code,
            warehouse=item.warehouse,
            system_qty=system_qty,
            actual_qty=actual_qty,
            difference_qty=difference_qty,
            valuation_rate=valuation_rate,
            amount=amount,
            uom=item.uom,
            batch_no=clean_batch,
            serial_no=format_serial_nos(parsed_serials) if parsed_serials else (item.serial_no or None)
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_entry)
    return db_entry


@router.get("/", response_model=List[StockReconciliationResponse])
def list_stock_reconciliations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    check_doc_permission(db, current_user, "StockReconciliation", "read")
    q = db.query(StockReconciliation)
    q = filter_query_by_owner(db, current_user, "StockReconciliation", q, StockReconciliation)
    return q.order_by(StockReconciliation.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/{id}", response_model=StockReconciliationResponse)
def get_stock_reconciliation(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    check_doc_permission(db, current_user, "StockReconciliation", "read", record=entry)
    return entry


@router.put("/{id}", response_model=StockReconciliationResponse)
def update_stock_reconciliation(id: str, entry_update: StockReconciliationUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    check_doc_permission(db, current_user, "StockReconciliation", "write", record=db_entry)
    
    if db_entry.status != "Draft":
        raise HTTPException(status_code=400, detail="Only Draft entries can be updated")

    update_data = entry_update.dict(exclude_unset=True)
    if 'items' in update_data:
        del update_data['items']

    for key, value in update_data.items():
        setattr(db_entry, key, value)

    company = db_entry.company

    if entry_update.items is not None:
        db.query(StockReconciliationItem).filter(StockReconciliationItem.stock_reconciliation_id == id).delete()
        for item in entry_update.items:
            clean_batch = item.batch_no.strip() if item.batch_no and isinstance(item.batch_no, str) else None
            parsed_serials = parse_serial_nos(item.serial_no)

            system_qty = _calculate_item_system_qty(
                db=db,
                item_code=item.item_code,
                warehouse=item.warehouse,
                company=company,
                batch_no=clean_batch
            )
            actual_qty = float(item.actual_qty or 0.0)
            difference_qty = actual_qty - system_qty
            valuation_rate = float(item.valuation_rate or 0.0)
            amount = difference_qty * valuation_rate

            db_item = StockReconciliationItem(
                id=str(uuid.uuid4()),
                stock_reconciliation_id=db_entry.id,
                item_code=item.item_code,
                warehouse=item.warehouse,
                system_qty=system_qty,
                actual_qty=actual_qty,
                difference_qty=difference_qty,
                valuation_rate=valuation_rate,
                amount=amount,
                uom=item.uom,
                batch_no=clean_batch,
                serial_no=format_serial_nos(parsed_serials) if parsed_serials else (item.serial_no or None)
            )
            db.add(db_item)

    db.commit()
    db.refresh(db_entry)
    return db_entry


@router.post("/{id}/submit", response_model=StockReconciliationResponse)
def submit_stock_reconciliation(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user_email, user_company = _get_user_info(current_user)

    db_entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    check_doc_permission(db, current_user, "StockReconciliation", "submit", record=db_entry)
    
    if db_entry.status != "Draft":
        raise HTTPException(status_code=400, detail="Only Draft entries can be submitted")

    if not db_entry.items:
        raise HTTPException(status_code=400, detail="Cannot submit Stock Reconciliation without items")

    if not db_entry.posting_date:
        raise HTTPException(status_code=400, detail="Posting Date required")

    if not db_entry.purpose:
        raise HTTPException(status_code=400, detail="Purpose required")

    company = db_entry.company or user_company
    if not company and db_entry.default_warehouse:
        wh = db.query(Warehouse).filter(Warehouse.id == db_entry.default_warehouse).first()
        if wh and wh.company:
            company = wh.company
    if not company and db_entry.items:
        wh = db.query(Warehouse).filter(Warehouse.id == db_entry.items[0].warehouse).first()
        if wh and wh.company:
            company = wh.company
    if not company:
        raise HTTPException(status_code=400, detail="Company required")
    db_entry.company = company

    try:
        planned_postings = []

        for item in db_entry.items:
            if not item.item_code:
                raise TrackingValidationError("Item Code is required for all items.")
            if not item.warehouse:
                raise TrackingValidationError("Warehouse is required for all items.")
            if item.actual_qty is None or float(item.actual_qty) < 0:
                raise TrackingValidationError(f"Actual Qty must be non-negative for item '{item.item_code}'.")

            # Validate warehouse existence and company ownership
            wh = db.query(Warehouse).filter(Warehouse.id == item.warehouse).first()
            if not wh:
                wh = db.query(Warehouse).filter(Warehouse.warehouse_name == item.warehouse).first()
            if not wh:
                raise TrackingValidationError(f"Warehouse '{item.warehouse}' not found.")
            if wh.company and str(wh.company) != str(company):
                raise TrackingValidationError(
                    f"Warehouse '{item.warehouse}' belongs to company '{wh.company}', not '{company}'."
                )

            tracking = get_item_tracking_info(db, item.item_code)
            actual_qty_float = float(item.actual_qty or 0.0)
            valuation_rate_float = float(item.valuation_rate or 0.0)
            clean_batch = item.batch_no.strip() if item.batch_no and isinstance(item.batch_no, str) else None
            parsed_serials = parse_serial_nos(item.serial_no)

            if tracking["has_serial_no"]:
                # 1. Serial item validations
                if not actual_qty_float.is_integer():
                    raise FractionalSerialQtyError(
                        f"Item '{item.item_code}' is serial-tracked and cannot have fractional quantity '{item.actual_qty}'."
                    )
                
                int_actual_qty = int(actual_qty_float)
                if len(parsed_serials) != int_actual_qty:
                    raise SerialNoCountMismatchError(
                        f"Counted serials ({len(parsed_serials)}) does not match actual_qty ({int_actual_qty}) for item '{item.item_code}'."
                    )

                if len(set(parsed_serials)) != len(parsed_serials):
                    raise TrackingValidationError(
                        f"Duplicate serial numbers supplied in counted serials for item '{item.item_code}'."
                    )

                # Query currently active serials in this warehouse
                active_sns_query = db.query(SerialNo).filter(
                    SerialNo.item_code == item.item_code,
                    SerialNo.warehouse == item.warehouse,
                    SerialNo.status == "Active"
                )
                if company:
                    active_sns_query = active_sns_query.filter(
                        or_(SerialNo.company == company, SerialNo.company == None, SerialNo.company == "")
                    )
                active_sn_records = active_sns_query.with_for_update().all()
                current_serial_set = {s.serial_no for s in active_sn_records}
                counted_serial_set = set(parsed_serials)

                system_qty = float(len(current_serial_set))
                difference_qty = actual_qty_float - system_qty

                item.system_qty = system_qty
                item.difference_qty = difference_qty
                item.amount = difference_qty * valuation_rate_float

                serials_to_remove = sorted(list(current_serial_set - counted_serial_set))
                serials_to_add = sorted(list(counted_serial_set - current_serial_set))

                # Validate serials to add
                for sn in serials_to_add:
                    # Check if serial exists under another item_code
                    other_item = db.query(SerialNo).filter(
                        SerialNo.serial_no == sn,
                        SerialNo.item_code != item.item_code
                    ).first()
                    if other_item:
                        raise TrackingValidationError(
                            f"Serial number '{sn}' belongs to item '{other_item.item_code}', not '{item.item_code}'."
                        )

                    # Check if serial belongs to another company
                    if company:
                        other_co = db.query(SerialNo).filter(
                            SerialNo.serial_no == sn,
                            SerialNo.company.isnot(None),
                            SerialNo.company != "",
                            SerialNo.company != company
                        ).first()
                        if other_co:
                            raise TrackingValidationError(
                                f"Serial number '{sn}' belongs to another company '{other_co.company}'."
                            )

                    # Check lifecycle state if already exists for this item
                    existing = db.query(SerialNo).filter(
                        SerialNo.serial_no == sn,
                        SerialNo.item_code == item.item_code
                    ).first()
                    if existing:
                        if existing.status == "Active":
                            raise DuplicateSerialNoError(
                                f"Serial number '{sn}' is already Active in warehouse '{existing.warehouse}'."
                            )
                        if existing.status == "Delivered":
                            raise DuplicateSerialNoError(
                                f"Serial number '{sn}' was previously delivered ({existing.delivery_document_type} "
                                f"{existing.delivery_document_no}) and cannot be reconciled in."
                            )

                # If item is also batch-tracked, require batch
                if tracking["has_batch_no"]:
                    if not clean_batch:
                        raise BatchNoRequiredError(
                            f"Item '{item.item_code}' is configured for batch tracking. Batch number is required."
                        )

                # Plan serial postings
                if serials_to_remove:
                    planned_postings.append({
                        "item_code": item.item_code,
                        "warehouse": item.warehouse,
                        "actual_qty": -float(len(serials_to_remove)),
                        "incoming_rate": valuation_rate_float,
                        "batch_no": clean_batch,
                        "serial_no": "\n".join(serials_to_remove)
                    })
                if serials_to_add:
                    planned_postings.append({
                        "item_code": item.item_code,
                        "warehouse": item.warehouse,
                        "actual_qty": float(len(serials_to_add)),
                        "incoming_rate": valuation_rate_float,
                        "batch_no": clean_batch,
                        "serial_no": "\n".join(serials_to_add)
                    })

            elif tracking["has_batch_no"]:
                # 2. Batch item validations
                if not clean_batch:
                    raise BatchNoRequiredError(
                        f"Item '{item.item_code}' is configured for batch tracking. Batch number is required."
                    )
                if parsed_serials:
                    raise TrackingValidationError(
                        f"Item '{item.item_code}' is not serial-tracked, but serial numbers were provided."
                    )

                # Batch existence / status validation
                batch = db.query(Batch).filter(
                    Batch.batch_id == clean_batch,
                    Batch.item_code == item.item_code
                ).first()
                if batch:
                    if batch.company and company and str(batch.company) != str(company):
                        raise TrackingValidationError(
                            f"Batch '{clean_batch}' belongs to company '{batch.company}', not '{company}'."
                        )
                    if batch.disabled:
                        raise BatchDisabledError(
                            f"Batch '{clean_batch}' for item '{item.item_code}' is disabled."
                        )
                    if batch.expiry_date and db_entry.posting_date:
                        pdate = db_entry.posting_date
                        if isinstance(pdate, str):
                            pdate = date.fromisoformat(pdate.split("T")[0].split(" ")[0])
                        if batch.expiry_date < pdate:
                            raise BatchExpiredError(
                                f"Batch '{clean_batch}' for item '{item.item_code}' expired on {batch.expiry_date} "
                                f"(transaction posting date: {pdate})."
                            )

                # Query batch balance
                bb_query = db.query(BatchBalance).filter(
                    BatchBalance.batch_id == clean_batch,
                    BatchBalance.item_code == item.item_code,
                    BatchBalance.warehouse == item.warehouse
                )
                if company:
                    bb_query = bb_query.filter(
                        or_(BatchBalance.company == company, BatchBalance.company == None, BatchBalance.company == "")
                    )
                bb = bb_query.with_for_update().first()
                system_qty = float(bb.actual_qty) if bb else 0.0
                difference_qty = actual_qty_float - system_qty

                item.system_qty = system_qty
                item.difference_qty = difference_qty
                item.amount = difference_qty * valuation_rate_float

                if difference_qty != 0:
                    planned_postings.append({
                        "item_code": item.item_code,
                        "warehouse": item.warehouse,
                        "actual_qty": difference_qty,
                        "incoming_rate": valuation_rate_float,
                        "batch_no": clean_batch,
                        "serial_no": None
                    })

            else:
                # 3. Untracked item validations
                if parsed_serials:
                    raise TrackingValidationError(
                        f"Item '{item.item_code}' is not serial-tracked, but serial numbers were provided."
                    )
                if clean_batch:
                    raise TrackingValidationError(
                        f"Item '{item.item_code}' is not batch-tracked, but a batch number was provided."
                    )

                sb = db.query(StockBalance).filter(
                    StockBalance.item_code == item.item_code,
                    StockBalance.warehouse == item.warehouse
                ).with_for_update().first()
                system_qty = float(sb.actual_qty) if sb else 0.0
                difference_qty = actual_qty_float - system_qty

                item.system_qty = system_qty
                item.difference_qty = difference_qty
                item.amount = difference_qty * valuation_rate_float

                if difference_qty != 0:
                    planned_postings.append({
                        "item_code": item.item_code,
                        "warehouse": item.warehouse,
                        "actual_qty": difference_qty,
                        "incoming_rate": valuation_rate_float,
                        "batch_no": None,
                        "serial_no": None
                    })

        # Phase 2: Post stock ledger entries
        for post in planned_postings:
            make_stock_ledger_entry(
                db=db,
                item_code=post["item_code"],
                warehouse=post["warehouse"],
                posting_date=db_entry.posting_date,
                posting_time=db_entry.posting_time,
                voucher_type="Stock Reconciliation",
                voucher_no=db_entry.id,
                actual_qty=post["actual_qty"],
                incoming_rate=post["incoming_rate"],
                company=company,
                batch_no=post.get("batch_no"),
                serial_no=post.get("serial_no"),
                created_by=user_email
            )

        db_entry.status = "Submitted"
        db.commit()
        db.refresh(db_entry)
        return db_entry

    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Stock reconciliation failed: {str(e)}")


@router.post("/{id}/cancel", response_model=StockReconciliationResponse)
def cancel_stock_reconciliation(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user_email, user_company = _get_user_info(current_user)

    db_entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    check_doc_permission(db, current_user, "StockReconciliation", "cancel", record=db_entry)
    
    if db_entry.status != "Submitted":
        raise HTTPException(status_code=400, detail="Only Submitted entries can be cancelled")

    try:
        db_entry.status = "Cancelled"
        
        cancel_stock_ledger_entries(
            db=db, 
            voucher_type="Stock Reconciliation", 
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
        raise HTTPException(status_code=400, detail=f"Error cancelling stock reconciliation: {str(e)}")


@router.delete("/{id}")
def delete_stock_reconciliation(id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_entry = db.query(StockReconciliation).filter(StockReconciliation.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Reconciliation not found")
    check_doc_permission(db, current_user, "StockReconciliation", "delete", record=db_entry)
        
    if db_entry.status not in ["Draft", "Cancelled"]:
        raise HTTPException(status_code=400, detail="Only Draft or Cancelled entries can be deleted")
        
    db.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == id, 
        StockLedgerEntry.voucher_type == "Stock Reconciliation"
    ).delete(synchronize_session=False)
        
    db.delete(db_entry)
    db.commit()
    return {"message": "Stock Reconciliation deleted successfully"}
