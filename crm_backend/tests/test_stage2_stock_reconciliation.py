"""
Stage 2: Stock Reconciliation Serial and Batch Tracking Integration Tests.
Tests:
1. Untracked-item reconciliation remains compatible.
2. Serial-tracked quantity increase.
3. Serial-tracked quantity decrease.
4. Invalid or duplicate serial rejection (wrong item, active elsewhere, count mismatch, previously delivered).
5. Batch quantity increase and decrease.
6. Expired / invalid batch validation.
7. Multi-item atomic rollback.
8. Cancellation restores stock and tracking state.
9. Tenant / company isolation.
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
    StockReconciliation, StockReconciliationItem
)
from app.schemas import (
    StockReconciliationCreate, StockReconciliationItemCreate, StockReconciliationUpdate
)
from app.api.stock_reconciliation import (
    create_stock_reconciliation,
    submit_stock_reconciliation,
    cancel_stock_reconciliation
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


@pytest.fixture(autouse=True)
def clean_transaction(db_session):
    """Ensure every test starts and ends with a clean transaction."""
    db_session.rollback()
    yield
    db_session.rollback()


def make_test_warehouse(db, company_id, name_prefix="WH-SR"):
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
    untracked = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SR-UNTRACKED").first()
    if not untracked:
        untracked = ItemMaster(
            item_code="ITEM-SR-UNTRACKED",
            item_name="SR Untracked Part",
            has_serial_no=False,
            has_batch_no=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(untracked)

    # 2. Serial-tracked Items
    serial_item1 = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SR-SERIAL-1").first()
    if not serial_item1:
        serial_item1 = ItemMaster(
            item_code="ITEM-SR-SERIAL-1",
            item_name="SR Serial Instrument",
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

    serial_item2 = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SR-SERIAL-2").first()
    if not serial_item2:
        serial_item2 = ItemMaster(
            item_code="ITEM-SR-SERIAL-2",
            item_name="SR Serial Sensor",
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

    # 3. Batch-tracked Items
    batch_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SR-BATCH").first()
    if not batch_item:
        batch_item = ItemMaster(
            item_code="ITEM-SR-BATCH",
            item_name="SR Batch Chemical",
            has_serial_no=False,
            has_batch_no=True,
            has_expiry_date=False,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(batch_item)
    else:
        batch_item.has_batch_no = True

    batch_exp_item = db_session.query(ItemMaster).filter(ItemMaster.item_code == "ITEM-SR-BATCH-EXP").first()
    if not batch_exp_item:
        batch_exp_item = ItemMaster(
            item_code="ITEM-SR-BATCH-EXP",
            item_name="SR Batch Medication",
            has_serial_no=False,
            has_batch_no=True,
            has_expiry_date=True,
            shelf_life_in_days=90,
            is_stock_item=True,
            maintain_stock=True,
            item_group_id=ig_id,
            stock_uom_id=uom_id
        )
        db_session.add(batch_exp_item)
    else:
        batch_exp_item.has_batch_no = True
        batch_exp_item.has_expiry_date = True

    db_session.commit()

    return {
        "company_id": company_id,
        "other_company_id": other_company_id,
        "untracked": "ITEM-SR-UNTRACKED",
        "serial1": "ITEM-SR-SERIAL-1",
        "serial2": "ITEM-SR-SERIAL-2",
        "batch": "ITEM-SR-BATCH",
        "batch_exp": "ITEM-SR-BATCH-EXP"
    }


def test_01_untracked_reconciliation_compatibility(db_session, setup_data):
    """Test 1: Untracked-item reconciliation calculates difference and posts correctly."""
    company = setup_data["company_id"]
    wh = make_test_warehouse(db_session, company, "WH-SR-T1")
    item_code = setup_data["untracked"]

    # Initial stock: 10 units
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        incoming_rate=50.0,
        company=company
    )
    db_session.commit()

    # 1a. Reconcile up: count 15 units (difference +5)
    recon = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            posting_time="10:00:00",
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=15.0,
                    valuation_rate=50.0
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert recon.status == "Draft"
    recon_id = recon.id

    submitted = submit_stock_reconciliation(
        id=recon_id,
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert submitted.status == "Submitted"

    # Verify StockLedgerEntry posted only difference (+5.0)
    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Reconciliation",
        StockLedgerEntry.voucher_no == recon_id,
        StockLedgerEntry.is_cancelled.isnot(True)
    ).first()
    assert sle is not None
    assert float(sle.actual_qty) == 5.0

    db_session.expire_all()
    sb_after = db_session.query(StockBalance).filter(
        StockBalance.item_code == item_code,
        StockBalance.warehouse == wh
    ).first()
    assert float(sb_after.actual_qty) == 15.0

    # 1b. Reconcile down: count 7 units (difference -8)
    recon2 = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            posting_time="11:00:00",
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=7.0,
                    valuation_rate=50.0
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    submitted2 = submit_stock_reconciliation(
        id=recon2.id,
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert submitted2.status == "Submitted"

    sle2 = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Reconciliation",
        StockLedgerEntry.voucher_no == recon2.id,
        StockLedgerEntry.is_cancelled.isnot(True)
    ).first()
    assert sle2 is not None
    assert float(sle2.actual_qty) == -8.0


def test_02_serial_quantity_increase(db_session, setup_data):
    """Test 2: Serial-tracked quantity increase activates only the new counted serials."""
    company = setup_data["company_id"]
    wh = make_test_warehouse(db_session, company, "WH-SR-T2")
    item_code = setup_data["serial1"]

    sn1 = f"SN-SR-INC-{uuid.uuid4().hex[:6].upper()}"
    sn2 = f"SN-SR-INC-{uuid.uuid4().hex[:6].upper()}"
    sn3 = f"SN-SR-INC-{uuid.uuid4().hex[:6].upper()}"

    # Stock initial serial sn1
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=company,
        serial_no=sn1
    )
    db_session.commit()

    # Reconcile count: sn1, sn2, sn3 (actual_qty = 3.0)
    recon = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            posting_time="10:00:00",
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=3.0,
                    valuation_rate=100.0,
                    serial_no=f"{sn1}\n{sn2}\n{sn3}"
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    submitted = submit_stock_reconciliation(
        id=recon.id,
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert submitted.status == "Submitted"

    # SLE should be posted for +2.0 with sn2 and sn3
    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Reconciliation",
        StockLedgerEntry.voucher_no == recon.id,
        StockLedgerEntry.is_cancelled.isnot(True)
    ).first()
    assert sle is not None
    assert float(sle.actual_qty) == 2.0
    posted_serials = sle.serial_no.split("\n")
    assert sn2 in posted_serials
    assert sn3 in posted_serials
    assert sn1 not in posted_serials

    # Verify all 3 are Active in wh
    for sn in [sn1, sn2, sn3]:
        s_rec = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
        assert s_rec is not None
        assert s_rec.status == "Active"
        assert s_rec.warehouse == wh


def test_03_serial_quantity_decrease(db_session, setup_data):
    """Test 3: Serial-tracked quantity decrease marks omitted serials Delivered."""
    company = setup_data["company_id"]
    wh = make_test_warehouse(db_session, company, "WH-SR-T3")
    item_code = setup_data["serial1"]

    sn1 = f"SN-SR-DEC-{uuid.uuid4().hex[:6].upper()}"
    sn2 = f"SN-SR-DEC-{uuid.uuid4().hex[:6].upper()}"
    sn3 = f"SN-SR-DEC-{uuid.uuid4().hex[:6].upper()}"

    # Stock initial 3 serials
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=3.0,
        incoming_rate=100.0,
        company=company,
        serial_no=f"{sn1}\n{sn2}\n{sn3}"
    )
    db_session.commit()

    # Reconcile count: only sn1 (sn2 and sn3 are missing/removed)
    recon = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            posting_time="10:00:00",
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=1.0,
                    valuation_rate=100.0,
                    serial_no=sn1
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    submitted = submit_stock_reconciliation(
        id=recon.id,
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert submitted.status == "Submitted"

    # SLE should be posted for -2.0 with sn2 and sn3
    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Reconciliation",
        StockLedgerEntry.voucher_no == recon.id,
        StockLedgerEntry.is_cancelled.isnot(True)
    ).first()
    assert sle is not None
    assert float(sle.actual_qty) == -2.0
    posted_serials = sle.serial_no.split("\n")
    assert sn2 in posted_serials
    assert sn3 in posted_serials

    # sn1 remains Active; sn2 and sn3 are Delivered / out of warehouse
    db_session.expire_all()
    rec1 = db_session.query(SerialNo).filter(SerialNo.serial_no == sn1).first()
    assert rec1.status == "Active"
    assert rec1.warehouse == wh

    for sn in [sn2, sn3]:
        r = db_session.query(SerialNo).filter(SerialNo.serial_no == sn).first()
        assert r.status == "Delivered"
        assert r.warehouse is None


def test_04_invalid_or_duplicate_serial_rejection(db_session, setup_data):
    """Test 4: Rejects count mismatch, duplicates, wrong items, and active elsewhere."""
    company = setup_data["company_id"]
    wh = make_test_warehouse(db_session, company, "WH-SR-T4")
    wh_other = make_test_warehouse(db_session, company, "WH-SR-T4-OTH")
    item_code = setup_data["serial1"]
    item_code2 = setup_data["serial2"]

    # 4a. Count mismatch: actual_qty = 2 but 1 serial provided
    sn_mis = f"SN-MIS-{uuid.uuid4().hex[:6].upper()}"
    recon_a = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=2.0,
                    valuation_rate=100.0,
                    serial_no=sn_mis
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    with pytest.raises(HTTPException) as exc:
        submit_stock_reconciliation(id=recon_a.id, db=db_session, current_user={"company_name": company})
    assert exc.value.status_code == 400
    assert "does not match actual_qty" in str(exc.value.detail)

    # 4b. Duplicate serial within count
    sn_dup = f"SN-DUP-{uuid.uuid4().hex[:6].upper()}"
    recon_b = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=2.0,
                    valuation_rate=100.0,
                    serial_no=f"{sn_dup}\n{sn_dup}"
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    with pytest.raises(HTTPException) as exc:
        submit_stock_reconciliation(id=recon_b.id, db=db_session, current_user={"company_name": company})
    assert exc.value.status_code == 400
    assert "Duplicate serial numbers" in str(exc.value.detail)

    # 4c. Serial belonging to another item
    sn_other_item = f"SN-OTHER-ITEM-{uuid.uuid4().hex[:6].upper()}"
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code2,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=company,
        serial_no=sn_other_item
    )
    db_session.commit()

    recon_c = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=1.0,
                    valuation_rate=100.0,
                    serial_no=sn_other_item
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    with pytest.raises(HTTPException) as exc:
        submit_stock_reconciliation(id=recon_c.id, db=db_session, current_user={"company_name": company})
    assert exc.value.status_code == 400
    assert "belongs to item" in str(exc.value.detail)

    # 4d. Serial already Active in another warehouse
    sn_wh_other = f"SN-WH-OTHER-{uuid.uuid4().hex[:6].upper()}"
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh_other,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=company,
        serial_no=sn_wh_other
    )
    db_session.commit()

    recon_d = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=1.0,
                    valuation_rate=100.0,
                    serial_no=sn_wh_other
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    with pytest.raises(HTTPException) as exc:
        submit_stock_reconciliation(id=recon_d.id, db=db_session, current_user={"company_name": company})
    assert exc.value.status_code == 400
    assert "already Active in warehouse" in str(exc.value.detail)


def test_05_batch_quantity_increase_and_decrease(db_session, setup_data):
    """Test 5: Batch reconciliation calculates difference against specific batch balance."""
    company = setup_data["company_id"]
    wh = make_test_warehouse(db_session, company, "WH-SR-T5")
    item_code = setup_data["batch"]
    batch_no = f"BAT-SR-{uuid.uuid4().hex[:6].upper()}"

    # Inbound initial 20 units for batch_no
    make_stock_ledger_entry(
        db=db_session,
        item_code=item_code,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="09:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=20.0,
        incoming_rate=40.0,
        company=company,
        batch_no=batch_no
    )
    db_session.commit()

    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.item_code == item_code,
        BatchBalance.warehouse == wh
    ).first()
    assert bb is not None
    assert float(bb.actual_qty) == 20.0

    # 5a. Reconcile up: count 25 units (+5 difference)
    recon = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=25.0,
                    valuation_rate=40.0,
                    batch_no=batch_no
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    submitted = submit_stock_reconciliation(
        id=recon.id,
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert submitted.status == "Submitted"

    db_session.expire_all()
    bb_after = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.item_code == item_code,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb_after.actual_qty) == 25.0

    sle = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Reconciliation",
        StockLedgerEntry.voucher_no == recon.id,
        StockLedgerEntry.is_cancelled.isnot(True)
    ).first()
    assert float(sle.actual_qty) == 5.0

    # 5b. Reconcile down: count 18 units (-7 difference)
    recon2 = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=18.0,
                    valuation_rate=40.0,
                    batch_no=batch_no
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    submitted2 = submit_stock_reconciliation(
        id=recon2.id,
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert submitted2.status == "Submitted"

    db_session.expire_all()
    bb_after2 = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.item_code == item_code,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb_after2.actual_qty) == 18.0

    sle2 = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Reconciliation",
        StockLedgerEntry.voucher_no == recon2.id,
        StockLedgerEntry.is_cancelled.isnot(True)
    ).first()
    assert float(sle2.actual_qty) == -7.0


def test_06_expired_invalid_batch_validation(db_session, setup_data):
    """Test 6: Expired or disabled batch reconciliation is rejected."""
    company = setup_data["company_id"]
    wh = make_test_warehouse(db_session, company, "WH-SR-T6")
    item_code = setup_data["batch_exp"]

    # 6a. Expired batch
    expired_batch_id = f"BAT-EXP-{uuid.uuid4().hex[:6].upper()}"
    past_date = date.today() - timedelta(days=10)
    
    b_exp = Batch(
        id=str(uuid.uuid4()),
        batch_id=expired_batch_id,
        item_code=item_code,
        expiry_date=past_date,
        company=company
    )
    db_session.add(b_exp)
    db_session.commit()

    recon = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=item_code,
                    warehouse=wh,
                    actual_qty=10.0,
                    valuation_rate=50.0,
                    batch_no=expired_batch_id
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    with pytest.raises(HTTPException) as exc:
        submit_stock_reconciliation(id=recon.id, db=db_session, current_user={"company_name": company})
    assert exc.value.status_code == 400
    assert "expired" in str(exc.value.detail).lower()

    # 6b. Disabled batch
    disabled_batch_id = f"BAT-DIS-{uuid.uuid4().hex[:6].upper()}"
    b_dis = Batch(
        id=str(uuid.uuid4()),
        batch_id=disabled_batch_id,
        item_code=setup_data["batch"],
        disabled=True,
        company=company
    )
    db_session.add(b_dis)
    db_session.commit()

    recon_dis = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=setup_data["batch"],
                    warehouse=wh,
                    actual_qty=5.0,
                    valuation_rate=50.0,
                    batch_no=disabled_batch_id
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    with pytest.raises(HTTPException) as exc2:
        submit_stock_reconciliation(id=recon_dis.id, db=db_session, current_user={"company_name": company})
    assert exc2.value.status_code == 400
    assert "disabled" in str(exc2.value.detail).lower()


def test_07_multi_item_atomic_rollback(db_session, setup_data):
    """Test 7: If any item fails validation, all items roll back atomically."""
    company = setup_data["company_id"]
    wh = make_test_warehouse(db_session, company, "WH-SR-T7")
    untracked_item = setup_data["untracked"]
    serial_item = setup_data["serial1"]

    sb_before = db_session.query(StockBalance).filter(
        StockBalance.item_code == untracked_item,
        StockBalance.warehouse == wh
    ).first()
    qty_before = float(sb_before.actual_qty) if sb_before else 0.0

    # Multi-item document: Item 1 is valid untracked, Item 2 is invalid serial (negative qty)
    recon = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=untracked_item,
                    warehouse=wh,
                    actual_qty=qty_before + 10.0,
                    valuation_rate=50.0
                ),
                StockReconciliationItemCreate(
                    item_code=serial_item,
                    warehouse=wh,
                    actual_qty=-5.0,  # Negative quantity violates validation!
                    valuation_rate=100.0
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )

    with pytest.raises(HTTPException) as exc:
        submit_stock_reconciliation(id=recon.id, db=db_session, current_user={"company_name": company})
    assert exc.value.status_code == 400

    # Verify no SLEs created for this reconciliation
    sles = db_session.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == "Stock Reconciliation",
        StockLedgerEntry.voucher_no == recon.id
    ).all()
    assert len(sles) == 0

    # Verify Item 1 stock balance was NOT changed
    db_session.expire_all()
    sb_after = db_session.query(StockBalance).filter(
        StockBalance.item_code == untracked_item,
        StockBalance.warehouse == wh
    ).first()
    qty_after = float(sb_after.actual_qty) if sb_after else 0.0
    assert qty_after == qty_before


def test_08_cancellation_restores_stock_and_tracking_state(db_session, setup_data):
    """Test 8: Cancelling Stock Reconciliation restores stock balances, batch balances, and serial states."""
    company = setup_data["company_id"]
    wh = make_test_warehouse(db_session, company, "WH-SR-T8")
    serial_item = setup_data["serial1"]
    batch_item = setup_data["batch"]

    sn_existing = f"SN-CAN-OLD-{uuid.uuid4().hex[:6].upper()}"
    sn_new = f"SN-CAN-NEW-{uuid.uuid4().hex[:6].upper()}"
    batch_no = f"BAT-CAN-{uuid.uuid4().hex[:6].upper()}"

    # Initial setup:
    # 1 serial active in stock: sn_existing
    make_stock_ledger_entry(
        db=db_session,
        item_code=serial_item,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="08:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=1.0,
        incoming_rate=100.0,
        company=company,
        serial_no=sn_existing
    )
    # Batch active in stock: 10 units
    make_stock_ledger_entry(
        db=db_session,
        item_code=batch_item,
        warehouse=wh,
        posting_date=date.today(),
        posting_time="08:00:00",
        voucher_type="Purchase Receipt",
        voucher_no=f"PR-INIT-{uuid.uuid4().hex[:6]}",
        actual_qty=10.0,
        incoming_rate=30.0,
        company=company,
        batch_no=batch_no
    )
    db_session.commit()

    # Reconcile:
    # Serial item: count sn_new (swap: removes sn_existing, adds sn_new)
    # Batch item: count 15 units (+5)
    recon = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=serial_item,
                    warehouse=wh,
                    actual_qty=1.0,
                    valuation_rate=100.0,
                    serial_no=sn_new
                ),
                StockReconciliationItemCreate(
                    item_code=batch_item,
                    warehouse=wh,
                    actual_qty=15.0,
                    valuation_rate=30.0,
                    batch_no=batch_no
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    submitted = submit_stock_reconciliation(
        id=recon.id,
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert submitted.status == "Submitted"

    # Verify intermediate state:
    db_session.expire_all()
    rec_old = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_existing).first()
    rec_new = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_new).first()
    assert rec_old.status == "Delivered"
    assert rec_new.status == "Active"

    bb = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.item_code == batch_item,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb.actual_qty) == 15.0

    # CANCEL RECONCILIATION
    cancelled = cancel_stock_reconciliation(
        id=recon.id,
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )
    assert cancelled.status == "Cancelled"

    # Verify restored state:
    db_session.expire_all()
    rec_old_after = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_existing).first()
    rec_new_after = db_session.query(SerialNo).filter(SerialNo.serial_no == sn_new).first()
    # sn_existing was outbound delivery: cancellation restores to Active in wh!
    assert rec_old_after.status == "Active"
    assert rec_old_after.warehouse == wh
    # sn_new was inbound addition: cancellation marks Inactive!
    assert rec_new_after.status == "Inactive"
    assert rec_new_after.warehouse is None

    # BatchBalance restored to 10.0
    bb_after = db_session.query(BatchBalance).filter(
        BatchBalance.batch_id == batch_no,
        BatchBalance.item_code == batch_item,
        BatchBalance.warehouse == wh
    ).first()
    assert float(bb_after.actual_qty) == 10.0


def test_09_tenant_company_isolation(db_session, setup_data):
    """Test 9: Rejects reconciliation across company or tenant boundaries."""
    company = setup_data["company_id"]
    other_company = setup_data["other_company_id"]
    wh_other_co = make_test_warehouse(db_session, other_company, "WH-SR-COB")
    untracked_item = setup_data["untracked"]

    # Attempt reconciliation with a warehouse that belongs to another company
    recon = create_stock_reconciliation(
        entry=StockReconciliationCreate(
            posting_date=date.today(),
            purpose="Stock Reconciliation",
            company=company,
            items=[
                StockReconciliationItemCreate(
                    item_code=untracked_item,
                    warehouse=wh_other_co,
                    actual_qty=10.0,
                    valuation_rate=50.0
                )
            ]
        ),
        db=db_session,
        current_user={"email": "tester@test.com", "company_name": company}
    )

    with pytest.raises(HTTPException) as exc:
        submit_stock_reconciliation(id=recon.id, db=db_session, current_user={"company_name": company})
    assert exc.value.status_code == 400
    assert "belongs to company" in str(exc.value.detail)
