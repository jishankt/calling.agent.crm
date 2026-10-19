"""
Serial Number and Batch Tracking Domain Service Module.
Handles validation, lifecycle state transitions, pessimistic locking,
and ledger alignment for serial- and batch-tracked inventory.
"""

from typing import List, Optional, Union, Dict, Any
from datetime import date, datetime, timedelta
import uuid
from sqlalchemy.orm import Session
from sqlalchemy import text, func, or_, and_
from app.models import ItemMaster, SerialNo, Batch, BatchBalance, Warehouse


# =====================================================================
# Domain Exceptions
# =====================================================================

class TrackingValidationError(ValueError):
    """Base exception for all serial and batch tracking validation failures."""
    pass


class SerialNoRequiredError(TrackingValidationError):
    """Raised when an item requires serial numbers but none were provided."""
    pass


class SerialNoCountMismatchError(TrackingValidationError):
    """Raised when the count of serial numbers does not equal transaction quantity."""
    pass


class FractionalSerialQtyError(TrackingValidationError):
    """Raised when fractional quantity is specified for a serial-tracked item."""
    pass


class DuplicateSerialNoError(TrackingValidationError):
    """Raised when attempting to activate a serial number that is already active."""
    pass


class SerialNoNotAvailableError(TrackingValidationError):
    """Raised when a serial number is not active, does not exist, or is in another warehouse."""
    pass


class BatchNoRequiredError(TrackingValidationError):
    """Raised when an item requires a batch number but none was provided."""
    pass


class BatchExpiryRequiredError(TrackingValidationError):
    """Raised when an item requires an expiry date but none was provided or calculable."""
    pass


class BatchExpiredError(TrackingValidationError):
    """Raised when attempting to consume or deliver an expired batch."""
    pass


class BatchDisabledError(TrackingValidationError):
    """Raised when attempting to transact with a disabled batch."""
    pass


class InsufficientBatchStockError(TrackingValidationError):
    """Raised when a batch has insufficient balance in a warehouse for an outbound transaction."""
    pass


# =====================================================================
# Parsing & Utilities
# =====================================================================

def parse_serial_nos(serial_nos_input: Union[str, List[str], None]) -> List[str]:
    """
    Parses serial numbers from a string (newline, comma, or carriage-return delimited)
    or from a list of strings. Strips whitespace, ignores empty entries, and preserves order.
    """
    if not serial_nos_input:
        return []

    raw_items: List[str] = []
    if isinstance(serial_nos_input, list):
        for item in serial_nos_input:
            if item:
                # In case items inside list contain commas or newlines
                for sub in str(item).replace("\r\n", "\n").replace("\r", "\n").split("\n"):
                    raw_items.extend(sub.split(","))
    elif isinstance(serial_nos_input, str):
        normalized = serial_nos_input.replace("\r\n", "\n").replace("\r", "\n")
        for line in normalized.split("\n"):
            raw_items.extend(line.split(","))

    cleaned = [sn.strip() for sn in raw_items if sn.strip()]
    return cleaned


def format_serial_nos(serial_nos: List[str]) -> str:
    """Formats a list of serial numbers into a newline-separated string for storage."""
    return "\n".join(serial_nos) if serial_nos else ""


def get_item_tracking_info(db: Session, item_code: str) -> Dict[str, Any]:
    """
    Retrieves tracking configuration for a given item code.
    If the item is not found, returns untracked defaults.
    """
    item = db.query(ItemMaster).filter(ItemMaster.item_code == item_code).first()
    if not item:
        return {
            "item_name": None,
            "has_serial_no": False,
            "has_batch_no": False,
            "has_expiry_date": False,
            "shelf_life_in_days": None,
            "is_stock_item": False,
            "maintain_stock": False,
            "allow_negative_stock": False,
        }

    return {
        "item_name": item.item_name,
        "has_serial_no": bool(item.has_serial_no),
        "has_batch_no": bool(item.has_batch_no),
        "has_expiry_date": bool(item.has_expiry_date),
        "shelf_life_in_days": item.shelf_life_in_days,
        "is_stock_item": bool(item.is_stock_item),
        "maintain_stock": bool(item.maintain_stock),
        "allow_negative_stock": bool(item.allow_negative_stock),
    }


# =====================================================================
# Validation Functions
# =====================================================================

def validate_tracking_input(
    db: Session,
    item_code: str,
    qty: float,
    serial_no: Union[str, List[str], None] = None,
    batch_no: Optional[str] = None,
    manufacturing_date: Optional[Union[date, str]] = None,
    expiry_date: Optional[Union[date, str]] = None,
    direction: str = "INBOUND"  # "INBOUND", "OUTBOUND", "TRANSFER"
) -> Dict[str, Any]:
    """
    Validates serial and batch input against the item master configuration.
    Returns parsed serial numbers, cleaned batch_no, and resolved dates.
    """
    tracking = get_item_tracking_info(db, item_code)
    parsed_serials = parse_serial_nos(serial_no)
    cleaned_batch = batch_no.strip() if batch_no and isinstance(batch_no, str) else None
    
    # Normalise dates if passed as strings
    if isinstance(manufacturing_date, str) and manufacturing_date:
        manufacturing_date = date.fromisoformat(manufacturing_date)
    if isinstance(expiry_date, str) and expiry_date:
        expiry_date = date.fromisoformat(expiry_date)

    abs_qty = abs(float(qty or 0.0))

    # 1. Serial Number Validation
    if tracking["has_serial_no"]:
        if abs_qty > 0 and not parsed_serials:
            raise SerialNoRequiredError(
                f"Item '{item_code}' is configured for serial tracking. Serial numbers are required."
            )
        
        # Serial items cannot have fractional quantities
        if not abs_qty.is_integer():
            raise FractionalSerialQtyError(
                f"Item '{item_code}' is serial-tracked and cannot have fractional quantity '{qty}'."
            )

        int_qty = int(abs_qty)
        if len(parsed_serials) != int_qty:
            raise SerialNoCountMismatchError(
                f"Quantity '{int_qty}' does not match serial number count '{len(parsed_serials)}' for item '{item_code}'."
            )

        # Check for duplicates in the supplied list
        if len(set(parsed_serials)) != len(parsed_serials):
            raise TrackingValidationError(
                f"Duplicate serial numbers supplied in transaction for item '{item_code}'."
            )
    else:
        # Untracked items: reject serials to maintain clean data integrity
        if parsed_serials:
            raise TrackingValidationError(
                f"Item '{item_code}' is not serial-tracked, but serial numbers were provided."
            )

    # 2. Batch Number Validation
    if tracking["has_batch_no"]:
        if abs_qty > 0 and not cleaned_batch:
            raise BatchNoRequiredError(
                f"Item '{item_code}' is configured for batch tracking. Batch number is required."
            )

        # Expiry date validation for inbound stock
        if tracking["has_expiry_date"] and direction == "INBOUND" and abs_qty > 0:
            resolved_expiry = expiry_date
            if not resolved_expiry and manufacturing_date and tracking["shelf_life_in_days"]:
                resolved_expiry = manufacturing_date + timedelta(days=tracking["shelf_life_in_days"])
            
            # Check if batch already exists in database with an established expiry date
            if not resolved_expiry and cleaned_batch:
                existing_batch = db.query(Batch).filter(
                    Batch.item_code == item_code,
                    Batch.batch_id == cleaned_batch
                ).first()
                if existing_batch and existing_batch.expiry_date:
                    resolved_expiry = existing_batch.expiry_date

            if not resolved_expiry:
                raise BatchExpiryRequiredError(
                    f"Item '{item_code}' requires an expiry date for batch '{cleaned_batch}' on receipt."
                )
            expiry_date = resolved_expiry
    else:
        # Untracked items: reject batch to maintain clean data integrity
        if cleaned_batch:
            raise TrackingValidationError(
                f"Item '{item_code}' is not batch-tracked, but a batch number was provided."
            )

    return {
        "tracking": tracking,
        "serial_nos": parsed_serials,
        "batch_no": cleaned_batch,
        "manufacturing_date": manufacturing_date,
        "expiry_date": expiry_date,
    }


# =====================================================================
# Serial Number Lifecycle Services
# =====================================================================

def process_inbound_serials(
    db: Session,
    item_code: str,
    serial_nos: List[str],
    warehouse: str,
    company: Optional[str],
    voucher_type: str,
    voucher_no: str,
    batch_no: Optional[str] = None,
    item_name: Optional[str] = None,
    warranty_expiry_date: Optional[date] = None,
    created_by: Optional[str] = None
) -> List[SerialNo]:
    """
    Activates or registers serial numbers during an inbound transaction (Purchase Receipt,
    positive stock entry, return receipt). Locks records in consistent sorted order with FOR UPDATE.
    """
    if not serial_nos:
        return []

    created_or_updated: List[SerialNo] = []

    # Sort serial numbers to guarantee consistent lock acquisition order and prevent deadlocks
    for sn in sorted(serial_nos):
        filter_expr = [
            SerialNo.item_code == item_code,
            SerialNo.serial_no == sn,
        ]
        if company:
            filter_expr.append(or_(SerialNo.company == company, SerialNo.company == None, SerialNo.company == ""))
        else:
            filter_expr.append(or_(SerialNo.company == None, SerialNo.company == ""))

        existing = db.query(SerialNo).filter(*filter_expr).with_for_update().first()

        if existing:
            if existing.status == "Active":
                raise DuplicateSerialNoError(
                    f"Serial number '{sn}' for item '{item_code}' is already active in warehouse '{existing.warehouse}'."
                )
            
            # If serial was Delivered: allow re-receipt if voucher is a Return or transfer destination leg
            is_return = "return" in voucher_type.lower()
            is_same_voucher_transfer = (
                existing.status == "Delivered"
                and existing.delivery_document_type == voucher_type
                and existing.delivery_document_no == voucher_no
            )
            if existing.status == "Delivered" and not (is_return or is_same_voucher_transfer):
                raise DuplicateSerialNoError(
                    f"Serial number '{sn}' for item '{item_code}' was previously delivered ({existing.delivery_document_type} "
                    f"{existing.delivery_document_no}) and cannot be received as fresh stock unless returned via a return voucher."
                )

            # Reactivating serial into warehouse
            existing.status = "Active"
            existing.warehouse = warehouse
            existing.batch_no = batch_no or existing.batch_no
            existing.purchase_document_type = voucher_type
            existing.purchase_document_no = voucher_no
            existing.delivery_document_type = None
            existing.delivery_document_no = None
            existing.updated_at = func.now()
            created_or_updated.append(existing)
        else:
            # Create fresh serial record
            new_sn = SerialNo(
                id=str(uuid.uuid4()),
                serial_no=sn,
                item_code=item_code,
                item_name=item_name,
                warehouse=warehouse,
                status="Active",
                batch_no=batch_no,
                company=company,
                purchase_document_type=voucher_type,
                purchase_document_no=voucher_no,
                warranty_expiry_date=warranty_expiry_date,
                created_by=created_by,
            )
            db.add(new_sn)
            created_or_updated.append(new_sn)

    db.flush()
    return created_or_updated


def process_outbound_serials(
    db: Session,
    item_code: str,
    serial_nos: List[str],
    warehouse: str,
    company: Optional[str],
    voucher_type: str,
    voucher_no: str,
    batch_no: Optional[str] = None
) -> List[SerialNo]:
    """
    Validates and marks serial numbers as Delivered during outbound transactions.
    Locks records in consistent sorted order with FOR UPDATE to prevent double delivery.
    """
    if not serial_nos:
        return []

    delivered: List[SerialNo] = []

    # Sort serial numbers to guarantee consistent lock acquisition order
    for sn in sorted(serial_nos):
        filter_expr = [
            SerialNo.item_code == item_code,
            SerialNo.serial_no == sn,
        ]
        if company:
            filter_expr.append(or_(SerialNo.company == company, SerialNo.company == None, SerialNo.company == ""))
        else:
            filter_expr.append(or_(SerialNo.company == None, SerialNo.company == ""))

        record = db.query(SerialNo).filter(*filter_expr).with_for_update().first()

        if not record:
            raise SerialNoNotAvailableError(
                f"Serial number '{sn}' for item '{item_code}' does not exist in company '{company}'."
            )

        if record.status != "Active":
            raise SerialNoNotAvailableError(
                f"Serial number '{sn}' for item '{item_code}' is not Active (current status: '{record.status}')."
            )

        if record.warehouse != warehouse:
            raise SerialNoNotAvailableError(
                f"Serial number '{sn}' is currently in warehouse '{record.warehouse}', not requested warehouse '{warehouse}'."
            )

        if batch_no and record.batch_no and record.batch_no != batch_no:
            raise SerialNoNotAvailableError(
                f"Serial number '{sn}' is assigned to batch '{record.batch_no}', not requested batch '{batch_no}'."
            )

        # Transition status
        record.status = "Delivered"
        record.delivery_document_type = voucher_type
        record.delivery_document_no = voucher_no
        record.warehouse = None  # No longer in warehouse stock
        record.updated_at = func.now()
        delivered.append(record)

    db.flush()
    return delivered


def revert_serial_nos(
    db: Session,
    item_code: str,
    serial_nos: List[str],
    company: Optional[str],
    revert_to_warehouse: Optional[str],
    original_direction: str,  # "INBOUND" or "OUTBOUND"
    voucher_no: Optional[str] = None
) -> None:
    """
    Reverts serial numbers upon voucher cancellation:
    - If cancelling an INBOUND voucher: marks serials as Inactive (unless already delivered, which blocks cancellation).
    - If cancelling an OUTBOUND voucher: restores serials to Active in revert_to_warehouse.
    """
    if not serial_nos:
        return

    # Sort serial numbers to guarantee consistent lock acquisition order
    for sn in sorted(serial_nos):
        filter_expr = [
            SerialNo.item_code == item_code,
            SerialNo.serial_no == sn,
        ]
        if company:
            filter_expr.append(or_(SerialNo.company == company, SerialNo.company == None, SerialNo.company == ""))
        else:
            filter_expr.append(or_(SerialNo.company == None, SerialNo.company == ""))

        record = db.query(SerialNo).filter(*filter_expr).with_for_update().first()

        if record:
            if original_direction == "INBOUND":
                # Check if serial was subsequently delivered
                if record.status == "Delivered":
                    raise TrackingValidationError(
                        f"Cannot cancel receipt for serial '{sn}': serial has already been delivered via "
                        f"{record.delivery_document_type} {record.delivery_document_no}."
                    )
                # Check if serial was transferred away from original receipt warehouse
                if revert_to_warehouse and record.warehouse and record.warehouse != revert_to_warehouse:
                    raise TrackingValidationError(
                        f"Cannot cancel receipt for serial '{sn}': serial is currently located in warehouse "
                        f"'{record.warehouse}', not the original receipt warehouse '{revert_to_warehouse}'."
                    )
                if record.status != "Active":
                    raise TrackingValidationError(
                        f"Cannot cancel receipt for serial '{sn}': expected status 'Active', but current status is '{record.status}'."
                    )
                record.status = "Inactive"
                record.warehouse = None
                record.updated_at = func.now()
            elif original_direction == "OUTBOUND":
                if record.status != "Delivered":
                    raise TrackingValidationError(
                        f"Cannot cancel delivery for serial '{sn}': expected status 'Delivered', but current status is '{record.status}'."
                    )
                if voucher_no and record.delivery_document_no and record.delivery_document_no != voucher_no:
                    raise TrackingValidationError(
                        f"Cannot cancel delivery for serial '{sn}': delivery record references "
                        f"{record.delivery_document_type} '{record.delivery_document_no}', not '{voucher_no}'."
                    )
                record.status = "Active"
                record.warehouse = revert_to_warehouse
                record.delivery_document_type = None
                record.delivery_document_no = None
                record.updated_at = func.now()
            elif original_direction == "TRANSFER":
                if record.status != "Active":
                    raise TrackingValidationError(
                        f"Cannot cancel transfer for serial '{sn}': expected status 'Active', but current status is '{record.status}'."
                    )
                record.status = "Active"
                record.warehouse = revert_to_warehouse
                record.delivery_document_type = None
                record.delivery_document_no = None
                record.updated_at = func.now()

    db.flush()


# =====================================================================
# Batch & Batch Balance Lifecycle Services
# =====================================================================

def get_or_create_batch(
    db: Session,
    item_code: str,
    batch_id: str,
    company: Optional[str],
    manufacturing_date: Optional[date] = None,
    expiry_date: Optional[date] = None,
    item_name: Optional[str] = None,
    supplier: Optional[str] = None,
    supplier_batch_no: Optional[str] = None,
    created_by: Optional[str] = None
) -> Batch:
    """
    Retrieves or creates a Batch record. Locks existing row with FOR UPDATE.
    """
    batch = db.query(Batch).filter(
        Batch.item_code == item_code,
        Batch.batch_id == batch_id,
        Batch.company == company
    ).with_for_update().first()

    if not batch:
        batch = Batch(
            id=str(uuid.uuid4()),
            batch_id=batch_id,
            item_code=item_code,
            item_name=item_name,
            manufacturing_date=manufacturing_date,
            expiry_date=expiry_date,
            disabled=False,
            company=company,
            supplier=supplier,
            supplier_batch_no=supplier_batch_no,
            created_by=created_by,
        )
        db.add(batch)
        db.flush()
    else:
        # Update metadata if newly provided
        if manufacturing_date and not batch.manufacturing_date:
            batch.manufacturing_date = manufacturing_date
        if expiry_date and not batch.expiry_date:
            batch.expiry_date = expiry_date
        if supplier and not batch.supplier:
            batch.supplier = supplier
        if supplier_batch_no and not batch.supplier_batch_no:
            batch.supplier_batch_no = supplier_batch_no
        db.flush()

    return batch


def update_batch_balance(
    db: Session,
    item_code: str,
    batch_id: str,
    warehouse: str,
    qty_change: float,
    company: Optional[str],
    allow_negative_stock: bool = False
) -> BatchBalance:
    """
    Updates the stock balance for a batch in a warehouse.
    Uses row-level pessimistic locking (FOR UPDATE) to prevent race conditions.
    """
    record = db.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_id,
        BatchBalance.item_code == item_code,
        BatchBalance.warehouse == warehouse,
        BatchBalance.company == company
    ).with_for_update().first()

    current_qty = float(record.actual_qty) if record else 0.0
    new_qty = current_qty + float(qty_change)

    if new_qty < 0 and not allow_negative_stock:
        raise InsufficientBatchStockError(
            f"Insufficient batch stock for item '{item_code}', batch '{batch_id}' in warehouse '{warehouse}'. "
            f"Available: {current_qty:.4f}, Requested deduction: {abs(qty_change):.4f}."
        )

    if record:
        record.actual_qty = new_qty
        record.last_updated = func.now()
    else:
        record = BatchBalance(
            id=str(uuid.uuid4()),
            batch_id=batch_id,
            item_code=item_code,
            warehouse=warehouse,
            actual_qty=new_qty,
            company=company,
        )
        db.add(record)

    db.flush()
    return record


def process_outbound_batch(
    db: Session,
    item_code: str,
    batch_id: str,
    warehouse: str,
    qty: float,
    posting_date: Optional[date],
    company: Optional[str],
    allow_negative_stock: bool = False
) -> BatchBalance:
    """
    Validates batch availability, expiry, and disabled status, then deducts stock from BatchBalance.
    """
    batch = db.query(Batch).filter(
        Batch.item_code == item_code,
        Batch.batch_id == batch_id,
        Batch.company == company
    ).with_for_update().first()

    if not batch:
        raise TrackingValidationError(
            f"Batch '{batch_id}' for item '{item_code}' does not exist in company '{company}'."
        )

    if batch.disabled:
        raise BatchDisabledError(
            f"Batch '{batch_id}' for item '{item_code}' is disabled."
        )

    # Expiry verification
    if batch.expiry_date and posting_date:
        if isinstance(posting_date, str):
            posting_date = date.fromisoformat(posting_date.split("T")[0].split(" ")[0])
        elif hasattr(posting_date, "date") and callable(getattr(posting_date, "date")):
            posting_date = posting_date.date()
        if batch.expiry_date < posting_date:
            raise BatchExpiredError(
                f"Batch '{batch_id}' for item '{item_code}' expired on {batch.expiry_date} "
                f"(transaction posting date: {posting_date})."
            )

    # Deduct stock
    deduction_qty = -abs(float(qty))
    return update_batch_balance(
        db=db,
        item_code=item_code,
        batch_id=batch_id,
        warehouse=warehouse,
        qty_change=deduction_qty,
        company=company,
        allow_negative_stock=allow_negative_stock
    )


def generate_auto_serials(
    db: Session,
    item_code: str,
    qty: int,
    company: Optional[str] = None,
    prefix: Optional[str] = None
) -> List[str]:
    """
    Generates unique, non-colliding serial numbers for an item in a given company.
    Uses item_code prefix and timestamp counter.
    """
    if qty <= 0:
        return []

    base_prefix = prefix or item_code.replace(" ", "-").upper()
    generated: List[str] = []
    import time
    ts = int(time.time() * 1000) % 1000000

    for i in range(1, qty + 1):
        candidate = f"{base_prefix}-{ts}-{i:03d}"
        filter_expr = [
            SerialNo.item_code == item_code,
            SerialNo.serial_no == candidate,
        ]
        if company:
            filter_expr.append(or_(SerialNo.company == company, SerialNo.company == None, SerialNo.company == ""))
        else:
            filter_expr.append(or_(SerialNo.company == None, SerialNo.company == ""))

        exists = db.query(SerialNo).filter(*filter_expr).first()
        attempts = 0
        while exists and attempts < 100:
            ts += 1
            attempts += 1
            candidate = f"{base_prefix}-{ts}-{i:03d}"
            filter_expr[1] = (SerialNo.serial_no == candidate)
            exists = db.query(SerialNo).filter(*filter_expr).first()

        generated.append(candidate)

    return generated
