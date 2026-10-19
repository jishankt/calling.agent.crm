"""
Stage 2: Delivery Note Tracking Integration Tests.
Tests:
1. Serial-tracked outbound delivery succeeds.
2. Wrong-item, wrong-warehouse, duplicate, or unavailable serial is rejected.
3. Batch outbound delivery reduces the correct batch balance.
4. Expired batch is rejected.
5. Insufficient batch quantity is rejected.
6. Supported serial return restores the correct serial lifecycle and warehouse.
7. Supported batch return restores the correct batch balance.
8. Cancellation restores stock and tracking state.
9. Multi-item failure rolls back all changes.
10. Untracked-item behavior remains compatible.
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
    DeliveryNote, DeliveryNoteItem
)
from app.schemas import DeliveryNoteCreate, DeliveryNoteItemSchema
from app.api.delivery_note import (
    create_delivery_note,
    update_delivery_note
)
from app.services.stock_service import make_stock_ledger_entry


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
    """Sets up valid test items, warehouses, and company in comp_1."""
    company_id = "5a0256d0-67d7-42d7-98ed-cb33cd6e29bc"
    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()

    # 1. Warehouses
    wh = db_session.query(Warehouse).filter(Warehouse.id == "WH-DN-TEST-1").first()
    if not wh:
        wh = Warehouse(
            id="WH-DN-TEST-1",
            warehouse_name="Test Warehouse DN",
            company=company_id,
            is_group=False
        )
        db_session.add(wh)

    wh_other = db_session.query(Warehouse).filter(Warehouse.id == "WH-DN-OTHER-1").first()
    if not wh_other:
        wh_other = Warehouse(
            id="WH-DN-OTHER-1",
            warehouse_name="Other Warehouse DN",
            company=company_id,
            is_group=False
        )
        db_session.add(wh_other)

    # 2. Untracked Item
    untracked = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-DN-UNTRACKED").first()
    if not untracked:
        untracked = ItemMaster(
            item_code="ITEM-DN-UNTRACKED",
            item_name="DN Untracked Widget",
            has_serial_no=False,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(untracked)

    # 3. Serial-tracked Item
    serial_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-DN-SERIAL").first()
    if not serial_item:
        serial_item = ItemMaster(
            item_code="ITEM-DN-SERIAL",
            item_name="DN Serial Appliance",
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

    # 4. Another Serial-tracked Item (for wrong item tests)
    serial_item2 = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-DN-SERIAL-2").first()
    if not serial_item2:
        serial_item2 = ItemMaster(
            item_code="ITEM-DN-SERIAL-2",
            item_name="DN Serial Laptop",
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

    # 5. Batch-tracked Item with Expiry
    batch_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-DN-BATCH").first()
    if not batch_item:
        batch_item = ItemMaster(
            item_code="ITEM-DN-BATCH",
            item_name="DN Batch Medicine",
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
        "wh": "WH-DN-TEST-1",
        "wh_other": "WH-DN-OTHER-1",
    }


def test_01_serial_outbound_delivery_success(db_session, setup_data):
    """Test 1: Serial-tracked outbound delivery succeeds and marks serial Delivered."""
    wh = setup_data["wh"]
    sn = f"SN-DN-OUT-{uuid.uuid4().hex[:6].upper()}"

    # Inbound receipt to stock the serial
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-SERIAL",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=setup_data["company_id"],
        serial_no=sn
    )
    db_session.commit()

    # Verify Active
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec is not None
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == wh

    # Create Delivery Note in Draft
    dn_series = f"DN-SER-{uuid.uuid4().hex[:6]}"
    dn_payload = DeliveryNoteCreate(
        series=dn_series,
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="11:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-SERIAL",
                qty=1.0,
                rate=150.0,
                serial_no=sn
            )
        ]
    )
    res = create_delivery_note(dn_payload, db=db_session)
    dn_id = res["id"]

    # Submit Delivery Note
    dn_payload.doc_status = "Submitted"
    update_delivery_note(dn_id, dn_payload, db=db_session)

    # Verify serial is Delivered
    db_session.expire_all()
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Delivered"
    assert sn_rec.warehouse is None
    assert sn_rec.delivery_document_type == "Delivery Note"
    assert sn_rec.delivery_document_no == dn_series

    # Verify DeliveryNoteItem persisted serial
    item_row = db_session.query(DeliveryNoteItem).filter(DeliveryNoteItem.delivery_note_id == dn_id).first()
    assert item_row.serial_no == sn


def test_02_serial_outbound_validations_rejected(db_session, setup_data):
    """Test 2: Wrong-item, wrong-warehouse, duplicate, or unavailable serial is rejected."""
    wh = setup_data["wh"]
    wh_other = setup_data["wh_other"]

    # 2a. Unavailable / non-existent serial
    dn_payload = DeliveryNoteCreate(
        series=f"DN-FAIL-{uuid.uuid4().hex[:6]}",
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="12:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-SERIAL",
                qty=1.0,
                rate=100.0,
                serial_no="SN-DOES-NOT-EXIST"
            )
        ]
    )
    res = create_delivery_note(dn_payload, db=db_session)
    dn_id = res["id"]
    dn_payload.doc_status = "Submitted"
    with pytest.raises(HTTPException) as exc:
        update_delivery_note(dn_id, dn_payload, db=db_session)
    assert exc.value.status_code == 400
    assert "does not exist" in exc.value.detail

    # 2b. Wrong warehouse: serial is in wh_other, but delivery note is from wh
    sn_other = f"SN-OTHER-{uuid.uuid4().hex[:6].upper()}"
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-SERIAL",
        warehouse=wh_other,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        company=setup_data["company_id"],
        serial_no=sn_other
    )
    db_session.commit()

    dn_payload.items[0].serial_no = sn_other
    with pytest.raises(HTTPException) as exc:
        update_delivery_note(dn_id, dn_payload, db=db_session)
    assert exc.value.status_code == 400
    assert "currently in warehouse" in exc.value.detail

    # 2c. Duplicate serial numbers in input
    dn_payload.items[0].qty = 2.0
    dn_payload.items[0].serial_no = f"{sn_other}\n{sn_other}"
    with pytest.raises(HTTPException) as exc:
        update_delivery_note(dn_id, dn_payload, db=db_session)
    assert exc.value.status_code == 400
    assert "Duplicate serial numbers" in exc.value.detail

    # 2d. Wrong item: serial belongs to ITEM-DN-SERIAL-2
    sn_laptop = f"SN-LAPTOP-{uuid.uuid4().hex[:6].upper()}"
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-SERIAL-2",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        company=setup_data["company_id"],
        serial_no=sn_laptop
    )
    db_session.commit()

    dn_payload.items[0].qty = 1.0
    dn_payload.items[0].serial_no = sn_laptop  # Delivering ITEM-DN-SERIAL using serial of ITEM-DN-SERIAL-2
    with pytest.raises(HTTPException) as exc:
        update_delivery_note(dn_id, dn_payload, db=db_session)
    assert exc.value.status_code == 400
    assert "does not exist" in exc.value.detail or "ITEM-DN-SERIAL" in exc.value.detail


def test_03_batch_outbound_reduces_balance(db_session, setup_data):
    """Test 3: Batch outbound delivery reduces the correct batch balance."""
    wh = setup_data["wh"]
    batch_id = f"BATCH-DN-03-{uuid.uuid4().hex[:4].upper()}"
    mfg = date.today() - timedelta(days=10)
    exp = date.today() + timedelta(days=180)

    # Initial stock receipt of 20 units
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-BATCH",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=20.0,
        incoming_rate=50.0,
        company=setup_data["company_id"],
        batch_no=batch_id,
        manufacturing_date=mfg,
        expiry_date=exp
    )
    db_session.commit()

    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_id,
        BatchBalance.warehouse == wh
    ).first()
    assert bb is not None
    assert float(bb.actual_qty) == 20.0

    # Deliver 6 units
    dn_series = f"DN-BAT-{uuid.uuid4().hex[:6]}"
    dn_payload = DeliveryNoteCreate(
        series=dn_series,
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="12:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-BATCH",
                qty=6.0,
                rate=75.0,
                batch_no=batch_id
            )
        ]
    )
    res = create_delivery_note(dn_payload, db=db_session)
    dn_id = res["id"]

    dn_payload.doc_status = "Submitted"
    update_delivery_note(dn_id, dn_payload, db=db_session)

    # Check batch balance is 14.0
    db_session.expire_all()
    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_id,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb.actual_qty) == 14.0


def test_04_expired_batch_rejected(db_session, setup_data):
    """Test 4: Expired batch is rejected on outbound delivery."""
    wh = setup_data["wh"]
    batch_id = f"BATCH-EXP-{uuid.uuid4().hex[:4].upper()}"
    mfg = date.today() - timedelta(days=200)
    exp = date.today() - timedelta(days=1)  # Expired yesterday

    # Inbound past receipt
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-BATCH",
        warehouse=wh,
        posting_date=date.today() - timedelta(days=50),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        company=setup_data["company_id"],
        batch_no=batch_id,
        manufacturing_date=mfg,
        expiry_date=exp
    )
    db_session.commit()

    # Try delivering today
    dn_payload = DeliveryNoteCreate(
        series=f"DN-EXP-{uuid.uuid4().hex[:6]}",
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="12:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-BATCH",
                qty=2.0,
                rate=75.0,
                batch_no=batch_id
            )
        ]
    )
    res = create_delivery_note(dn_payload, db=db_session)
    dn_id = res["id"]

    dn_payload.doc_status = "Submitted"
    with pytest.raises(HTTPException) as exc:
        update_delivery_note(dn_id, dn_payload, db=db_session)
    assert exc.value.status_code == 400
    assert "expired" in exc.value.detail.lower()


def test_05_insufficient_batch_quantity_rejected(db_session, setup_data):
    """Test 5: Insufficient batch quantity is rejected."""
    wh = setup_data["wh"]
    batch_id = f"BATCH-SHORT-{uuid.uuid4().hex[:4].upper()}"
    mfg = date.today() - timedelta(days=5)
    exp = date.today() + timedelta(days=90)

    # Inbound 3 units
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-BATCH",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="10:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=3.0,
        company=setup_data["company_id"],
        batch_no=batch_id,
        manufacturing_date=mfg,
        expiry_date=exp
    )
    db_session.commit()

    # Try delivering 10 units
    dn_payload = DeliveryNoteCreate(
        series=f"DN-SHORT-{uuid.uuid4().hex[:6]}",
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="12:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-BATCH",
                qty=10.0,
                rate=75.0,
                batch_no=batch_id
            )
        ]
    )
    res = create_delivery_note(dn_payload, db=db_session)
    dn_id = res["id"]

    dn_payload.doc_status = "Submitted"
    with pytest.raises(HTTPException) as exc:
        update_delivery_note(dn_id, dn_payload, db=db_session)
    assert exc.value.status_code == 400
    assert "insufficient" in exc.value.detail.lower() or "stock" in exc.value.detail.lower()


def test_06_supported_serial_return_lifecycle(db_session, setup_data):
    """Test 6: Supported serial return restores the correct serial lifecycle and warehouse."""
    wh = setup_data["wh"]
    sn = f"SN-DN-RET-{uuid.uuid4().hex[:6].upper()}"

    # Inbound and then Outbound delivery
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-SERIAL",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        company=setup_data["company_id"],
        serial_no=sn
    )
    db_session.commit()

    dn_out_series = f"DN-OUT-{uuid.uuid4().hex[:6]}"
    dn_out = DeliveryNoteCreate(
        series=dn_out_series,
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="10:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-SERIAL",
                qty=1.0,
                rate=100.0,
                serial_no=sn
            )
        ]
    )
    res = create_delivery_note(dn_out, db=db_session)
    dn_out.doc_status = "Submitted"
    update_delivery_note(res["id"], dn_out, db=db_session)

    # Verify Delivered
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Delivered"

    # Arbitrary re-receipt as fresh Purchase Receipt must fail!
    with pytest.raises(Exception) as exc:
        make_stock_ledger_entry(
            db=db_session,
            item_code="ITEM-DN-SERIAL",
            warehouse=wh,
            posting_date=date.today(),
            posting_time="11:00:00",
            voucher_type="Purchase Receipt",
            voucher_no=f"PR-ILLEGAL-{uuid.uuid4().hex[:6]}",
            actual_qty=1.0,
            company=setup_data["company_id"],
            serial_no=sn
        )
    db_session.rollback()
    assert "previously delivered" in str(exc.value)

    # Supported Return Delivery Note
    dn_ret_series = f"DN-RET-{uuid.uuid4().hex[:6]}"
    dn_ret = DeliveryNoteCreate(
        series=dn_ret_series,
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="12:00:00",
        is_return=True,
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-SERIAL",
                qty=1.0,
                rate=100.0,
                serial_no=sn
            )
        ]
    )
    res_ret = create_delivery_note(dn_ret, db=db_session)
    dn_ret.doc_status = "Submitted"
    update_delivery_note(res_ret["id"], dn_ret, db=db_session)

    # Verify returned serial is back to Active in wh
    db_session.expire_all()
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == wh
    assert sn_rec.purchase_document_type == "Delivery Note Return"
    assert sn_rec.purchase_document_no == dn_ret_series


def test_07_supported_batch_return_restores_balance(db_session, setup_data):
    """Test 7: Supported batch return restores the correct batch balance."""
    wh = setup_data["wh"]
    batch_id = f"BATCH-RET-{uuid.uuid4().hex[:4].upper()}"
    mfg = date.today() - timedelta(days=10)
    exp = date.today() + timedelta(days=180)

    # Stock 10 units, deliver 4 units -> balance 6 units
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-BATCH",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        company=setup_data["company_id"],
        batch_no=batch_id,
        manufacturing_date=mfg,
        expiry_date=exp
    )
    db_session.commit()

    # Outbound delivery of 4
    dn_out = DeliveryNoteCreate(
        series=f"DN-OUT-{uuid.uuid4().hex[:6]}",
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="10:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-BATCH",
                qty=4.0,
                rate=75.0,
                batch_no=batch_id
            )
        ]
    )
    res_out = create_delivery_note(dn_out, db=db_session)
    dn_out.doc_status = "Submitted"
    update_delivery_note(res_out["id"], dn_out, db=db_session)

    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_id,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb.actual_qty) == 6.0

    # Return 2 units via Delivery Note Return
    dn_ret = DeliveryNoteCreate(
        series=f"DN-RET-{uuid.uuid4().hex[:6]}",
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="11:00:00",
        is_return=True,
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-BATCH",
                qty=2.0,
                rate=75.0,
                batch_no=batch_id
            )
        ]
    )
    res_ret = create_delivery_note(dn_ret, db=db_session)
    dn_ret.doc_status = "Submitted"
    update_delivery_note(res_ret["id"], dn_ret, db=db_session)

    # Verify balance restored from 6 to 8
    db_session.expire_all()
    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_id,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb.actual_qty) == 8.0


def test_08_cancellation_restores_stock_and_tracking(db_session, setup_data):
    """Test 8: Cancellation restores stock and tracking state."""
    wh = setup_data["wh"]
    sn = f"SN-CANC-{uuid.uuid4().hex[:6].upper()}"
    batch_id = f"BATCH-CANC-{uuid.uuid4().hex[:4].upper()}"
    mfg = date.today() - timedelta(days=5)
    exp = date.today() + timedelta(days=200)

    # Inbound serial and batch
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-SERIAL",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        company=setup_data["company_id"],
        serial_no=sn
    )
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-BATCH",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        company=setup_data["company_id"],
        batch_no=batch_id,
        manufacturing_date=mfg,
        expiry_date=exp
    )
    db_session.commit()

    # Deliver serial and 3 units of batch
    dn_series = f"DN-TO-CANC-{uuid.uuid4().hex[:6]}"
    dn_payload = DeliveryNoteCreate(
        series=dn_series,
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="10:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-SERIAL",
                qty=1.0,
                rate=100.0,
                serial_no=sn
            ),
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-BATCH",
                qty=3.0,
                rate=50.0,
                batch_no=batch_id
            )
        ]
    )
    res = create_delivery_note(dn_payload, db=db_session)
    dn_id = res["id"]
    dn_payload.doc_status = "Submitted"
    update_delivery_note(dn_id, dn_payload, db=db_session)

    # Verify Delivered & batch reduced to 7
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Delivered"
    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_id,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb.actual_qty) == 7.0

    # CANCEL the Delivery Note
    dn_payload.doc_status = "Cancelled"
    update_delivery_note(dn_id, dn_payload, db=db_session)

    # Verify cancellation restored serial and batch balance
    db_session.expire_all()
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == wh
    assert sn_rec.delivery_document_type is None
    assert sn_rec.delivery_document_no is None

    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_id,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb.actual_qty) == 10.0

    # Check SLEs are marked cancelled
    sles = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Delivery Note",
        StockLedgerEntry.voucher_no == dn_series
    ).all()
    assert len(sles) == 2
    for s in sles:
        assert s.is_cancelled is True


def test_09_multi_item_failure_atomic_rollback(db_session, setup_data):
    """Test 9: Multi-item failure rolls back all changes."""
    wh = setup_data["wh"]
    sn_good = f"SN-GOOD-{uuid.uuid4().hex[:6].upper()}"

    # Inbound 1 good serial
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-SERIAL",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        company=setup_data["company_id"],
        serial_no=sn_good
    )
    db_session.commit()

    # Delivery Note with Item 1 = good serial, Item 2 = non-existent serial
    dn_payload = DeliveryNoteCreate(
        series=f"DN-MULTI-FAIL-{uuid.uuid4().hex[:6]}",
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="10:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-SERIAL",
                qty=1.0,
                rate=100.0,
                serial_no=sn_good
            ),
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-SERIAL",
                qty=1.0,
                rate=100.0,
                serial_no="SN-DOES-NOT-EXIST-BAD"
            )
        ]
    )
    res = create_delivery_note(dn_payload, db=db_session)
    dn_id = res["id"]

    dn_payload.doc_status = "Submitted"
    with pytest.raises(HTTPException) as exc:
        update_delivery_note(dn_id, dn_payload, db=db_session)
    assert exc.value.status_code == 400

    # Ensure good serial was NOT delivered!
    db_session.expire_all()
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_good).first()
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == wh


def test_10_untracked_item_compatible(db_session, setup_data):
    """Test 10: Untracked-item behavior remains compatible."""
    wh = setup_data["wh"]

    # Initial stock: 15 units
    make_stock_ledger_entry(
        db=db_session,
        item_code="ITEM-DN-UNTRACKED",
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=15.0,
        company=setup_data["company_id"]
    )
    db_session.commit()

    bal_before = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-DN-UNTRACKED",
        StockBalance.warehouse == wh
    ).first()
    init_qty = float(bal_before.actual_qty)

    # Deliver 5 units untracked
    dn_series = f"DN-UNTRACKED-{uuid.uuid4().hex[:6]}"
    dn_payload = DeliveryNoteCreate(
        series=dn_series,
        customer="CUST-DN-001",
        date=date.today(),
        posting_time="10:00:00",
        set_source_warehouse=wh,
        company=setup_data["company_id"],
        doc_status="Draft",
        items=[
            DeliveryNoteItemSchema(
                item_code="ITEM-DN-UNTRACKED",
                qty=5.0,
                rate=25.0
            )
        ]
    )
    res = create_delivery_note(dn_payload, db=db_session)
    dn_id = res["id"]
    dn_payload.doc_status = "Submitted"
    update_delivery_note(dn_id, dn_payload, db=db_session)

    # Check stock decreased by 5
    db_session.expire_all()
    bal_after = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-DN-UNTRACKED",
        StockBalance.warehouse == wh
    ).first()
    assert float(bal_after.actual_qty) == init_qty - 5.0

    # Cancel Delivery Note
    dn_payload.doc_status = "Cancelled"
    update_delivery_note(dn_id, dn_payload, db=db_session)

    # Check stock restored
    db_session.expire_all()
    bal_restored = db_session.query(StockBalance).filter(
        StockBalance.item_code == "ITEM-DN-UNTRACKED",
        StockBalance.warehouse == wh
    ).first()
    assert float(bal_restored.actual_qty) == init_qty
