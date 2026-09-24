from app import models
from sqlalchemy import func, or_
from datetime import datetime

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
            "fieldname": "item",
            "fieldtype": "Link",
            "options": "Item",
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
            "label": "Warehouse",
            "fieldname": "warehouse",
            "fieldtype": "Link",
            "options": "Warehouse",
            "mandatory": False
        }
    ]

def execute(filters=None, db=None):
    if filters is None:
        filters = {}
        
    if not db:
        return [], []

    columns = [
        {"label": "Item Code", "fieldname": "item_code", "fieldtype": "Data", "width": "auto"},
        {"label": "Item Name", "fieldname": "item_name", "fieldtype": "Data", "width": "auto"},
        {"label": "Item Group", "fieldname": "item_group", "fieldtype": "Data", "width": "auto"},
        {"label": "Warehouse", "fieldname": "warehouse", "fieldtype": "Data", "width": "auto"},
        {"label": "Stock UOM", "fieldname": "stock_uom", "fieldtype": "Data", "width": "auto"},
        {"label": "Balance Qty", "fieldname": "balance_qty", "fieldtype": "Float", "width": "auto"},
        {"label": "Balance Value", "fieldname": "balance_value", "fieldtype": "Currency", "width": "auto"},
        {"label": "Opening Qty", "fieldname": "opening_qty", "fieldtype": "Float", "width": "auto"},
        {"label": "Opening Value", "fieldname": "opening_value", "fieldtype": "Currency", "width": "auto"},
        {"label": "In Qty", "fieldname": "in_qty", "fieldtype": "Float", "width": "auto"},
        {"label": "In Value", "fieldname": "in_value", "fieldtype": "Currency", "width": "auto"},
        {"label": "Out Qty", "fieldname": "out_qty", "fieldtype": "Float", "width": "auto"},
        {"label": "Out Value", "fieldname": "out_value", "fieldtype": "Currency", "width": "auto"},
        {"label": "Valuation Rate", "fieldname": "valuation_rate", "fieldtype": "Currency", "width": "auto"},
        {"label": "Reserved Qty", "fieldname": "reserved_qty", "fieldtype": "Float", "width": "auto"},
        {"label": "Company", "fieldname": "company", "fieldtype": "Data", "width": "auto"}
    ]
    
    # 1. Fetch Items
    item_class = getattr(models, "ItemMaster", None)
    if not item_class:
        return columns, []

    query = db.query(item_class).filter(
        (item_class.maintain_stock == True) | (item_class.is_stock_item == True)
    )
     
    if filters.get("item"):
        query = query.filter(item_class.item_code.ilike(f"%{filters.get('item')}%"))
        
    if filters.get("item_group"):
        query = query.filter(item_class.item_group_id == filters.get("item_group"))
        
    items = query.all()
    if not items:
        return columns, []
        
    company_class = getattr(models, "Company", None)
    company_mapping = {}
    if company_class:
        for c in db.query(company_class).all():
            company_mapping[str(c.id)] = c.company_name

    wh_class = getattr(models, "Warehouse", None)
    wh_mapping = {}
    wh_name_to_id = {}
    if wh_class:
        for w in db.query(wh_class).all():
            comp_id = str(getattr(w, "company", "") or "")
            comp_name = company_mapping.get(comp_id, comp_id)
            wh_mapping[str(w.id)] = {"name": w.warehouse_name, "company": comp_name}
            wh_name_to_id[w.warehouse_name] = str(w.id)
            
    uom_class = getattr(models, "UOMMaster", None)
    uom_mapping = {}
    if uom_class:
        for u in db.query(uom_class).all():
            uom_mapping[str(u.id)] = getattr(u, "uom_name", str(u.id))
            
    # mapping of item basic info
    item_info = {}
    for item in items:
        item_info[item.item_code] = {
            "item_name": getattr(item, "item_name", ""),
            "item_group": getattr(item, "item_group_id", ""),
            "stock_uom": getattr(item, "stock_uom_id", ""),
            "valuation_rate": getattr(item, "valuation_rate", 0.0) or 0.0,
            "opening_stock": getattr(item, "opening_stock", 0.0) or 0.0,
            "default_warehouse": str(getattr(item, "default_warehouse", "") or getattr(item, "default_sales_warehouse", ""))
        }
    
    # Initialize ledger structure
    from collections import defaultdict
    ledger = defaultdict(lambda: defaultdict(lambda: {
        "opening_qty": 0.0, "opening_value": 0.0,
        "in_qty": 0.0, "in_value": 0.0,
        "out_qty": 0.0, "out_value": 0.0,
    }))

    from_date = filters.get("from_date")
    to_date = filters.get("to_date")
    
    def process_movement(date_val, item_code, wh_id, qty, value, is_in):
        if not wh_id or str(wh_id) == 'None':
            if item_code in item_info:
                wh_id = item_info[item_code]["default_warehouse"]
            
        wh_id = str(wh_id)
        if wh_id in wh_name_to_id:
            wh_id = wh_name_to_id[wh_id]
            
        if not wh_id or wh_id == 'None':
            return

        is_opening = False
        if from_date and date_val:
            date_str = (date_val.strftime("%Y-%m-%d") if hasattr(date_val, 'strftime') else str(date_val))[:10]
            from_str = (from_date.strftime("%Y-%m-%d") if hasattr(from_date, 'strftime') else str(from_date))[:10]
            if date_str < from_str:
                is_opening = True
            
        is_period = True
        if from_date and date_val:
            date_str = (date_val.strftime("%Y-%m-%d") if hasattr(date_val, 'strftime') else str(date_val))[:10]
            from_str = (from_date.strftime("%Y-%m-%d") if hasattr(from_date, 'strftime') else str(from_date))[:10]
            if date_str < from_str:
                is_period = False
        if to_date and date_val:
            date_str = (date_val.strftime("%Y-%m-%d") if hasattr(date_val, 'strftime') else str(date_val))[:10]
            to_str = (to_date.strftime("%Y-%m-%d") if hasattr(to_date, 'strftime') else str(to_date))[:10]
            if date_str > to_str:
                is_period = False

        qty = float(qty or 0.0)
        value = float(value or 0.0)
        
        if is_opening:
            if is_in:
                ledger[item_code][wh_id]["opening_qty"] += qty
                ledger[item_code][wh_id]["opening_value"] += value
            else:
                ledger[item_code][wh_id]["opening_qty"] -= qty
                ledger[item_code][wh_id]["opening_value"] -= value
                
        if is_period:
            if is_in:
                ledger[item_code][wh_id]["in_qty"] += qty
                ledger[item_code][wh_id]["in_value"] += value
            else:
                ledger[item_code][wh_id]["out_qty"] += qty
                ledger[item_code][wh_id]["out_value"] += value

    # Process Purchase Invoices (In)
    pi_class = getattr(models, "PurchaseInvoice", None)
    pi_item_class = getattr(models, "PurchaseInvoiceItem", None)
    if pi_class and pi_item_class:
        pi_query = db.query(pi_item_class, pi_class.date).join(
            pi_class, pi_item_class.purchase_invoice_id == pi_class.id
        ).filter(pi_class.update_stock == True)
        
        for pi_item, pi_date in pi_query.all():
            if pi_item.item_code in item_info:
                val = getattr(pi_item, "amount", None)
                if val is None:
                    val = float(pi_item.qty or 0.0) * float(getattr(pi_item, "rate", 0.0) or 0.0)
                wh = getattr(pi_item, "warehouse", None) or getattr(pi_class, "set_warehouse", None)
                process_movement(pi_date, pi_item.item_code, wh, pi_item.qty, val, True)

    # Process Sales Invoices (Out)
    si_class = getattr(models, "SalesInvoice", None)
    si_item_class = getattr(models, "ItemTableDetails", None)
    if si_class and si_item_class:
        si_query = db.query(si_item_class, si_class.date).join(
            si_class, si_item_class.sales_invoice_id == si_class.id
        ).filter(si_class.update_stock == True)
        
        for si_item, si_date in si_query.all():
            if si_item.item_code in item_info:
                val = getattr(si_item, "amount", None)
                if val is None:
                    val = float(si_item.qty or 0.0) * float(getattr(si_item, "valuation_rate", getattr(si_item, "rate", 0.0)) or 0.0)
                wh = getattr(si_item, "delivery_warehouse", None) or getattr(si_item, "warehouse", None) or getattr(si_class, "set_warehouse", None)
                process_movement(si_date, si_item.item_code, wh, getattr(si_item, "qty", 0.0), val, False)

    # Process Stock Entries
    se_class = getattr(models, "StockEntry", None)
    se_item_class = getattr(models, "StockEntryItem", None)
    se_type_class = getattr(models, "StockEntryType", None)
    if se_class and se_item_class:
        se_query = db.query(se_item_class, se_class.posting_date, se_class.entry_type).join(
            se_class, se_item_class.stock_entry_id == se_class.id
        ).filter(se_class.update_stock == True)
        
        purpose_map = {}
        if se_type_class:
            for st in db.query(se_type_class).all():
                purpose_map[st.name] = st.purpose
        
        for se_item, se_date, se_entry_type in se_query.all():
            if se_item.item_code in item_info:
                purpose = purpose_map.get(se_entry_type, se_entry_type)
                qty = float(se_item.qty or 0.0)
                val = getattr(se_item, "amount", None)
                if val is None:
                    val = qty * float(getattr(se_item, "valuation_rate", 0.0) or 0.0)
                
                src = se_item.source_warehouse_id
                dst = se_item.target_warehouse_id
                
                if purpose in ["Material Receipt", "Manufacture", "Repack", "Send to Subcontractor", "Disassemble"]:
                    if dst:
                        process_movement(se_date, se_item.item_code, dst, qty, val, True)
                elif purpose in ["Material Issue", "Material Consumption for Manufacture"]:
                    if src:
                        process_movement(se_date, se_item.item_code, src, qty, val, False)
                elif purpose in ["Material Transfer", "Material Transfer for Manufacture"]:
                    if src:
                        process_movement(se_date, se_item.item_code, src, qty, val, False)
                    if dst:
                        process_movement(se_date, se_item.item_code, dst, qty, val, True)
                else:
                    if src:
                        process_movement(se_date, se_item.item_code, src, qty, val, False)
                    if dst:
                        process_movement(se_date, se_item.item_code, dst, qty, val, True)

    # Base item opening stock logic
    for item_code, info in item_info.items():
        base_open = info["opening_stock"]
        wh = info["default_warehouse"]
        
        # Touch the ledger dictionary to ensure the item appears even with zero movements
        if wh and wh != 'None':
            if wh in wh_name_to_id:
                wh = wh_name_to_id[wh]
            ledger[item_code][wh]
        else:
            ledger[item_code]["No Warehouse"]
            
        if base_open:
            has_tx_open = any(v["opening_qty"] != 0 for v in ledger[item_code].values())
            if not has_tx_open:
                val = base_open * info["valuation_rate"]
                if wh and wh != 'None' and wh != 'No Warehouse':
                    ledger[item_code][wh]["opening_qty"] += base_open
                    ledger[item_code][wh]["opening_value"] += val

    # 4. Map Names and Build Data
    ig_class = getattr(models, "ItemGroup", None)
    ig_mapping = {}
    if ig_class:
        ig_mapping = {str(ig.id): ig.name for ig in db.query(ig_class).all()}

    data = []
    wh_filter = filters.get("warehouse", "").lower()
    
    for item_code, warehouses in ledger.items():
        info = item_info[item_code]
        ig_name = ig_mapping.get(str(info["item_group"]), info["item_group"])
        uom_name = uom_mapping.get(str(info["stock_uom"]), info["stock_uom"])
        
        for wh_id, nums in warehouses.items():
            wh_name = wh_id
            company_name = ""
            if wh_id in wh_mapping:
                wh_name = wh_mapping[wh_id]["name"]
                company_name = wh_mapping[wh_id]["company"]
                
            if wh_filter and wh_filter != wh_name.lower():
                if wh_filter not in wh_name.lower() and wh_filter != wh_id.lower():
                    continue
                    
            bal_qty = nums["opening_qty"] + nums["in_qty"] - nums["out_qty"]
            if abs(bal_qty) < 0.0001: bal_qty = 0.0
            
            bal_val = nums["opening_value"] + nums["in_value"] - nums["out_value"]
            if bal_val == 0 and bal_qty != 0:
                bal_val = bal_qty * info["valuation_rate"]

            row = {
                "item_code": item_code,
                "item_name": info["item_name"],
                "item_group": ig_name,
                "warehouse": wh_name,
                "stock_uom": uom_name,
                "balance_qty": bal_qty,
                "balance_value": bal_val,
                "opening_qty": nums["opening_qty"],
                "opening_value": nums["opening_value"],
                "in_qty": nums["in_qty"],
                "in_value": nums["in_value"],
                "out_qty": nums["out_qty"],
                "out_value": nums["out_value"],
                "valuation_rate": info["valuation_rate"],
                "reserved_qty": 0.0,
                "company": company_name
            }
            data.append(row)
            
    data.sort(key=lambda x: (x["item_code"], x["warehouse"]))
            
    return columns, data
