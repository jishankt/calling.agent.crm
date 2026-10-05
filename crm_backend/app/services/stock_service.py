from sqlalchemy.orm import Session
from sqlalchemy import text
from app.models import StockLedgerEntry, StockBalance, DocumentNamingSetup, Warehouse
from app.api.naming_series import make_autoname
import uuid

def make_stock_ledger_entry(
    db: Session,
    item_code: str,
    warehouse: str,
    posting_date,
    posting_time,
    voucher_type: str,
    voucher_no: str,
    actual_qty: float,
    incoming_rate: float = 0.0,
    company: str = None,
    created_by: str = None,
    project: str = None
):
    """
    Core function to record a stock transaction.
    1. Fetches current stock balance
    2. Calculates new stock
    3. Creates ledger entry
    4. Updates stock balance
    """
    # 1. Get current stock
    balance_record = db.query(StockBalance).filter(
        StockBalance.item_code == item_code,
        StockBalance.warehouse == warehouse
    ).with_for_update().first() # Lock the row for update

    current_qty = float(balance_record.actual_qty) if balance_record else 0.0

    if not company:
        wh = db.query(Warehouse).filter(Warehouse.id == warehouse).first()
        if not wh:
            wh = db.query(Warehouse).filter(Warehouse.warehouse_name == warehouse).first()
        if wh:
            company = wh.company
    
    # 2. Calculate new stock
    new_qty = current_qty + float(actual_qty)
    stock_value_diff = float(actual_qty) * float(incoming_rate)
    
    # 3. Create Ledger Entry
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
        company=company,
        created_by=created_by,
        project=project
    )
    db.add(sle)
    
    # 4. Update Stock Balance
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
    Cancels a voucher's stock impact by reverting stock balances and deleting its ledger entries entirely.
    """
    entries = db.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == voucher_type,
        StockLedgerEntry.voucher_no == voucher_no
    ).all()
    
    for entry in entries:
        balance_record = db.query(StockBalance).filter(
            StockBalance.item_code == entry.item_code,
            StockBalance.warehouse == entry.warehouse
        ).with_for_update().first()
        if balance_record:
            balance_record.actual_qty = float(balance_record.actual_qty) - float(entry.actual_qty)
            db.add(balance_record)

    db.query(StockLedgerEntry).filter(
        StockLedgerEntry.voucher_type == voucher_type,
        StockLedgerEntry.voucher_no == voucher_no
    ).delete(synchronize_session=False)
    
    db.flush()
    return True
