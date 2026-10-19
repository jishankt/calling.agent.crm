"""
Stage 2: Stock Entry Tracking Integration Tests.
Tests:
1. Material Receipt (inbound receipt with serials and batches, mfg/expiry dates).
2. Material Issue (outbound issue of serials and batches, stock deduction, expiry checks).
3. Material Transfer (transfer of serials and batches between warehouses, moving balances).
4. Transfer Cancellation (reversing transfer, restoring serials and batch balances to source).
5. Untracked Item compatibility.
6. Atomic Rollback on failure.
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
    StockEntry, StockEntryItem
)
from app.schemas import StockEntryCreate, StockEntryItemCreate
from app.api.stock_entry import (
    create_stock_entry,
    submit_stock_entry,
    cancel_stock_entry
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
    """Sets up test company, warehouses, and tracked/untracked items in comp_1."""
    company_id = "5a0256d0-67d7-42d7-98ed-cb33cd6e29bc"
    ig_id = db_session.execute(text("SELECT id FROM comp_1.item_groups LIMIT 1")).scalar()
    uom_id = db_session.execute(text("SELECT id FROM comp_1.uom_master LIMIT 1")).scalar()

    # Ensure source and destination warehouses exist
    wh_src = db_session.query(Warehouse).filter(Warehouse.id == "WH-SE-SRC-1").first()
    if not wh_src:
        wh_src = Warehouse(
            id="WH-SE-SRC-1",
            warehouse_name="Source Warehouse SE",
            company=company_id,
            is_group=False
        )
        db_session.add(wh_src)

    wh_dst = db_session.query(Warehouse).filter(Warehouse.id == "WH-SE-DST-1").first()
    if not wh_dst:
        wh_dst = Warehouse(
            id="WH-SE-DST-1",
            warehouse_name="Target Warehouse SE",
            company=company_id,
            is_group=False
        )
        db_session.add(wh_dst)

    # 1. Untracked Item
    untracked = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SE-UNTRACKED").first()
    if not untracked:
        untracked = ItemMaster(
            item_code="ITEM-SE-UNTRACKED",
            item_name="SE Untracked Widget",
            has_serial_no=False,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(untracked)

    # 2. Serial-tracked Item
    serial_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SE-SERIAL").first()
    if not serial_item:
        serial_item = ItemMaster(
            item_code="ITEM-SE-SERIAL",
            item_name="SE Serial Machine",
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
    batch_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SE-BATCH-EXP").first()
    if not batch_item:
        batch_item = ItemMaster(
            item_code="ITEM-SE-BATCH-EXP",
            item_name="SE Chemical Batch Item",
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
        "source_wh": "WH-SE-SRC-1",
        "target_wh": "WH-SE-DST-1",
        "untracked": "ITEM-SE-UNTRACKED",
        "serial": "ITEM-SE-SERIAL",
        "batch_exp": "ITEM-SE-BATCH-EXP"
    }


def test_se_material_receipt_serial_and_batch(db_session, setup_data):
    """Test Material Receipt in Stock Entry creating active serials and batch with dates."""
    today = date.today()
    wh = setup_data["source_wh"]
    serial_item = setup_data["serial"]
    batch_item = setup_data["batch_exp"]
    unique_run = uuid.uuid4().hex[:6]

    serials = [f"SE-MR-{unique_run}-01", f"SE-MR-{unique_run}-02"]
    serial_str = "\n".join(serials)
    batch_no = f"SE-BATCH-{unique_run}"
    mfg_date = today - timedelta(days=2)
    exp_date = today + timedelta(days=90)

    se_in = StockEntryCreate(
        series=f"TEST-SE-REC-{unique_run}",
        entry_type="Material Receipt",
        posting_date=today,
        posting_time="09:00:00",
        company=setup_data["company_id"],
        items=[
            StockEntryItemCreate(
                item_code=serial_item,
                qty=2.0,
                target_warehouse_id=wh,
                valuation_rate=300.0,
                amount=600.0,
                serial_no=serial_str
            ),
            StockEntryItemCreate(
                item_code=batch_item,
                qty=10.0,
                target_warehouse_id=wh,
                valuation_rate=150.0,
                amount=1500.0,
                batch_no=batch_no,
                manufacturing_date=mfg_date,
                expiry_date=exp_date
            )
        ]
    )

    created = create_stock_entry(entry=se_in, db=db_session, current_user={"email": "admin@crm.test"})
    assert created.status == "Draft"

    submitted = submit_stock_entry(id=created.id, db=db_session, current_user={"email": "admin@crm.test"})
    assert submitted.status == "Submitted"

    # Verify serials active in source_wh
    sns = db_session.query(SerialNo).filter(SerialNo.serial_no.in_(serials)).all()
    assert len(sns) == 2
    for s in sns:
        assert s.status == "Active"
        assert s.warehouse == wh

    # Verify batch created with expiry and batch balance recorded
    batch_rec = db_session.query(Batch).filter(Batch.batch_id == batch_no).first()
    assert batch_rec is not None
    assert batch_rec.expiry_date == exp_date

    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.warehouse == wh
    ).first()
    assert bb is not None
    assert bb.actual_qty == 10.0


def test_se_material_transfer_moves_serials_and_batches(db_session, setup_data):
    """
    Test Material Transfer moving serials and batch quantities from source warehouse to target warehouse.
    Verifies serial warehouse location is updated and batch balances move properly.
    """
    today = date.today()
    src_wh = setup_data["source_wh"]
    dst_wh = setup_data["target_wh"]
    serial_item = setup_data["serial"]
    batch_item = setup_data["batch_exp"]
    unique_run = uuid.uuid4().hex[:6]

    # 1. Setup inventory in source warehouse via Material Receipt
    sn = f"SE-TRF-{unique_run}-01"
    batch_no = f"SE-TRF-BATCH-{unique_run}"
    exp_date = today + timedelta(days=60)

    receipt = StockEntryCreate(
        series=f"TEST-SE-SETUP-{unique_run}",
        entry_type="Material Receipt",
        posting_date=today,
        posting_time="10:00:00",
        company=setup_data["company_id"],
        items=[
            StockEntryItemCreate(
                item_code=serial_item,
                qty=1.0,
                target_warehouse_id=src_wh,
                serial_no=sn
            ),
            StockEntryItemCreate(
                item_code=batch_item,
                qty=8.0,
                target_warehouse_id=src_wh,
                batch_no=batch_no,
                manufacturing_date=today,
                expiry_date=exp_date
            )
        ]
    )
    r_created = create_stock_entry(entry=receipt, db=db_session, current_user={"email": "admin@crm.test"})
    submit_stock_entry(id=r_created.id, db=db_session, current_user={"email": "admin@crm.test"})

    # 2. Perform Material Transfer from src_wh to dst_wh
    transfer = StockEntryCreate(
        series=f"TEST-SE-TRF-{unique_run}",
        entry_type="Material Transfer",
        posting_date=today,
        posting_time="11:00:00",
        company=setup_data["company_id"],
        items=[
            StockEntryItemCreate(
                item_code=serial_item,
                qty=1.0,
                source_warehouse_id=src_wh,
                target_warehouse_id=dst_wh,
                serial_no=sn
            ),
            StockEntryItemCreate(
                item_code=batch_item,
                qty=5.0,
                source_warehouse_id=src_wh,
                target_warehouse_id=dst_wh,
                batch_no=batch_no
            )
        ]
    )
    t_created = create_stock_entry(entry=transfer, db=db_session, current_user={"email": "admin@crm.test"})
    t_submitted = submit_stock_entry(id=t_created.id, db=db_session, current_user={"email": "admin@crm.test"})
    assert t_submitted.status == "Submitted"

    # 3. Verify Serial moved to dst_wh and is still Active
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == dst_wh

    # 4. Verify Batch balances: src_wh deducted (8 - 5 = 3), dst_wh credited (5)
    bb_src = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.warehouse == src_wh
    ).first()
    assert bb_src.actual_qty == 3.0

    bb_dst = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.warehouse == dst_wh
    ).first()
    assert bb_dst.actual_qty == 5.0


def test_se_transfer_cancellation_restores_inventory(db_session, setup_data):
    """Test that cancelling a completed Material Transfer restores serials and batch balances to source."""
    today = date.today()
    src_wh = setup_data["source_wh"]
    dst_wh = setup_data["target_wh"]
    serial_item = setup_data["serial"]
    batch_item = setup_data["batch_exp"]
    unique_run = uuid.uuid4().hex[:6]

    sn = f"SE-CANC-{unique_run}-01"
    batch_no = f"SE-CANC-BATCH-{unique_run}"
    exp_date = today + timedelta(days=90)

    # 1. Receipt into source
    receipt = StockEntryCreate(
        series=f"TEST-SE-CANCSETUP-{unique_run}",
        entry_type="Material Receipt",
        posting_date=today,
        posting_time="12:00:00",
        company=setup_data["company_id"],
        items=[
            StockEntryItemCreate(item_code=serial_item, qty=1.0, target_warehouse_id=src_wh, serial_no=sn),
            StockEntryItemCreate(item_code=batch_item, qty=10.0, target_warehouse_id=src_wh, batch_no=batch_no, manufacturing_date=today, expiry_date=exp_date)
        ]
    )
    rc = create_stock_entry(entry=receipt, db=db_session, current_user={"email": "admin@crm.test"})
    submit_stock_entry(id=rc.id, db=db_session, current_user={"email": "admin@crm.test"})

    # 2. Transfer to target
    transfer = StockEntryCreate(
        series=f"TEST-SE-CANCTRF-{unique_run}",
        entry_type="Material Transfer",
        posting_date=today,
        posting_time="12:30:00",
        company=setup_data["company_id"],
        items=[
            StockEntryItemCreate(item_code=serial_item, qty=1.0, source_warehouse_id=src_wh, target_warehouse_id=dst_wh, serial_no=sn),
            StockEntryItemCreate(item_code=batch_item, qty=6.0, source_warehouse_id=src_wh, target_warehouse_id=dst_wh, batch_no=batch_no)
        ]
    )
    tc = create_stock_entry(entry=transfer, db=db_session, current_user={"email": "admin@crm.test"})
    submit_stock_entry(id=tc.id, db=db_session, current_user={"email": "admin@crm.test"})

    # 3. Cancel Transfer
    cancelled = cancel_stock_entry(id=tc.id, db=db_session, current_user={"email": "admin@crm.test"})
    assert cancelled.status == "Cancelled"

    # Verify serial restored back to source warehouse
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Active"
    assert sn_rec.warehouse == src_wh

    # Verify batch balances restored (src_wh = 10, dst_wh = 0)
    bb_src = db_session.query(BatchBalance).filter(BatchBalance.batch_id == batch_no, BatchBalance.warehouse == src_wh).first()
    assert bb_src.actual_qty == 10.0
    bb_dst = db_session.query(BatchBalance).filter(BatchBalance.batch_id == batch_no, BatchBalance.warehouse == dst_wh).first()
    assert bb_dst.actual_qty == 0.0


def test_se_material_issue(db_session, setup_data):
    """Test Material Issue consuming serials and deducting batch quantities from warehouse."""
    today = date.today()
    wh = setup_data["source_wh"]
    serial_item = setup_data["serial"]
    batch_item = setup_data["batch_exp"]
    unique_run = uuid.uuid4().hex[:6]

    sn = f"SE-ISSUE-{unique_run}-01"
    batch_no = f"SE-ISS-BATCH-{unique_run}"
    exp_date = today + timedelta(days=90)

    # 1. Receipt first
    rc = create_stock_entry(
        entry=StockEntryCreate(
            series=f"TEST-SE-ISSETUP-{unique_run}",
            entry_type="Material Receipt",
            posting_date=today,
            posting_time="13:00:00",
            company=setup_data["company_id"],
            items=[
                StockEntryItemCreate(item_code=serial_item, qty=1.0, target_warehouse_id=wh, serial_no=sn),
                StockEntryItemCreate(item_code=batch_item, qty=15.0, target_warehouse_id=wh, batch_no=batch_no, manufacturing_date=today, expiry_date=exp_date)
            ]
        ),
        db=db_session,
        current_user={"email": "admin@crm.test"}
    )
    submit_stock_entry(id=rc.id, db=db_session, current_user={"email": "admin@crm.test"})

    # 2. Material Issue
    issue = StockEntryCreate(
        series=f"TEST-SE-ISSUE-{unique_run}",
        entry_type="Material Issue",
        posting_date=today,
        posting_time="13:30:00",
        company=setup_data["company_id"],
        items=[
            StockEntryItemCreate(item_code=serial_item, qty=1.0, source_warehouse_id=wh, serial_no=sn),
            StockEntryItemCreate(item_code=batch_item, qty=5.0, source_warehouse_id=wh, batch_no=batch_no)
        ]
    )
    ic = create_stock_entry(entry=issue, db=db_session, current_user={"email": "admin@crm.test"})
    submit_stock_entry(id=ic.id, db=db_session, current_user={"email": "admin@crm.test"})

    # Verify serial marked Delivered
    sn_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
    assert sn_rec.status == "Delivered"

    # Verify batch balance deducted from 15 to 10
    bb = db_session.query(BatchBalance).filter(BatchBalance.batch_id == batch_no, BatchBalance.warehouse == wh).first()
    assert bb.actual_qty == 10.0


def test_se_transfer_expired_batch_rejected(db_session, setup_data):
    """Test that attempting to transfer an expired batch is rejected and rolled back."""
    today = date.today()
    src_wh = setup_data["source_wh"]
    dst_wh = setup_data["target_wh"]
    batch_item = setup_data["batch_exp"]
    unique_run = uuid.uuid4().hex[:6]
    batch_no = f"SE-EXP-BATCH-{unique_run}"

    # Setup batch that is expired
    expired_date = today - timedelta(days=1)
    rc = create_stock_entry(
        entry=StockEntryCreate(
            series=f"TEST-SE-EXPSETUP-{unique_run}",
            entry_type="Material Receipt",
            posting_date=today - timedelta(days=10),
            posting_time="09:00:00",
            company=setup_data["company_id"],
            items=[
                StockEntryItemCreate(
                    item_code=batch_item,
                    qty=10.0,
                    target_warehouse_id=src_wh,
                    batch_no=batch_no,
                    manufacturing_date=today - timedelta(days=20),
                    expiry_date=expired_date
                )
            ]
        ),
        db=db_session,
        current_user={"email": "admin@crm.test"}
    )
    submit_stock_entry(id=rc.id, db=db_session, current_user={"email": "admin@crm.test"})

    # Attempt to transfer expired batch today
    transfer = StockEntryCreate(
        series=f"TEST-SE-EXPTRF-{unique_run}",
        entry_type="Material Transfer",
        posting_date=today,
        posting_time="14:00:00",
        company=setup_data["company_id"],
        items=[
            StockEntryItemCreate(
                item_code=batch_item,
                qty=5.0,
                source_warehouse_id=src_wh,
                target_warehouse_id=dst_wh,
                batch_no=batch_no
            )
        ]
    )
    tc = create_stock_entry(entry=transfer, db=db_session, current_user={"email": "admin@crm.test"})
    with pytest.raises(HTTPException) as exc_info:
        submit_stock_entry(id=tc.id, db=db_session, current_user={"email": "admin@crm.test"})

    assert exc_info.value.status_code == 400
    assert "expired" in exc_info.value.detail.lower()

    # Document remained Draft and no SLE created
    se_doc = db_session.query(StockEntry).filter(StockEntry.id == tc.id).first()
    assert se_doc.status == "Draft"
    sles = db_session.query(StockLedgerEntry).filter(StockLedgerEntry.voucher_no == tc.id).all()
    assert len(sles) == 0


def test_se_untracked_item_transfer(db_session, setup_data):
    """Test that items without serial or batch tracking can be transferred normally."""
    today = date.today()
    src_wh = setup_data["source_wh"]
    dst_wh = setup_data["target_wh"]
    untracked_item = setup_data["untracked"]
    unique_run = uuid.uuid4().hex[:6]

    # Receipt into source
    rc = create_stock_entry(
        entry=StockEntryCreate(
            series=f"TEST-SE-UNSETUP-{unique_run}",
            entry_type="Material Receipt",
            posting_date=today,
            posting_time="15:00:00",
            company=setup_data["company_id"],
            items=[StockEntryItemCreate(item_code=untracked_item, qty=25.0, target_warehouse_id=src_wh)]
        ),
        db=db_session,
        current_user={"email": "admin@crm.test"}
    )
    submit_stock_entry(id=rc.id, db=db_session, current_user={"email": "admin@crm.test"})

    # Transfer
    transfer = StockEntryCreate(
        series=f"TEST-SE-UNTRF-{unique_run}",
        entry_type="Material Transfer",
        posting_date=today,
        posting_time="15:30:00",
        company=setup_data["company_id"],
        items=[
            StockEntryItemCreate(
                item_code=untracked_item,
                qty=10.0,
                source_warehouse_id=src_wh,
                target_warehouse_id=dst_wh
            )
        ]
    )
    tc = create_stock_entry(entry=transfer, db=db_session, current_user={"email": "admin@crm.test"})
    submitted = submit_stock_entry(id=tc.id, db=db_session, current_user={"email": "admin@crm.test"})
    assert submitted.status == "Submitted"

    # SLE checks: 2 entries created (source -10, target +10)
    sles = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Entry",
        StockLedgerEntry.voucher_no == tc.id,
        StockLedgerEntry.is_cancelled == False
    ).all()
    assert len(sles) == 2
    out_sle = next(s for s in sles if s.warehouse == src_wh)
    in_sle = next(s for s in sles if s.warehouse == dst_wh)
    assert out_sle.actual_qty == -10.0
    assert in_sle.actual_qty == 10.0
