# app/services/accounting_report_service.py
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from typing import Any, Dict, List, Optional, Tuple
from sqlalchemy.orm import Session

from app import models
from app.services.outstanding_reconciliation_service import (
    calculate_purchase_invoice_outstanding,
    calculate_sales_invoice_outstanding,
)


def _dec(val) -> Decimal:
    if val is None:
        return Decimal("0.00")
    return Decimal(str(val)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def parse_ageing_range(range_str: Optional[str]) -> Tuple[int, int, int, int]:
    if not range_str:
        return (30, 60, 90, 120)
    try:
        parts = [int(x.strip()) for x in range_str.split(",") if x.strip()]
        if len(parts) == 4 and parts[0] < parts[1] < parts[2] < parts[3]:
            return (parts[0], parts[1], parts[2], parts[3])
    except ValueError:
        pass
    return (30, 60, 90, 120)


def calculate_report_ageing(
    base_date: Optional[date],
    report_date: date,
    outstanding: Decimal,
    ranges: Tuple[int, int, int, int] = (30, 60, 90, 120),
) -> Tuple[int, Dict[str, float]]:
    buckets = {"not_due": 0.0, "0_30": 0.0, "31_60": 0.0, "61_90": 0.0, "91_120": 0.0, "121_above": 0.0}
    if not base_date:
        age_days = 0
    else:
        age_days = (report_date - base_date).days

    amt = float(outstanding)
    r1, r2, r3, r4 = ranges
    if age_days < 0:
        buckets["not_due"] = amt
    elif age_days <= r1:
        buckets["0_30"] = amt
    elif age_days <= r2:
        buckets["31_60"] = amt
    elif age_days <= r3:
        buckets["61_90"] = amt
    elif age_days <= r4:
        buckets["91_120"] = amt
    else:
        buckets["121_above"] = amt
    return age_days, buckets


def group_report_by_party(rows: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    grouped: Dict[str, Dict[str, Any]] = {}
    for r in rows:
        party = r.get("party") or "Unknown"
        if party not in grouped:
            grouped[party] = {
                **r,
                "voucher_type": "Group Summary",
                "voucher_no": party,
                "invoiced_amount": 0.0,
                "paid_amount": 0.0,
                "credit_or_debit_note": 0.0,
                "outstanding_amount": 0.0,
                "range_0_30": 0.0,
                "range_31_60": 0.0,
                "range_61_90": 0.0,
                "range_91_120": 0.0,
                "range_121_above": 0.0,
            }
        g = grouped[party]
        for k in (
            "invoiced_amount", "paid_amount", "credit_or_debit_note", "outstanding_amount",
            "range_0_30", "range_31_60", "range_61_90", "range_91_120", "range_121_above",
        ):
            g[k] = round(g[k] + float(r.get(k) or 0.0), 2)
    return list(grouped.values())


def get_accounts_payable_report(
    db: Session,
    report_date: Optional[date] = None,
    party: Optional[str] = None,
    cost_center: Optional[str] = None,
    payable_account: Optional[str] = None,
    ageing_based_on: str = "Due Date",
    ageing_range: Optional[str] = None,
    group_by_supplier: bool = False,
    in_party_currency: bool = False,
    limit: int = 500,
    offset: int = 0,
) -> Dict[str, Any]:
    r_date = report_date or date.today()
    ranges = parse_ageing_range(ageing_range)

    q = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.date <= r_date)
    if party:
        q = q.filter(models.PurchaseInvoice.supplier == party)
    if cost_center:
        q = q.filter(models.PurchaseInvoice.cost_center == cost_center)
    if payable_account:
        q = q.filter(models.PurchaseInvoice.credit_to == payable_account)

    invoices = q.order_by(models.PurchaseInvoice.date.asc()).all()
    rows: List[Dict[str, Any]] = []
    ageing_summary = {"not_due": 0.0, "0_30": 0.0, "31_60": 0.0, "61_90": 0.0, "91_120": 0.0, "121_above": 0.0}
    total_invoiced = Decimal("0.00")
    total_paid = Decimal("0.00")
    total_outstanding = Decimal("0.00")

    for inv in invoices:
        outstanding = calculate_purchase_invoice_outstanding(db, inv, as_of_date=r_date)
        if outstanding <= Decimal("0.00"):
            continue
        invoiced = _dec(inv.grand_total if in_party_currency else (inv.base_amount or inv.grand_total))
        paid = max(Decimal("0.00"), invoiced - outstanding)
        base_dt = inv.due_date if ageing_based_on == "Due Date" else inv.date
        age_days, buckets = calculate_report_ageing(base_dt or inv.date, r_date, outstanding, ranges)

        for k in ageing_summary:
            ageing_summary[k] = round(ageing_summary[k] + buckets[k], 2)
        total_invoiced += invoiced
        total_paid += paid
        total_outstanding += outstanding

        rows.append({
            "posting_date": inv.date.isoformat() if inv.date else None,
            "party_type": "Supplier",
            "party": inv.supplier,
            "payable_account": inv.credit_to or "",
            "cost_center": inv.cost_center or "",
            "voucher_type": "Purchase Invoice",
            "voucher_no": inv.series or str(inv.id),
            "due_date": inv.due_date.isoformat() if inv.due_date else None,
            "bill_no": inv.supplier_invoice_no or "",
            "bill_date": inv.supplier_invoice_date.isoformat() if inv.supplier_invoice_date else None,
            "invoiced_amount": float(invoiced),
            "paid_amount": float(paid),
            "debit_note": float(invoiced) if inv.is_return else 0.0,
            "outstanding_amount": float(outstanding),
            "age_days": age_days,
            "range_0_30": buckets["0_30"],
            "range_31_60": buckets["31_60"],
            "range_61_90": buckets["61_90"],
            "range_91_120": buckets["91_120"],
            "range_121_above": buckets["121_above"],
            "currency": inv.currency if in_party_currency else (inv.base_currency or inv.currency or "INR"),
            "territory": getattr(inv, "territory", None) or "",
            "customer_group": getattr(inv, "customer_group", None) or "",
        })

    if group_by_supplier:
        rows = group_report_by_party(rows)

    paged = rows[offset : offset + limit]
    return {
        "report_type": "accounts_payable",
        "report_date": r_date.isoformat(),
        "currency": "INR",
        "filters": {
            "party": party,
            "cost_center": cost_center,
            "payable_account": payable_account,
            "ageing_based_on": ageing_based_on,
            "group_by_supplier": group_by_supplier,
            "in_party_currency": in_party_currency,
        },
        "columns": [
            "Posting Date", "Party Type", "Party", "Payable Account", "Cost Center",
            "Voucher Type", "Voucher No", "Due Date", "Bill No", "Bill Date",
            "Invoiced Amount", "Paid Amount", "Debit Note", "Outstanding Amount",
            "Age (Days)", "0-30", "31-60", "61-90", "91-120", "121-Above", "Currency", "Supplier Group",
        ],
        "data": paged,
        "total_rows": len(rows),
        "summary": {
            "total_invoiced": float(total_invoiced),
            "total_paid": float(total_paid),
            "total_outstanding": float(total_outstanding),
        },
        "ageing_summary": ageing_summary,
    }


def get_accounts_receivable_report(
    db: Session,
    report_date: Optional[date] = None,
    party: Optional[str] = None,
    cost_center: Optional[str] = None,
    receivable_account: Optional[str] = None,
    ageing_based_on: str = "Due Date",
    ageing_range: Optional[str] = None,
    group_by_customer: bool = False,
    in_party_currency: bool = False,
    limit: int = 500,
    offset: int = 0,
) -> Dict[str, Any]:
    r_date = report_date or date.today()
    ranges = parse_ageing_range(ageing_range)

    q = db.query(models.SalesInvoice).filter(
        models.SalesInvoice.date <= r_date,
        models.SalesInvoice.doc_status == "Submitted",
    )
    if party:
        q = q.filter(models.SalesInvoice.customer == party)
    if cost_center:
        q = q.filter(models.SalesInvoice.cost_center == cost_center)
    if receivable_account:
        q = q.filter(models.SalesInvoice.debit_to == receivable_account)

    invoices = q.order_by(models.SalesInvoice.date.asc()).all()
    rows: List[Dict[str, Any]] = []
    ageing_summary = {"not_due": 0.0, "0_30": 0.0, "31_60": 0.0, "61_90": 0.0, "91_120": 0.0, "121_above": 0.0}
    total_invoiced = Decimal("0.00")
    total_paid = Decimal("0.00")
    total_outstanding = Decimal("0.00")

    for inv in invoices:
        outstanding = calculate_sales_invoice_outstanding(db, inv, as_of_date=r_date)
        if outstanding <= Decimal("0.00"):
            continue
        invoiced = _dec(inv.grand_total if in_party_currency else (inv.base_amount or inv.grand_total))
        paid = max(Decimal("0.00"), invoiced - outstanding)
        base_dt = inv.payment_due_date if ageing_based_on == "Due Date" else inv.date
        age_days, buckets = calculate_report_ageing(base_dt or inv.date, r_date, outstanding, ranges)

        for k in ageing_summary:
            ageing_summary[k] = round(ageing_summary[k] + buckets[k], 2)
        total_invoiced += invoiced
        total_paid += paid
        total_outstanding += outstanding

        rows.append({
            "posting_date": inv.date.isoformat() if inv.date else None,
            "party_type": "Customer",
            "party": inv.customer,
            "receivable_account": inv.debit_to or "",
            "cost_center": inv.cost_center or "",
            "voucher_type": "Sales Invoice",
            "voucher_no": inv.series or str(inv.id),
            "due_date": inv.payment_due_date.isoformat() if inv.payment_due_date else None,
            "invoiced_amount": float(invoiced),
            "paid_amount": float(paid),
            "credit_note": float(invoiced) if inv.is_return else 0.0,
            "outstanding_amount": float(outstanding),
            "age_days": age_days,
            "range_0_30": buckets["0_30"],
            "range_31_60": buckets["31_60"],
            "range_61_90": buckets["61_90"],
            "range_91_120": buckets["91_120"],
            "range_121_above": buckets["121_above"],
            "currency": inv.currency if in_party_currency else (inv.base_currency or inv.currency or "INR"),
            "territory": getattr(inv, "territory", None) or "",
            "customer_group": getattr(inv, "customer_group", None) or "",
        })

    if group_by_customer:
        rows = group_report_by_party(rows)

    paged = rows[offset : offset + limit]
    return {
        "report_type": "accounts_receivable",
        "report_date": r_date.isoformat(),
        "currency": "INR",
        "filters": {
            "party": party,
            "cost_center": cost_center,
            "receivable_account": receivable_account,
            "ageing_based_on": ageing_based_on,
            "group_by_customer": group_by_customer,
            "in_party_currency": in_party_currency,
        },
        "columns": [
            "Posting Date", "Party Type", "Party", "Receivable Account", "Cost Center",
            "Voucher Type", "Voucher No", "Due Date", "Invoiced Amount", "Paid Amount",
            "Credit Note", "Outstanding Amount", "Age (Days)",
            "0-30", "31-60", "61-90", "91-120", "121-Above", "Currency",
            "Territory", "Customer Group",
        ],
        "data": paged,
        "total_rows": len(rows),
        "summary": {
            "total_invoiced": float(total_invoiced),
            "total_paid": float(total_paid),
            "total_outstanding": float(total_outstanding),
        },
        "ageing_summary": ageing_summary,
    }
