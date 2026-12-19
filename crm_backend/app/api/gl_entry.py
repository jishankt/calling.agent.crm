import re
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.auth import get_current_user
from app.permissions import check_doc_permission

router = APIRouter(prefix="/gl-entries", tags=["GL Entry"])


def _format_gl_id(entry_id: int, posting_date: Optional[str], db: Optional[Session] = None) -> str:
    yr = (posting_date or "2026")[:4]
    mo = (posting_date or "2026-01")[5:7] if posting_date and len(posting_date) >= 7 else "01"
    pattern = None
    if db is not None and hasattr(models, "DocumentNamingSetup"):
        ns = db.query(models.DocumentNamingSetup).filter(models.DocumentNamingSetup.doctype == "GL Entry").first()
        if ns and getattr(ns, "series_list", None):
            lines = [ln.strip() for ln in str(ns.series_list).splitlines() if ln.strip()]
            if lines:
                pattern = lines[0]
    if pattern:
        res = pattern.replace(".YYYY.", yr).replace(".MM.", mo)
        m = re.search(r"(#+)", res)
        if m:
            res = res.replace(m.group(1), str(entry_id).zfill(len(m.group(1))), 1)
        else:
            res = f"{res}{entry_id:05d}"
        return res.replace(".", "")
    return f"ACC-GLE-{yr}-{entry_id:05d}"


def _serialize(row: models.GLEntry, db: Optional[Session] = None) -> dict:
    return {
        "id": row.id,
        "name": _format_gl_id(row.id, row.posting_date, db),
        "posting_date": row.posting_date,
        "account": row.account,
        "party_type": row.party_type,
        "party": row.party,
        "debit": row.debit or 0.0,
        "credit": row.credit or 0.0,
        "against": row.against,
        "voucher_type": row.voucher_type,
        "voucher_no": row.voucher_no,
        "voucher_subtype": row.voucher_subtype,
        "against_voucher_type": row.against_voucher_type,
        "against_voucher": row.against_voucher,
        "cost_center": row.cost_center,
        "project": row.project,
        "company": row.company,
        "remarks": row.remarks,
        "is_opening": row.is_opening,
        "is_cancelled": row.is_cancelled,
        "creation": row.creation.isoformat() if row.creation else None,
    }


def _backfill_gl_entries(db: Session):
    from app.services.gl_service import make_gl_entries

    # 1. Submitted Sales Invoices
    for inv in db.query(models.SalesInvoice).filter(models.SalesInvoice.doc_status == "Submitted").all():
        amt = float(getattr(inv, "grand_total", None) or 0.0)
        if amt <= 0:
            continue
        vno = inv.series or str(inv.id)
        p_date = str(inv.date or "")
        debit_acc = getattr(inv, "debit_to", None) or "Accounts Receivable"
        income_acc = getattr(inv, "income_account", None) or "Sales"
        make_gl_entries([
            {"posting_date": p_date, "account": debit_acc, "party_type": "Customer", "party": inv.customer, "debit": amt, "credit": 0.0, "against": income_acc, "voucher_type": "Sales Invoice", "voucher_no": vno, "cost_center": getattr(inv, "cost_center", None), "project": getattr(inv, "project", None), "company": getattr(inv, "company", None)},
            {"posting_date": p_date, "account": income_acc, "debit": 0.0, "credit": amt, "against": inv.customer or debit_acc, "voucher_type": "Sales Invoice", "voucher_no": vno, "cost_center": getattr(inv, "cost_center", None), "project": getattr(inv, "project", None), "company": getattr(inv, "company", None)},
        ], db)

    # 2. Submitted Purchase Invoices
    for pinv in db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.status == "Submitted").all():
        amt = float(getattr(pinv, "grand_total", None) or getattr(pinv, "total", None) or 0.0)
        if amt <= 0:
            continue
        vno = pinv.series or str(pinv.id)
        p_date = str(getattr(pinv, "date", "") or "")
        exp_acc = getattr(pinv, "expense_account", None) or "Expenses"
        pay_acc = getattr(pinv, "credit_to", None) or "Accounts Payable"
        make_gl_entries([
            {"posting_date": p_date, "account": exp_acc, "debit": amt, "credit": 0.0, "against": getattr(pinv, "supplier", None) or pay_acc, "voucher_type": "Purchase Invoice", "voucher_no": vno, "cost_center": getattr(pinv, "cost_center", None), "project": getattr(pinv, "project", None), "company": getattr(pinv, "company", None)},
            {"posting_date": p_date, "account": pay_acc, "party_type": "Supplier", "party": getattr(pinv, "supplier", None), "debit": 0.0, "credit": amt, "against": exp_acc, "voucher_type": "Purchase Invoice", "voucher_no": vno, "cost_center": getattr(pinv, "cost_center", None), "project": getattr(pinv, "project", None), "company": getattr(pinv, "company", None)},
        ], db)

    # 3. Submitted Payment Entries
    for pe in db.query(models.PaymentEntry).filter(models.PaymentEntry.docstatus.in_(["Submitted", 1, "1"])).all():
        amt = float(getattr(pe, "paid_amount", None) or getattr(pe, "received_amount", None) or 0.0)
        if amt <= 0:
            continue
        vno = getattr(pe, "naming_series", None) or str(pe.id)
        p_date = str(getattr(pe, "posting_date", "") or "")
        paid_from = getattr(pe, "paid_from", None) or "Accounts Receivable"
        paid_to = getattr(pe, "paid_to", None) or "Cash"
        ptype = (getattr(pe, "payment_type", None) or "Receive").lower()
        make_gl_entries([
            {"posting_date": p_date, "account": paid_to, "party_type": pe.party_type if ptype != "receive" else None, "party": pe.party if ptype != "receive" else None, "debit": amt, "credit": 0.0, "against": paid_from, "voucher_type": "Payment Entry", "voucher_no": vno, "company": getattr(pe, "company", None)},
            {"posting_date": p_date, "account": paid_from, "party_type": pe.party_type if ptype == "receive" else None, "party": pe.party if ptype == "receive" else None, "debit": 0.0, "credit": amt, "against": paid_to, "voucher_type": "Payment Entry", "voucher_no": vno, "company": getattr(pe, "company", None)},
        ], db)

    # 4. Submitted Journal Entries
    for je in db.query(models.JournalEntryDB).filter(models.JournalEntryDB.status.in_(["Submitted", "1"])).all():
        vno = getattr(je, "series", None) or str(je.id)
        p_date = str(getattr(je, "posting_date", "") or "")
        gl_map = [
            {"posting_date": p_date, "account": acc.account, "party_type": getattr(acc, "party_type", None), "party": getattr(acc, "party", None), "debit": float(getattr(acc, "debit", 0.0) or 0.0), "credit": float(getattr(acc, "credit", 0.0) or 0.0), "voucher_type": "Journal Entry", "voucher_no": vno, "cost_center": getattr(acc, "cost_center", None), "project": getattr(acc, "project", None), "company": getattr(je, "company", None)}
            for acc in je.accounts
        ]
        if gl_map:
            try:
                make_gl_entries(gl_map, db)
            except ValueError:
                pass


@router.get("")
def list_gl_entries(
    search: Optional[str] = Query(None),
    account: Optional[str] = Query(None),
    party: Optional[str] = Query(None),
    voucher_no: Optional[str] = Query(None),
    cost_center: Optional[str] = Query(None),
    company: Optional[str] = Query(None),
    posting_date: Optional[str] = Query(None),
    include_cancelled: bool = Query(False),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "GLEntry", "read")
    if db.query(models.GLEntry).count() == 0:
        _backfill_gl_entries(db)

    q = db.query(models.GLEntry)
    if not include_cancelled:
        q = q.filter(models.GLEntry.is_cancelled == 0)
    if account:
        q = q.filter(models.GLEntry.account.ilike(f"%{account}%"))
    if party:
        q = q.filter(models.GLEntry.party.ilike(f"%{party}%"))
    if voucher_no:
        q = q.filter(models.GLEntry.voucher_no.ilike(f"%{voucher_no}%"))
    if cost_center:
        q = q.filter(models.GLEntry.cost_center.ilike(f"%{cost_center}%"))
    if company:
        q = q.filter(models.GLEntry.company == company)
    if posting_date:
        q = q.filter(models.GLEntry.posting_date == posting_date)
    if search:
        s = search.strip()
        m_id = re.search(r"(?:^|-)0*(\d+)$", s)
        if s.isdigit():
            q = q.filter(models.GLEntry.id == int(s))
        elif m_id:
            q = q.filter(
                (models.GLEntry.id == int(m_id.group(1)))
                | (models.GLEntry.account.ilike(f"%{s}%"))
                | (models.GLEntry.voucher_no.ilike(f"%{s}%"))
                | (models.GLEntry.party.ilike(f"%{s}%"))
            )
        else:
            q = q.filter(
                (models.GLEntry.account.ilike(f"%{s}%"))
                | (models.GLEntry.voucher_no.ilike(f"%{s}%"))
                | (models.GLEntry.party.ilike(f"%{s}%"))
            )

    total = q.count()
    rows = q.order_by(models.GLEntry.id.desc()).offset(skip).limit(limit).all()
    return {
        "total": total,
        "items": [_serialize(r, db) for r in rows],
    }


@router.get("/{entry_id}")
def get_gl_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    row = db.query(models.GLEntry).filter(models.GLEntry.id == entry_id).first()
    if not row:
        check_doc_permission(db, current_user, "GLEntry", "read")
        raise HTTPException(status_code=404, detail="GL Entry not found")
    check_doc_permission(db, current_user, "GLEntry", "read", record=row)
    return _serialize(row, db)