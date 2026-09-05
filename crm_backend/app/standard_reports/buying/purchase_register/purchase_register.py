from app import models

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
            "label": "Supplier",
            "fieldname": "supplier",
            "fieldtype": "Link",
            "options": "Supplier",
            "mandatory": False
        },
        {
            "label": "Supplier Group",
            "fieldname": "supplier_group",
            "fieldtype": "Link",
            "options": "Supplier Group",
            "mandatory": False
        },
        {
            "label": "Company",
            "fieldname": "company",
            "fieldtype": "Link",
            "options": "Company",
            "mandatory": False
        },
        {
            "label": "Mode of Payment",
            "fieldname": "mode_of_payment",
            "fieldtype": "Link",
            "options": "Mode of Payment",
            "mandatory": False
        },
        {
            "label": "Cost Center",
            "fieldname": "cost_center",
            "fieldtype": "Link",
            "options": "Cost Center",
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
        }
    ]

def execute(filters=None, db=None):
    if filters is None:
        filters = {}
        
    # Find the PurchaseInvoice model dynamically
    model_class = None
    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and hasattr(obj, "__table__"):
            if name.lower() == "purchaseinvoice".lower():
                model_class = obj
                break
                
    if not model_class or not db:
        return [], []

    # 1. Define all columns as requested by the user
    columns = [
        {"label": "Voucher Type", "fieldname": "voucher_type", "fieldtype": "Data", "width": "auto"},
        {"label": "Voucher", "fieldname": "series", "fieldtype": "Data", "width": "auto"},
        {"label": "Posting Date", "fieldname": "date", "fieldtype": "Date", "width": "auto"},
        {"label": "Supplier", "fieldname": "supplier", "fieldtype": "Data", "width": "auto"},
        {"label": "Supplier Name", "fieldname": "supplier_name", "fieldtype": "Data", "width": "auto"},
        {"label": "Supplier Group", "fieldname": "supplier_group", "fieldtype": "Data", "width": "auto"},
        {"label": "Tax Id", "fieldname": "tax_id", "fieldtype": "Data", "width": "auto"},
        {"label": "Payable Account", "fieldname": "payable_account", "fieldtype": "Data", "width": "auto"},
        {"label": "Mode Of Payment", "fieldname": "mode_of_payment", "fieldtype": "Data", "width": "auto"},
        {"label": "Project", "fieldname": "project", "fieldtype": "Data", "width": "auto"},
        {"label": "Bill No", "fieldname": "bill_no", "fieldtype": "Data", "width": "auto"},
        {"label": "Owner", "fieldname": "owner", "fieldtype": "Data", "width": "auto"},
        {"label": "Purchase Order", "fieldname": "purchase_order", "fieldtype": "Data", "width": "auto"},
        {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Data", "width": "auto"},
        {"label": "Currency", "fieldname": "currency", "fieldtype": "Data", "width": "auto"},
        {"label": "Net Total", "fieldname": "net_total", "fieldtype": "Currency", "width": "auto"},
        {"label": "Tax Total", "fieldname": "tax_total", "fieldtype": "Currency", "width": "auto"},
        {"label": "Grand Total", "fieldname": "grand_total", "fieldtype": "Currency", "width": "auto"},
        {"label": "Outstanding Amount", "fieldname": "outstanding_amount", "fieldtype": "Currency", "width": "auto"},
        {"label": "Remarks", "fieldname": "remarks", "fieldtype": "Data", "width": "auto"}
    ]
    
    # Filter out columns that don't actually exist in the database table, but KEEP the ones requested by user
    db_columns = {col.name for col in model_class.__table__.columns}
    allowed_custom = {"voucher_type", "supplier_name", "supplier_group", "tax_id", "payable_account", "mode_of_payment", "bill_no", "net_total", "remarks"}
    columns = [col for col in columns if col["fieldname"] in db_columns or col["fieldname"] in allowed_custom]
    
    # 1.5 Fetch Supplier Mapping safely using ORM
    supplier_mapping = {}
    try:
        supplier_class = None
        for n, obj in models.__dict__.items():
            if isinstance(obj, type) and hasattr(obj, "__tablename__") and obj.__tablename__ == "suppliers":
                supplier_class = obj
                break
                
        if supplier_class:
            supps = db.query(supplier_class).all()
            for s in supps:
                supp_name = getattr(s, "supplier_name", "")
                if supp_name:
                    supplier_mapping[supp_name] = {
                        "supplier_name": supp_name,
                        "supplier_group": getattr(s, "supplier_group", "")
                    }
    except Exception as e:
        db.rollback()
        print(f"Error fetching suppliers: {e}")

    # 1.6 Fetch Payment Entry Mapping
    payment_mapping = {}
    try:
        pe_class = getattr(models, "PaymentEntry", None)
        if pe_class:
            payments = db.query(pe_class).all()
            for p in payments:
                pi_id = getattr(p, "purchase_invoice_id", "")
                mop = getattr(p, "mode_of_payment", "")
                if pi_id and mop:
                    pi_id = str(pi_id)
                    if pi_id in payment_mapping and mop not in payment_mapping[pi_id]:
                        payment_mapping[pi_id] += f", {mop}"
                    else:
                        payment_mapping[pi_id] = mop
    except Exception as e:
        db.rollback()
        print(f"Error fetching payments: {e}")

    # 2. Fetch data from PurchaseInvoice table
    query = db.query(model_class)
    
    if filters.get("supplier"):
        query = query.filter(model_class.supplier.ilike(f"%{filters.get('supplier')}%"))
        
    if filters.get("from_date"):
        query = query.filter(model_class.date >= filters.get("from_date"))
        
    if filters.get("to_date"):
        query = query.filter(model_class.date <= filters.get("to_date"))
        
    if filters.get("cost_center"):
        query = query.filter(model_class.cost_center.ilike(f"%{filters.get('cost_center')}%"))
        
    if filters.get("project"):
        query = query.filter(model_class.project.ilike(f"%{filters.get('project')}%"))
        
    invoices = query.all()
    invoice_ids = [str(inv.id) for inv in invoices]
    
    # --- Dynamic Accounts Logic ---
    invoice_expense_map = {}
    invoice_tax_map = {}
    unique_expense_accounts = set()
    unique_tax_accounts = set()

    try:
        account_class = getattr(models, "Account", None)
        item_class = getattr(models, "PurchaseInvoiceItem", None)
        item_master_class = getattr(models, "ItemMaster", None)
        tax_class = getattr(models, "PurchaseInvoiceTax", None)
        
        # 1. Map Account UUIDs to Names
        account_name_map = {}
        if account_class:
            for acc in db.query(account_class).all():
                account_name_map[str(acc.id)] = acc.account_name
                
        # 2. Fetch Expense Accounts from ItemMaster
        item_expense_account_map = {}
        if item_master_class:
            for im in db.query(item_master_class).all():
                acc = getattr(im, "expense_account", "")
                if acc:
                    acc_name = account_name_map.get(str(acc), acc)
                    item_expense_account_map[im.item_code] = acc_name
                    
        # 3. Process PurchaseInvoiceItem for Expenses
        if item_class and invoice_ids:
            items = db.query(item_class).filter(item_class.purchase_invoice_id.in_(invoice_ids)).all()
            for item in items:
                pi_id = str(item.purchase_invoice_id)
                item_code = getattr(item, "item_code", "")
                amt = getattr(item, "amount", 0.0)
                if not amt:
                    amt = getattr(item, "total", 0.0)
                
                # Get expense account
                acc_name = item_expense_account_map.get(item_code, "Expense")
                
                unique_expense_accounts.add(acc_name)
                
                if pi_id not in invoice_expense_map:
                    invoice_expense_map[pi_id] = {}
                invoice_expense_map[pi_id][acc_name] = invoice_expense_map[pi_id].get(acc_name, 0.0) + amt
                
        # 4. Process PurchaseInvoiceTax for Taxes
        if tax_class and invoice_ids:
            taxes = db.query(tax_class).filter(tax_class.purchase_invoice_id.in_(invoice_ids)).all()
            for tax in taxes:
                pi_id = str(tax.purchase_invoice_id)
                acc = getattr(tax, "account_head", "")
                amt = getattr(tax, "amount", 0.0)
                if not amt:
                    amt = getattr(tax, "total", 0.0)
                
                acc_name = account_name_map.get(str(acc), acc)
                if not acc_name:
                    acc_name = "Tax"
                    
                unique_tax_accounts.add(acc_name)
                
                if pi_id not in invoice_tax_map:
                    invoice_tax_map[pi_id] = {}
                invoice_tax_map[pi_id][acc_name] = invoice_tax_map[pi_id].get(acc_name, 0.0) + amt
                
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
    for acc in sorted(unique_expense_accounts):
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
        pi_id_str = str(inv.id)
        
        # Populate dynamic column values
        for acc in unique_expense_accounts:
            safe_name = "".join([c if c.isalnum() else "_" for c in acc]).lower()
            row[safe_name] = invoice_expense_map.get(pi_id_str, {}).get(acc, 0.0)
            
        for acc in unique_tax_accounts:
            safe_name = "".join([c if c.isalnum() else "_" for c in acc]).lower()
            row[safe_name] = invoice_tax_map.get(pi_id_str, {}).get(acc, 0.0)
            
        for model_col in model_class.__table__.columns:
            row[model_col.name] = getattr(inv, model_col.name, None)
            
        for col in columns:
            if col["fieldname"] in row and col["fieldname"] not in ["voucher_type", "net_total", "supplier_name", "supplier_group", "payable_account", "mode_of_payment", "tax_id", "bill_no"]:
                continue 
                
            val = getattr(inv, col["fieldname"], "")
            
            if col["fieldname"] == "voucher_type":
                val = "Purchase Invoice"
            elif col["fieldname"] == "net_total":
                val = getattr(inv, "base_amount", getattr(inv, "total_amount", 0.0))
            elif col["fieldname"] == "supplier_name":
                supp = supplier_mapping.get(getattr(inv, "supplier", ""), {})
                val = supp.get("supplier_name", "")
            elif col["fieldname"] == "supplier_group":
                supp = supplier_mapping.get(getattr(inv, "supplier", ""), {})
                val = supp.get("supplier_group", "")
            elif col["fieldname"] == "payable_account":
                val = getattr(inv, "credit_to", "")
            elif col["fieldname"] == "tax_id":
                val = ""
            elif col["fieldname"] == "bill_no":
                val = getattr(inv, "supplier_invoice_no", "")
            elif col["fieldname"] == "mode_of_payment":
                pi_id_str = str(inv.id)
                pi_name = getattr(inv, 'series', '')
                val = payment_mapping.get(pi_id_str) or payment_mapping.get(pi_name, "")
                
            if col["fieldtype"] == "Date" and val:
                row[col["fieldname"]] = str(val)
            else:
                row[col["fieldname"]] = val
        data.append(row)
        
    # Apply post-fetch filters for dynamic fields
    if filters.get("supplier_group"):
        sg_filter = filters.get("supplier_group").lower()
        data = [d for d in data if d.get("supplier_group", "") and sg_filter in d["supplier_group"].lower()]
        
    if filters.get("company"):
        co_filter = filters.get("company").lower()
        # Fallback to true if company doesn't exist to not break existing data
        pass 
        
    if filters.get("mode_of_payment"):
        mop_filter = filters.get("mode_of_payment").lower()
        data = [d for d in data if d.get("mode_of_payment", "") and mop_filter in d["mode_of_payment"].lower()]
        
    return columns, data
