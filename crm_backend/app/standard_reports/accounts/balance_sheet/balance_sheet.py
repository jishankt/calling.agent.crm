import re
from decimal import Decimal
from sqlalchemy import func
from app import models


def _to_dec(val) -> Decimal:
    if val is None:
        return Decimal("0.00")
    return Decimal(str(val))


def execute(filters=None, db=None):
    filters = filters or {}
    company = filters.get("company") or None
    cost_center = filters.get("cost_center") or None
    to_date = filters.get("to_date") or None
    def _parse_yr(val, default_yr):
        if not val:
            return default_yr
        m = re.search(r"(\d{4})", str(val))
        return int(m.group(1)) if m else default_yr

    def _parse_to_yr(val, default_yr):
        if not val:
            return default_yr
        s = str(val)
        m2 = re.search(r"(\d{4})\s*-\s*(\d{2,4})", s)
        if m2:
            end_part = m2.group(2)
            return int(end_part) if len(end_part) == 4 else int(m2.group(1)[:2] + end_part)
        return _parse_yr(s, default_yr)

    from_yr = _parse_yr(filters.get("from_fiscal_year") or filters.get("fiscal_year"), 2026)
    to_yr = _parse_to_yr(filters.get("to_fiscal_year"), from_yr)
    if to_yr < from_yr:
        to_yr = from_yr
    years = list(range(from_yr, to_yr + 1))
    accumulated = str(filters.get("accumulated_values", "true")).lower() in ("true", "1")
    show_zero = str(filters.get("show_zero_values", "")).lower() in ("true", "1")

    q_acc = db.query(models.Account).filter(
        models.Account.disabled == False,
        models.Account.root_type.in_(["Asset", "Liability", "Equity"]),
    )
    if company:
        comp_ids = [company]
        if hasattr(models, "Company"):
            for c in db.query(models.Company).filter(
                (models.Company.company_name == company) | (models.Company.id == company)
            ).all():
                comp_ids.extend([c.id, c.company_name])
        q_acc = q_acc.filter(models.Account.company.in_(list(set(comp_ids))))

    accounts = q_acc.order_by(models.Account.root_type.asc(), models.Account.account_name.asc()).all()

    q_je = (
        db.query(
            models.JournalEntryAccountDB.account,
            func.coalesce(func.sum(models.JournalEntryAccountDB.debit), 0.0).label("total_debit"),
            func.coalesce(func.sum(models.JournalEntryAccountDB.credit), 0.0).label("total_credit"),
        )
        .join(models.JournalEntryDB, models.JournalEntryAccountDB.journal_entry_id == models.JournalEntryDB.id)
    )
    if to_date and hasattr(models.JournalEntryDB, "posting_date"):
        q_je = q_je.filter(models.JournalEntryDB.posting_date <= str(to_date))
    if cost_center and hasattr(models.JournalEntryDB, "cost_center"):
        q_je = q_je.filter(models.JournalEntryDB.cost_center == cost_center)

    je_map = {
        row.account: [_to_dec(row.total_debit), _to_dec(row.total_credit)]
        for row in q_je.group_by(models.JournalEntryAccountDB.account).all()
    }

    def _add_amt(acc_name, d=Decimal("0.00"), c=Decimal("0.00")):
        if not acc_name:
            return
        if acc_name not in je_map:
            je_map[acc_name] = [Decimal("0.00"), Decimal("0.00")]
        je_map[acc_name][0] += d
        je_map[acc_name][1] += c

    # Include SalesInvoice (Accounts Receivable), PurchaseInvoice (Accounts Payable), PaymentEntry (Bank/Cash)
    for si in db.query(models.SalesInvoice).filter(models.SalesInvoice.doc_status != "Cancelled").all():
        _add_amt(getattr(si, "debit_to", None) or "Accounts Receivable - C", d=_to_dec(si.grand_total))

    for pi in db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.status != "Cancelled").all():
        _add_amt(getattr(pi, "credit_to", None) or "Accounts Payable - C", c=_to_dec(pi.grand_total))

    for pe in db.query(models.PaymentEntry).filter(~models.PaymentEntry.docstatus.in_(["Cancelled", "2"])).all():
        amt = _to_dec(getattr(pe, "paid_amount", None) or getattr(pe, "received_amount", None))
        is_receive = (pe.payment_type or "").lower() == "receive"
        if is_receive:
            _add_amt(getattr(pe, "account_paid_to", None) or "Bank Accounts - C", d=amt)
            _add_amt(getattr(pe, "account_paid_from", None) or "Accounts Receivable - C", c=amt)
        else:
            _add_amt(getattr(pe, "account_paid_from", None) or "Bank Accounts - C", c=amt)
            _add_amt(getattr(pe, "account_paid_to", None) or "Accounts Payable - C", d=amt)

    acc_by_id = {a.id: a for a in accounts}
    children_map = {a.id: [] for a in accounts}
    roots = []
    for a in accounts:
        if a.parent_account and a.parent_account in acc_by_id:
            children_map[a.parent_account].append(a)
        else:
            roots.append(a)

    def own_balance(acc):
        stripped = re.sub(r"^\d+\s*-\s*", "", acc.account_name)
        d1, c1 = je_map.get(acc.account_name, (Decimal("0.00"), Decimal("0.00")))
        d2, c2 = (je_map.get(stripped, (Decimal("0.00"), Decimal("0.00"))) if stripped != acc.account_name else (Decimal("0.00"), Decimal("0.00")))
        debit, credit = d1 + d2, c1 + c2
        return (debit - credit) if acc.root_type == "Asset" else (credit - debit)

    subtree_cache = {}

    def calc_subtree(acc_id):
        if acc_id in subtree_cache:
            return subtree_cache[acc_id]
        acc = acc_by_id[acc_id]
        total = own_balance(acc)
        for ch in children_map.get(acc_id, []):
            total += calc_subtree(ch.id)
        subtree_cache[acc_id] = total
        return total

    data = []
    totals = {"Asset": Decimal("0.00"), "Liability": Decimal("0.00"), "Equity": Decimal("0.00")}

    def walk(acc, depth=0):
        bal = calc_subtree(acc.id)
        if not show_zero and bal == Decimal("0.00"):
            return
        children = children_map.get(acc.id, [])
        comp_val = getattr(acc, "company", None)
        if comp_val and hasattr(models, "Company"):
            comp_obj = db.query(models.Company).filter(models.Company.id == comp_val).first()
            if comp_obj:
                comp_val = comp_obj.company_name
        data.append({
            "id": acc.id,
            "account": acc.account_name,
            "account_name": acc.account_name,
            "account_number": getattr(acc, "account_number", None),
            "company": comp_val,
            "parent_account": getattr(acc, "parent_account", None),
            "root_type": getattr(acc, "root_type", None),
            "report_type": getattr(acc, "report_type", None),
            "account_type": getattr(acc, "account_type", None),
            "disabled": getattr(acc, "disabled", False),
            "account_currency": getattr(acc, "account_currency", None),
            "period_value": float(bal),
            "indent": depth,
            "is_group": bool(acc.is_group or len(children) > 0),
        })
        for ch in children:
            walk(ch, depth + 1)

    for root_type, total_label in [
        ("Asset", "Total Asset (Debit)"),
        ("Liability", "Total Liability (Credit)"),
        ("Equity", "Total Equity (Credit)"),
    ]:
        section_roots = [r for r in roots if r.root_type == root_type]
        for root in section_roots:
            totals[root_type] += calc_subtree(root.id)
            walk(root, 0)
        data.append({"account": total_label, "period_value": float(totals[root_type]), "indent": 0, "is_group": False})

    provisional_pl = totals["Asset"] - (totals["Liability"] + totals["Equity"])
    total_credit = totals["Liability"] + totals["Equity"] + provisional_pl
    data.extend([
        {"account": "Provisional Profit / Loss (Credit)", "period_value": float(provisional_pl), "indent": 0, "is_group": False},
        {"account": "Total (Credit)", "period_value": float(total_credit), "indent": 0, "is_group": False},
    ])

    periodicity = (filters.get("periodicity") or "Yearly").strip()
    if periodicity.lower() in ("monthly", "quarterly", "half-yearly"):
        from app.standard_reports.accounts.cash_flow.cash_flow import _build_periods
        from_fy = filters.get("from_fiscal_year") or filters.get("fiscal_year")
        to_fy = filters.get("to_fiscal_year") or from_fy
        is_fy_span = "-" in str(from_fy or "") or "-" in str(to_fy or "")
        periods = _build_periods(from_yr, to_yr, periodicity, is_fy_span)
        period_maps = {}
        for pk, _pl, ps, pe in periods:
            pf = dict(filters)
            pf["periodicity"] = "Yearly"
            pf["to_date"] = pe
            pf["period_end_date"] = pe
            _c, p_data = execute(filters=pf, db=db)
            period_maps[pk] = {r["account"]: r.get("period_value", 0.0) for r in p_data}
        for row in data:
            acc_name = row["account"]
            for pk, _pl, _ps, _pe in periods:
                row[pk] = period_maps[pk].get(acc_name, 0.0)
        columns = [
            {"label": "Account", "fieldname": "account", "fieldtype": "Data", "width": "auto"},
        ] + [
            {"label": pl, "fieldname": pk, "fieldtype": "Currency", "width": "auto"}
            for pk, pl, _ps, _pe in periods
        ]
        return columns, data

    for row in data:
        for yr in years:
            row[f"y_{yr}"] = row.get("period_value", 0.0)

    columns = [
        {"label": "Account", "fieldname": "account", "fieldtype": "Data", "width": "auto"},
    ] + [
        {"label": str(yr), "fieldname": f"y_{yr}", "fieldtype": "Currency", "width": "auto"}
        for yr in years
    ]
    return columns, data
