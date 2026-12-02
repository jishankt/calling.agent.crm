# app/services/outstanding_reconciliation_service.py
from decimal import Decimal, ROUND_HALF_UP
from sqlalchemy.orm import Session
from app import models

SUBMITTED_STATES = ("Submitted", "1")


def _to_dec(val) -> Decimal:
    if val is None:
        return Decimal("0.00")
    return Decimal(str(val)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def calculate_sales_invoice_outstanding(db: Session, invoice: models.SalesInvoice, as_of_date=None) -> Decimal:
    """Compute SalesInvoice outstanding = grand_total - total_advance - submitted payment allocations."""
    grand_total = _to_dec(invoice.grand_total)
    total_advance = _to_dec(invoice.total_advance)

    q_ref = (
        db.query(models.PaymentEntryReference, models.PaymentEntry)
        .join(models.PaymentEntry, models.PaymentEntryReference.payment_entry_id == models.PaymentEntry.id)
        .filter(
            models.PaymentEntryReference.reference_doctype == "Sales Invoice",
            models.PaymentEntryReference.reference_name.in_([str(invoice.id), invoice.series or ""]),
            models.PaymentEntry.docstatus.in_(SUBMITTED_STATES),
        )
    )
    if as_of_date is not None:
        q_ref = q_ref.filter(models.PaymentEntry.posting_date <= as_of_date.isoformat())
    ref_rows = q_ref.all()
    allocated_pe_ids = set()
    total_paid = Decimal("0.00")
    for ref, pe in ref_rows:
        allocated_pe_ids.add(pe.id)
        total_paid += _to_dec(ref.allocated_amount)

    # 2. Legacy direct sales_invoice_id fallback (avoid double counting)
    legacy_pes = (
        db.query(models.PaymentEntry)
        .filter(
            models.PaymentEntry.sales_invoice_id.in_([str(invoice.id), invoice.series or ""]),
            models.PaymentEntry.docstatus.in_(SUBMITTED_STATES),
        )
        .all()
    )
    for pe in legacy_pes:
        if pe.id not in allocated_pe_ids:
            total_paid += _to_dec(pe.paid_amount or pe.received_amount)

    outstanding = grand_total - total_advance - total_paid
    return max(Decimal("0.00"), outstanding)


def calculate_purchase_invoice_outstanding(db: Session, invoice: models.PurchaseInvoice, as_of_date=None) -> Decimal:
    """Compute PurchaseInvoice outstanding = grand_total - submitted payment allocations."""
    grand_total = _to_dec(invoice.grand_total)

    q_ref = (
        db.query(models.PaymentEntryReference, models.PaymentEntry)
        .join(models.PaymentEntry, models.PaymentEntryReference.payment_entry_id == models.PaymentEntry.id)
        .filter(
            models.PaymentEntryReference.reference_doctype == "Purchase Invoice",
            models.PaymentEntryReference.reference_name.in_([str(invoice.id), invoice.series or ""]),
            models.PaymentEntry.docstatus.in_(SUBMITTED_STATES),
        )
    )
    if as_of_date is not None:
        q_ref = q_ref.filter(models.PaymentEntry.posting_date <= as_of_date.isoformat())
    ref_rows = q_ref.all()
    allocated_pe_ids = set()
    total_paid = Decimal("0.00")
    for ref, pe in ref_rows:
        allocated_pe_ids.add(pe.id)
        total_paid += _to_dec(ref.allocated_amount)

    legacy_pes = (
        db.query(models.PaymentEntry)
        .filter(
            models.PaymentEntry.purchase_invoice_id.in_([str(invoice.id), invoice.series or ""]),
            models.PaymentEntry.docstatus.in_(SUBMITTED_STATES),
        )
        .all()
    )
    for pe in legacy_pes:
        if pe.id not in allocated_pe_ids:
            total_paid += _to_dec(pe.paid_amount or pe.received_amount)

    outstanding = grand_total - total_paid
    return max(Decimal("0.00"), outstanding)


def reconcile_sales_invoice(db: Session, invoice: models.SalesInvoice) -> Decimal:
    outstanding = calculate_sales_invoice_outstanding(db, invoice)
    invoice.outstanding_amount = float(outstanding)
    return outstanding


def reconcile_purchase_invoice(db: Session, invoice: models.PurchaseInvoice) -> Decimal:
    outstanding = calculate_purchase_invoice_outstanding(db, invoice)
    invoice.outstanding_amount = float(outstanding)
    invoice.is_paid = outstanding <= Decimal("0.00") and _to_dec(invoice.grand_total) > Decimal("0.00")
    return outstanding


def _reconcile_pe_targets(db: Session, pe: models.PaymentEntry):
    refs = db.query(models.PaymentEntryReference).filter(
        models.PaymentEntryReference.payment_entry_id == pe.id
    ).all()
    for ref in refs:
        if ref.reference_doctype == "Sales Invoice":
            si = db.query(models.SalesInvoice).filter(
                (models.SalesInvoice.series == ref.reference_name)
                | (models.SalesInvoice.id == (int(ref.reference_name) if str(ref.reference_name).isdigit() else -1))
            ).first()
            if si:
                reconcile_sales_invoice(db, si)
        elif ref.reference_doctype == "Purchase Invoice":
            pi = db.query(models.PurchaseInvoice).filter(
                (models.PurchaseInvoice.series == ref.reference_name)
                | (models.PurchaseInvoice.id == (int(ref.reference_name) if str(ref.reference_name).isdigit() else -1))
            ).first()
            if pi:
                reconcile_purchase_invoice(db, pi)

    if pe.sales_invoice_id:
        si = db.query(models.SalesInvoice).filter(
            (models.SalesInvoice.series == pe.sales_invoice_id)
            | (models.SalesInvoice.id == (int(pe.sales_invoice_id) if str(pe.sales_invoice_id).isdigit() else -1))
        ).first()
        if si:
            reconcile_sales_invoice(db, si)

    if pe.purchase_invoice_id:
        pi = db.query(models.PurchaseInvoice).filter(
            (models.PurchaseInvoice.series == pe.purchase_invoice_id)
            | (models.PurchaseInvoice.id == (int(pe.purchase_invoice_id) if str(pe.purchase_invoice_id).isdigit() else -1))
        ).first()
        if pi:
            reconcile_purchase_invoice(db, pi)


def reconcile_payment_entry(db: Session, pe: models.PaymentEntry):
    """Reconcile all invoices linked to a submitted PaymentEntry."""
    if pe.docstatus in SUBMITTED_STATES:
        _reconcile_pe_targets(db, pe)


def reverse_payment_entry_allocations(db: Session, pe: models.PaymentEntry):
    """Recalculate/restore all invoices linked to a cancelled PaymentEntry."""
    _reconcile_pe_targets(db, pe)
