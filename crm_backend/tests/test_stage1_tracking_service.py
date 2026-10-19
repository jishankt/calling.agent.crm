"""
Comprehensive automated test suite for Phase 3 Stage 1:
Serial Number and Batch Tracking Domain Validation and Service Functions.
Tests domain validation, lifecycle state transitions, pessimistic locking,
and transactional ledger operations.
"""

import pytest
from datetime import date, timedelta, datetime
import uuid
import threading
from sqlalchemy import text
from app.database import engine, SessionLocal
from app.models import ItemMaster, Warehouse, StockLedgerEntry, StockBalance, SerialNo, Batch, BatchBalance
from app.standard_reports.core.stock_ledger.stock_ledger import execute as execute_stock_ledger_report
from app.services.tracking_service import (
    parse_serial_nos,
    format_serial_nos,
    get_item_tracking_info,
    validate_tracking_input,
    process_inbound_serials,
    process_outbound_serials,
    revert_serial_nos,
    get_or_create_batch,
    update_batch_balance,
    process_outbound_batch,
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
)
from app.services.stock_service import make_stock_ledger_entry, cancel_stock_ledger_entries


@pytest.fixture(scope="module")
def db_session():
    """Provides a database session set to 'comp_1' test schema."""
    session = SessionLocal()
    session.active_schema = "comp_1"
    session.execute(text("SET search_path TO comp_1, public"))
    yield session
    session.rollback()
    session.close()


@pytest.fixture(scope="module")
def test_setup(db_session):
    """Sets up valid test company, items and warehouse in comp_1."""
    # Authoritative company for comp_1
    company_id = "5a0256d0-67d7-42d7-98ed-cb33cd6e29bc"
    
    # Get valid item_group and uom in comp_1
    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()

    # Ensure warehouse exists
    wh = db_session.query(Warehouse).filter(Warehouse.id == "TEST-WH-STAGE1").first()
    if not wh:
        wh = Warehouse(
            id="TEST-WH-STAGE1",
            warehouse_name="Test Warehouse Stage 1",
            company=company_id,
            is_group=False
        )
        db_session.add(wh)

    # 1. Untracked Item
    untracked = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-UNTRACKED-1").first()
    if not untracked:
        untracked = ItemMaster(
            item_code="ITEM-UNTRACKED-1",
            item_name="Untracked Widget",
            has_serial_no=False,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(untracked)

    # 2. Serial-tracked Item
    serial_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SERIAL-1").first()
    if not serial_item:
        serial_item = ItemMaster(
            item_code="ITEM-SERIAL-1",
            item_name="Serial Laptop",
            has_serial_no=True,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(serial_item)

    # 3. Batch-tracked Item with Expiry
    batch_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-BATCH-EXP-1").first()
    if not batch_item:
        batch_item = ItemMaster(
            item_code="ITEM-BATCH-EXP-1",
            item_name="Pharma Medicine",
            has_serial_no=False,
            has_batch_no=True,
            has_expiry_date=True,
            shelf_life_in_days=90,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(batch_item)

    # 4. Dual Tracked Item (Serial + Batch)
    dual_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-DUAL-1").first()
    if not dual_item:
        dual_item = ItemMaster(
            item_code="ITEM-DUAL-1",
            item_name="Medical Device",
            has_serial_no=True,
            has_batch_no=True,
            has_expiry_date=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(dual_item)

    # 5. Untracked Item with allow_negative_stock = True
    neg_allowed = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-NEG-ALLOWED").first()
    if not neg_allowed:
        neg_allowed = ItemMaster(
            item_code="ITEM-NEG-ALLOWED",
            item_name="Item Neg Allowed",
            has_serial_no=False,
            has_batch_no=False,
            allow_negative_stock=True,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(neg_allowed)
    else:
        neg_allowed.allow_negative_stock = True
        db_session.add(neg_allowed)

    # Ensure target warehouse exists for transfer tests
    wh_target = db_session.query(Warehouse).filter(Warehouse.id == "TEST-WH-STAGE1-2").first()
    if not wh_target:
        wh_target = Warehouse(
            id="TEST-WH-STAGE1-2",
            warehouse_name="Test Warehouse Stage 1 Target",
            company=company_id,
            is_group=False
        )
        db_session.add(wh_target)

    db_session.commit()
    return {
        "warehouse": "TEST-WH-STAGE1",
        "warehouse_target": "TEST-WH-STAGE1-2",
        "company": company_id
    }


# =====================================================================
# Unit Tests: Parsing & Utilities
# =====================================================================

def test_parse_serial_nos():
    # Newline separated
    assert parse_serial_nos("SN-001\nSN-002\nSN-003") == ["SN-001", "SN-002", "SN-003"]
    # Comma separated
    assert parse_serial_nos("SN-001, SN-002, SN-003") == ["SN-001", "SN-002", "SN-003"]
    # Mixed newlines, carriage returns, commas and extra spaces
    assert parse_serial_nos("SN-001, \r\nSN-002\n  SN-003  , SN-004\n\n") == ["SN-001", "SN-002", "SN-003", "SN-004"]
    # List of strings
    assert parse_serial_nos(["SN-001", "SN-002", "SN-003"]) == ["SN-001", "SN-002", "SN-003"]
    # None or empty
    assert parse_serial_nos(None) == []
    assert parse_serial_nos("") == []


def test_format_serial_nos():
    assert format_serial_nos(["SN-1", "SN-2"]) == "SN-1\nSN-2"
    assert format_serial_nos([]) == ""


# =====================================================================
# Validation Tests: Item Tracking Requirements
# =====================================================================

def test_validate_untracked_item(db_session, test_setup):
    # Untracked item with no serial/batch should pass cleanly
    res = validate_tracking_input(db_session, "ITEM-UNTRACKED-1", qty=10)
    assert res["serial_nos"] == []
    assert res["batch_no"] is None

    # Providing serials to untracked item must raise TrackingValidationError
    with pytest.raises(TrackingValidationError):
        validate_tracking_input(db_session, "ITEM-UNTRACKED-1", qty=2, serial_no="SN-1\nSN-2")

    # Providing batch to untracked item must raise TrackingValidationError
    with pytest.raises(TrackingValidationError):
        validate_tracking_input(db_session, "ITEM-UNTRACKED-1", qty=5, batch_no="BATCH-001")


def test_validate_serial_tracking(db_session, test_setup):
    # Missing serials for serial-tracked item
    with pytest.raises(SerialNoRequiredError):
        validate_tracking_input(db_session, "ITEM-SERIAL-1", qty=2)

    # Fractional quantity for serial item
    with pytest.raises(FractionalSerialQtyError):
        validate_tracking_input(db_session, "ITEM-SERIAL-1", qty=2.5, serial_no="SN-1\nSN-2")

    # Count mismatch: qty=3 but 2 serials provided
    with pytest.raises(SerialNoCountMismatchError):
        validate_tracking_input(db_session, "ITEM-SERIAL-1", qty=3, serial_no="SN-1\nSN-2")

    # Internal duplicate serials in transaction
    with pytest.raises(TrackingValidationError):
        validate_tracking_input(db_session, "ITEM-SERIAL-1", qty=2, serial_no="SN-1\nSN-1")

    # Correct input
    res = validate_tracking_input(db_session, "ITEM-SERIAL-1", qty=2, serial_no="SN-101\nSN-102")
    assert res["serial_nos"] == ["SN-101", "SN-102"]


def test_validate_batch_tracking(db_session, test_setup):
    # Missing batch number for batch-tracked item
    with pytest.raises(BatchNoRequiredError):
        validate_tracking_input(db_session, "ITEM-BATCH-EXP-1", qty=10)

    # Missing expiry date on inbound when item tracks expiry
    with pytest.raises(BatchExpiryRequiredError):
        validate_tracking_input(db_session, "ITEM-BATCH-EXP-1", qty=10, batch_no="BAT-2026-A", direction="INBOUND")

    # Automatic expiry calculation from mfg_date + shelf_life_in_days (90 days)
    mfg = date(2026, 1, 1)
    res = validate_tracking_input(
        db_session, "ITEM-BATCH-EXP-1", qty=10, batch_no="BAT-2026-A",
        manufacturing_date=mfg, direction="INBOUND"
    )
    assert res["batch_no"] == "BAT-2026-A"
    assert res["expiry_date"] == mfg + timedelta(days=90)


# =====================================================================
# Domain Service Tests: Serial Lifecycle & Locking
# =====================================================================

def test_serial_lifecycle(db_session, test_setup):
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    sn_list = [f"SN-TEST-{uuid.uuid4().hex[:6]}" for _ in range(2)]

    # 1. Inbound activation
    created = process_inbound_serials(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        serial_nos=sn_list,
        warehouse=wh,
        company=co,
        voucher_type="Purchase Receipt",
        voucher_no="PR-001"
    )
    assert len(created) == 2
    for sn in created:
        assert sn.status == "Active"
        assert sn.warehouse == wh

    # 2. Duplicate active serial registration must raise DuplicateSerialNoError
    with pytest.raises(DuplicateSerialNoError):
        process_inbound_serials(
            db=db_session,
            item_code="ITEM-SERIAL-1",
            serial_nos=[sn_list[0]],
            warehouse=wh,
            company=co,
            voucher_type="Purchase Receipt",
            voucher_no="PR-002"
        )

    # 3. Outbound delivery from wrong warehouse must raise SerialNoNotAvailableError
    with pytest.raises(SerialNoNotAvailableError):
        process_outbound_serials(
            db=db_session,
            item_code="ITEM-SERIAL-1",
            serial_nos=sn_list,
            warehouse="NON-EXISTENT-WH",
            company=co,
            voucher_type="Delivery Note",
            voucher_no="DN-001"
        )

    # 4. Outbound delivery from correct warehouse
    delivered = process_outbound_serials(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        serial_nos=sn_list,
        warehouse=wh,
        company=co,
        voucher_type="Delivery Note",
        voucher_no="DN-001"
    )
    assert len(delivered) == 2
    for sn in delivered:
        assert sn.status == "Delivered"
        assert sn.warehouse is None
        assert sn.delivery_document_no == "DN-001"

    # 5. Delivering already delivered serial must raise SerialNoNotAvailableError
    with pytest.raises(SerialNoNotAvailableError):
        process_outbound_serials(
            db=db_session,
            item_code="ITEM-SERIAL-1",
            serial_nos=[sn_list[0]],
            warehouse=wh,
            company=co,
            voucher_type="Delivery Note",
            voucher_no="DN-002"
        )


# =====================================================================
# Domain Service Tests: Batch Lifecycle & Balance Locking
# =====================================================================

def test_batch_lifecycle_and_balances(db_session, test_setup):
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    batch_id = f"BAT-{uuid.uuid4().hex[:6]}"
    exp_date = date.today() + timedelta(days=60)

    # 1. Inbound batch receipt (qty = 50)
    batch = get_or_create_batch(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        batch_id=batch_id,
        company=co,
        expiry_date=exp_date
    )
    assert batch.batch_id == batch_id
    assert batch.disabled is False

    bb = update_batch_balance(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        batch_id=batch_id,
        warehouse=wh,
        qty_change=50.0,
        company=co
    )
    assert float(bb.actual_qty) == 50.0

    # 2. Outbound batch deduction (qty = 20) -> remaining 30
    bb_after = process_outbound_batch(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        batch_id=batch_id,
        warehouse=wh,
        qty=20.0,
        posting_date=date.today(),
        company=co
    )
    assert float(bb_after.actual_qty) == 30.0

    # 3. Insufficient batch stock deduction (request 40 when balance is 30)
    with pytest.raises(InsufficientBatchStockError):
        process_outbound_batch(
            db=db_session,
            item_code="ITEM-BATCH-EXP-1",
            batch_id=batch_id,
            warehouse=wh,
            qty=40.0,
            posting_date=date.today(),
            company=co,
            allow_negative_stock=False
        )

    # 4. Outbound rejected for disabled batch
    batch.disabled = True
    db_session.flush()
    with pytest.raises(BatchDisabledError):
        process_outbound_batch(
            db=db_session,
            item_code="ITEM-BATCH-EXP-1",
            batch_id=batch_id,
            warehouse=wh,
            qty=5.0,
            posting_date=date.today(),
            company=co
        )
    batch.disabled = False
    db_session.flush()

    # 5. Outbound rejected for expired batch
    expired_batch_id = f"EXP-{uuid.uuid4().hex[:6]}"
    get_or_create_batch(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        batch_id=expired_batch_id,
        company=co,
        expiry_date=date(2020, 1, 1)  # expired in past
    )
    update_batch_balance(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        batch_id=expired_batch_id,
        warehouse=wh,
        qty_change=10.0,
        company=co
    )
    with pytest.raises(BatchExpiredError):
        process_outbound_batch(
            db=db_session,
            item_code="ITEM-BATCH-EXP-1",
            batch_id=expired_batch_id,
            warehouse=wh,
            qty=5.0,
            posting_date=date.today(),
            company=co
        )


# =====================================================================
# Integrated Service Tests: make_stock_ledger_entry & Rollback
# =====================================================================

def test_make_stock_ledger_entry_tracked(db_session, test_setup):
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    sn_val = f"SN-INT-{uuid.uuid4().hex[:6]}"

    # Inbound transaction via make_stock_ledger_entry
    sle = make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no="PR-INT-001",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=co,
        serial_no=sn_val
    )
    assert sle.serial_no == sn_val
    assert sle.actual_qty == 1.0

    # Verify SerialNo is Active in warehouse
    sn_record = db_session.query(SerialNo).filter(
        SerialNo.serial_no == sn_val,
        SerialNo.company == co
    ).first()
    assert sn_record is not None
    assert sn_record.status == "Active"
    assert sn_record.warehouse == wh
    db_session.commit()


def test_transaction_rollback_on_failure(db_session, test_setup):
    """
    Verifies that if serial validation fails, the entire transaction rolls back cleanly
    without leaving orphan stock balance or ledger entries.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]

    # Initial balance
    sb_before = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1",
        StockBalance.warehouse == wh
    ).first()
    qty_before = float(sb_before.actual_qty) if sb_before else 0.0

    try:
        # Attempt transaction with quantity 2 but only 1 serial number
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-SERIAL-1",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="10:00:00",
            voucher_type="Purchase Receipt",
            voucher_no="PR-FAIL-001",
            actual_qty=2.0,
            incoming_rate=100.0,
            company=co,
            serial_no="ONLY-ONE-SN"
        )
    except SerialNoCountMismatchError:
        db_session.rollback()

    # Re-verify in fresh transaction: balance unchanged
    sb_after = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1",
        StockBalance.warehouse == wh
    ).first()
    qty_after = float(sb_after.actual_qty) if sb_after else 0.0
    assert qty_before == qty_after


def test_cancellation_preserves_history(db_session, test_setup):
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    sn_val = f"SN-CAN-{uuid.uuid4().hex[:6]}"
    v_no = f"SE-CAN-{uuid.uuid4().hex[:6]}"

    # Post inbound
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Stock Entry",
        voucher_no=v_no,
        actual_qty=1.0,
        company=co,
        serial_no=sn_val
    )

    # Cancel voucher
    cancel_stock_ledger_entries(
        db=db_session,
        voucher_type="Stock Entry",
        voucher_no=v_no
    )

    # Ledger entry is NOT physically deleted; is_cancelled is True
    entry = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Entry",
        StockLedgerEntry.voucher_no == v_no
    ).first()
    assert entry is not None
    assert entry.is_cancelled is True

    # Serial number status is transitioned to Inactive
    sn_rec = db_session.query(SerialNo).filter(
        SerialNo.serial_no == sn_val,
        SerialNo.company == co
    ).first()
    assert sn_rec.status == "Inactive"
    db_session.commit()


def test_make_stock_ledger_entry_untracked_legacy(db_session, test_setup):
    """
    Verifies that legacy items without tracking can post stock entries without
    any serial or batch parameters, preserving 100% backward compatibility.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]

    sle = make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-UNTRACKED-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="12:00:00",
        voucher_type="Stock Entry",
        voucher_no="SE-LEGACY-001",
        actual_qty=5.0,
        incoming_rate=25.0,
        company=co
    )
    assert sle.serial_no is None
    assert sle.batch_no is None
    assert sle.actual_qty == 5.0
    db_session.commit()


def test_dual_tracked_item(db_session, test_setup):
    """
    Verifies that items requiring BOTH serial and batch tracking enforce both.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    batch_val = f"BAT-DUAL-{uuid.uuid4().hex[:6]}"
    sn_val = f"SN-DUAL-{uuid.uuid4().hex[:6]}"

    # Missing batch should fail
    with pytest.raises(BatchNoRequiredError):
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-DUAL-1",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="13:00:00",
            voucher_type="Purchase Receipt",
            voucher_no="PR-DUAL-001",
            actual_qty=1.0,
            company=co,
            serial_no=sn_val
        )

    # Missing serial should fail
    with pytest.raises(SerialNoRequiredError):
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-DUAL-1",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="13:00:00",
            voucher_type="Purchase Receipt",
            voucher_no="PR-DUAL-001",
            actual_qty=1.0,
            company=co,
            batch_no=batch_val
        )

    # Both provided should succeed
    sle = make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DUAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="13:00:00",
        voucher_type="Purchase Receipt",
        voucher_no="PR-DUAL-001",
        actual_qty=1.0,
        company=co,
        batch_no=batch_val,
        serial_no=sn_val
    )
    assert sle.batch_no == batch_val
    assert sle.serial_no == sn_val
    db_session.commit()


# =====================================================================
# Additional Robustness & Concurrency Integration Tests (PostgreSQL)
# =====================================================================

def test_repeated_cancellation_and_double_reversal_prevention(db_session, test_setup):
    """
    Verifies that calling cancel_stock_ledger_entries repeatedly:
    1. Successfully cancels on first execution (returns True, decrements stock & batch, inactivates serial).
    2. Safely returns False on subsequent execution without double-decrementing any balances.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    v_no = f"PR-REP-CANCEL-{uuid.uuid4().hex[:6]}"
    batch_val = f"BAT-REP-{uuid.uuid4().hex[:6]}"
    sn_val = f"SN-REP-{uuid.uuid4().hex[:6]}"

    # Initial posting
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DUAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_no,
        actual_qty=1.0,
        company=co,
        batch_no=batch_val,
        serial_no=sn_val
    )
    db_session.commit()

    sb_before = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-DUAL-1", StockBalance.warehouse == wh
    ).first()
    bb_before = db_session.query(BatchBalance).filter(
        BatchBalance.item_code == "ITEM-DUAL-1", BatchBalance.batch_id == batch_val, BatchBalance.warehouse == wh
    ).first()
    sn_before = db_session.query(SerialNo).filter(
        SerialNo.serial_no == sn_val, SerialNo.company == co
    ).first()

    qty_before = float(sb_before.actual_qty)
    assert qty_before >= 1.0
    assert float(bb_before.actual_qty) == 1.0
    assert sn_before.status == "Active"

    # 1. First cancellation: must succeed
    res1 = cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_no)
    assert res1 is True
    db_session.commit()

    sb_after1 = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-DUAL-1", StockBalance.warehouse == wh
    ).first()
    bb_after1 = db_session.query(BatchBalance).filter(
        BatchBalance.item_code == "ITEM-DUAL-1", BatchBalance.batch_id == batch_val, BatchBalance.warehouse == wh
    ).first()
    sn_after1 = db_session.query(SerialNo).filter(
        SerialNo.serial_no == sn_val, SerialNo.company == co
    ).first()

    assert float(sb_after1.actual_qty) == qty_before - 1.0
    assert float(bb_after1.actual_qty) == 0.0
    assert sn_after1.status == "Inactive"
    assert sn_after1.warehouse is None

    # 2. Second cancellation attempt: must return False and NOT alter balances again
    res2 = cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_no)
    assert res2 is False
    db_session.commit()

    sb_after2 = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-DUAL-1", StockBalance.warehouse == wh
    ).first()
    bb_after2 = db_session.query(BatchBalance).filter(
        BatchBalance.item_code == "ITEM-DUAL-1", BatchBalance.batch_id == batch_val, BatchBalance.warehouse == wh
    ).first()
    sn_after2 = db_session.query(SerialNo).filter(
        SerialNo.serial_no == sn_val, SerialNo.company == co
    ).first()

    assert float(sb_after2.actual_qty) == float(sb_after1.actual_qty)
    assert float(bb_after2.actual_qty) == float(bb_after1.actual_qty)
    assert sn_after2.status == "Inactive"


def test_rollback_after_stock_balance_change_on_failure(db_session, test_setup):
    """
    Verifies transaction atomicity: if an error occurs during stock ledger posting,
    the entire session rollback leaves stock balance, serials, and batches completely pristine.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    sn_val = f"SN-ATOMIC-{uuid.uuid4().hex[:6]}"
    v_no = f"PR-ATOMIC-{uuid.uuid4().hex[:6]}"

    # Pre-register the serial so a subsequent attempt to receive the same serial will fail
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_no,
        actual_qty=1.0,
        company=co,
        serial_no=sn_val
    )
    db_session.commit()

    sb_init = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh
    ).first()
    qty_init = float(sb_init.actual_qty)

    # Attempt another posting with the exact same serial -> must fail and roll back
    with pytest.raises(DuplicateSerialNoError):
        try:
            make_stock_ledger_entry(
                db=db_session,
                item_code="ITEM-SERIAL-1",
                warehouse=wh,
                posting_date=date.today(),
                posting_time="10:00:00",
                voucher_type="Purchase Receipt",
                voucher_no=f"PR-FAIL-{uuid.uuid4().hex[:6]}",
                actual_qty=1.0,
                company=co,
                serial_no=sn_val
            )
        except Exception:
            db_session.rollback()
            raise

    # Verify no partial stock balance change occurred
    sb_after = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh
    ).first()
    assert float(sb_after.actual_qty) == qty_init


def test_cancelled_entries_excluded_from_reports_and_totals(db_session, test_setup):
    """
    Verifies that cancelled stock ledger entries are properly excluded from
    the standard stock ledger report and ledger API queries by default.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    v_active = f"PR-ACTIVE-{uuid.uuid4().hex[:6]}"
    v_cancelled = f"PR-CANCEL-{uuid.uuid4().hex[:6]}"

    # Post first voucher and cancel it
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-UNTRACKED-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_cancelled,
        actual_qty=5.0,
        company=co
    )
    db_session.commit()
    cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_cancelled)
    db_session.commit()

    # Post second voucher (active)
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-UNTRACKED-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_active,
        actual_qty=3.0,
        company=co
    )
    db_session.commit()

    # 1. Standard Report with default filters (include_cancelled=False)
    cols, rows = execute_stock_ledger_report(
        filters={"item_code": "ITEM-UNTRACKED-1", "warehouse": wh},
        db=db_session
    )
    vouchers_in_report = [r["voucher_no"] for r in rows]
    assert v_active in vouchers_in_report
    assert v_cancelled not in vouchers_in_report

    # 2. Standard Report with include_cancelled=True
    cols_all, rows_all = execute_stock_ledger_report(
        filters={"item_code": "ITEM-UNTRACKED-1", "warehouse": wh, "include_cancelled": True},
        db=db_session
    )
    vouchers_all = [r["voucher_no"] for r in rows_all]
    assert v_active in vouchers_all
    assert v_cancelled in vouchers_all


def test_concurrent_duplicate_serial_receipt(test_setup):
    """
    PostgreSQL Integration Test: Simulates two concurrent threads trying to receive
    the exact same serial number simultaneously. Exactly one must succeed, and the
    other must fail with DuplicateSerialNoError / IntegrityError and roll back cleanly.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    sn_val = f"SN-RACE-{uuid.uuid4().hex[:6]}"

    results = {}
    errors = {}

    def worker(worker_id):
        session = SessionLocal()
        session.active_schema = "comp_1"
        session.execute(text("SET search_path TO comp_1, public"))
        try:
            sle = make_stock_ledger_entry(
                db=session,
                item_code="ITEM-SERIAL-1",
                warehouse=wh,
                posting_date=date.today(),
                posting_time="10:00:00",
                voucher_type="Purchase Receipt",
                voucher_no=f"PR-CONCURR-{worker_id}-{uuid.uuid4().hex[:4]}",
                actual_qty=1.0,
                company=co,
                serial_no=sn_val
            )
            session.commit()
            results[worker_id] = sle.id
        except Exception as e:
            session.rollback()
            errors[worker_id] = e
        finally:
            session.close()

    t1 = threading.Thread(target=worker, args=(1,))
    t2 = threading.Thread(target=worker, args=(2,))
    t1.start()
    t2.start()
    t1.join()
    t2.join()

    # Exactly one thread succeeded and one failed
    assert len(results) == 1, f"Expected 1 success, got {len(results)}. Errors: {errors}"
    assert len(errors) == 1, f"Expected 1 error, got {len(errors)}. Results: {results}"
    
    # Check that in PostgreSQL only 1 SerialNo record exists with status Active
    verify_session = SessionLocal()
    verify_session.active_schema = "comp_1"
    verify_session.execute(text("SET search_path TO comp_1, public"))
    try:
        count = verify_session.query(SerialNo).filter(
            SerialNo.serial_no == sn_val, SerialNo.company == co
        ).count()
        assert count == 1
    finally:
        verify_session.close()


def test_concurrent_batch_consumption(test_setup):
    """
    PostgreSQL Integration Test: Tests pessimistic row locking (.with_for_update())
    during concurrent batch consumption. Two threads simultaneously attempt to consume
    4.0 units from a batch that only has 5.0 units available.
    Exactly one thread must succeed and the other must raise InsufficientBatchStockError.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    batch_val = f"BAT-RACE-{uuid.uuid4().hex[:6]}"

    # Setup initial batch with 5 units
    init_session = SessionLocal()
    init_session.active_schema = "comp_1"
    init_session.execute(text("SET search_path TO comp_1, public"))
    try:
        make_stock_ledger_entry(
            db=init_session,
            item_code="ITEM-BATCH-EXP-1",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="10:00:00",
            voucher_type="Purchase Receipt",
            voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
            actual_qty=5.0,
            company=co,
            batch_no=batch_val,
            expiry_date=date.today() + timedelta(days=30)
        )
        init_session.commit()
    finally:
        init_session.close()

    results = {}
    errors = {}

    def consumer(worker_id):
        session = SessionLocal()
        session.active_schema = "comp_1"
        session.execute(text("SET search_path TO comp_1, public"))
        try:
            sle = make_stock_ledger_entry(
                db=session,
                item_code="ITEM-BATCH-EXP-1",
                warehouse=wh,
                posting_date=date.today(),
                posting_time="10:00:00",
                voucher_type="Delivery Note",
                voucher_no=f"DN-CONCURR-{worker_id}-{uuid.uuid4().hex[:4]}",
                actual_qty=-4.0,
                company=co,
                batch_no=batch_val
            )
            session.commit()
            results[worker_id] = sle.id
        except Exception as e:
            session.rollback()
            errors[worker_id] = e
        finally:
            session.close()

    t1 = threading.Thread(target=consumer, args=(1,))
    t2 = threading.Thread(target=consumer, args=(2,))
    t1.start()
    t2.start()
    t1.join()
    t2.join()

    # One succeeded, one failed with InsufficientBatchStockError
    assert len(results) == 1, f"Expected 1 success, got: {results}"
    assert len(errors) == 1, f"Expected 1 failure, got: {errors}"
    assert isinstance(list(errors.values())[0], InsufficientBatchStockError)

    # Verify final batch balance is exactly 1.0 (5 - 4)
    verify_session = SessionLocal()
    verify_session.active_schema = "comp_1"
    verify_session.execute(text("SET search_path TO comp_1, public"))
    try:
        bb = verify_session.query(BatchBalance).filter(
            BatchBalance.item_code == "ITEM-BATCH-EXP-1",
            BatchBalance.batch_id == batch_val,
            BatchBalance.warehouse == wh
        ).first()
        assert float(bb.actual_qty) == 1.0
    finally:
        verify_session.close()


def test_invalid_company_warehouse_combinations(db_session, test_setup):
    """
    Verifies that providing a warehouse belonging to company A with company B
    immediately raises TrackingValidationError before any database mutation.
    """
    wh = test_setup["warehouse"]
    invalid_co = "99999999-9999-9999-9999-999999999999"

    with pytest.raises(TrackingValidationError) as exc:
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-UNTRACKED-1",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="10:00:00",
            voucher_type="Purchase Receipt",
            voucher_no="PR-INVALID-CO-01",
            actual_qty=1.0,
            company=invalid_co
        )
    assert "belongs to company" in str(exc.value)


def test_rereceipt_cancelled_and_delivered_serials(db_session, test_setup):
    """
    Verifies serial lifecycle transitions:
    1. A cancelled receipt ("Inactive") serial can be cleanly re-received into warehouse stock.
    2. A delivered serial cannot be received on a standard receipt voucher (DuplicateSerialNoError).
    3. A delivered serial CAN be received on a return voucher (restoring status to "Active").
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]

    # --- Scenario 1: Re-receipt of a cancelled serial ---
    sn_cancel = f"SN-CANCEL-RECV-{uuid.uuid4().hex[:6]}"
    v_cancel = f"PR-V-CANCEL-{uuid.uuid4().hex[:6]}"

    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_cancel,
        actual_qty=1.0,
        company=co,
        serial_no=sn_cancel
    )
    db_session.commit()
    cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_cancel)
    db_session.commit()

    # Serial is now Inactive
    sn_record = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_cancel, SerialNo.company == co).first()
    assert sn_record.status == "Inactive"

    # Re-receipt on new voucher: must succeed and restore Active status
    v_rerecv = f"PR-V-RERECV-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_rerecv,
        actual_qty=1.0,
        company=co,
        serial_no=sn_cancel
    )
    db_session.commit()

    db_session.refresh(sn_record)
    assert sn_record.status == "Active"
    assert sn_record.warehouse == wh

    # --- Scenario 2 & 3: Delivered serial re-receipt rules ---
    sn_deliv = f"SN-DELIV-{uuid.uuid4().hex[:6]}"
    v_deliv = f"DN-DELIV-{uuid.uuid4().hex[:6]}"

    # Receive and then deliver
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        company=co,
        serial_no=sn_deliv
    )
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Delivery Note",
        voucher_no=v_deliv,
        actual_qty=-1.0,
        company=co,
        serial_no=sn_deliv
    )
    db_session.commit()

    sn_rec_deliv = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_deliv, SerialNo.company == co).first()
    assert sn_rec_deliv.status == "Delivered"

    # Regular receipt must fail
    with pytest.raises(DuplicateSerialNoError):
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-SERIAL-1",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="10:00:00",
            voucher_type="Purchase Receipt",
            voucher_no=f"PR-FAIL-RECV-{uuid.uuid4().hex[:6]}",
            actual_qty=1.0,
            company=co,
            serial_no=sn_deliv
        )

    # Return voucher (e.g. Sales Return) must succeed
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Sales Return",
        voucher_no=f"SR-RECV-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        company=co,
        serial_no=sn_deliv
    )
    db_session.commit()

    db_session.refresh(sn_rec_deliv)
    assert sn_rec_deliv.status == "Active"
    assert sn_rec_deliv.warehouse == wh


def test_batch_expiry_boundary_conditions(db_session, test_setup):
    """
    Verifies batch expiry date comparison semantics:
    1. Valid on the day before expiry.
    2. Valid on the expiry date itself (usable through end of expiry day).
    3. Expired on the day after expiry (raises BatchExpiredError).
    4. Handles posting_date provided as datetime object without type error.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    batch_val = f"BAT-EXP-BOUND-{uuid.uuid4().hex[:6]}"
    exp_date = date.today() + timedelta(days=5)

    # Inbound 10 units with expiry date
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-EXP-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        company=co,
        batch_no=batch_val,
        expiry_date=exp_date
    )
    db_session.commit()

    # 1. Day before expiry: OK
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh,
        posting_date=exp_date - timedelta(days=1),
        posting_time="10:00:00",
        voucher_type="Delivery Note",
        voucher_no=f"DN-BEFORE-{uuid.uuid4().hex[:6]}",
        actual_qty=-1.0,
        company=co,
        batch_no=batch_val
    )
    db_session.commit()

    # 2. On the expiry date itself: OK
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh,
        posting_date=exp_date,
        posting_time="10:00:00",
        voucher_type="Delivery Note",
        voucher_no=f"DN-ON-EXP-{uuid.uuid4().hex[:6]}",
        actual_qty=-1.0,
        company=co,
        batch_no=batch_val
    )
    db_session.commit()

    # 3. Datetime object passed as posting date on expiry day: OK
    dt_posting = datetime.combine(exp_date, datetime.min.time())
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh,
        posting_date=dt_posting,
        posting_time="10:00:00",
        voucher_type="Delivery Note",
        voucher_no=f"DN-DT-EXP-{uuid.uuid4().hex[:6]}",
        actual_qty=-1.0,
        company=co,
        batch_no=batch_val
    )
    db_session.commit()

    # 4. Day after expiry: raises BatchExpiredError
    with pytest.raises(BatchExpiredError):
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-BATCH-EXP-1",
            warehouse=wh,
            posting_date=exp_date + timedelta(days=1),
            posting_time="10:00:00",
            voucher_type="Delivery Note",
            voucher_no=f"DN-AFTER-{uuid.uuid4().hex[:6]}",
            actual_qty=-1.0,
            company=co,
            batch_no=batch_val
        )


def test_untracked_inventory_regression(db_session, test_setup):
    """
    Verifies that untracked inventory follows 100% legacy behavior:
    1. Inbound and outbound transactions succeed without serials or batches.
    2. Stock balances and ledger entries record clean null values for serial_no and batch_no.
    3. Cancellation restores balances and marks ledger entry is_cancelled=True.
    4. Providing serial or batch to untracked items raises TrackingValidationError.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    v_in = f"PR-UNTRACK-{uuid.uuid4().hex[:6]}"
    v_out = f"DN-UNTRACK-{uuid.uuid4().hex[:6]}"

    # Inbound 20 units
    sle_in = make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-UNTRACKED-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_in,
        actual_qty=20.0,
        company=co
    )
    db_session.commit()
    assert sle_in.batch_no is None
    assert sle_in.serial_no is None

    sb1 = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-UNTRACKED-1", StockBalance.warehouse == wh
    ).first()
    qty_after_in = float(sb1.actual_qty)

    # Outbound 5 units
    sle_out = make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-UNTRACKED-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Delivery Note",
        voucher_no=v_out,
        actual_qty=-5.0,
        company=co
    )
    db_session.commit()

    sb2 = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-UNTRACKED-1", StockBalance.warehouse == wh
    ).first()
    assert float(sb2.actual_qty) == qty_after_in - 5.0

    # Cancel outbound voucher: balance must revert by +5.0
    res_cancel = cancel_stock_ledger_entries(db_session, "Delivery Note", v_out)
    assert res_cancel is True
    db_session.commit()

    sb3 = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-UNTRACKED-1", StockBalance.warehouse == wh
    ).first()
    assert float(sb3.actual_qty) == qty_after_in

    sle_out_refreshed = db_session.query(StockLedgerEntry).filter(StockLedgerEntry.id == sle_out.id).first()
    assert sle_out_refreshed.is_cancelled is True

    # Providing serials to untracked item must raise TrackingValidationError
    with pytest.raises(TrackingValidationError):
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-UNTRACKED-1",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="10:00:00",
            voucher_type="Purchase Receipt",
            voucher_no=f"PR-FAIL-UNTRACK-{uuid.uuid4().hex[:6]}",
            actual_qty=1.0,
            company=co,
            serial_no="SN-SHOULD-FAIL"
        )


def test_delivery_cancellation_restores_active_serial_and_batch_balance(db_session, test_setup):
    """
    Verifies delivery note cancellation lifecycle:
    1. Inbound receipt of dual-tracked item creates Active serial and BatchBalance.
    2. Outbound delivery deduction marks serial 'Delivered' (warehouse=None) and decrements BatchBalance.
    3. Cancellation of Delivery Note restores serial to 'Active' in original warehouse,
       clears delivery document references, reverts BatchBalance, restores StockBalance,
       and marks the Delivery Note SLE as is_cancelled=True.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    sn_val = f"SN-DN-CAN-{uuid.uuid4().hex[:6]}"
    batch_val = f"BAT-DN-CAN-{uuid.uuid4().hex[:6]}"
    v_pr = f"PR-DN-CAN-{uuid.uuid4().hex[:6]}"
    v_dn = f"DN-CAN-{uuid.uuid4().hex[:6]}"

    # Inbound receipt
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DUAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_pr,
        actual_qty=1.0,
        company=co,
        batch_no=batch_val,
        serial_no=sn_val
    )
    db_session.commit()

    # Outbound delivery note
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DUAL-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Delivery Note",
        voucher_no=v_dn,
        actual_qty=-1.0,
        company=co,
        batch_no=batch_val,
        serial_no=sn_val
    )
    db_session.commit()

    # Verify delivered state
    sn_deliv = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_val, SerialNo.company == co).first()
    assert sn_deliv.status == "Delivered"
    assert sn_deliv.warehouse is None
    assert sn_deliv.delivery_document_type == "Delivery Note"
    assert sn_deliv.delivery_document_no == v_dn

    bb_deliv = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_val, BatchBalance.warehouse == wh
    ).first()
    assert float(bb_deliv.actual_qty) == 0.0

    # Cancel Delivery Note
    res = cancel_stock_ledger_entries(db_session, "Delivery Note", v_dn)
    assert res is True
    db_session.commit()

    # Verify serial restored
    db_session.refresh(sn_deliv)
    assert sn_deliv.status == "Active"
    assert sn_deliv.warehouse == wh
    assert sn_deliv.delivery_document_type is None
    assert sn_deliv.delivery_document_no is None

    # Verify batch balance restored
    db_session.refresh(bb_deliv)
    assert float(bb_deliv.actual_qty) == 1.0

    # Verify SLE marked cancelled
    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Delivery Note",
        StockLedgerEntry.voucher_no == v_dn
    ).first()
    assert sle.is_cancelled is True


def test_stock_transfer_cancellation_restores_both_warehouse_balances(db_session, test_setup):
    """
    Verifies multi-leg stock transfer cancellation:
    1. Transfer posts outbound leg (-5) in source warehouse and inbound leg (+5) in target warehouse.
    2. Cancellation of the transfer voucher reverses both legs symmetrically.
    3. Both SLE records are preserved with is_cancelled=True.
    """
    wh_src = test_setup["warehouse"]
    wh_tgt = test_setup["warehouse_target"]
    co = test_setup["company"]
    batch_val = f"BAT-TRANS-{uuid.uuid4().hex[:6]}"
    v_init = f"PR-INIT-TRANS-{uuid.uuid4().hex[:6]}"
    v_trans = f"STE-TRANS-{uuid.uuid4().hex[:6]}"

    # Inbound 10 units to source WH
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh_src,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_init,
        actual_qty=10.0,
        company=co,
        batch_no=batch_val,
        expiry_date=date.today() + timedelta(days=90)
    )
    db_session.commit()

    # Source balance before transfer
    sb_src_before = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-BATCH-EXP-1", StockBalance.warehouse == wh_src
    ).first().actual_qty)
    sb_tgt_rec = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-BATCH-EXP-1", StockBalance.warehouse == wh_tgt
    ).first()
    sb_tgt_before = float(sb_tgt_rec.actual_qty) if sb_tgt_rec else 0.0

    # Execute Transfer: 2 SLE legs under same voucher_no
    # Leg 1: Outbound from wh_src
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh_src,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Stock Entry",
        voucher_no=v_trans,
        actual_qty=-5.0,
        company=co,
        batch_no=batch_val
    )
    # Leg 2: Inbound to wh_tgt
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh_tgt,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Stock Entry",
        voucher_no=v_trans,
        actual_qty=5.0,
        company=co,
        batch_no=batch_val
    )
    db_session.commit()

    # Cancel transfer voucher
    res = cancel_stock_ledger_entries(db_session, "Stock Entry", v_trans)
    assert res is True
    db_session.commit()

    # Both balances reverted to pre-transfer levels
    sb_src_after = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-BATCH-EXP-1", StockBalance.warehouse == wh_src
    ).first().actual_qty)
    sb_tgt_after = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-BATCH-EXP-1", StockBalance.warehouse == wh_tgt
    ).first().actual_qty)

    assert sb_src_after == sb_src_before
    assert sb_tgt_after == sb_tgt_before

    # Both batch balances reverted
    bb_src = float(db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_val, BatchBalance.warehouse == wh_src
    ).first().actual_qty)
    bb_tgt = float(db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_val, BatchBalance.warehouse == wh_tgt
    ).first().actual_qty)
    assert bb_src == 10.0
    assert bb_tgt == 0.0

    # Both SLEs marked is_cancelled=True
    entries = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Entry",
        StockLedgerEntry.voucher_no == v_trans
    ).all()
    assert len(entries) == 2
    assert all(e.is_cancelled is True for e in entries)


def test_stock_reconciliation_cancellation(db_session, test_setup):
    """
    Verifies stock reconciliation adjustment cancellation:
    Reconciliation adjustment entry reversing a difference is reversed cleanly
    when cancelled, returning stock balance to prior count.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    v_rec = f"PREC-TEST-{uuid.uuid4().hex[:6]}"

    # Initial stock balance
    sb_init = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-UNTRACKED-1", StockBalance.warehouse == wh
    ).first()
    qty_init = float(sb_init.actual_qty) if sb_init else 0.0

    # Post reconciliation difference of -3.0
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-UNTRACKED-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Stock Reconciliation",
        voucher_no=v_rec,
        actual_qty=-3.0,
        company=co
    )
    db_session.commit()

    sb_adjusted = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-UNTRACKED-1", StockBalance.warehouse == wh
    ).first().actual_qty)
    assert sb_adjusted == qty_init - 3.0

    # Cancel reconciliation
    res = cancel_stock_ledger_entries(db_session, "Stock Reconciliation", v_rec)
    assert res is True
    db_session.commit()

    sb_reverted = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-UNTRACKED-1", StockBalance.warehouse == wh
    ).first().actual_qty)
    assert sb_reverted == qty_init

    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Reconciliation",
        StockLedgerEntry.voucher_no == v_rec
    ).first()
    assert sle.is_cancelled is True


def test_make_stock_ledger_entry_strict_validations(db_session, test_setup):
    """
    Verifies that make_stock_ledger_entry strictly rejects empty strings or zero actual_qty,
    preventing programming errors or invalid/misleading ledger records.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]

    # 1. Missing / empty item_code
    with pytest.raises(ValueError, match="item_code is required"):
        make_stock_ledger_entry(
            db=db_session, item_code="", warehouse=wh,
            posting_date=date.today(), posting_time="10:00:00",
            voucher_type="Stock Entry", voucher_no="V-01", actual_qty=1.0, company=co
        )

    # 2. Missing / empty warehouse
    with pytest.raises(ValueError, match="warehouse is required"):
        make_stock_ledger_entry(
            db=db_session, item_code="ITEM-UNTRACKED-1", warehouse="",
            posting_date=date.today(), posting_time="10:00:00",
            voucher_type="Stock Entry", voucher_no="V-01", actual_qty=1.0, company=co
        )

    # 3. Missing / empty voucher_type
    with pytest.raises(ValueError, match="voucher_type is required"):
        make_stock_ledger_entry(
            db=db_session, item_code="ITEM-UNTRACKED-1", warehouse=wh,
            posting_date=date.today(), posting_time="10:00:00",
            voucher_type="", voucher_no="V-01", actual_qty=1.0, company=co
        )

    # 4. Missing / empty voucher_no
    with pytest.raises(ValueError, match="voucher_no is required"):
        make_stock_ledger_entry(
            db=db_session, item_code="ITEM-UNTRACKED-1", warehouse=wh,
            posting_date=date.today(), posting_time="10:00:00",
            voucher_type="Stock Entry", voucher_no="", actual_qty=1.0, company=co
        )

    # 5. actual_qty == 0.0
    with pytest.raises(ValueError, match="actual_qty cannot be zero"):
        make_stock_ledger_entry(
            db=db_session, item_code="ITEM-UNTRACKED-1", warehouse=wh,
            posting_date=date.today(), posting_time="10:00:00",
            voucher_type="Stock Entry", voucher_no="V-01", actual_qty=0.0, company=co
        )


def test_tracked_item_unresolved_warehouse_rejected(db_session, test_setup):
    """
    Verifies that posting tracked stock operations against a non-existent or unresolved warehouse
    is rejected immediately with TrackingValidationError, while preserving legacy untracked behavior.
    """
    co = test_setup["company"]
    ghost_wh = "GHOST-WAREHOUSE-999"

    # Tracked item with invalid warehouse must be rejected
    with pytest.raises(TrackingValidationError, match="does not exist"):
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-SERIAL-1",
            warehouse=ghost_wh,
            posting_date=date.today(),
            posting_time="10:00:00",
            voucher_type="Purchase Receipt",
            voucher_no=f"PR-FAIL-WH-{uuid.uuid4().hex[:6]}",
            actual_qty=1.0,
            company=co,
            serial_no=f"SN-WH-TEST-{uuid.uuid4().hex[:6]}"
        )


# =====================================================================
# Targeted Tests: Cancellation Lifecycle, Negative Stock & History
# =====================================================================

def test_cancel_receipt_after_part_sold_negative_stock_disallowed(db_session, test_setup):
    """
    1. Cancelling a receipt after part of its quantity has been sold:
    When allow_negative_stock is False, reversing the receipt would drive
    stock balance negative and must be blocked with TrackingValidationError.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    item = f"ITEM-DISALLOW-{uuid.uuid4().hex[:6]}"
    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()
    db_session.add(ItemMaster(
        item_code=item, item_name="Disallow Neg Item",
        has_serial_no=False, has_batch_no=False, allow_negative_stock=False,
        is_stock_item=True, maintain_stock=True,
        item_group_id=ig_id, stock_uom_id=uom_id
    ))
    db_session.commit()

    v_pr = f"PR-SOLD-{uuid.uuid4().hex[:6]}"
    v_dn = f"DN-SOLD-{uuid.uuid4().hex[:6]}"

    # Inbound 10 units
    make_stock_ledger_entry(
        db=db_session,
        item_code=item,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_pr,
        actual_qty=10.0,
        company=co
    )
    # Sell 8 units (remaining 2)
    make_stock_ledger_entry(
        db=db_session,
        item_code=item,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Delivery Note",
        voucher_no=v_dn,
        actual_qty=-8.0,
        company=co
    )
    db_session.commit()

    sb_before = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == item, StockBalance.warehouse == wh
    ).first().actual_qty)
    assert sb_before == 2.0

    # Attempt to cancel original receipt of 10 units -> would result in (2 - 10) = -8 < 0
    with pytest.raises(TrackingValidationError, match="negative stock"):
        try:
            cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_pr)
        except Exception:
            db_session.rollback()
            raise

    # Verify balance unchanged and entry not cancelled
    sb_after = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == item, StockBalance.warehouse == wh
    ).first().actual_qty)
    assert sb_after == sb_before

    sle_pr = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Purchase Receipt",
        StockLedgerEntry.voucher_no == v_pr
    ).first()
    assert sle_pr.is_cancelled is False


def test_cancel_receipt_after_stock_transferred_to_another_warehouse(db_session, test_setup):
    """
    2. Cancelling a receipt after its stock has been transferred to another warehouse:
    Serial item received into WH1 and transferred to WH2 cannot be cancelled on the original
    WH1 receipt voucher, because the serial is no longer in WH1.
    """
    wh1 = test_setup["warehouse"]
    wh2 = test_setup["warehouse_target"]
    co = test_setup["company"]
    sn_val = f"SN-TRWH-{uuid.uuid4().hex[:6]}"
    v_pr = f"PR-TRWH-{uuid.uuid4().hex[:6]}"
    v_trans = f"STE-TRWH-{uuid.uuid4().hex[:6]}"

    # Inbound to wh1
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh1,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_pr,
        actual_qty=1.0,
        company=co,
        serial_no=sn_val
    )
    db_session.commit()

    # Transfer from wh1 to wh2
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh1,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Stock Entry",
        voucher_no=v_trans,
        actual_qty=-1.0,
        company=co,
        serial_no=sn_val
    )
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh2,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Stock Entry",
        voucher_no=v_trans,
        actual_qty=1.0,
        company=co,
        serial_no=sn_val
    )
    db_session.commit()

    # Attempt to cancel original receipt in wh1
    with pytest.raises(TrackingValidationError, match="currently located in warehouse"):
        try:
            cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_pr)
        except Exception:
            db_session.rollback()
            raise

    # Serial remains Active in wh2
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_val, SerialNo.company == co).first()
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == wh2


def test_cancellation_with_negative_stock_allowed_vs_disallowed(db_session, test_setup):
    """
    3. Cancellation with negative stock allowed versus disallowed:
    - For ITEM-UNTRACKED-1 (disallowed): cancellation driving balance negative fails.
    - For ITEM-NEG-ALLOWED (allowed): cancellation driving balance negative succeeds cleanly.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]

    # --- Scenario A: Disallowed ---
    item_dis = f"ITEM-DIS-{uuid.uuid4().hex[:6]}"
    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()
    db_session.add(ItemMaster(
        item_code=item_dis, item_name="Disallowed Neg Item",
        has_serial_no=False, has_batch_no=False, allow_negative_stock=False,
        is_stock_item=True, maintain_stock=True,
        item_group_id=ig_id, stock_uom_id=uom_id
    ))
    db_session.commit()

    v_pr_dis = f"PR-DIS-{uuid.uuid4().hex[:6]}"
    v_dn_dis = f"DN-DIS-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code=item_dis, warehouse=wh,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_pr_dis, actual_qty=5.0, company=co
    )
    make_stock_ledger_entry(
        db=db_session, item_code=item_dis, warehouse=wh,
        posting_date=date.today(), posting_time="10:30:00",
        voucher_type="Delivery Note", voucher_no=v_dn_dis, actual_qty=-4.0, company=co
    )
    db_session.commit()

    with pytest.raises(TrackingValidationError, match="negative stock"):
        try:
            cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_pr_dis)
        except Exception:
            db_session.rollback()
            raise

    # --- Scenario B: Allowed ---
    item_allow = f"ITEM-ALLOW-{uuid.uuid4().hex[:6]}"
    db_session.add(ItemMaster(
        item_code=item_allow, item_name="Allowed Neg Item",
        has_serial_no=False, has_batch_no=False, allow_negative_stock=True,
        is_stock_item=True, maintain_stock=True,
        item_group_id=ig_id, stock_uom_id=uom_id
    ))
    db_session.commit()

    v_pr_allow = f"PR-ALL-{uuid.uuid4().hex[:6]}"
    v_dn_allow = f"DN-ALL-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code=item_allow, warehouse=wh,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_pr_allow, actual_qty=5.0, company=co
    )
    make_stock_ledger_entry(
        db=db_session, item_code=item_allow, warehouse=wh,
        posting_date=date.today(), posting_time="10:30:00",
        voucher_type="Delivery Note", voucher_no=v_dn_allow, actual_qty=-4.0, company=co
    )
    db_session.commit()

    # Cancellation succeeds even though it drives balance negative (1 - 5 = -4)
    res = cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_pr_allow)
    assert res is True
    db_session.commit()

    sb_allow = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == item_allow, StockBalance.warehouse == wh
    ).first().actual_qty)
    assert sb_allow == -4.0


def test_cancel_batch_receipt_after_partial_consumption(db_session, test_setup):
    """
    4. Cancellation of a batch-tracked receipt after part of that batch has been consumed:
    Cancelling a 10-unit receipt of a batch that only has 3 units left must be rejected
    with InsufficientBatchStockError.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    batch_val = f"BAT-PART-CONS-{uuid.uuid4().hex[:6]}"
    v_pr = f"PR-BAT-CONS-{uuid.uuid4().hex[:6]}"
    v_dn = f"DN-BAT-CONS-{uuid.uuid4().hex[:6]}"

    # Inbound 10 units
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_pr,
        actual_qty=10.0,
        company=co,
        batch_no=batch_val,
        expiry_date=date.today() + timedelta(days=60)
    )
    # Consume 7 units
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-BATCH-EXP-1",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Delivery Note",
        voucher_no=v_dn,
        actual_qty=-7.0,
        company=co,
        batch_no=batch_val
    )
    db_session.commit()

    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_val, BatchBalance.warehouse == wh
    ).first()
    assert float(bb.actual_qty) == 3.0

    # Attempt to cancel 10-unit receipt
    with pytest.raises(InsufficientBatchStockError, match="negative batch balance"):
        try:
            cancel_stock_ledger_entries(db_session, "Purchase Receipt", v_pr)
        except Exception:
            db_session.rollback()
            raise

    # Batch balance remains untouched
    db_session.refresh(bb)
    assert float(bb.actual_qty) == 3.0


def test_multiline_cancellation_atomic_rollback_on_single_line_failure(db_session, test_setup):
    """
    5. Multi-line cancellation where one line fails, verifying all lines remain unchanged:
    A voucher with Line 1 (has stock) and Line 2 (consumed stock). When cancellation is attempted,
    Phase 1 validation rejects Line 2, and Line 1 remains completely unreversed.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    v_multi = f"STE-MULTI-{uuid.uuid4().hex[:6]}"
    batch_val = f"BAT-ML-{uuid.uuid4().hex[:6]}"

    # Post Line 1 (untracked item, qty 10)
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-UNTRACKED-1", warehouse=wh,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Stock Entry", voucher_no=v_multi, actual_qty=10.0, company=co
    )
    # Post Line 2 (batch item, qty 10)
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-BATCH-EXP-1", warehouse=wh,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Stock Entry", voucher_no=v_multi, actual_qty=10.0, company=co,
        batch_no=batch_val, expiry_date=date.today() + timedelta(days=90)
    )
    db_session.commit()

    sb1_before = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-UNTRACKED-1", StockBalance.warehouse == wh
    ).first().actual_qty)

    # Consume 9 units from Line 2 batch
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-BATCH-EXP-1", warehouse=wh,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Delivery Note", voucher_no=f"DN-ML-OUT-{uuid.uuid4().hex[:6]}",
        actual_qty=-9.0, company=co, batch_no=batch_val
    )
    db_session.commit()

    # Attempt to cancel the multi-line voucher
    with pytest.raises(InsufficientBatchStockError):
        try:
            cancel_stock_ledger_entries(db_session, "Stock Entry", v_multi)
        except Exception:
            db_session.rollback()
            raise

    # Verify Line 1 was NOT reversed
    sb1_after = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-UNTRACKED-1", StockBalance.warehouse == wh
    ).first().actual_qty)
    assert sb1_after == sb1_before

    # Verify both SLEs remain active
    entries = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Entry",
        StockLedgerEntry.voucher_no == v_multi
    ).all()
    assert len(entries) == 2
    assert all(e.is_cancelled is False for e in entries)


def test_concurrent_cancellation_and_consumption_race(test_setup):
    """
    6. Cancellation racing with a concurrent stock transaction using PostgreSQL row locking:
    Thread 1 consumes 8 units from a batch of 10.
    Thread 2 cancels the original 10-unit receipt of that batch.
    Exactly one transaction succeeds and the other fails; stock balance never goes negative.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    batch_val = f"BAT-RACE-CAN-{uuid.uuid4().hex[:6]}"
    v_pr = f"PR-RACE-CAN-{uuid.uuid4().hex[:6]}"

    # Setup initial batch of 10 units
    init_session = SessionLocal()
    init_session.active_schema = "comp_1"
    init_session.execute(text("SET search_path TO comp_1, public"))
    try:
        make_stock_ledger_entry(
            db=init_session,
            item_code="ITEM-BATCH-EXP-1",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="10:00:00",
            voucher_type="Purchase Receipt",
            voucher_no=v_pr,
            actual_qty=10.0,
            company=co,
            batch_no=batch_val,
            expiry_date=date.today() + timedelta(days=90)
        )
        init_session.commit()
    finally:
        init_session.close()

    results = {}
    errors = {}

    def worker_consumer():
        session = SessionLocal()
        session.active_schema = "comp_1"
        session.execute(text("SET search_path TO comp_1, public"))
        try:
            sle = make_stock_ledger_entry(
                db=session,
                item_code="ITEM-BATCH-EXP-1",
                warehouse=wh,
                posting_date=date.today(),
                posting_time="10:00:00",
                voucher_type="Delivery Note",
                voucher_no=f"DN-RACE-CANC-{uuid.uuid4().hex[:4]}",
                actual_qty=-8.0,
                company=co,
                batch_no=batch_val
            )
            session.commit()
            results["consumer"] = sle.id
        except Exception as e:
            session.rollback()
            errors["consumer"] = e
        finally:
            session.close()

    def worker_canceller():
        session = SessionLocal()
        session.active_schema = "comp_1"
        session.execute(text("SET search_path TO comp_1, public"))
        try:
            res = cancel_stock_ledger_entries(session, "Purchase Receipt", v_pr)
            session.commit()
            results["canceller"] = res
        except Exception as e:
            session.rollback()
            errors["canceller"] = e
        finally:
            session.close()

    t1 = threading.Thread(target=worker_consumer)
    t2 = threading.Thread(target=worker_canceller)
    t1.start()
    t2.start()
    t1.join()
    t2.join()

    # Exactly one succeeded and one failed
    assert len(results) == 1, f"Expected 1 success, got {len(results)}. Errors: {errors}"
    assert len(errors) == 1, f"Expected 1 error, got {len(errors)}. Results: {results}"
    assert isinstance(list(errors.values())[0], (InsufficientBatchStockError, TrackingValidationError))

    # Verify final batch balance is never negative
    verify_session = SessionLocal()
    verify_session.active_schema = "comp_1"
    verify_session.execute(text("SET search_path TO comp_1, public"))
    try:
        bb = verify_session.query(BatchBalance).filter(
            BatchBalance.item_code == "ITEM-BATCH-EXP-1",
            BatchBalance.batch_id == batch_val,
            BatchBalance.warehouse == wh
        ).first()
        assert float(bb.actual_qty) >= 0.0
    finally:
        verify_session.close()


def test_ledger_history_and_running_balance_after_cancellation(db_session, test_setup):
    """
    7. Ledger history and running-balance behavior after cancellation:
    Verifies that running balances are dynamically calculated across active entries,
    and that the audit view with include_cancelled=True displays original and cancelled vouchers
    without distorting the net running inventory balance.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    item = f"ITEM-HIST-{uuid.uuid4().hex[:6]}"

    # Ensure item exists
    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()
    itm = db_session.query(ItemMaster).filter(ItemMaster.item_code == item).first()
    if not itm:
        itm = ItemMaster(
            item_code=item, item_name="History Test Item",
            has_serial_no=False, has_batch_no=False, is_stock_item=True, maintain_stock=True,
            item_group_id=ig_id, stock_uom_id=uom_id
        )
        db_session.add(itm)
        db_session.commit()

    v_pr1 = f"PR-H1-{uuid.uuid4().hex[:6]}"
    v_dn1 = f"DN-H1-{uuid.uuid4().hex[:6]}"
    v_pr2 = f"PR-H2-{uuid.uuid4().hex[:6]}"

    # Day 1: +10 units
    make_stock_ledger_entry(
        db=db_session, item_code=item, warehouse=wh,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_pr1, actual_qty=10.0, company=co
    )
    # Day 2: -3 units
    make_stock_ledger_entry(
        db=db_session, item_code=item, warehouse=wh,
        posting_date=date.today() + timedelta(days=1), posting_time="10:00:00",
        voucher_type="Delivery Note", voucher_no=v_dn1, actual_qty=-3.0, company=co
    )
    # Day 3: +5 units
    make_stock_ledger_entry(
        db=db_session, item_code=item, warehouse=wh,
        posting_date=date.today() + timedelta(days=2), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_pr2, actual_qty=5.0, company=co
    )
    db_session.commit()

    # Cancel Day 2 Delivery Note (-3)
    cancel_stock_ledger_entries(db_session, "Delivery Note", v_dn1)
    db_session.commit()

    # Final physical balance must be 10 + 5 = 15.0
    sb = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == item, StockBalance.warehouse == wh
    ).first().actual_qty)
    assert sb == 15.0

    # 1. Report: Default View (include_cancelled=False)
    cols, rows = execute_stock_ledger_report(
        filters={"item_code": item, "warehouse": wh, "include_cancelled": False},
        db=db_session
    )
    voucher_nos = [r["voucher_no"] for r in rows]
    assert v_dn1 not in voucher_nos
    assert v_pr1 in voucher_nos
    assert v_pr2 in voucher_nos

    # Check running balances
    row_pr1 = next(r for r in rows if r["voucher_no"] == v_pr1)
    row_pr2 = next(r for r in rows if r["voucher_no"] == v_pr2)
    assert row_pr1["qty_after_transaction"] == 10.0
    assert row_pr2["qty_after_transaction"] == 15.0

    # 2. Report: Audit View (include_cancelled=True)
    cols_all, rows_all = execute_stock_ledger_report(
        filters={"item_code": item, "warehouse": wh, "include_cancelled": True},
        db=db_session
    )
    all_voucher_nos = [r["voucher_no"] for r in rows_all]
    assert v_dn1 in all_voucher_nos
    assert v_pr1 in all_voucher_nos
    assert v_pr2 in all_voucher_nos

    row_dn1_cancelled = next(r for r in rows_all if r["voucher_no"] == v_dn1)
    assert row_dn1_cancelled["is_cancelled"] is True
    # In audit view, cancelled entry does not distort net running balance
    assert row_dn1_cancelled["qty_after_transaction"] == 10.0
    row_pr2_audit = next(r for r in rows_all if r["voucher_no"] == v_pr2)
    assert row_pr2_audit["qty_after_transaction"] == 15.0


def test_serial_tracked_transfer_success_and_cancellation(db_session, test_setup):
    """
    1. Audit and fix serial-tracked transfer cancellation:
    Validates complete lifecycle of a serial-tracked Stock Entry transfer:
    - Outbound leg from source warehouse and inbound leg to destination warehouse.
    - Serial status is Active in destination warehouse, warehouse is target, purchase doc is transfer.
    - Cancellation restores serial to source warehouse and restores both warehouse stock balances.
    """
    wh_src = test_setup["warehouse"]
    wh_tgt = test_setup["warehouse_target"]
    co = test_setup["company"]
    sn_val = f"SN-TR1-{uuid.uuid4().hex[:6]}"

    # Initial inbound receipt into source warehouse
    v_rec = f"PR-TR1-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh_src,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=v_rec,
        actual_qty=1.0,
        company=co,
        serial_no=sn_val
    )
    db_session.commit()

    # Pre-transfer balances
    sb_src_before = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_src
    ).first().actual_qty)
    sb_tgt_rec = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_tgt
    ).first()
    sb_tgt_before = float(sb_tgt_rec.actual_qty) if sb_tgt_rec else 0.0

    # Transfer from wh_src to wh_tgt
    v_tr = f"STE-TR1-{uuid.uuid4().hex[:6]}"
    # Leg 1: Outbound from wh_src
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh_src,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Stock Entry",
        voucher_no=v_tr,
        actual_qty=-1.0,
        company=co,
        serial_no=sn_val
    )
    # Leg 2: Inbound to wh_tgt
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-SERIAL-1",
        warehouse=wh_tgt,
        posting_date=date.today(),
        posting_time="11:00:00",
        voucher_type="Stock Entry",
        voucher_no=v_tr,
        actual_qty=1.0,
        company=co,
        serial_no=sn_val
    )
    db_session.commit()

    # Verify post-transfer state of serial and balances
    sn_record = db_session.query(SerialNo).filter(
        SerialNo.item_code == "ITEM-SERIAL-1", SerialNo.serial_no == sn_val
    ).first()
    assert sn_record.status == "Active"
    assert sn_record.warehouse == wh_tgt
    assert sn_record.purchase_document_type == "Stock Entry"
    assert sn_record.purchase_document_no == v_tr
    assert sn_record.delivery_document_type is None
    assert sn_record.delivery_document_no is None

    sb_src_after = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_src
    ).first().actual_qty)
    sb_tgt_after = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_tgt
    ).first().actual_qty)
    assert sb_src_after == sb_src_before - 1.0
    assert sb_tgt_after == sb_tgt_before + 1.0

    # Cancel transfer voucher
    cancelled = cancel_stock_ledger_entries(
        db=db_session,
        voucher_type="Stock Entry",
        voucher_no=v_tr
    )
    db_session.commit()
    assert cancelled is True

    # Verify cancellation restored serial to source warehouse
    db_session.refresh(sn_record)
    assert sn_record.status == "Active"
    assert sn_record.warehouse == wh_src
    assert sn_record.delivery_document_type is None
    assert sn_record.delivery_document_no is None

    # Verify stock balances restored
    sb_src_final = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_src
    ).first().actual_qty)
    sb_tgt_final = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_tgt
    ).first().actual_qty)
    assert sb_src_final == sb_src_before
    assert sb_tgt_final == sb_tgt_before


def test_serial_transfer_cancellation_rejected_if_subsequently_sold(db_session, test_setup):
    """
    Cancellation is rejected if the serial in destination warehouse was subsequently sold/delivered.
    """
    wh_src = test_setup["warehouse"]
    wh_tgt = test_setup["warehouse_target"]
    co = test_setup["company"]
    sn_val = f"SN-TR2-{uuid.uuid4().hex[:6]}"

    # Initial inbound receipt
    v_rec = f"PR-TR2-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_src,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_rec, actual_qty=1.0, company=co, serial_no=sn_val
    )
    # Transfer
    v_tr = f"STE-TR2-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_src,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr, actual_qty=-1.0, company=co, serial_no=sn_val
    )
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_tgt,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr, actual_qty=1.0, company=co, serial_no=sn_val
    )
    # Deliver out of destination warehouse
    v_dn = f"DN-TR2-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_tgt,
        posting_date=date.today(), posting_time="12:00:00",
        voucher_type="Delivery Note", voucher_no=v_dn, actual_qty=-1.0, company=co, serial_no=sn_val
    )
    db_session.commit()

    # Attempt to cancel transfer must fail
    with pytest.raises(TrackingValidationError) as exc:
        cancel_stock_ledger_entries(db_session, "Stock Entry", v_tr)
    assert "already been delivered" in str(exc.value)
    db_session.rollback()

    # Verify serial is still Delivered
    sn = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_val).first()
    assert sn.status == "Delivered"


def test_serial_transfer_cancellation_rejected_if_subsequently_moved(db_session, test_setup):
    """
    Cancellation is rejected if the serial was subsequently transferred to a third warehouse.
    """
    wh_src = test_setup["warehouse"]
    wh_tgt = test_setup["warehouse_target"]
    co = test_setup["company"]
    sn_val = f"SN-TR3-{uuid.uuid4().hex[:6]}"

    # Ensure wh_3 exists
    wh_3 = db_session.query(Warehouse).filter(Warehouse.id == "TEST-WH-STAGE1-3").first()
    if not wh_3:
        wh_3 = Warehouse(id="TEST-WH-STAGE1-3", warehouse_name="Test WH 3", company=co, is_group=False)
        db_session.add(wh_3)
        db_session.commit()

    # Receipt
    v_rec = f"PR-TR3-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_src,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_rec, actual_qty=1.0, company=co, serial_no=sn_val
    )
    # Transfer 1: src -> tgt
    v_tr1 = f"STE-TR3A-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_src,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr1, actual_qty=-1.0, company=co, serial_no=sn_val
    )
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_tgt,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr1, actual_qty=1.0, company=co, serial_no=sn_val
    )
    # Transfer 2: tgt -> wh_3
    v_tr2 = f"STE-TR3B-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_tgt,
        posting_date=date.today(), posting_time="12:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr2, actual_qty=-1.0, company=co, serial_no=sn_val
    )
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse="TEST-WH-STAGE1-3",
        posting_date=date.today(), posting_time="12:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr2, actual_qty=1.0, company=co, serial_no=sn_val
    )
    db_session.commit()

    # Attempt to cancel Transfer 1 must fail because serial is now in wh_3
    with pytest.raises(TrackingValidationError) as exc:
        cancel_stock_ledger_entries(db_session, "Stock Entry", v_tr1)
    assert "currently located in warehouse 'TEST-WH-STAGE1-3'" in str(exc.value)
    db_session.rollback()


def test_serial_transfer_repeated_cancellation_idempotent(db_session, test_setup):
    """
    Repeated cancellation of a transfer returns False and does not double-reverse stock or serials.
    """
    wh_src = test_setup["warehouse"]
    wh_tgt = test_setup["warehouse_target"]
    co = test_setup["company"]
    sn_val = f"SN-TR4-{uuid.uuid4().hex[:6]}"

    # Receipt
    v_rec = f"PR-TR4-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_src,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_rec, actual_qty=1.0, company=co, serial_no=sn_val
    )
    # Transfer
    v_tr = f"STE-TR4-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_src,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr, actual_qty=-1.0, company=co, serial_no=sn_val
    )
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_tgt,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr, actual_qty=1.0, company=co, serial_no=sn_val
    )
    db_session.commit()

    # First cancellation
    assert cancel_stock_ledger_entries(db_session, "Stock Entry", v_tr) is True
    db_session.commit()

    sb_src_after = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_src
    ).first().actual_qty)
    sb_tgt_after = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_tgt
    ).first().actual_qty)

    # Second cancellation: idempotent
    assert cancel_stock_ledger_entries(db_session, "Stock Entry", v_tr) is False
    db_session.commit()

    sb_src_again = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_src
    ).first().actual_qty)
    sb_tgt_again = float(db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-SERIAL-1", StockBalance.warehouse == wh_tgt
    ).first().actual_qty)
    assert sb_src_after == sb_src_again
    assert sb_tgt_after == sb_tgt_again


def test_serial_transfer_cancellation_full_rollback_if_one_serial_fails(db_session, test_setup):
    """
    If one serial in a transfer fails validation upon cancellation, the entire cancellation
    fails and rolls back atomically without partial changes.
    """
    wh_src = test_setup["warehouse"]
    wh_tgt = test_setup["warehouse_target"]
    co = test_setup["company"]
    sn1 = f"SN-TR5A-{uuid.uuid4().hex[:6]}"
    sn2 = f"SN-TR5B-{uuid.uuid4().hex[:6]}"

    # Inbound 2 units
    v_rec = f"PR-TR5-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_src,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_rec, actual_qty=2.0, company=co,
        serial_no=f"{sn1}\n{sn2}"
    )
    # Transfer 2 units
    v_tr = f"STE-TR5-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_src,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr, actual_qty=-2.0, company=co,
        serial_no=f"{sn1}\n{sn2}"
    )
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_tgt,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Stock Entry", voucher_no=v_tr, actual_qty=2.0, company=co,
        serial_no=f"{sn1}\n{sn2}"
    )
    # Deliver only sn2 out of destination warehouse
    v_dn = f"DN-TR5-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_tgt,
        posting_date=date.today(), posting_time="12:00:00",
        voucher_type="Delivery Note", voucher_no=v_dn, actual_qty=-1.0, company=co,
        serial_no=sn2
    )
    db_session.commit()

    # Attempt to cancel the 2-unit transfer. SN1 is fine, but SN2 is delivered.
    with pytest.raises(TrackingValidationError) as exc:
        cancel_stock_ledger_entries(db_session, "Stock Entry", v_tr)
    assert f"serial has already been delivered via Delivery Note {v_dn}" in str(exc.value)
    db_session.rollback()

    # Verify SN1 was NOT reverted to wh_src; remains Active in wh_tgt
    rec_sn1 = db_session.query(SerialNo).filter(SerialNo.serial_no == sn1).first()
    assert rec_sn1.status == "Active"
    assert rec_sn1.warehouse == wh_tgt


def test_delivered_serial_ordinary_receipt_rejected(db_session, test_setup):
    """
    3. Narrow the delivered-serial re-receipt rule:
    Re-receipt of a previously delivered serial is strictly rejected on ordinary
    Material Receipts or Purchase Receipts, preventing inventory duplication.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    sn_val = f"SN-DELIV-{uuid.uuid4().hex[:6]}"

    # Inbound
    v_pr = f"PR-DEL-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_pr, actual_qty=1.0, company=co, serial_no=sn_val
    )
    # Outbound delivery
    v_dn = f"DN-DEL-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Delivery Note", voucher_no=v_dn, actual_qty=-1.0, company=co, serial_no=sn_val
    )
    db_session.commit()

    # Ordinary Purchase Receipt re-receipt attempt must be rejected
    v_pr_bad = f"PR-BAD-{uuid.uuid4().hex[:6]}"
    with pytest.raises(DuplicateSerialNoError) as exc1:
        make_stock_ledger_entry(
            db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
            posting_date=date.today(), posting_time="12:00:00",
            voucher_type="Purchase Receipt", voucher_no=v_pr_bad, actual_qty=1.0, company=co, serial_no=sn_val
        )
    assert "was previously delivered" in str(exc1.value)
    db_session.rollback()

    # Ordinary Stock Entry (Material Receipt) re-receipt attempt must be rejected
    v_se_bad = f"STE-BAD-{uuid.uuid4().hex[:6]}"
    with pytest.raises(DuplicateSerialNoError) as exc2:
        make_stock_ledger_entry(
            db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
            posting_date=date.today(), posting_time="12:00:00",
            voucher_type="Stock Entry", voucher_no=v_se_bad, actual_qty=1.0, company=co, serial_no=sn_val
        )
    assert "was previously delivered" in str(exc2.value)
    db_session.rollback()


def test_delivered_serial_valid_return_workflow(db_session, test_setup):
    """
    Delivered serial can be re-received via a legitimate return voucher (e.g. Sales Return).
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    sn_val = f"SN-RET-{uuid.uuid4().hex[:6]}"

    # Inbound
    v_pr = f"PR-RET-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v_pr, actual_qty=1.0, company=co, serial_no=sn_val
    )
    # Delivery
    v_dn = f"DN-RET-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
        posting_date=date.today(), posting_time="11:00:00",
        voucher_type="Delivery Note", voucher_no=v_dn, actual_qty=-1.0, company=co, serial_no=sn_val
    )
    db_session.commit()

    # Sales Return receipt
    v_ret = f"SR-RET-{uuid.uuid4().hex[:6]}"
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
        posting_date=date.today(), posting_time="12:00:00",
        voucher_type="Sales Return", voucher_no=v_ret, actual_qty=1.0, company=co, serial_no=sn_val
    )
    db_session.commit()

    sn = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_val).first()
    assert sn.status == "Active"
    assert sn.warehouse == wh
    assert sn.purchase_document_type == "Sales Return"
    assert sn.purchase_document_no == v_ret
    assert sn.delivery_document_type is None
    assert sn.delivery_document_no is None


def test_duplicate_serial_receipt_and_cross_company_isolation(db_session, test_setup):
    """
    Validates that:
    1. Duplicate serial receipt within the same company is rejected.
    2. Cross-company serial isolation allows the same serial number in different companies.
    """
    wh = test_setup["warehouse"]
    co1 = test_setup["company"]
    co2 = f"comp-iso-{uuid.uuid4().hex[:6]}"
    sn_val = f"SN-ISO-{uuid.uuid4().hex[:6]}"

    # Inbound in Company 1
    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no="PR-ISO-1", actual_qty=1.0, company=co1, serial_no=sn_val
    )
    db_session.commit()

    # Duplicate receipt in Company 1 raises DuplicateSerialNoError
    with pytest.raises(DuplicateSerialNoError):
        make_stock_ledger_entry(
            db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh,
            posting_date=date.today(), posting_time="11:00:00",
            voucher_type="Purchase Receipt", voucher_no="PR-ISO-2", actual_qty=1.0, company=co1, serial_no=sn_val
        )
    db_session.rollback()

    # Separate Company 2 receives the same serial number without conflict
    from app.models import Company
    c2 = Company(id=co2, company_name=f"Co2 {co2}", abbr=f"C2{uuid.uuid4().hex[:3]}", default_currency="USD")
    db_session.add(c2)
    wh_co2 = Warehouse(id=f"WH-CO2-{uuid.uuid4().hex[:4]}", warehouse_name="Co2 WH", company=co2, is_group=False)
    db_session.add(wh_co2)
    db_session.commit()

    make_stock_ledger_entry(
        db=db_session, item_code="ITEM-SERIAL-1", warehouse=wh_co2.id,
        posting_date=date.today(), posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no="PR-CO2-1", actual_qty=1.0, company=co2, serial_no=sn_val
    )
    db_session.commit()

    # Verify both records exist with their respective company
    rec_co1 = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_val, SerialNo.company == co1).first()
    rec_co2 = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_val, SerialNo.company == co2).first()
    assert rec_co1 is not None and rec_co1.company == co1
    assert rec_co2 is not None and rec_co2.company == co2


def test_stock_ledger_report_date_filtered_opening_balance(db_session, test_setup):
    """
    4. Correct and test stock-ledger balances:
    Verifies that a date-filtered report uses the correct opening balance from transactions
    before the selected date, and that cancelled entries do not distort running balance.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    item = f"ITEM-OPBAL-{uuid.uuid4().hex[:6]}"

    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()
    itm = ItemMaster(
        item_code=item, item_name="Op Bal Item",
        has_serial_no=False, has_batch_no=False, is_stock_item=True, maintain_stock=True,
        item_group_id=ig_id, stock_uom_id=uom_id
    )
    db_session.add(itm)
    db_session.commit()

    d1 = date.today() - timedelta(days=5)
    d2 = date.today() - timedelta(days=3)
    d3 = date.today() - timedelta(days=1)

    v1 = f"PR-OP1-{uuid.uuid4().hex[:4]}"
    v2 = f"DN-OP2-{uuid.uuid4().hex[:4]}"
    v3 = f"PR-OP3-{uuid.uuid4().hex[:4]}"

    # Day 1: +10.0
    make_stock_ledger_entry(
        db=db_session, item_code=item, warehouse=wh,
        posting_date=d1, posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v1, actual_qty=10.0, company=co
    )
    # Day 2: -2.0
    make_stock_ledger_entry(
        db=db_session, item_code=item, warehouse=wh,
        posting_date=d2, posting_time="10:00:00",
        voucher_type="Delivery Note", voucher_no=v2, actual_qty=-2.0, company=co
    )
    # Day 3: +4.0
    make_stock_ledger_entry(
        db=db_session, item_code=item, warehouse=wh,
        posting_date=d3, posting_time="10:00:00",
        voucher_type="Purchase Receipt", voucher_no=v3, actual_qty=4.0, company=co
    )
    db_session.commit()

    # Net balance prior to Day 3 is 10.0 - 2.0 = 8.0.
    # Now run date-filtered report with from_date = d3
    cols, rows = execute_stock_ledger_report(
        filters={"item_code": item, "warehouse": wh, "from_date": d3, "include_cancelled": False},
        db=db_session
    )
    assert len(rows) == 1
    assert rows[0]["voucher_no"] == v3
    # Balance must reflect opening balance of 8.0 + Day 3 qty of 4.0 = 12.0
    assert rows[0]["qty_after_transaction"] == 12.0


def test_concurrent_cancellation_racing_with_consumption(test_setup):
    """
    2. Audit locking order and concurrent operations:
    Uses independent PostgreSQL sessions to race voucher cancellation against concurrent stock consumption.
    Verifies that locking order serializes or cleanly rolls back without creating negative stock.
    """
    wh = test_setup["warehouse"]
    co = test_setup["company"]
    item = f"ITEM-CONC-{uuid.uuid4().hex[:6]}"

    setup_session = SessionLocal()
    setup_session.active_schema = "comp_1"
    setup_session.execute(text("SET search_path TO comp_1, public"))
    try:
        ig_id = setup_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
        uom_id = setup_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()
        itm = ItemMaster(
            item_code=item, item_name="Conc Test Item",
            has_serial_no=False, has_batch_no=False, is_stock_item=True, maintain_stock=True,
            allow_negative_stock=False, item_group_id=ig_id, stock_uom_id=uom_id
        )
        setup_session.add(itm)
        setup_session.commit()

        # Inbound receipt of 5 units
        v_pr = f"PR-RACE-{uuid.uuid4().hex[:4]}"
        make_stock_ledger_entry(
            db=setup_session, item_code=item, warehouse=wh,
            posting_date=date.today(), posting_time="10:00:00",
            voucher_type="Purchase Receipt", voucher_no=v_pr, actual_qty=5.0, company=co
        )
        setup_session.commit()
    finally:
        setup_session.close()

    # Now launch two independent PostgreSQL transactions racing:
    # Worker 1: Cancels the receipt of 5 units (reducing stock to 0)
    # Worker 2: Delivers 5 units out of stock (reducing stock to 0)
    # Because there are only 5 units total and negative stock is disallowed,
    # exactly one must succeed and the other must fail and roll back cleanly.

    v_dn = f"DN-RACE-{uuid.uuid4().hex[:4]}"
    results = {}
    errors = {}

    def worker_cancel():
        s = SessionLocal()
        s.active_schema = "comp_1"
        s.execute(text("SET search_path TO comp_1, public"))
        try:
            ok = cancel_stock_ledger_entries(s, "Purchase Receipt", v_pr)
            s.commit()
            results["cancel"] = ok
        except Exception as e:
            s.rollback()
            errors["cancel"] = e
        finally:
            s.close()

    def worker_deliver():
        s = SessionLocal()
        s.active_schema = "comp_1"
        s.execute(text("SET search_path TO comp_1, public"))
        try:
            sle = make_stock_ledger_entry(
                db=s, item_code=item, warehouse=wh,
                posting_date=date.today(), posting_time="11:00:00",
                voucher_type="Delivery Note", voucher_no=v_dn, actual_qty=-5.0, company=co
            )
            s.commit()
            results["deliver"] = sle.id
        except Exception as e:
            s.rollback()
            errors["deliver"] = e
        finally:
            s.close()

    t1 = threading.Thread(target=worker_cancel)
    t2 = threading.Thread(target=worker_deliver)
    t1.start()
    t2.start()
    t1.join()
    t2.join()

    # Exactly one succeeded and one failed
    assert len(results) == 1, f"Expected 1 success, got {len(results)}. Errors: {errors}"
    assert len(errors) == 1, f"Expected 1 error, got {len(errors)}. Results: {results}"

    # Verify final stock is never negative
    check_session = SessionLocal()
    check_session.active_schema = "comp_1"
    check_session.execute(text("SET search_path TO comp_1, public"))
    try:
        sb = check_session.query(StockBalance).filter(
            StockBalance.item_code == item, StockBalance.warehouse == wh
        ).first()
        final_qty = float(sb.actual_qty) if sb else 0.0
        assert final_qty == 0.0
    finally:
        check_session.close()





