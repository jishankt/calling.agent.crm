from decimal import Decimal
from app import models


def _to_dec(val) -> Decimal:
    if val is None:
        return Decimal("0.00")
    return Decimal(str(val))


def execute(filters=None, db=None):
    filters = filters or {}
    from_date = filters.get("from_date") or None
    to_date = filters.get("to_date") or None
    account = filters.get("account") or None
    voucher_no = filters.get("voucher_no") or None
    against_voucher_no = filters.get("against_voucher_no") or None
    party_type = filters.get("party_type") or None
    party = filters.get("party") or None
    cost_center = filters.get("cost_center") or None
    project = filters.get("project") or None
    group_by = filters.get("group_by") or None
    show_opening = str(filters.get("show_opening_entries", "")).lower() in ("true", "1")
    show_remarks = str(filters.get("show_remarks", "")).lower() in ("true", "1")
    show_net_party = str(filters.get("show_net_values_in_party_account", "")).lower() in ("true", "1")
    show_cancelled = str(filters.get("show_cancelled_entries", "")).lower() in ("true", "1")

    has_gl = db.query(models.GLEntry.id).first() is not None
    raw_entries = []

    if has_gl:
        q = db.query(models.GLEntry)
        if not show_cancelled:
            q = q.filter(models.GLEntry.is_cancelled == 0)
        for gl in q.all():
            raw_entries.append({
                "posting_date": gl.posting_date or "",
                "account": gl.account or "",
                "debit": _to_dec(gl.debit),
                "credit": _to_dec(gl.credit),
                "voucher_type": gl.voucher_type or "",
                "voucher_subtype": gl.voucher_subtype or gl.voucher_type or "",
                "voucher_no": gl.voucher_no or "",
                "against": gl.against or "",
                "party_type": gl.party_type or "",
                "party": gl.party or "",
                "project": gl.project or "",
                "cost_center": gl.cost_center or "",
                "against_voucher_type": gl.against_voucher_type or "",
                "against_voucher": gl.against_voucher or "",
                "bill_no": "",
                "remarks": gl.remarks or "",
            })
    else:
        # 1. Journal Entries
        q_je = db.query(models.JournalEntryAccountDB, models.JournalEntryDB).join(
            models.JournalEntryDB, models.JournalEntryAccountDB.journal_entry_id == models.JournalEntryDB.id
        )
        if not show_cancelled and hasattr(models.JournalEntryDB, "docstatus"):
            q_je = q_je.filter(models.JournalEntryDB.docstatus != 2)
        for je_acc, je in q_je.all():
            raw_entries.append({
                "posting_date": str(getattr(je, "posting_date", "") or ""),
                "account": je_acc.account or "",
                "debit": _to_dec(je_acc.debit),
                "credit": _to_dec(je_acc.credit),
                "voucher_type": "Journal Entry",
                "voucher_subtype": getattr(je, "entry_type", "") or "Journal Entry",
                "voucher_no": getattr(je, "series", None) or str(je.id),
                "against": getattr(je_acc, "against_account", "") or "",
                "party_type": je_acc.party_type or "",
                "party": je_acc.party or "",
                "project": getattr(je, "project", "") or "",
                "cost_center": getattr(je, "cost_center", "") or "",
                "against_voucher_type": getattr(je_acc, "reference_type", "") or "",
                "against_voucher": getattr(je_acc, "reference_name", "") or "",
                "bill_no": getattr(je, "bill_no", "") or "",
                "remarks": getattr(je, "user_remark", "") or "",
            })

        # 2. Sales Invoices
        q_si = db.query(models.SalesInvoice)
        if not show_cancelled:
            q_si = q_si.filter(models.SalesInvoice.doc_status != "Cancelled")
        for si in q_si.all():
            amt = _to_dec(si.grand_total)
            vno = getattr(si, "series", None) or str(si.id)
            pdate = str(getattr(si, "date", "") or "")
            raw_entries.append({
                "posting_date": pdate,
                "account": getattr(si, "debit_to", None) or "Debtors",
                "debit": amt,
                "credit": Decimal("0.00"),
                "voucher_type": "Sales Invoice",
                "voucher_subtype": "Sales Invoice",
                "voucher_no": vno,
                "against": "Sales",
                "party_type": "Customer",
                "party": si.customer or "",
                "project": getattr(si, "project", "") or "",
                "cost_center": getattr(si, "cost_center", "") or "",
                "against_voucher_type": "",
                "against_voucher": "",
                "bill_no": "",
                "remarks": "",
            })
            raw_entries.append({
                "posting_date": pdate,
                "account": "Sales",
                "debit": Decimal("0.00"),
                "credit": amt,
                "voucher_type": "Sales Invoice",
                "voucher_subtype": "Sales Invoice",
                "voucher_no": vno,
                "against": si.customer or "",
                "party_type": "",
                "party": "",
                "project": getattr(si, "project", "") or "",
                "cost_center": getattr(si, "cost_center", "") or "",
                "against_voucher_type": "",
                "against_voucher": "",
                "bill_no": "",
                "remarks": "",
            })

        # 3. Purchase Invoices
        q_pi = db.query(models.PurchaseInvoice)
        if not show_cancelled and hasattr(models.PurchaseInvoice, "status"):
            q_pi = q_pi.filter(models.PurchaseInvoice.status != "Cancelled")
        for pi in q_pi.all():
            amt = _to_dec(pi.grand_total)
            vno = getattr(pi, "series", None) or str(pi.id)
            pdate = str(getattr(pi, "date", "") or "")
            raw_entries.append({
                "posting_date": pdate,
                "account": getattr(pi, "credit_to", None) or "Creditors",
                "debit": Decimal("0.00"),
                "credit": amt,
                "voucher_type": "Purchase Invoice",
                "voucher_subtype": "Purchase Invoice",
                "voucher_no": vno,
                "against": "Expenses",
                "party_type": "Supplier",
                "party": pi.supplier or "",
                "project": getattr(pi, "project", "") or "",
                "cost_center": getattr(pi, "cost_center", "") or "",
                "against_voucher_type": "",
                "against_voucher": "",
                "bill_no": getattr(pi, "bill_no", "") or "",
                "remarks": "",
            })
            raw_entries.append({
                "posting_date": pdate,
                "account": "Expenses",
                "debit": amt,
                "credit": Decimal("0.00"),
                "voucher_type": "Purchase Invoice",
                "voucher_subtype": "Purchase Invoice",
                "voucher_no": vno,
                "against": pi.supplier or "",
                "party_type": "",
                "party": "",
                "project": getattr(pi, "project", "") or "",
                "cost_center": getattr(pi, "cost_center", "") or "",
                "against_voucher_type": "",
                "against_voucher": "",
                "bill_no": getattr(pi, "bill_no", "") or "",
                "remarks": "",
            })

        # 4. Payment Entries
        q_pe = db.query(models.PaymentEntry)
        if not show_cancelled:
            q_pe = q_pe.filter(~models.PaymentEntry.docstatus.in_(["Cancelled", "2"]))
        for pe in q_pe.all():
            amt = _to_dec(getattr(pe, "paid_amount", None) or getattr(pe, "received_amount", None))
            vno = getattr(pe, "series", None) or str(pe.id)
            pdate = str(getattr(pe, "posting_date", "") or "")
            is_receive = (pe.payment_type or "").lower() == "receive"
            raw_entries.append({
                "posting_date": pdate,
                "account": getattr(pe, "account_paid_to", None) or "Cash / Bank",
                "debit": amt if is_receive else Decimal("0.00"),
                "credit": Decimal("0.00") if is_receive else amt,
                "voucher_type": "Payment Entry",
                "voucher_subtype": pe.payment_type or "Payment",
                "voucher_no": vno,
                "against": pe.party or "",
                "party_type": pe.party_type or "",
                "party": pe.party or "",
                "project": getattr(pe, "project", "") or "",
                "cost_center": getattr(pe, "cost_center", "") or "",
                "against_voucher_type": "",
                "against_voucher": "",
                "bill_no": "",
                "remarks": "",
            })
            raw_entries.append({
                "posting_date": pdate,
                "account": getattr(pe, "account_paid_from", None) or (pe.party or "Party Account"),
                "debit": Decimal("0.00") if is_receive else amt,
                "credit": amt if is_receive else Decimal("0.00"),
                "voucher_type": "Payment Entry",
                "voucher_subtype": pe.payment_type or "Payment",
                "voucher_no": vno,
                "against": getattr(pe, "account_paid_to", None) or "Cash / Bank",
                "party_type": pe.party_type or "",
                "party": pe.party or "",
                "project": getattr(pe, "project", "") or "",
                "cost_center": getattr(pe, "cost_center", "") or "",
                "against_voucher_type": "",
                "against_voucher": "",
                "bill_no": "",
                "remarks": "",
            })

    # Apply filters
    opening_debit = Decimal("0.00")
    opening_credit = Decimal("0.00")
    filtered = []
    for r in raw_entries:
        if account and account.lower() not in r["account"].lower():
            continue
        if party_type and r["party_type"] != party_type:
            continue
        if party and party.lower() not in r["party"].lower():
            continue
        if cost_center and r["cost_center"] != cost_center:
            continue
        if project and r["project"] != project:
            continue
        if voucher_no and voucher_no.lower() not in r["voucher_no"].lower():
            continue
        if against_voucher_no and against_voucher_no.lower() not in (r.get("against_voucher") or "").lower():
            continue
        if from_date and r["posting_date"] and r["posting_date"] < str(from_date):
            if show_opening:
                opening_debit += r["debit"]
                opening_credit += r["credit"]
            continue
        if to_date and r["posting_date"] and r["posting_date"] > str(to_date):
            continue
        filtered.append(r)

    filtered.sort(key=lambda x: (x["posting_date"], x["voucher_type"], x["voucher_no"]))

    if group_by == "Categorize by Account":
        filtered.sort(key=lambda x: (x["account"], x["posting_date"]))
    elif group_by == "Categorize by Party":
        filtered.sort(key=lambda x: (x["party"], x["posting_date"]))

    if show_net_party:
        for r in filtered:
            if r["party_type"] and r["party"]:
                net = r["debit"] - r["credit"]
                r["debit"] = net if net > 0 else Decimal("0.00")
                r["credit"] = -net if net < 0 else Decimal("0.00")

    data = []
    running_balance = Decimal("0.00")
    total_debit = Decimal("0.00")
    total_credit = Decimal("0.00")

    if show_opening:
        opening_bal = opening_debit - opening_credit
        running_balance = opening_bal
        total_debit += opening_debit
        total_credit += opening_credit
        data.append({
            "posting_date": "",
            "account": "Opening",
            "debit": float(opening_debit),
            "credit": float(opening_credit),
            "balance": float(opening_bal),
            "voucher_type": "",
            "voucher_subtype": "",
            "voucher_no": "",
            "against": "",
            "party_type": "",
            "party": "",
            "project": "",
            "cost_center": "",
            "against_voucher_type": "",
            "against_voucher": "",
            "bill_no": "",
            "remarks": "",
        })

    for r in filtered:
        running_balance += r["debit"] - r["credit"]
        total_debit += r["debit"]
        total_credit += r["credit"]
        data.append({
            **r,
            "debit": float(r["debit"]),
            "credit": float(r["credit"]),
            "balance": float(running_balance),
        })

    data.append({
        "posting_date": "",
        "account": "Total",
        "debit": float(total_debit),
        "credit": float(total_credit),
        "balance": float(running_balance),
        "voucher_type": "",
        "voucher_subtype": "",
        "voucher_no": "",
        "against": "",
        "party_type": "",
        "party": "",
        "project": "",
        "cost_center": "",
        "against_voucher_type": "",
        "against_voucher": "",
        "bill_no": "",
        "remarks": "",
    })

    columns = [
        {"label": "Posting Date", "fieldname": "posting_date", "fieldtype": "Data", "width": "auto"},
        {"label": "Account", "fieldname": "account", "fieldtype": "Data", "width": "auto"},
        {"label": "Debit", "fieldname": "debit", "fieldtype": "Currency", "width": "auto"},
        {"label": "Credit", "fieldname": "credit", "fieldtype": "Currency", "width": "auto"},
        {"label": "Balance", "fieldname": "balance", "fieldtype": "Currency", "width": "auto"},
        {"label": "Voucher Type", "fieldname": "voucher_type", "fieldtype": "Data", "width": "auto"},
        {"label": "Voucher Subtype", "fieldname": "voucher_subtype", "fieldtype": "Data", "width": "auto"},
        {"label": "Voucher No", "fieldname": "voucher_no", "fieldtype": "Data", "width": "auto"},
        {"label": "Against Account", "fieldname": "against", "fieldtype": "Data", "width": "auto"},
        {"label": "Party Type", "fieldname": "party_type", "fieldtype": "Data", "width": "auto"},
        {"label": "Party", "fieldname": "party", "fieldtype": "Data", "width": "auto"},
        {"label": "Project", "fieldname": "project", "fieldtype": "Data", "width": "auto"},
        {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Data", "width": "auto"},
        {"label": "Against Voucher Type", "fieldname": "against_voucher_type", "fieldtype": "Data", "width": "auto"},
        {"label": "Against Voucher", "fieldname": "against_voucher", "fieldtype": "Data", "width": "auto"},
        {"label": "Supplier Invoice No", "fieldname": "bill_no", "fieldtype": "Data", "width": "auto"},
    ]
    if show_remarks:
        columns.append({"label": "Remarks", "fieldname": "remarks", "fieldtype": "Data", "width": "auto"})
    return columns, data
