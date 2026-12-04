from decimal import Decimal, ROUND_HALF_UP
from typing import Optional
from sqlalchemy.orm import Session
from app import models
from app.services.outstanding_reconciliation_service import (
    SUBMITTED_STATES,
    calculate_sales_invoice_outstanding,
    calculate_purchase_invoice_outstanding,
    reconcile_sales_invoice,
    reconcile_purchase_invoice,
)


def _to_dec(val) -> Decimal:
    if val is None:
        return Decimal("0.00")
    return Decimal(str(val)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def get_payment_eligible_amount(pe: models.PaymentEntry) -> Decimal:
    ptype = (pe.payment_type or "").lower()
    if ptype == "receive":
        amt = _to_dec(pe.received_amount or pe.paid_amount)
    else:
        amt = _to_dec(pe.paid_amount or pe.received_amount)
    return max(Decimal("0.00"), amt)


def get_payment_allocated_amount(db: Session, pe: models.PaymentEntry) -> Decimal:
    refs = (
        db.query(models.PaymentEntryReference)
        .filter(models.PaymentEntryReference.payment_entry_id == pe.id)
        .all()
    )
    total = sum((_to_dec(r.allocated_amount) for r in refs), Decimal("0.00"))
    if not refs and (pe.sales_invoice_id or pe.purchase_invoice_id):
        total = get_payment_eligible_amount(pe)
    return total


def get_payment_unallocated_amount(db: Session, pe: models.PaymentEntry) -> Decimal:
    eligible = get_payment_eligible_amount(pe)
    allocated = get_payment_allocated_amount(db, pe)
    return max(Decimal("0.00"), eligible - allocated)


def get_unreconciled_entries(
    db: Session,
    party_type: str,
    party: str,
    company: Optional[str] = None,
    account: Optional[str] = None,
    default_advance_account: Optional[str] = None,
    from_date: Optional[str] = None,
    to_date: Optional[str] = None,
    from_invoice_date: Optional[str] = None,
    to_invoice_date: Optional[str] = None,
    from_payment_date: Optional[str] = None,
    to_payment_date: Optional[str] = None,
    min_invoice_amount: Optional[float] = None,
    max_invoice_amount: Optional[float] = None,
    min_payment_amount: Optional[float] = None,
    max_payment_amount: Optional[float] = None,
    invoice_limit: Optional[int] = None,
    payment_limit: Optional[int] = None,
    bank_cash_account: Optional[str] = None,
    cost_center: Optional[str] = None,
    project: Optional[str] = None,
    invoice_no: Optional[str] = None,
    payment_no: Optional[str] = None,
):
    inv_from = from_invoice_date or from_date
    inv_to = to_invoice_date or to_date
    pay_from = from_payment_date or from_date
    pay_to = to_payment_date or to_date

    invoices = []
    if party_type == "Customer":
        q = db.query(models.SalesInvoice).filter(
            models.SalesInvoice.doc_status.in_(SUBMITTED_STATES),
            models.SalesInvoice.customer == party,
        )
        if company and hasattr(models.SalesInvoice, "company"):
            q = q.filter(models.SalesInvoice.company == company)
        if account and hasattr(models.SalesInvoice, "debit_to"):
            q = q.filter(models.SalesInvoice.debit_to == account)
        if cost_center and hasattr(models.SalesInvoice, "cost_center"):
            q = q.filter(models.SalesInvoice.cost_center == cost_center)
        if project and hasattr(models.SalesInvoice, "project"):
            q = q.filter(models.SalesInvoice.project == project)
        if inv_from:
            q = q.filter(models.SalesInvoice.date >= inv_from)
        if inv_to:
            q = q.filter(models.SalesInvoice.date <= inv_to)
        if invoice_no:
            q = q.filter(models.SalesInvoice.series.ilike(f"%{invoice_no}%"))
        for inv in q.order_by(models.SalesInvoice.date.asc(), models.SalesInvoice.id.asc()).all():
            out = calculate_sales_invoice_outstanding(db, inv)
            if out > Decimal("0.00"):
                if min_invoice_amount is not None and float(out) < min_invoice_amount:
                    continue
                if max_invoice_amount is not None and float(out) > max_invoice_amount:
                    continue
                invoices.append({
                    "id": inv.id,
                    "invoice_number": inv.series or str(inv.id),
                    "doctype": "Sales Invoice",
                    "posting_date": str(inv.date or ""),
                    "party": inv.customer,
                    "invoice_amount": float(_to_dec(inv.grand_total)),
                    "outstanding_amount": float(out),
                    "currency": getattr(inv, "currency", None) or "INR",
                    "company": getattr(inv, "company", None),
                })
                if invoice_limit and len(invoices) >= invoice_limit:
                    break
    elif party_type == "Supplier":
        q = db.query(models.PurchaseInvoice).filter(
            models.PurchaseInvoice.status.in_(SUBMITTED_STATES),
            models.PurchaseInvoice.supplier == party,
        )
        if company and hasattr(models.PurchaseInvoice, "company"):
            q = q.filter(models.PurchaseInvoice.company == company)
        if account and hasattr(models.PurchaseInvoice, "credit_to"):
            q = q.filter(models.PurchaseInvoice.credit_to == account)
        if cost_center and hasattr(models.PurchaseInvoice, "cost_center"):
            q = q.filter(models.PurchaseInvoice.cost_center == cost_center)
        if project and hasattr(models.PurchaseInvoice, "project"):
            q = q.filter(models.PurchaseInvoice.project == project)
        if inv_from:
            q = q.filter(models.PurchaseInvoice.date >= inv_from)
        if inv_to:
            q = q.filter(models.PurchaseInvoice.date <= inv_to)
        if invoice_no:
            q = q.filter(models.PurchaseInvoice.series.ilike(f"%{invoice_no}%"))
        for inv in q.order_by(models.PurchaseInvoice.date.asc(), models.PurchaseInvoice.id.asc()).all():
            out = calculate_purchase_invoice_outstanding(db, inv)
            if out > Decimal("0.00"):
                if min_invoice_amount is not None and float(out) < min_invoice_amount:
                    continue
                if max_invoice_amount is not None and float(out) > max_invoice_amount:
                    continue
                invoices.append({
                    "id": inv.id,
                    "invoice_number": inv.series or str(inv.id),
                    "doctype": "Purchase Invoice",
                    "posting_date": str(inv.date or ""),
                    "party": inv.supplier,
                    "invoice_amount": float(_to_dec(inv.grand_total)),
                    "outstanding_amount": float(out),
                    "currency": getattr(inv, "currency", None) or "INR",
                    "company": getattr(inv, "company", None),
                })
                if invoice_limit and len(invoices) >= invoice_limit:
                    break

    q_pe = db.query(models.PaymentEntry).filter(
        models.PaymentEntry.docstatus.in_(SUBMITTED_STATES),
        models.PaymentEntry.party_type == party_type,
        (models.PaymentEntry.party == party) | (models.PaymentEntry.party_name == party),
    )
    if company and hasattr(models.PaymentEntry, "company"):
        q_pe = q_pe.filter(models.PaymentEntry.company == company)
    if bank_cash_account:
        q_pe = q_pe.filter(
            (models.PaymentEntry.account_paid_from == bank_cash_account)
            | (models.PaymentEntry.account_paid_to == bank_cash_account)
        )
    if default_advance_account:
        q_pe = q_pe.filter(
            (models.PaymentEntry.account_paid_from == default_advance_account)
            | (models.PaymentEntry.account_paid_to == default_advance_account)
        )
    if cost_center and hasattr(models.PaymentEntry, "cost_center"):
        q_pe = q_pe.filter(models.PaymentEntry.cost_center == cost_center)
    if project and hasattr(models.PaymentEntry, "project"):
        q_pe = q_pe.filter(models.PaymentEntry.project == project)
    if pay_from:
        q_pe = q_pe.filter(models.PaymentEntry.posting_date >= pay_from)
    if pay_to:
        q_pe = q_pe.filter(models.PaymentEntry.posting_date <= pay_to)
    if payment_no:
        q_pe = q_pe.filter(models.PaymentEntry.series.ilike(f"%{payment_no}%"))

    payments = []
    for pe in q_pe.order_by(models.PaymentEntry.posting_date.asc(), models.PaymentEntry.id.asc()).all():
        eligible = get_payment_eligible_amount(pe)
        allocated = get_payment_allocated_amount(db, pe)
        unallocated = max(Decimal("0.00"), eligible - allocated)
        if unallocated > Decimal("0.00"):
            if min_payment_amount is not None and float(unallocated) < min_payment_amount:
                continue
            if max_payment_amount is not None and float(unallocated) > max_payment_amount:
                continue
            payments.append({
                "id": pe.id,
                "payment_number": pe.series or str(pe.id),
                "posting_date": str(pe.posting_date or ""),
                "party_type": pe.party_type,
                "party": pe.party,
                "payment_type": pe.payment_type,
                "payment_amount": float(eligible),
                "allocated_amount": float(allocated),
                "unallocated_amount": float(unallocated),
                "exchange_rate": float(pe.exchange_rate or 1.0),
                "currency": pe.account_currency_from or "INR",
            })
            if payment_limit and len(payments) >= payment_limit:
                break

    return {"invoices": invoices, "payments": payments}


def allocate_fifo(invoices: list[dict], payments: list[dict]) -> list[dict]:
    inv_rem = {i["invoice_number"]: _to_dec(i["outstanding_amount"]) for i in invoices}
    pay_rem = {p["id"]: _to_dec(p["unallocated_amount"]) for p in payments}

    sorted_invs = sorted(invoices, key=lambda x: (x.get("posting_date") or "", x["id"]))
    sorted_pays = sorted(payments, key=lambda x: (x.get("posting_date") or "", x["id"]))

    allocations = []
    for p in sorted_pays:
        p_id = p["id"]
        for inv in sorted_invs:
            if pay_rem[p_id] <= Decimal("0.00"):
                break
            ino = inv["invoice_number"]
            if inv_rem[ino] <= Decimal("0.00"):
                continue
            alloc = min(pay_rem[p_id], inv_rem[ino])
            if alloc > Decimal("0.00"):
                allocations.append({
                    "payment_entry_id": p_id,
                    "payment_number": p["payment_number"],
                    "reference_doctype": inv["doctype"],
                    "reference_name": ino,
                    "allocated_amount": float(alloc),
                    "payment_unallocated": float(pay_rem[p_id]),
                    "invoice_outstanding": float(inv_rem[ino]),
                })
                pay_rem[p_id] -= alloc
                inv_rem[ino] -= alloc
    return allocations


def reconcile_allocations(db: Session, party_type: str, party: str, allocations: list[dict], user_email: Optional[str] = None):
    if not allocations:
        raise ValueError("No allocations provided.")

    logs = []
    for item in allocations:
        pe_id = int(item["payment_entry_id"])
        ref_doctype = item["reference_doctype"]
        ref_name = str(item["reference_name"])
        alloc_amt = _to_dec(item["allocated_amount"])
        if alloc_amt <= Decimal("0.00"):
            raise ValueError(f"Allocated amount must be greater than 0 for {ref_name}.")

        pe = db.query(models.PaymentEntry).filter(models.PaymentEntry.id == pe_id).with_for_update().first()
        if not pe or pe.docstatus not in SUBMITTED_STATES:
            raise ValueError(f"Payment Entry {pe_id} is not submitted.")
        if pe.party_type != party_type or party not in (pe.party, pe.party_name):
            raise ValueError(f"Payment Entry {pe.series} does not belong to {party_type} '{party}'.")

        unallocated = get_payment_unallocated_amount(db, pe)
        if alloc_amt > unallocated:
            raise ValueError(f"Allocated amount ({alloc_amt}) exceeds unallocated amount ({unallocated}) on {pe.series}.")

        if ref_doctype == "Sales Invoice":
            inv = db.query(models.SalesInvoice).filter(
                (models.SalesInvoice.series == ref_name) | (models.SalesInvoice.id == (int(ref_name) if ref_name.isdigit() else -1))
            ).with_for_update().first()
            if not inv or inv.doc_status not in SUBMITTED_STATES:
                raise ValueError(f"Sales Invoice {ref_name} is not submitted.")
            if inv.customer != party:
                raise ValueError(f"Sales Invoice {ref_name} does not belong to Customer '{party}'.")
            inv_out = calculate_sales_invoice_outstanding(db, inv)
            if alloc_amt > inv_out:
                raise ValueError(f"Allocated amount ({alloc_amt}) exceeds outstanding ({inv_out}) on {ref_name}.")
        elif ref_doctype == "Purchase Invoice":
            inv = db.query(models.PurchaseInvoice).filter(
                (models.PurchaseInvoice.series == ref_name) | (models.PurchaseInvoice.id == (int(ref_name) if ref_name.isdigit() else -1))
            ).with_for_update().first()
            if not inv or inv.status not in SUBMITTED_STATES:
                raise ValueError(f"Purchase Invoice {ref_name} is not submitted.")
            if inv.supplier != party:
                raise ValueError(f"Purchase Invoice {ref_name} does not belong to Supplier '{party}'.")
            inv_out = calculate_purchase_invoice_outstanding(db, inv)
            if alloc_amt > inv_out:
                raise ValueError(f"Allocated amount ({alloc_amt}) exceeds outstanding ({inv_out}) on {ref_name}.")
        else:
            raise ValueError(f"Unsupported reference_doctype: {ref_doctype}")

        ex_rate = _to_dec(pe.exchange_rate or 1)
        ref_row = models.PaymentEntryReference(
            payment_entry_id=pe.id,
            reference_doctype=ref_doctype,
            reference_name=inv.series or str(inv.id),
            allocated_amount=float(alloc_amt),
            allocated_amount_in_company_currency=float((alloc_amt * ex_rate).quantize(Decimal("0.01"))),
            exchange_rate=float(ex_rate),
        )
        db.add(ref_row)
        db.flush()

        if ref_doctype == "Sales Invoice":
            reconcile_sales_invoice(db, inv)
        else:
            reconcile_purchase_invoice(db, inv)

        log = models.PaymentReconciliationLog(
            company=getattr(inv, "company", None),
            party_type=party_type,
            party=party,
            payment_entry_id=pe.id,
            reference_id=ref_row.id,
            reference_doctype=ref_doctype,
            reference_name=ref_row.reference_name,
            allocated_amount=float(alloc_amt),
            allocated_amount_in_company_currency=float(ref_row.allocated_amount_in_company_currency),
            action="Reconcile",
            created_by=user_email,
        )
        db.add(log)
        logs.append(log)

    db.commit()
    return {"reconciled_count": len(logs)}


def unreconcile_log_entry(db: Session, log_id: int, user_email: Optional[str] = None):
    log = db.query(models.PaymentReconciliationLog).filter(models.PaymentReconciliationLog.id == log_id).first()
    if not log:
        raise ValueError("Reconciliation record not found.")
    if log.action != "Reconcile":
        raise ValueError("Only active Reconcile entries can be unreconciled.")
    already_rev = (
        db.query(models.PaymentReconciliationLog)
        .filter(
            models.PaymentReconciliationLog.reference_id == log.reference_id,
            models.PaymentReconciliationLog.action == "Unreconcile",
        )
        .first()
    )
    if already_rev:
        raise ValueError("This allocation has already been unreconciled.")

    pe = db.query(models.PaymentEntry).filter(models.PaymentEntry.id == log.payment_entry_id).with_for_update().first()
    if not pe or pe.docstatus not in SUBMITTED_STATES:
        raise ValueError("Payment Entry is cancelled or not submitted.")

    if log.reference_id:
        ref = db.query(models.PaymentEntryReference).filter(models.PaymentEntryReference.id == log.reference_id).first()
        if ref:
            db.delete(ref)
            db.flush()

    if log.reference_doctype == "Sales Invoice":
        inv = db.query(models.SalesInvoice).filter(models.SalesInvoice.series == log.reference_name).with_for_update().first()
        if inv:
            reconcile_sales_invoice(db, inv)
    elif log.reference_doctype == "Purchase Invoice":
        inv = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.series == log.reference_name).with_for_update().first()
        if inv:
            reconcile_purchase_invoice(db, inv)

    rev_log = models.PaymentReconciliationLog(
        company=log.company,
        party_type=log.party_type,
        party=log.party,
        payment_entry_id=log.payment_entry_id,
        reference_id=log.reference_id,
        reference_doctype=log.reference_doctype,
        reference_name=log.reference_name,
        allocated_amount=log.allocated_amount,
        allocated_amount_in_company_currency=log.allocated_amount_in_company_currency,
        action="Unreconcile",
        created_by=user_email,
    )
    db.add(rev_log)
    db.commit()
    return {"message": "Unreconciled successfully"}
