from app import models

def get_filters():
    return [
        {
            "label": "Customer Name",
            "fieldname": "customer",
            "fieldtype": "Data",
            "options": "",
            "mandatory": False
        },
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
        }
    ]

def execute(filters=None, db=None):
    if filters is None:
        filters = {}
        
    # Find the SalesInvoice model dynamically
    model_class = None
    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and hasattr(obj, "__table__"):
            if name.lower() == "salesinvoice".lower():
                model_class = obj
                break
                
    if not model_class or not db:
        return [], []

    # 1. Define all columns as requested by the user
    columns = [
        {"label": "Voucher Type", "fieldname": "voucher_type", "fieldtype": "Data", "width": "auto"},
        {"label": "Voucher", "fieldname": "series", "fieldtype": "Data", "width": "auto"},
        {"label": "Posting Date", "fieldname": "date", "fieldtype": "Date", "width": "auto"},
        {"label": "Customer", "fieldname": "customer", "fieldtype": "Data", "width": "auto"},
        {"label": "Customer Name", "fieldname": "customer_name", "fieldtype": "Data", "width": "auto"},
        {"label": "Customer Group", "fieldname": "customer_group", "fieldtype": "Data", "width": "auto"},
        {"label": "Territory", "fieldname": "territory", "fieldtype": "Data", "width": "auto"},
        {"label": "Tax Id", "fieldname": "customer_tax_id", "fieldtype": "Data", "width": "auto"},
        {"label": "Receivable Account", "fieldname": "receivable_account", "fieldtype": "Data", "width": "auto"},
        {"label": "Mode Of Payment", "fieldname": "mode_of_payment", "fieldtype": "Data", "width": "auto"},
        {"label": "Project", "fieldname": "project", "fieldtype": "Data", "width": "auto"},
        {"label": "Owner", "fieldname": "owner", "fieldtype": "Data", "width": "auto"},
        {"label": "Sales Order", "fieldname": "sales_order", "fieldtype": "Data", "width": "auto"},
        {"label": "Delivery Note", "fieldname": "delivery_note", "fieldtype": "Data", "width": "auto"},
        {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Data", "width": "auto"},
        {"label": "Warehouse", "fieldname": "warehouse", "fieldtype": "Data", "width": "auto"},
        {"label": "Currency", "fieldname": "currency", "fieldtype": "Data", "width": "auto"},

        {"label": "Net Total", "fieldname": "net_total", "fieldtype": "Currency", "width": "auto"},
        {"label": "Tax Total", "fieldname": "tax_total", "fieldtype": "Currency", "width": "auto"},
        {"label": "Grand Total", "fieldname": "grand_total", "fieldtype": "Currency", "width": "auto"},
        {"label": "Rounded Total", "fieldname": "rounded_total", "fieldtype": "Currency", "width": "auto"},
        {"label": "Outstanding Amount", "fieldname": "outstanding_amount", "fieldtype": "Currency", "width": "auto"},
        {"label": "Remarks", "fieldname": "remarks", "fieldtype": "Data", "width": "auto"}
    ]
    
    # Filter out columns that don't actually exist in the database table, but KEEP the ones requested by user
    db_columns = {col.name for col in model_class.__table__.columns}
    allowed_custom = {"voucher_type", "customer_name", "customer_group", "net_total", "remarks", "customer_tax_id", "receivable_account", "mode_of_payment", "warehouse"}
    columns = [col for col in columns if col["fieldname"] in db_columns or col["fieldname"] in allowed_custom]
    
    # 1.5 Fetch Customer Mapping safely using ORM
    customer_mapping = {}
    try:
        customer_class = None
        for n, obj in models.__dict__.items():
            if isinstance(obj, type) and hasattr(obj, "__tablename__") and obj.__tablename__ == "customers":
                customer_class = obj
                break
                
        if customer_class:
            custs = db.query(customer_class).all()
            for c in custs:
                cust_name = getattr(c, "customer_name", "")
                if cust_name:
                    customer_mapping[cust_name] = {
                        "customer_name": cust_name,
                        "customer_group": getattr(c, "customer_group", ""),
                        "territory": getattr(c, "territory", ""),
                        "tax_id": getattr(c, "tax_registration_no", "")
                    }
    except Exception as e:
        db.rollback()
        print(f"Error fetching customers: {e}")

    # 1.6 Fetch Payment Entry Mapping
    payment_mapping = {}
    try:
        pe_class = None
        for n, obj in models.__dict__.items():
            if isinstance(obj, type) and hasattr(obj, "__tablename__") and obj.__tablename__ == "payment_entries":
                pe_class = obj
                break
                
        if pe_class:
            payments = db.query(pe_class).all()
            for p in payments:
                si_id = getattr(p, "sales_invoice_id", "")
                mop = getattr(p, "mode_of_payment", "")
                if si_id and mop:
                    si_id = str(si_id)
                    if si_id in payment_mapping and mop not in payment_mapping[si_id]:
                        payment_mapping[si_id] += f", {mop}"
                    else:
                        payment_mapping[si_id] = mop
    except Exception as e:
        db.rollback()
        print(f"Error fetching payments: {e}")

    # 1.7 Fetch Warehouse Mapping
    warehouse_mapping = {}
    try:
        item_class = getattr(models, "ItemTableDetails", None)
        item_master_class = getattr(models, "ItemMaster", None)
        warehouse_class = getattr(models, "Warehouse", None)
                
        if item_class and item_master_class:
            # Map UUID to Warehouse Name
            wh_name_map = {}
            if warehouse_class:
                for w in db.query(warehouse_class).all():
                    wh_name_map[str(w.id)] = w.warehouse_name

            # Cache ItemMaster warehouses
            master_wh = {}
            for im in db.query(item_master_class).all():
                wh = getattr(im, "default_sales_warehouse", "") or getattr(im, "default_warehouse", "")
                if wh:
                    wh = wh_name_map.get(str(wh), wh)
                    master_wh[im.item_code] = wh
                    
            items = db.query(item_class).all()
            for i in items:
                si_id = getattr(i, "sales_invoice_id", "")
                wh = getattr(i, "delivery_warehouse", "")
                if not wh:
                    wh = master_wh.get(getattr(i, "item_code", ""), "")
                    
                if wh:
                    wh = wh_name_map.get(str(wh), wh)
                    
                if si_id and wh:
                    si_id_str = str(si_id)
                    if si_id_str in warehouse_mapping and wh not in warehouse_mapping[si_id_str]:
                        warehouse_mapping[si_id_str] += f", {wh}"
                    else:
                        warehouse_mapping[si_id_str] = wh
    except Exception as e:
        db.rollback()
        print(f"Error fetching warehouses: {e}")

    # 2. Fetch data from SalesInvoice table
    query = db.query(model_class)
    
    # Apply standard filters if provided
    if filters.get("customer"):
        query = query.filter(model_class.customer.ilike(f"%{filters.get('customer')}%"))
    
    if filters.get("doc_status"):
        query = query.filter(model_class.doc_status == filters.get("doc_status"))
        
    if filters.get("from_date"):
        query = query.filter(model_class.date >= filters.get("from_date"))
        
    if filters.get("to_date"):
        query = query.filter(model_class.date <= filters.get("to_date"))
        
    # Execute query
    invoices = query.all()
    invoice_ids = [str(inv.id) for inv in invoices]
    
    # --- Dynamic Accounts Logic ---
    invoice_income_map = {}
    invoice_tax_map = {}
    unique_income_accounts = set()
    unique_tax_accounts = set()

    try:
        account_class = getattr(models, "Account", None)
        item_class = getattr(models, "ItemTableDetails", None)
        item_master_class = getattr(models, "ItemMaster", None)
        tax_class = getattr(models, "SalesInvoiceTax", None)
        
        # 1. Map Account UUIDs to Names
        account_name_map = {}
        if account_class:
            for acc in db.query(account_class).all():
                account_name_map[str(acc.id)] = acc.account_name
                
        # 2. Fetch Income Accounts from ItemMaster
        item_income_account_map = {}
        if item_master_class:
            for im in db.query(item_master_class).all():
                acc = getattr(im, "income_account", "")
                if acc:
                    acc_name = account_name_map.get(str(acc), acc)
                    item_income_account_map[im.item_code] = acc_name
                    
        # 3. Process ItemTableDetails for Income
        if item_class and invoice_ids:
            items = db.query(item_class).filter(item_class.sales_invoice_id.in_(invoice_ids)).all()
            for item in items:
                si_id = str(item.sales_invoice_id)
                item_code = getattr(item, "item_code", "")
                amt = getattr(item, "amount", 0.0)
                if not amt:
                    amt = getattr(item, "total", 0.0)
                
                # Get income account
                acc_name = item_income_account_map.get(item_code, "Sales")
                
                unique_income_accounts.add(acc_name)
                
                if si_id not in invoice_income_map:
                    invoice_income_map[si_id] = {}
                invoice_income_map[si_id][acc_name] = invoice_income_map[si_id].get(acc_name, 0.0) + amt
                
        # 4. Process SalesInvoiceTax for Taxes
        if tax_class and invoice_ids:
            taxes = db.query(tax_class).filter(tax_class.sales_invoice_id.in_(invoice_ids)).all()
            for tax in taxes:
                si_id = str(tax.sales_invoice_id)
                acc = getattr(tax, "account_head", "")
                amt = getattr(tax, "amount", 0.0)
                if not amt:
                    amt = getattr(tax, "total", 0.0)
                
                acc_name = account_name_map.get(str(acc), acc)
                if not acc_name:
                    acc_name = "Tax"
                    
                unique_tax_accounts.add(acc_name)
                
                if si_id not in invoice_tax_map:
                    invoice_tax_map[si_id] = {}
                invoice_tax_map[si_id][acc_name] = invoice_tax_map[si_id].get(acc_name, 0.0) + amt
                
    except Exception as e:
        db.rollback()
        print(f"Error fetching dynamic accounts: {e}")

    # Inject dynamic columns after Currency
    currency_index = -1
    for idx, col in enumerate(columns):
        if col["fieldname"] == "currency":
            currency_index = idx
            break
            
    dynamic_columns = []
    for acc in sorted(unique_income_accounts):
        safe_name = "".join([c if c.isalnum() else "_" for c in acc]).lower()
        dynamic_columns.append({"label": acc, "fieldname": safe_name, "fieldtype": "Currency", "width": "auto"})
    
    for acc in sorted(unique_tax_accounts):
        safe_name = "".join([c if c.isalnum() else "_" for c in acc]).lower()
        dynamic_columns.append({"label": acc, "fieldname": safe_name, "fieldtype": "Currency", "width": "auto"})
        
    if currency_index != -1:
        columns = columns[:currency_index+1] + dynamic_columns + columns[currency_index+1:]
    else:
        columns.extend(dynamic_columns)
    
    # 3. Format the data exactly how we want it displayed
    data = []
    for inv in invoices:
        row = {}
        si_id_str = str(inv.id)
        
        # Populate dynamic column values
        for acc in unique_income_accounts:
            safe_name = "".join([c if c.isalnum() else "_" for c in acc]).lower()
            row[safe_name] = invoice_income_map.get(si_id_str, {}).get(acc, 0.0)
            
        for acc in unique_tax_accounts:
            safe_name = "".join([c if c.isalnum() else "_" for c in acc]).lower()
            row[safe_name] = invoice_tax_map.get(si_id_str, {}).get(acc, 0.0)
            
        # Add all fields from the model by default
        for model_col in model_class.__table__.columns:
            row[model_col.name] = getattr(inv, model_col.name, None)
            
        for col in columns:
            if col["fieldname"] in row and not col["fieldname"] in ["voucher_type", "net_total", "customer_name", "customer_group", "territory", "customer_tax_id", "receivable_account", "mode_of_payment", "warehouse"]:
                continue # Already populated by dynamic accounts or model fields
                
            # Safely get the value. If the column doesn't exist in the DB, it returns an empty string
            val = getattr(inv, col["fieldname"], "")
            
            if col["fieldname"] == "voucher_type":
                val = "Sales Invoice"
            elif col["fieldname"] == "net_total":
                val = getattr(inv, "total_aed", 0.0) # Mapping Net Total to total_aed
            elif col["fieldname"] == "customer_name":
                cust = customer_mapping.get(getattr(inv, "customer", ""), {})
                val = cust.get("customer_name", "")
            elif col["fieldname"] == "customer_group":
                cust = customer_mapping.get(getattr(inv, "customer", ""), {})
                val = cust.get("customer_group", "")
            elif col["fieldname"] == "territory":
                val = getattr(inv, "territory", "")
                if not val:
                    cust = customer_mapping.get(getattr(inv, "customer", ""), {})
                    val = cust.get("territory", "")
            elif col["fieldname"] == "customer_tax_id":
                val = getattr(inv, "customer_gstin", "")
                if not val:
                    cust = customer_mapping.get(getattr(inv, "customer", ""), {})
                    val = cust.get("tax_id", "")
            elif col["fieldname"] == "receivable_account":
                val = getattr(inv, "debit_to", "")
            elif col["fieldname"] == "mode_of_payment":
                si_id_str = str(inv.id)
                si_name = getattr(inv, 'series', '')
                val = payment_mapping.get(si_id_str) or payment_mapping.get(si_name, "")
            elif col["fieldname"] == "warehouse":
                si_id_str = str(inv.id)
                val = warehouse_mapping.get(si_id_str, "")
                
            if col["fieldtype"] == "Date" and val:
                row[col["fieldname"]] = str(val)
            else:
                row[col["fieldname"]] = val
        data.append(row)
    
    # 4. Return columns and data
    return columns, data