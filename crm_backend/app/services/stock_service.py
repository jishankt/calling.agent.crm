from sqlalchemy.orm import Session
from sqlalchemy import text, or_, func
from app.models import StockLedgerEntry, StockBalance, DocumentNamingSetup, Warehouse, SerialNo, BatchBalance
from app.api.naming_series import make_autoname
from app.services.tracking_service import (
    validate_tracking_input,
    format_serial_nos,
    parse_serial_nos,
    process_inbound_serials,
    process_outbound_serials,
    revert_serial_nos,
    get_or_create_batch,
    update_batch_balance,
    process_outbound_batch,
    get_item_tracking_info,
    TrackingValidationError,
    InsufficientBatchStockError,
)
from collections import defaultdict
import uuid

def make_stock_ledger_entry(
    db: Session,
    item_code: str,
    warehouse: str,
    posting_date,
    posting_time: str,
    voucher_type: str,
    voucher_no: str,
    actual_qty: float,
    incoming_rate: float = 0.0,
    company: str = None,
    created_by: str = None,
    project: str = None,
    batch_no: str = None,
    serial_no = None,
    manufacturing_date = None,
    expiry_date = None,
    supplier: str = None,
    supplier_batch_no: str = None,
    warranty_expiry_date = None,
):
    """
    Core function to record a stock transaction.
    1. Validates tracking requirements (serial/batch/expiry) if configured on item.
    2. Fetches and locks current stock balance (with_for_update).
    3. Executes serial and batch lifecycle mutations.
    4. Creates stock ledger entry with serial_no and batch_no recorded.
    5. Updates stock balance.
    Preserves 100% legacy untracked behavior if item has no tracking configured.
    """
    if not item_code or not str(item_code).strip():
        raise ValueError("item_code is required for stock ledger entry.")
    if not warehouse or not str(warehouse).strip():
        raise ValueError("warehouse is required for stock ledger entry.")
    if not posting_date:
        raise ValueError("posting_date is required for stock ledger entry.")
    if not voucher_type or not str(voucher_type).strip():
        raise ValueError("voucher_type is required for stock ledger entry.")
    if not voucher_no or not str(voucher_no).strip():
        raise ValueError("voucher_no is required for stock ledger entry.")
    if actual_qty is None or float(actual_qty) == 0.0:
        raise ValueError("actual_qty cannot be zero or None for stock ledger entry.")

    # 0. Resolve and validate warehouse and company consistency
    wh = db.query(Warehouse).filter(Warehouse.id == warehouse).first()
    if not wh:
        wh = db.query(Warehouse).filter(Warehouse.warehouse_name == warehouse).first()

    # Reject unresolved warehouses for tracked inventory
    tracking_info = get_item_tracking_info(db, item_code)
    if (tracking_info["has_serial_no"] or tracking_info["has_batch_no"]) and not wh:
        raise TrackingValidationError(f"Warehouse '{warehouse}' does not exist.")

    if wh and wh.company:
        if company and str(company) != str(wh.company):
            raise TrackingValidationError(
                f"Warehouse '{warehouse}' belongs to company '{wh.company}', not '{company}'."
            )
        if not company:
            company = wh.company

    # 1. Validate serial/batch tracking requirements
    direction = "INBOUND" if float(actual_qty) > 0 else "OUTBOUND"
    validated = validate_tracking_input(
        db=db,
        item_code=item_code,
        qty=actual_qty,
        serial_no=serial_no,
        batch_no=batch_no,
        manufacturing_date=manufacturing_date,
        expiry_date=expiry_date,
        direction=direction,
    )

    tracking = validated["tracking"]
    parsed_serials = validated["serial_nos"]
    clean_batch = validated["batch_no"]
    resolved_mfg = validated["manufacturing_date"]
    resolved_exp = validated["expiry_date"]

    # 2. Get and lock current stock balance
    balance_record = db.query(StockBalance).filter(
        StockBalance.item_code == item_code,
        StockBalance.warehouse == warehouse
    ).with_for_update().first()

    current_qty = float(balance_record.actual_qty) if balance_record else 0.0

    # 3. Calculate new stock
    new_qty = current_qty + float(actual_qty)
    if new_qty < 0 and not tracking["allow_negative_stock"]:
        raise TrackingValidationError(
            f"Insufficient stock for item '{item_code}' in warehouse '{warehouse}'. "
            f"Current stock: {current_qty:.4f}, requested: {actual_qty:.4f}."
        )
    stock_value_diff = float(actual_qty) * float(incoming_rate)

    # 4. Process serial and batch tracking mutations
    if float(actual_qty) > 0:
        # Inbound tracking mutations
        if tracking["has_batch_no"] and clean_batch:
            get_or_create_batch(
                db=db,
                item_code=item_code,
                batch_id=clean_batch,
                company=company,
                manufacturing_date=resolved_mfg,
                expiry_date=resolved_exp,
                supplier=supplier,
                supplier_batch_no=supplier_batch_no,
                created_by=created_by,
            )
            update_batch_balance(
                db=db,
                item_code=item_code,
                batch_id=clean_batch,
                warehouse=warehouse,
                qty_change=float(actual_qty),
                company=company,
                allow_negative_stock=tracking["allow_negative_stock"],
            )

        if tracking["has_serial_no"] and parsed_serials:
            process_inbound_serials(
                db=db,
                item_code=item_code,
                serial_nos=parsed_serials,
                warehouse=warehouse,
                company=company,
                voucher_type=voucher_type,
                voucher_no=voucher_no,
                batch_no=clean_batch,
                warranty_expiry_date=warranty_expiry_date,
                created_by=created_by,
            )
    elif float(actual_qty) < 0:
        # Outbound tracking mutations
        if tracking["has_batch_no"] and clean_batch:
            process_outbound_batch(
                db=db,
                item_code=item_code,
                batch_id=clean_batch,
                warehouse=warehouse,
                qty=abs(float(actual_qty)),
                posting_date=posting_date,
                company=company,
                allow_negative_stock=tracking["allow_negative_stock"],
            )

        if tracking["has_serial_no"] and parsed_serials:
            process_outbound_serials(
                db=db,
                item_code=item_code,
                serial_nos=parsed_serials,
                warehouse=warehouse,
                company=company,
                voucher_type=voucher_type,
                voucher_no=voucher_no,
                batch_no=clean_batch,
            )

    # 5. Format serial numbers for ledger storage
    formatted_serial_str = format_serial_nos(parsed_serials) if parsed_serials else None

    # 6. Create Ledger Entry
    setup = db.query(DocumentNamingSetup).filter(DocumentNamingSetup.doctype == "Stock Ledger Entry").first()
    series_format = setup.series_list.split('\\n')[0].strip() if setup and setup.series_list else "SLE-.YYYY.-.#####"
    sle_id = make_autoname(series_format, db)

    sle = StockLedgerEntry(
        id=sle_id,
        item_code=item_code,
        warehouse=warehouse,
        posting_date=posting_date,
        posting_time=posting_time,
        voucher_type=voucher_type,
        voucher_no=voucher_no,
        actual_qty=actual_qty,
        qty_after_transaction=new_qty,
        incoming_rate=incoming_rate,
        stock_value_difference=stock_value_diff,
        batch_no=clean_batch,
        serial_no=formatted_serial_str,
        company=company,
        created_by=created_by,
        project=project,
        is_cancelled=False
    )
    db.add(sle)

    # 7. Update Stock Balance
    if balance_record:
        balance_record.actual_qty = new_qty
    else:
        new_balance = StockBalance(
            id=str(uuid.uuid4()),
            item_code=item_code,
            warehouse=warehouse,
            actual_qty=new_qty,
            company=company
        )
        db.add(new_balance)

    db.flush()
    return sle


def cancel_stock_ledger_entries(db: Session, voucher_type: str, voucher_no: str, created_by: str = None):
    """
    Cancels a voucher's stock impact atomically:
    Phase 1: Validation & Locking:
      - Locks all active SLEs for this voucher.
      - Pre-aggregates stock and batch deltas per item, warehouse, and batch.
      - Acquires pessimistic row locks (FOR UPDATE) in sorted order on all StockBalance,
        BatchBalance, and SerialNo records.
      - Verifies that reversal will NOT drive stock or batch balances negative when
        allow_negative_stock is False for that item.
      - Verifies that serial numbers have not moved to an incompatible status (e.g. Delivered)
        or been transferred away from the receipt warehouse.
      - If ANY validation fails on ANY line, raises an exception immediately without mutating state.
    Phase 2: Atomic Execution:
      - Mutates StockBalance and BatchBalance records.
      - Reverts SerialNo states.
      - Sets is_cancelled = True on SLEs.
      - Flushes to session (caller commits or rolls back; never commits inside service function).
    """
    entries = db.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == voucher_type,
        StockLedgerEntry.voucher_no == voucher_no,
        StockLedgerEntry.is_cancelled.isnot(True)
    ).order_by(StockLedgerEntry.id.asc()).with_for_update().all()

    if not entries:
        return False

    stock_deltas = defaultdict(float)
    batch_deltas = defaultdict(float)
    companies = {}

    # 1. Aggregate reversal impacts per (item_code, warehouse) and (item_code, batch_id, warehouse)
    for entry in entries:
        stock_deltas[(entry.item_code, entry.warehouse)] += float(entry.actual_qty)
        if entry.batch_no:
            batch_deltas[(entry.item_code, entry.batch_no, entry.warehouse)] += float(entry.actual_qty)
        if entry.company:
            companies[entry.item_code] = entry.company

    # 2. Phase 1 Validation: Stock Balances
    # Sort keys for consistent row lock acquisition order (prevents deadlocks)
    locked_balances = {}
    for (item_code, warehouse) in sorted(stock_deltas.keys()):
        tracking = get_item_tracking_info(db, item_code)
        allow_neg = tracking["allow_negative_stock"]
        reversal_qty = stock_deltas[(item_code, warehouse)]

        balance_record = db.query(StockBalance).filter(
            StockBalance.item_code == item_code,
            StockBalance.warehouse == warehouse
        ).with_for_update().first()

        current_qty = float(balance_record.actual_qty) if balance_record else 0.0
        projected_qty = current_qty - reversal_qty

        # Reversing a receipt / positive movement decreases balance: check for negative stock
        if projected_qty < 0 and not allow_neg:
            raise TrackingValidationError(
                f"Cannot cancel {voucher_type} '{voucher_no}': Reversing {reversal_qty:.4f} units of "
                f"item '{item_code}' in warehouse '{warehouse}' would result in negative stock "
                f"({projected_qty:.4f}) and negative stock is disallowed."
            )
        locked_balances[(item_code, warehouse)] = (balance_record, projected_qty, allow_neg)

    # 3. Phase 1 Validation: Batch Balances
    locked_batch_balances = {}
    for (item_code, batch_id, warehouse) in sorted(batch_deltas.keys()):
        co = companies.get(item_code)
        tracking = get_item_tracking_info(db, item_code)
        allow_neg = tracking["allow_negative_stock"]
        reversal_batch_qty = batch_deltas[(item_code, batch_id, warehouse)]

        bb_record = db.query(BatchBalance).filter(
            BatchBalance.batch_id == batch_id,
            BatchBalance.item_code == item_code,
            BatchBalance.warehouse == warehouse,
            BatchBalance.company == co
        ).with_for_update().first()

        current_batch_qty = float(bb_record.actual_qty) if bb_record else 0.0
        projected_batch_qty = current_batch_qty - reversal_batch_qty

        if projected_batch_qty < 0 and not allow_neg:
            raise InsufficientBatchStockError(
                f"Cannot cancel {voucher_type} '{voucher_no}': Reversing batch '{batch_id}' of "
                f"item '{item_code}' in warehouse '{warehouse}' would result in negative batch "
                f"balance ({projected_batch_qty:.4f}) and negative stock is disallowed. "
                f"Current batch balance: {current_batch_qty:.4f}."
            )
        locked_batch_balances[(item_code, batch_id, warehouse)] = (bb_record, projected_batch_qty, reversal_batch_qty, co, allow_neg)

    # 4. Phase 1 Validation: Serial Numbers
    # Map all serial movements within this voucher across entries
    serial_movements = {}
    for entry in entries:
        if entry.serial_no:
            sns = parse_serial_nos(entry.serial_no)
            is_inbound = float(entry.actual_qty) > 0
            for sn in sns:
                key = (entry.item_code, sn)
                if key not in serial_movements:
                    serial_movements[key] = {
                        "item_code": entry.item_code,
                        "serial_no": sn,
                        "company": entry.company,
                        "inbound_wh": None,
                        "outbound_wh": None,
                    }
                if is_inbound:
                    serial_movements[key]["inbound_wh"] = entry.warehouse
                else:
                    serial_movements[key]["outbound_wh"] = entry.warehouse

    # Sort serials for consistent row lock acquisition order (prevents deadlocks)
    locked_serials = {}
    for (item_code, sn) in sorted(serial_movements.keys()):
        mov = serial_movements[(item_code, sn)]
        filter_expr = [
            SerialNo.item_code == item_code,
            SerialNo.serial_no == sn,
        ]
        if mov["company"]:
            filter_expr.append(or_(SerialNo.company == mov["company"], SerialNo.company == None, SerialNo.company == ""))
        else:
            filter_expr.append(or_(SerialNo.company == None, SerialNo.company == ""))

        sn_record = db.query(SerialNo).filter(*filter_expr).with_for_update().first()
        if not sn_record:
            raise TrackingValidationError(
                f"Serial number '{sn}' for item '{item_code}' does not exist."
            )

        in_wh = mov["inbound_wh"]
        out_wh = mov["outbound_wh"]

        if in_wh and out_wh:
            # Transfer: Serial was moved from out_wh to in_wh in this voucher
            # Valid completed state: must currently be Active in in_wh (destination warehouse)
            if sn_record.status == "Delivered":
                raise TrackingValidationError(
                    f"Cannot cancel transfer for serial '{sn}': serial has already been delivered via "
                    f"{sn_record.delivery_document_type} {sn_record.delivery_document_no}."
                )
            if sn_record.status != "Active":
                raise TrackingValidationError(
                    f"Cannot cancel transfer for serial '{sn}': expected status 'Active' in destination warehouse "
                    f"'{in_wh}', but current status is '{sn_record.status}'."
                )
            if sn_record.warehouse != in_wh:
                raise TrackingValidationError(
                    f"Cannot cancel transfer for serial '{sn}': serial is currently located in warehouse "
                    f"'{sn_record.warehouse}', not destination warehouse '{in_wh}'."
                )
            locked_serials[(item_code, sn)] = (sn_record, "TRANSFER", out_wh)

        elif in_wh and not out_wh:
            # Pure inbound receipt: must currently be Active in in_wh
            if sn_record.status == "Delivered":
                raise TrackingValidationError(
                    f"Cannot cancel receipt for serial '{sn}': serial has already been delivered via "
                    f"{sn_record.delivery_document_type} {sn_record.delivery_document_no}."
                )
            if sn_record.status != "Active":
                raise TrackingValidationError(
                    f"Cannot cancel receipt for serial '{sn}': expected status 'Active', but current status is '{sn_record.status}'."
                )
            if sn_record.warehouse != in_wh:
                raise TrackingValidationError(
                    f"Cannot cancel receipt for serial '{sn}': serial is currently located in warehouse "
                    f"'{sn_record.warehouse}', not the original receipt warehouse '{in_wh}'."
                )
            locked_serials[(item_code, sn)] = (sn_record, "INBOUND", in_wh)

        elif out_wh and not in_wh:
            # Pure outbound delivery: must currently be Delivered referencing this voucher
            if sn_record.status != "Delivered":
                raise TrackingValidationError(
                    f"Cannot cancel delivery for serial '{sn}': expected status 'Delivered', but current status is '{sn_record.status}'."
                )
            if sn_record.delivery_document_no and sn_record.delivery_document_no != voucher_no:
                raise TrackingValidationError(
                    f"Cannot cancel delivery for serial '{sn}': delivery record references "
                    f"{sn_record.delivery_document_type} '{sn_record.delivery_document_no}', not '{voucher_no}'."
                )
            locked_serials[(item_code, sn)] = (sn_record, "OUTBOUND", out_wh)

    # 5. Phase 2 Execution: All validations passed, mutate records
    for (item_code, warehouse), (balance_record, projected_qty, allow_neg) in locked_balances.items():
        if balance_record:
            balance_record.actual_qty = projected_qty
            db.add(balance_record)
        else:
            new_bal = StockBalance(
                id=str(uuid.uuid4()),
                item_code=item_code,
                warehouse=warehouse,
                actual_qty=projected_qty,
                company=companies.get(item_code)
            )
            db.add(new_bal)

    for (item_code, batch_id, warehouse), (bb_record, projected_batch_qty, reversal_batch_qty, co, allow_neg) in locked_batch_balances.items():
        update_batch_balance(
            db=db,
            item_code=item_code,
            batch_id=batch_id,
            warehouse=warehouse,
            qty_change=-reversal_batch_qty,
            company=co,
            allow_negative_stock=allow_neg
        )

    for (item_code, sn), (sn_record, action, target_wh) in locked_serials.items():
        if action == "TRANSFER":
            sn_record.status = "Active"
            sn_record.warehouse = target_wh  # Restored to original source warehouse
            sn_record.delivery_document_type = None
            sn_record.delivery_document_no = None
            sn_record.updated_at = func.now()
            db.add(sn_record)
        elif action == "INBOUND":
            if "return" in voucher_type.lower():
                sn_record.status = "Delivered"
                sn_record.warehouse = None
            else:
                sn_record.status = "Inactive"
                sn_record.warehouse = None
            sn_record.delivery_document_type = None
            sn_record.delivery_document_no = None
            sn_record.updated_at = func.now()
            db.add(sn_record)
        elif action == "OUTBOUND":
            sn_record.status = "Active"
            sn_record.warehouse = target_wh  # Restored to original outbound warehouse
            sn_record.delivery_document_type = None
            sn_record.delivery_document_no = None
            sn_record.updated_at = func.now()
            db.add(sn_record)

    for entry in entries:
        entry.is_cancelled = True
        db.add(entry)

    db.flush()
    return True

