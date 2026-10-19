from app import models
from app.models import StockLedgerEntry, StockEntry, Warehouse

def get_filters():
    return [
        {
            "label": "From Date",
            "fieldname": "from_date",
            "fieldtype": "Date",
            "options": "",
            "mandatory": False
        },
        {
            "label": "To Date",
            "fieldname": "to_date",
            "fieldtype": "Date",
            "options": "",
            "mandatory": False
        },
        {
            "label": "Item",
            "fieldname": "item_code",
            "fieldtype": "Link",
            "options": "Item",
            "mandatory": False
        },
        {
            "label": "Warehouse",
            "fieldname": "warehouse",
            "fieldtype": "Link",
            "options": "Warehouse",
            "mandatory": False
        },
        {
            "label": "Item Group",
            "fieldname": "item_group",
            "fieldtype": "Link",
            "options": "Item Group",
            "mandatory": False
        },
        {
            "label": "Include Cancelled",
            "fieldname": "include_cancelled",
            "fieldtype": "Check",
            "options": "",
            "mandatory": False
        }
    ]

def get_columns():
    return [
        {"label": "Id", "fieldname": "id", "fieldtype": "Data", "width": "auto"},
        {"label": "Date", "fieldname": "posting_date", "fieldtype": "Date", "width": "auto"},
        {"label": "Posting Time", "fieldname": "posting_time", "fieldtype": "Data", "width": "auto"},
        {"label": "Item", "fieldname": "item_code", "fieldtype": "Link", "options": "Item", "width": "auto"},
        {"label": "Item Name", "fieldname": "item_name", "fieldtype": "Data", "width": "auto"},
        {"label": "Stock UOM", "fieldname": "stock_uom", "fieldtype": "Link", "options": "UOM", "width": "auto"},
        {"label": "Actual Qty", "fieldname": "actual_qty", "fieldtype": "Float", "width": "auto"},
        {"label": "In Qty", "fieldname": "in_qty", "fieldtype": "Float", "width": "auto"},
        {"label": "Out Qty", "fieldname": "out_qty", "fieldtype": "Float", "width": "auto"},
        {"label": "Balance Qty", "fieldname": "qty_after_transaction", "fieldtype": "Float", "width": "auto"},
        {"label": "Warehouse", "fieldname": "warehouse", "fieldtype": "Link", "options": "Warehouse", "width": "auto"},
        {"label": "Item Group", "fieldname": "item_group", "fieldtype": "Link", "options": "Item Group", "width": "auto"},
        {"label": "Brand", "fieldname": "brand", "fieldtype": "Link", "options": "Brand", "width": "auto"},
        {"label": "Description", "fieldname": "description", "fieldtype": "Data", "width": "auto"},
        {"label": "Incoming Rate", "fieldname": "incoming_rate", "fieldtype": "Currency", "width": "auto"},
        {"label": "Avg Rate (Balance Stock)", "fieldname": "avg_rate", "fieldtype": "Currency", "width": "auto"},
        {"label": "Valuation Rate", "fieldname": "valuation_rate", "fieldtype": "Currency", "width": "auto"},
        {"label": "Balance Value", "fieldname": "stock_value", "fieldtype": "Currency", "width": "auto"},
        {"label": "Value Change", "fieldname": "stock_value_difference", "fieldtype": "Currency", "width": "auto"},
        {"label": "Voucher Type", "fieldname": "voucher_type", "fieldtype": "Data", "width": "auto"},
        {"label": "Voucher #", "fieldname": "voucher_no", "fieldtype": "Data", "width": "auto"},
        {"label": "Batch", "fieldname": "batch_no", "fieldtype": "Data", "width": "auto"},
        {"label": "Serial No", "fieldname": "serial_no", "fieldtype": "Data", "width": "auto"},
        {"label": "Serial and Batch Bundle", "fieldname": "serial_and_batch_bundle", "fieldtype": "Data", "width": "auto"},
        {"label": "Project", "fieldname": "project", "fieldtype": "Link", "options": "Project", "width": "auto"},
        {"label": "Company", "fieldname": "company", "fieldtype": "Link", "options": "Company", "width": "auto"},
        {"label": "Cancelled", "fieldname": "is_cancelled", "fieldtype": "Check", "width": "auto"}
    ]

def execute(filters=None, db=None):
    from app.models import ItemMaster, DBProject
    if not filters:
        filters = {}
        
    columns = get_columns()
    
    query = db.query(StockLedgerEntry).order_by(StockLedgerEntry.posting_date.asc(), StockLedgerEntry.created_at.asc())
    
    if not filters.get("include_cancelled"):
        query = query.filter(StockLedgerEntry.is_cancelled.isnot(True))
        
    if filters.get("from_date"):
        query = query.filter(StockLedgerEntry.posting_date >= filters.get("from_date"))
        
    if filters.get("to_date"):
        query = query.filter(StockLedgerEntry.posting_date <= filters.get("to_date"))
        
    if filters.get("item_code"):
        query = query.filter(StockLedgerEntry.item_code == filters.get("item_code"))
        
    if filters.get("warehouse"):
        query = query.filter(StockLedgerEntry.warehouse == filters.get("warehouse"))
        
    entries = query.all()
    
    # Pre-fetch warehouses, items, and stock entries for faster resolution
    warehouse_map = {}
    stock_entry_map = {}
    item_map = {}
    project_map = {}
    
    projects = db.query(DBProject).all()
    for p in projects:
        project_map[str(p.id)] = p.project_name
    
    warehouses = db.query(Warehouse).all()
    for w in warehouses:
        warehouse_map[w.id] = w.warehouse_name
        
    stock_entries = db.query(StockEntry).all()
    for se in stock_entries:
        if len(str(se.id)) > 30:
            stock_entry_map[se.id] = f"STE-{str(se.id)[:8].upper()}"
        else:
            stock_entry_map[se.id] = se.id
        
    items = db.query(ItemMaster).all()
    for itm in items:
        uom_name = "Nos"
        stock_uom_obj = getattr(itm, "stock_uom", None)
        if stock_uom_obj and hasattr(stock_uom_obj, "uom_name"):
            uom_name = stock_uom_obj.uom_name
            
        item_group_name = "Products"
        item_group_obj = getattr(itm, "item_group", None)
        if item_group_obj and hasattr(item_group_obj, "name"):
            item_group_name = item_group_obj.name
            
        item_map[itm.item_code] = {
            "item_name": itm.item_name,
            "item_group": item_group_name,
            "brand": getattr(itm, "brand", ""),
            "description": getattr(itm, "description", ""),
            "stock_uom": uom_name
        }
        
    item_group_filter = filters.get("item_group")

    # Calculate opening balances from active transactions before from_date
    running_balances = {}
    if filters.get("from_date"):
        from sqlalchemy import func
        from_date = filters.get("from_date")
        op_query = db.query(
            StockLedgerEntry.item_code,
            StockLedgerEntry.warehouse,
            func.sum(StockLedgerEntry.actual_qty)
        ).filter(
            StockLedgerEntry.is_cancelled.isnot(True),
            StockLedgerEntry.posting_date < from_date
        )
        if filters.get("item_code"):
            op_query = op_query.filter(StockLedgerEntry.item_code == filters.get("item_code"))
        if filters.get("warehouse"):
            op_query = op_query.filter(StockLedgerEntry.warehouse == filters.get("warehouse"))
        for item_code, wh_id, sum_qty in op_query.group_by(StockLedgerEntry.item_code, StockLedgerEntry.warehouse).all():
            running_balances[(item_code, wh_id)] = float(sum_qty or 0.0)

    data = []
    for entry in entries:
        itm_info = item_map.get(entry.item_code, {})
        
        # Apply Item Group filter
        if item_group_filter and itm_info.get("item_group", "") != item_group_filter:
            continue

        qty = float(entry.actual_qty or 0)
        in_qty = qty if qty > 0 else 0
        out_qty = abs(qty) if qty < 0 else 0
        
        key = (entry.item_code, entry.warehouse)
        prev_balance = running_balances.get(key, 0.0)

        is_canc = bool(entry.is_cancelled)
        if not is_canc:
            current_running_balance = prev_balance + qty
            running_balances[key] = current_running_balance
        else:
            current_running_balance = prev_balance

        row = {
            "posting_date": entry.posting_date.isoformat() if entry.posting_date else "",
            "item_code": entry.item_code,
            "item_name": itm_info.get("item_name", ""),
            "item_group": itm_info.get("item_group", ""),
            "brand": itm_info.get("brand", ""),
            "description": itm_info.get("description", ""),
            "stock_uom": itm_info.get("stock_uom", ""),
            "warehouse": warehouse_map.get(entry.warehouse, entry.warehouse),
            "in_qty": in_qty,
            "out_qty": out_qty,
            "qty_after_transaction": current_running_balance,
            "incoming_rate": float(entry.incoming_rate or 0),
            "avg_rate": float(entry.incoming_rate or 0), # Simplified for now
            "valuation_rate": float(entry.incoming_rate or 0), # Simplified for now
            "stock_value": float(entry.stock_value or 0),
            "stock_value_difference": float(entry.stock_value_difference or 0),
            "voucher_type": entry.voucher_type,
            "voucher_no": stock_entry_map.get(entry.voucher_no, entry.voucher_no) if entry.voucher_type == "Stock Entry" else entry.voucher_no,
            "batch_no": getattr(entry, "batch_no", ""),
            "serial_no": getattr(entry, "serial_no", ""),
            "serial_and_batch_bundle": "",
            "project": project_map.get(str(getattr(entry, "project", "")), getattr(entry, "project", "")),
            "company": entry.company or "",
            "is_cancelled": is_canc
        }
        
        # Add all dynamic/custom fields from the model
        for model_col in StockLedgerEntry.__table__.columns:
            if model_col.name not in row:
                row[model_col.name] = getattr(entry, model_col.name, None)
                
        data.append(row)
        
    return columns, data
