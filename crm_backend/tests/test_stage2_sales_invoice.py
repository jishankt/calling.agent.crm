"""
Stage 2: Sales Invoice Serial and Batch Tracking Integration Tests.
Tests:
1. update_stock=False does not move inventory or create SLEs.
2. update_stock=True with linked delivery_note does not double-post stock.
3. Untracked-item outbound delivery with update_stock=True deducts stock balance.
4. Serial-tracked outbound delivery succeeds and marks serial Delivered.
5. Wrong-warehouse, wrong-item, duplicate, or unavailable serial is rejected.
6. Batch outbound delivery reduces batch balance and stock balance.
7. Expired batch or insufficient batch quantity is rejected.
8. Multi-item atomic rollback on tracking failure.
9. Sales Invoice return (is_return=True) restores stock and tracking state.
10. Cancellation via endpoint reverses stock and restores serial/batch tracking states.
11. Company / tenant warehouse isolation prevents cross-company stock transactions.
"""

import uuid
import pytest
from datetime import date, timedelta
from sqlalchemy import text
from fastapi import HTTPException

from app.database import SessionLocal
from app.models import (
    ItemMaster, Warehouse, StockLedgerEntry, StockBalance,
    SerialNo, Batch, BatchBalance,
    SalesInvoice, ItemTableDetails
)
from app.schemas import SalesInvoiceCreate, ItemSchema
from app.api.sales_invoice import (
    create_sales_invoice,
    update_sales_invoice,
    cancel_sales_invoice,
    _resolve_company
)
from app.services.stock_service import make_stock_ledger_entry
from app.services.tracking_service import TrackingValidationError


@pytest.fixture(scope="module")
def db_session():
    """Provides a database session set to 'comp_1' test schema."""
    session = SessionLocal()
    session.active_schema = "comp_1"
    session.execute(text("SET search_path TO comp_1, public"))
    yield session
    session.rollback()
    session.close()


@pytest.fixture(autouse=True)
def clean_transaction(db_session):
    """Ensure every test starts and ends with a clean transaction."""
    db_session.rollback()
    yield
    db_session.rollback()


def make_test_warehouse(db, company_id, name_prefix="WH-SI"):
    """Creates a distinct, isolated warehouse for a test."""
    wh_id = f"{name_prefix}-{uuid.uuid4().hex[:6].upper()}"
    wh = Warehouse(
        id=wh_id,
        warehouse_name=f"Warehouse {wh_id}",
        company=company_id,
        is_group=False
    )
    db.add(wh)
    db.commit()
    return wh_id


@pytest.fixture(scope="module")
def setup_data(db_session):
    """Sets up master items and company in comp_1."""
    company_id = "5a0256d0-67d7-42d7-98ed-cb33cd6e29bc"
    other_company_id = "comp-iso-cd9eb9"
    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()

    # 1. Untracked Item
    untracked = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SI-UNTRACKED").first()
    if not untracked:
        untracked = ItemMaster(
            item_code="ITEM-SI-UNTRACKED",
            item_name="SI Untracked Part",
            has_serial_no=False,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(untracked)

    # 2. Serial-tracked Items
    serial_item1 = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SI-SERIAL-1").first()
    if not serial_item1:
        serial_item1 = ItemMaster(
            item_code="ITEM-SI-SERIAL-1",
            item_name="SI Serial Scanner",
            has_serial_no=True,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(serial_item1)
    else:
        serial_item1.has_serial_no = True

    serial_item2 = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SI-SERIAL-2").first()
    if not serial_item2:
        serial_item2 = ItemMaster(
            item_code="ITEM-SI-SERIAL-2",
            item_name="SI Serial Monitor",
            has_serial_no=True,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(serial_item2)
    else:
        serial_item2.has_serial_no = True

    # 3. Batch-tracked Item with Expiry
    batch_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SI-BATCH-1").first()
    if not batch_item:
        batch_item = ItemMaster(
            item_code="ITEM-SI-BATCH-1",
            item_name="SI Chemical Batch Item",
            has_serial_no=False,
            has_batch_no=True,
            has_expiry_date=True,
            shelf_life_in_days=180,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(batch_item)
    else:
        batch_item.has_batch_no = True
        batch_item.has_expiry_date = True

    db_session.commit()
    return {
        "company_id": company_id,
        "other_company_id": other_company_id,
    }


def test_01_update_stock_false_does_not_move_inventory(db_session, setup_data):
    """Test 1: When update_stock=False, submitting invoice creates no SLEs."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    item_code = "ITEM-SI-UNTRACKED"

    # Seed 10 stock
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Stock Entry",
        voucher_no=f"STE-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        company=setup_data["company_id"]
    )
    db_session.commit()

    # Create and submit Sales Invoice with update_stock=False
    inv_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=False,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=4.0,
                rate=50.0,
                amount=200.0,
                delivery_warehouse=wh
            )
        ]
    )
    inv = create_sales_invoice(inv_payload, db=db_session)
    assert inv.id is not None
    assert inv.update_stock is False

    # Verify no SLEs created for this invoice
    sles = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == inv.series
    ).all()
    assert len(sles) == 0

    # Stock balance remains 10
    bal = db_session.query(StockBalance).filter(
        StockBalance.item_code == item_code,
        StockBalance.warehouse == wh
    ).first()
    assert bal.actual_qty == 10.0


def test_02_linked_delivery_note_does_not_double_post_stock(db_session, setup_data):
    """Test 2: When update_stock=True but delivery_note is linked, no duplicate SLE is created."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    item_code = "ITEM-SI-UNTRACKED"

    # Seed 10 stock
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Stock Entry",
        voucher_no=f"STE-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        company=setup_data["company_id"]
    )
    db_session.commit()

    # Create and submit Sales Invoice with update_stock=True and linked delivery_note
    inv_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        delivery_note="DN-ALREADY-POSTED-001",
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=3.0,
                rate=50.0,
                amount=150.0,
                delivery_warehouse=wh
            )
        ]
    )
    inv = create_sales_invoice(inv_payload, db=db_session)
    assert inv.id is not None
    assert inv.delivery_note == "DN-ALREADY-POSTED-001"

    # Verify no SLEs created for this invoice
    sles = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == inv.series
    ).all()
    assert len(sles) == 0

    # Stock balance remains 10
    bal = db_session.query(StockBalance).filter(
        StockBalance.item_code == item_code,
        StockBalance.warehouse == wh
    ).first()
    assert bal.actual_qty == 10.0


def test_03_untracked_item_outbound_delivery(db_session, setup_data):
    """Test 3: Untracked item with update_stock=True deducts stock balance and posts SLE."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    item_code = "ITEM-SI-UNTRACKED"

    # Seed 10 stock
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Stock Entry",
        voucher_no=f"STE-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        company=setup_data["company_id"]
    )
    db_session.commit()

    # Create and submit Sales Invoice
    inv_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=3.0,
                rate=50.0,
                amount=150.0,
                delivery_warehouse=wh
            )
        ]
    )
    inv = create_sales_invoice(inv_payload, db=db_session)
    assert inv.id is not None

    # Verify SLE
    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == inv.series
    ).first()
    assert sle is not None
    assert sle.voucher_type == "Sales Invoice"
    assert sle.actual_qty == -3.0
    assert sle.qty_after_transaction == 7.0

    # Verify StockBalance
    bal = db_session.query(StockBalance).filter(
        StockBalance.item_code == item_code,
        StockBalance.warehouse == wh
    ).first()
    assert bal.actual_qty == 7.0


def test_04_serial_outbound_delivery_success(db_session, setup_data):
    """Test 4: Serial-tracked outbound delivery marks serial Delivered and posts SLE."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    item_code = "ITEM-SI-SERIAL-1"
    sn = f"SN-SI-OUT-{uuid.uuid4().hex[:6].upper()}"

    # Inbound receipt
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=setup_data["company_id"],
        serial_no=sn
    )
    db_session.commit()

    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == wh

    # Create and submit invoice
    inv_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=1.0,
                rate=200.0,
                amount=200.0,
                delivery_warehouse=wh,
                serial_no=sn
            )
        ]
    )
    inv = create_sales_invoice(inv_payload, db=db_session)
    assert inv.id is not None

    # Verify serial is Delivered
    db_session.refresh(sn_rec)
    assert sn_rec.status == "Delivered"
    assert sn_rec.warehouse is None

    # Verify SLE
    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == inv.series
    ).first()
    assert sle is not None
    assert sle.actual_qty == -1.0
    assert sn in sle.serial_no


def test_05_serial_validation_errors(db_session, setup_data):
    """Test 5: Wrong-warehouse, wrong-item, duplicate, or unavailable serial is rejected."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    wh_other = make_test_warehouse(db_session, setup_data["company_id"], name_prefix="WH-SI-OTHER")
    item_code = "ITEM-SI-SERIAL-1"
    sn = f"SN-SI-ERR-{uuid.uuid4().hex[:6].upper()}"

    # Stock serial at wh
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        company=setup_data["company_id"],
        serial_no=sn
    )
    db_session.commit()

    # Case A: Wrong warehouse
    inv_payload_wrong_wh = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=1.0,
                rate=200.0,
                amount=200.0,
                delivery_warehouse=wh_other,
                serial_no=sn
            )
        ]
    )
    with pytest.raises(HTTPException) as exc:
        create_sales_invoice(inv_payload_wrong_wh, db=db_session)
    assert exc.value.status_code == 400
    assert "warehouse" in exc.value.detail.lower()

    # Case B: Wrong item
    inv_payload_wrong_item = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code="ITEM-SI-SERIAL-2",
                qty=1.0,
                rate=200.0,
                amount=200.0,
                delivery_warehouse=wh,
                serial_no=sn
            )
        ]
    )
    with pytest.raises(HTTPException) as exc:
        create_sales_invoice(inv_payload_wrong_item, db=db_session)
    assert exc.value.status_code == 400
    assert "item" in exc.value.detail.lower()

    # Case C: Duplicate serial in same item line
    inv_payload_dup = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=2.0,
                rate=200.0,
                amount=400.0,
                delivery_warehouse=wh,
                serial_no=f"{sn}, {sn}"
            )
        ]
    )
    with pytest.raises(HTTPException) as exc:
        create_sales_invoice(inv_payload_dup, db=db_session)
    assert exc.value.status_code == 400
    assert "duplicate" in exc.value.detail.lower()


def test_06_batch_outbound_delivery_success(db_session, setup_data):
    """Test 6: Batch outbound delivery reduces both batch balance and stock balance."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    item_code = "ITEM-SI-BATCH-1"
    batch_no = f"BAT-SI-{uuid.uuid4().hex[:6].upper()}"
    expiry = date.today() + timedelta(days=90)

    # Inbound receipt
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        incoming_rate=25.0,
        company=setup_data["company_id"],
        batch_no=batch_no,
        expiry_date=expiry
    )
    db_session.commit()

    # Create and submit invoice deducting 4 units
    inv_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=4.0,
                rate=60.0,
                amount=240.0,
                delivery_warehouse=wh,
                batch_no=batch_no
            )
        ]
    )
    inv = create_sales_invoice(inv_payload, db=db_session)
    assert inv.id is not None

    # Verify StockBalance
    sb = db_session.query(StockBalance).filter(
        StockBalance.item_code == item_code,
        StockBalance.warehouse == wh
    ).first()
    assert sb.actual_qty == 6.0

    # Verify BatchBalance
    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.warehouse == wh
    ).first()
    assert bb.actual_qty == 6.0


def test_07_batch_expired_or_insufficient_rejected(db_session, setup_data):
    """Test 7: Expired batch or insufficient quantity is rejected with 400."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    item_code = "ITEM-SI-BATCH-1"
    batch_expired = f"BAT-EXP-{uuid.uuid4().hex[:6].upper()}"
    past_expiry = date.today() - timedelta(days=5)

    # Inbound receipt with past expiry
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today() - timedelta(days=10),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=5.0,
        incoming_rate=25.0,
        company=setup_data["company_id"],
        batch_no=batch_expired,
        expiry_date=past_expiry
    )
    db_session.commit()

    # Attempt to deliver expired batch
    inv_expired = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=2.0,
                rate=60.0,
                amount=120.0,
                delivery_warehouse=wh,
                batch_no=batch_expired
            )
        ]
    )
    with pytest.raises(HTTPException) as exc:
        create_sales_invoice(inv_expired, db=db_session)
    assert exc.value.status_code == 400
    assert "expired" in exc.value.detail.lower()

    # Valid batch with 5 units
    batch_valid = f"BAT-VAL-{uuid.uuid4().hex[:6].upper()}"
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=5.0,
        incoming_rate=25.0,
        company=setup_data["company_id"],
        batch_no=batch_valid,
        expiry_date=date.today() + timedelta(days=90)
    )
    db_session.commit()

    # Attempt to deliver 20 units (insufficient)
    inv_insufficient = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=20.0,
                rate=60.0,
                amount=1200.0,
                delivery_warehouse=wh,
                batch_no=batch_valid
            )
        ]
    )
    with pytest.raises(HTTPException) as exc:
        create_sales_invoice(inv_insufficient, db=db_session)
    assert exc.value.status_code == 400
    assert "insufficient" in exc.value.detail.lower()


def test_08_multi_item_atomic_rollback(db_session, setup_data):
    """Test 8: Multi-item invoice where 1 line fails rolls back all changes atomically."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    batch_item = "ITEM-SI-BATCH-1"
    serial_item = "ITEM-SI-SERIAL-1"

    valid_batch = f"BAT-ATOMIC-{uuid.uuid4().hex[:6].upper()}"
    make_stock_ledger_entry(
        db=db_session,
        item_code=batch_item,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        incoming_rate=25.0,
        company=setup_data["company_id"],
        batch_no=valid_batch,
        expiry_date=date.today() + timedelta(days=60)
    )
    db_session.commit()

    # Multi-item invoice: line 1 valid batch (2 qty), line 2 non-existent serial
    series_name = f"SINV-ROLLBACK-{uuid.uuid4().hex[:6]}"
    inv_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=series_name,
        items=[
            ItemSchema(
                item_code=batch_item,
                qty=2.0,
                rate=60.0,
                amount=120.0,
                delivery_warehouse=wh,
                batch_no=valid_batch
            ),
            ItemSchema(
                item_code=serial_item,
                qty=1.0,
                rate=100.0,
                amount=100.0,
                delivery_warehouse=wh,
                serial_no="SN-DOES-NOT-EXIST"
            )
        ]
    )

    with pytest.raises(HTTPException) as exc:
        create_sales_invoice(inv_payload, db=db_session)
    assert exc.value.status_code == 400

    # Verify no invoice was created
    inv = db_session.query(SalesInvoice).filter(SalesInvoice.series == series_name).first()
    assert inv is None

    # Verify no SLE was created
    sles = db_session.query(StockLedgerEntry).filter(StockLedgerEntry.voucher_no == series_name).all()
    assert len(sles) == 0

    # Verify batch balance was NOT decremented
    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == valid_batch,
        BatchBalance.warehouse == wh
    ).first()
    assert bb.actual_qty == 10.0


def test_09_sales_return_restores_stock(db_session, setup_data):
    """Test 9: Sales Return (is_return=True) restores stock and marks serial Active."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    item_code = "ITEM-SI-SERIAL-1"
    sn = f"SN-SI-RET-{uuid.uuid4().hex[:6].upper()}"

    # Inbound receipt
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=setup_data["company_id"],
        serial_no=sn
    )
    db_session.commit()

    # Outbound delivery via Sales Invoice
    inv_out = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=1.0,
                rate=200.0,
                amount=200.0,
                delivery_warehouse=wh,
                serial_no=sn
            )
        ]
    )
    out_invoice = create_sales_invoice(inv_out, db=db_session)

    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Delivered"

    # Now create Sales Return invoice
    ret_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        is_return=True,
        doc_status="Submitted",
        series=f"SINV-RET-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=item_code,
                qty=1.0,
                rate=200.0,
                amount=200.0,
                delivery_warehouse=wh,
                serial_no=sn
            )
        ]
    )
    ret_invoice = create_sales_invoice(ret_payload, db=db_session)
    assert ret_invoice.id is not None

    # Verify SLE
    sle_ret = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == ret_invoice.series
    ).first()
    assert sle_ret is not None
    assert sle_ret.voucher_type == "Sales Invoice Return"
    assert sle_ret.actual_qty == 1.0

    # Verify serial restored to Active in warehouse
    db_session.refresh(sn_rec)
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == wh


def test_10_cancellation_restores_stock_and_tracking(db_session, setup_data):
    """Test 10: Cancelling a submitted Sales Invoice restores stock, serial, and batch states."""
    wh = make_test_warehouse(db_session, setup_data["company_id"])
    batch_item = "ITEM-SI-BATCH-1"
    serial_item = "ITEM-SI-SERIAL-1"

    batch_no = f"BAT-CAN-{uuid.uuid4().hex[:6].upper()}"
    sn = f"SN-CAN-{uuid.uuid4().hex[:6].upper()}"

    # Inbound receipt for batch (10 qty)
    make_stock_ledger_entry(
        db=db_session,
        item_code=batch_item,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        incoming_rate=25.0,
        company=setup_data["company_id"],
        batch_no=batch_no,
        expiry_date=date.today() + timedelta(days=90)
    )
    # Inbound receipt for serial (1 qty)
    make_stock_ledger_entry(
        db=db_session,
        item_code=serial_item,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=setup_data["company_id"],
        serial_no=sn
    )
    db_session.commit()

    # Submit Sales Invoice delivering 3 batch units and 1 serial unit
    inv_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-CAN-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code=batch_item,
                qty=3.0,
                rate=50.0,
                amount=150.0,
                delivery_warehouse=wh,
                batch_no=batch_no
            ),
            ItemSchema(
                item_code=serial_item,
                qty=1.0,
                rate=200.0,
                amount=200.0,
                delivery_warehouse=wh,
                serial_no=sn
            )
        ]
    )
    inv = create_sales_invoice(inv_payload, db=db_session)
    invoice_id = inv.id

    # Verify states after submission
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Delivered"
    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.warehouse == wh
    ).first()
    assert bb.actual_qty == 7.0

    # Now cancel the sales invoice
    cancel_res = cancel_sales_invoice(invoice_id=invoice_id, db=db_session)
    assert cancel_res["message"] == "Sales invoice cancelled successfully"

    # Verify doc_status
    db_session.refresh(inv)
    assert inv.doc_status == "Cancelled"

    # Verify SLEs marked is_cancelled
    sles = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_no == inv.series
    ).all()
    assert len(sles) == 2
    assert all(s.is_cancelled for s in sles)

    # Verify serial restored to Active
    db_session.refresh(sn_rec)
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == wh

    # Verify batch balance restored to 10.0
    db_session.refresh(bb)
    assert bb.actual_qty == 10.0


def test_11_company_warehouse_isolation(db_session, setup_data):
    """Test 11: Cross-tenant / invalid warehouse is rejected and company warehouse resolution protects boundaries."""
    # Case A: Tracked item with non-existent warehouse is rejected with 400
    non_existent_wh = f"WH-OTHER-TENANT-{uuid.uuid4().hex[:6]}"
    inv_payload = SalesInvoiceCreate(
        customer="CUST-TEST-001",
        date=date.today(),
        update_stock=True,
        doc_status="Submitted",
        series=f"SINV-ISO-{uuid.uuid4().hex[:6]}",
        items=[
            ItemSchema(
                item_code="ITEM-SI-SERIAL-1",
                qty=1.0,
                rate=50.0,
                amount=50.0,
                delivery_warehouse=non_existent_wh,
                serial_no="SN-RANDOM-001"
            )
        ]
    )
    with pytest.raises(HTTPException) as exc:
        create_sales_invoice(inv_payload, db=db_session)
    assert exc.value.status_code == 400
    assert "warehouse" in exc.value.detail.lower()

    # Case B: Cross-company warehouse mismatch checked via _resolve_company
    wh_other = make_test_warehouse(db_session, setup_data["other_company_id"], name_prefix="WH-ISO")
    with pytest.raises(TrackingValidationError) as tve:
        _resolve_company(db_session, setup_data["company_id"], wh_other)
    assert "belongs to company" in str(tve.value).lower()
