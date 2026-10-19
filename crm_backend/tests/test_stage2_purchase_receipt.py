"""
Stage 2: Purchase Receipt Tracking Integration Tests.
Tests manual serial entry, automatic serial generation, batch creation with mfg/expiry dates,
expiry validation, unique serial validation, atomic rollback, cancellation lifecycle,
and untracked item compatibility.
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
    PurchaseReceipt, PurchaseReceiptItem
)
from app.schemas import PurchaseReceiptCreate, PurchaseReceiptItemCreate
from app.api.purchase_receipt import (
    create_purchase_receipt,
    update_purchase_receipt,
    get_auto_serials
)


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
def setup_data(db_session):
    """Sets up valid test items, warehouse, and company in comp_1."""
    company_id = "5a0256d0-67d7-42d7-98ed-cb33cd6e29bc"
    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()

    # Ensure warehouse exists
    wh = db_session.query(Warehouse).filter(Warehouse.id == "WH-PR-TEST-1").first()
    if not wh:
        wh = Warehouse(
            id="WH-PR-TEST-1",
            warehouse_name="Test Warehouse PR",
            company=company_id,
            is_group=False
        )
        db_session.add(wh)

    # 1. Untracked Item
    untracked = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-PR-UNTRACKED").first()
    if not untracked:
        untracked = ItemMaster(
            item_code="ITEM-PR-UNTRACKED",
            item_name="PR Untracked Widget",
            has_serial_no=False,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(untracked)

    # 2. Serial-tracked Item
    serial_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-PR-SERIAL").first()
    if not serial_item:
        serial_item = ItemMaster(
            item_code="ITEM-PR-SERIAL",
            item_name="PR Serial Device",
            has_serial_no=True,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(serial_item)
    else:
        serial_item.has_serial_no = True

    # 3. Batch-tracked Item with Expiry
    batch_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-PR-BATCH-EXP").first()
    if not batch_item:
        batch_item = ItemMaster(
            item_code="ITEM-PR-BATCH-EXP",
            item_name="PR Vaccine Batch Item",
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
        batch_item.shelf_life_in_days = 180

    db_session.commit()
    return {
        "company_id": company_id,
        "warehouse_id": "WH-PR-TEST-1",
        "untracked": "ITEM-PR-UNTRACKED",
        "serial": "ITEM-PR-SERIAL",
        "batch_exp": "ITEM-PR-BATCH-EXP"
    }


def test_generate_serials_endpoint(db_session, setup_data):
    """Test on-demand serial number generation."""
    res = get_auto_serials(item_code=setup_data["serial"], qty=3, company=setup_data["company_id"], db=db_session)
    assert len(res["serial_nos"]) == 3
    assert len(set(res["serial_nos"])) == 3
    assert res["formatted"] == "\n".join(res["serial_nos"])


def test_pr_manual_serials_lifecycle(db_session, setup_data):
    """Test manual serial entry on Purchase Receipt: Draft -> Submitted -> Cancelled."""
    today = date.today()
    item_code = setup_data["serial"]
    wh_id = setup_data["warehouse_id"]
    unique_run = uuid.uuid4().hex[:6]

    serials = [f"PR-MAN-{unique_run}-001", f"PR-MAN-{unique_run}-002"]
    serial_str = "\n".join(serials)

    # 1. Create Draft PR
    pr_in = PurchaseReceiptCreate(
        series=f"TEST-PR-MAN-{unique_run}",
        date=today,
        posting_time="10:00:00",
        status="Draft",
        set_target_warehouse=wh_id,
        items=[
            PurchaseReceiptItemCreate(
                item_code=item_code,
                item_name="PR Serial Device",
                qty=2.0,
                rate=500.0,
                amount=1000.0,
                serial_no=serial_str
            )
        ]
    )

    create_res = create_purchase_receipt(order=pr_in, request=None, db=db_session)
    pr_id = create_res["purchase_receipt_id"]
    assert pr_id is not None

    # Verify no SLEs created in Draft
    sles = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Purchase Receipt",
        StockLedgerEntry.voucher_no == pr_in.series
    ).all()
    assert len(sles) == 0

    # 2. Submit PR
    pr_in.status = "Submitted"
    update_res = update_purchase_receipt(order_id=pr_id, order=pr_in, db=db_session)
    assert update_res["message"] == "Purchase Receipt updated successfully"

    # Verify SLE created
    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Purchase Receipt",
        StockLedgerEntry.voucher_no == pr_in.series,
        StockLedgerEntry.is_cancelled == False
    ).first()
    assert sle is not None
    assert sle.actual_qty == 2.0
    assert sle.serial_no == serial_str

    # Verify SerialNo records Active
    sn_records = db_session.query(SerialNo).filter(SerialNo.serial_no.in_(serials)).all()
    assert len(sn_records) == 2
    for sn in sn_records:
        assert sn.status == "Active"
        assert sn.warehouse == wh_id

    # 3. Cancel PR
    pr_in.status = "Cancelled"
    cancel_res = update_purchase_receipt(order_id=pr_id, order=pr_in, db=db_session)
    assert cancel_res["message"] == "Purchase Receipt updated successfully"

    # Verify SLE cancelled
    sle_cancelled = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Purchase Receipt",
        StockLedgerEntry.voucher_no == pr_in.series,
        StockLedgerEntry.is_cancelled == True
    ).all()
    assert len(sle_cancelled) >= 1

    # Verify Serials reverted
    for sn in db_session.query(SerialNo).filter(SerialNo.serial_no.in_(serials)).all():
        assert sn.status == "Inactive"
        assert sn.warehouse is None


def test_pr_auto_generate_serials_submission(db_session, setup_data):
    """Test auto-generation of serial numbers on Purchase Receipt submit."""
    today = date.today()
    item_code = setup_data["serial"]
    wh_id = setup_data["warehouse_id"]
    unique_run = uuid.uuid4().hex[:6]

    pr_in = PurchaseReceiptCreate(
        series=f"TEST-PR-AUTO-{unique_run}",
        date=today,
        posting_time="10:30:00",
        status="Draft",
        set_target_warehouse=wh_id,
        items=[
            PurchaseReceiptItemCreate(
                item_code=item_code,
                item_name="PR Serial Device",
                qty=3.0,
                rate=250.0,
                amount=750.0,
                auto_generate_serials=True,
                serial_no=None
            )
        ]
    )

    create_res = create_purchase_receipt(order=pr_in, request=None, db=db_session)
    pr_id = create_res["purchase_receipt_id"]

    # Submit PR with auto_generate_serials=True
    pr_in.status = "Submitted"
    update_purchase_receipt(order_id=pr_id, order=pr_in, db=db_session)

    # Check that PurchaseReceiptItem got the generated serials
    pr_item = db_session.query(PurchaseReceiptItem).filter(
        PurchaseReceiptItem.purchase_receipt_id == pr_id
    ).first()
    assert pr_item.serial_no is not None
    generated_serials = [s.strip() for s in pr_item.serial_no.split("\n") if s.strip()]
    assert len(generated_serials) == 3
    assert len(set(generated_serials)) == 3

    # Check SerialNo table
    sns = db_session.query(SerialNo).filter(SerialNo.serial_no.in_(generated_serials)).all()
    assert len(sns) == 3
    for s in sns:
        assert s.status == "Active"
        assert s.warehouse == wh_id


def test_pr_batch_creation_with_dates(db_session, setup_data):
    """Test batch creation on Purchase Receipt with manufacturing and expiry date."""
    today = date.today()
    mfg_date = today - timedelta(days=5)
    exp_date = today + timedelta(days=120)
    item_code = setup_data["batch_exp"]
    wh_id = setup_data["warehouse_id"]
    unique_run = uuid.uuid4().hex[:6]
    batch_no = f"PR-BATCH-{unique_run}"

    pr_in = PurchaseReceiptCreate(
        series=f"TEST-PR-BATCH-{unique_run}",
        date=today,
        posting_time="11:00:00",
        status="Draft",
        set_target_warehouse=wh_id,
        items=[
            PurchaseReceiptItemCreate(
                item_code=item_code,
                item_name="PR Vaccine Batch Item",
                qty=20.0,
                rate=100.0,
                amount=2000.0,
                batch_no=batch_no,
                manufacturing_date=mfg_date,
                expiry_date=exp_date
            )
        ]
    )

    create_res = create_purchase_receipt(order=pr_in, request=None, db=db_session)
    pr_id = create_res["purchase_receipt_id"]

    pr_in.status = "Submitted"
    update_purchase_receipt(order_id=pr_id, order=pr_in, db=db_session)

    # Verify Batch created in DB
    batch_rec = db_session.query(Batch).filter(
        Batch.item_code == item_code,
        Batch.batch_id == batch_no
    ).first()
    assert batch_rec is not None
    assert batch_rec.manufacturing_date == mfg_date
    assert batch_rec.expiry_date == exp_date

    # Verify BatchBalance created
    bb = db_session.query(BatchBalance).filter(
        BatchBalance.item_code == item_code,
        BatchBalance.warehouse == wh_id,
        BatchBalance.batch_id == batch_no
    ).first()
    assert bb is not None
    assert bb.actual_qty == 20.0


def test_pr_missing_expiry_date_rejected(db_session, setup_data):
    """Test rejection when item requires expiry date but none is provided."""
    today = date.today()
    item_code = setup_data["batch_exp"]
    wh_id = setup_data["warehouse_id"]
    unique_run = uuid.uuid4().hex[:6]

    pr_in = PurchaseReceiptCreate(
        series=f"TEST-PR-NOEXP-{unique_run}",
        date=today,
        posting_time="11:30:00",
        status="Draft",
        set_target_warehouse=wh_id,
        items=[
            PurchaseReceiptItemCreate(
                item_code=item_code,
                item_name="PR Vaccine Batch Item",
                qty=5.0,
                rate=100.0,
                amount=500.0,
                batch_no=f"PR-BATCH-NOEXP-{unique_run}",
                manufacturing_date=None,
                expiry_date=None  # Missing expiry date and mfg date!
            )
        ]
    )

    create_res = create_purchase_receipt(order=pr_in, request=None, db=db_session)
    pr_id = create_res["purchase_receipt_id"]

    pr_in.status = "Submitted"
    with pytest.raises(HTTPException) as exc_info:
        update_purchase_receipt(order_id=pr_id, order=pr_in, db=db_session)

    assert exc_info.value.status_code == 400
    assert "expiry date" in exc_info.value.detail.lower()

    # Verify document remained in Draft status and no SLEs created
    pr_doc = db_session.query(PurchaseReceipt).filter(PurchaseReceipt.id == pr_id).first()
    assert pr_doc.status == "Draft"
    sles = db_session.query(StockLedgerEntry).filter(StockLedgerEntry.voucher_no == pr_in.series).all()
    assert len(sles) == 0


def test_pr_atomic_rollback_on_multi_item_failure(db_session, setup_data):
    """Test that if 1 of 2 items fails tracking validation, the entire transaction rolls back."""
    today = date.today()
    wh_id = setup_data["warehouse_id"]
    unique_run = uuid.uuid4().hex[:6]

    pr_in = PurchaseReceiptCreate(
        series=f"TEST-PR-MULTIFAIL-{unique_run}",
        date=today,
        posting_time="12:00:00",
        status="Draft",
        set_target_warehouse=wh_id,
        items=[
            # Valid untracked item
            PurchaseReceiptItemCreate(
                item_code=setup_data["untracked"],
                item_name="PR Untracked Widget",
                qty=10.0,
                rate=50.0,
                amount=500.0
            ),
            # Invalid serial item: Qty 2, but only 1 serial provided
            PurchaseReceiptItemCreate(
                item_code=setup_data["serial"],
                item_name="PR Serial Device",
                qty=2.0,
                rate=500.0,
                amount=1000.0,
                serial_no="ONLY-ONE-SERIAL"
            )
        ]
    )

    create_res = create_purchase_receipt(order=pr_in, request=None, db=db_session)
    pr_id = create_res["purchase_receipt_id"]

    pr_in.status = "Submitted"
    with pytest.raises(HTTPException) as exc_info:
        update_purchase_receipt(order_id=pr_id, order=pr_in, db=db_session)

    assert exc_info.value.status_code == 400
    assert "serial number count" in exc_info.value.detail.lower()

    # Atomic rollback check: neither item created any SLE
    sles = db_session.query(StockLedgerEntry).filter(StockLedgerEntry.voucher_no == pr_in.series).all()
    assert len(sles) == 0
    # PR is still Draft
    pr_doc = db_session.query(PurchaseReceipt).filter(PurchaseReceipt.id == pr_id).first()
    assert pr_doc.status == "Draft"


def test_pr_untracked_item_backward_compatibility(db_session, setup_data):
    """Test that items without serial or batch tracking continue to work normally."""
    today = date.today()
    wh_id = setup_data["warehouse_id"]
    item_code = setup_data["untracked"]
    unique_run = uuid.uuid4().hex[:6]

    pr_in = PurchaseReceiptCreate(
        series=f"TEST-PR-UNTRACKED-{unique_run}",
        date=today,
        posting_time="12:30:00",
        status="Draft",
        set_target_warehouse=wh_id,
        items=[
            PurchaseReceiptItemCreate(
                item_code=item_code,
                item_name="PR Untracked Widget",
                qty=7.0,
                rate=25.0,
                amount=175.0
            )
        ]
    )

    create_res = create_purchase_receipt(order=pr_in, request=None, db=db_session)
    pr_id = create_res["purchase_receipt_id"]

    pr_in.status = "Submitted"
    update_res = update_purchase_receipt(order_id=pr_id, order=pr_in, db=db_session)
    assert update_res["message"] == "Purchase Receipt updated successfully"

    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Purchase Receipt",
        StockLedgerEntry.voucher_no == pr_in.series,
        StockLedgerEntry.is_cancelled == False
    ).first()
    assert sle is not None
    assert sle.actual_qty == 7.0
    assert sle.serial_no is None
    assert sle.batch_no is None


def test_pr_duplicate_serial_rejected(db_session, setup_data):
    """Test that submitting duplicate serial numbers is rejected and rolled back."""
    today = date.today()
    wh_id = setup_data["warehouse_id"]
    item_code = setup_data["serial"]
    unique_run = uuid.uuid4().hex[:6]
    dup_serial = f"PR-DUP-{unique_run}-001"

    # 1. Submit PR 1 with dup_serial
    pr_in1 = PurchaseReceiptCreate(
        series=f"TEST-PR-DUP1-{unique_run}",
        date=today,
        posting_time="13:00:00",
        status="Draft",
        set_target_warehouse=wh_id,
        items=[
            PurchaseReceiptItemCreate(
                item_code=item_code,
                item_name="PR Serial Device",
                qty=1.0,
                rate=500.0,
                amount=500.0,
                serial_no=dup_serial
            )
        ]
    )
    res1 = create_purchase_receipt(order=pr_in1, request=None, db=db_session)
    pr_in1.status = "Submitted"
    update_purchase_receipt(order_id=res1["purchase_receipt_id"], order=pr_in1, db=db_session)

    # 2. Attempt to submit PR 2 with the same serial
    pr_in2 = PurchaseReceiptCreate(
        series=f"TEST-PR-DUP2-{unique_run}",
        date=today,
        posting_time="13:05:00",
        status="Draft",
        set_target_warehouse=wh_id,
        items=[
            PurchaseReceiptItemCreate(
                item_code=item_code,
                item_name="PR Serial Device",
                qty=1.0,
                rate=500.0,
                amount=500.0,
                serial_no=dup_serial
            )
        ]
    )
    res2 = create_purchase_receipt(order=pr_in2, request=None, db=db_session)
    pr_in2.status = "Submitted"
    with pytest.raises(HTTPException) as exc_info:
        update_purchase_receipt(order_id=res2["purchase_receipt_id"], order=pr_in2, db=db_session)

    assert exc_info.value.status_code == 400
    assert "already active in warehouse" in exc_info.value.detail.lower()

    # PR 2 is still Draft and no SLEs created for PR 2
    pr2_doc = db_session.query(PurchaseReceipt).filter(PurchaseReceipt.id == res2["purchase_receipt_id"]).first()
    assert pr2_doc.status == "Draft"
    sles = db_session.query(StockLedgerEntry).filter(StockLedgerEntry.voucher_no == pr_in2.series).all()
    assert len(sles) == 0

