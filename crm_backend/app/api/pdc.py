import re
from datetime import date, datetime, timedelta, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app import models, schemas
from app.auth import get_current_user
from app.database import get_db
from app.permissions import check_doc_permission
from app.services.gl_service import make_gl_entries
from app.api.activity_log import log_doc_activity

router = APIRouter(prefix="/api/pdc", tags=["PDC Management"])

RECEIVED_TRANSITIONS = {
    "Draft": {"Received", "Cancelled"},
    "Received": {"Deposited", "Cleared", "Bounced", "Cancelled"},
    "Deposited": {"Cleared", "Bounced", "Cancelled"},
    "Cleared": set(),
    "Bounced": set(),
    "Cancelled": set(),
}

ISSUED_TRANSITIONS = {
    "Draft": {"Approved", "Cancelled"},
    "Approved": {"Issued", "Cancelled"},
    "Issued": {"Cleared", "Bounced", "Cancelled"},
    "Cleared": set(),
    "Bounced": set(),
    "Cancelled": set(),
}


def _ensure_pdc_table(db: Session):
    models.PDCEntry.__table__.create(bind=db.get_bind(), checkfirst=True)


def _generate_pdc_number(db: Session, posting_date: date) -> str:
    yr = str(posting_date.year if posting_date else datetime.now().year)
    mo = f"{posting_date.month:02d}" if posting_date else f"{datetime.now().month:02d}"
    count = db.query(models.PDCEntry).count() + 1
    pattern = None
    if hasattr(models, "DocumentNamingSetup"):
        ns = (
            db.query(models.DocumentNamingSetup)
            .filter(models.DocumentNamingSetup.doctype == "PDC Entry")
            .first()
        )
        if ns and getattr(ns, "series_list", None):
            lines = [ln.strip() for ln in str(ns.series_list).splitlines() if ln.strip()]
            if lines:
                pattern = lines[0]
    if pattern:
        res = pattern.replace(".YYYY.", yr).replace(".MM.", mo)
        m = re.search(r"(#+)", res)
        if m:
            res = res.replace(m.group(1), str(count).zfill(len(m.group(1))), 1)
        else:
            res = f"{res}{count:05d}"
        return res.replace(".", "")
    return f"PDC-{yr}-{count:05d}"


def _generate_je_series(db: Session, posting_date: date) -> str:
    yr = str(posting_date.year if posting_date else datetime.now().year)
    cnt = db.query(models.JournalEntryDB).count() + 1
    return f"JOU-{yr}-{cnt:05d}"


def _create_pdc_journal_entry(
    db: Session,
    pdc: models.PDCEntry,
    posting_dt: date,
    debit_account: str,
    credit_account: str,
    debit_party_type: Optional[str],
    debit_party: Optional[str],
    credit_party_type: Optional[str],
    credit_party: Optional[str],
    remark: str,
) -> models.JournalEntryDB:
    series = _generate_je_series(db, posting_dt)
    amt = float(pdc.cheque_amount or 0.0)
    je = models.JournalEntryDB(
        entry_type="Journal Entry",
        series=series,
        company_id=None,
        posting_date=posting_dt,
        reference_number=pdc.cheque_number,
        reference_date=pdc.cheque_date,
        user_remark=remark,
        status="Submitted",
    )
    db.add(je)
    db.flush()

    row_dr = models.JournalEntryAccountDB(
        journal_entry_id=je.id,
        account=debit_account,
        party_type=debit_party_type,
        party=debit_party,
        debit=amt,
        credit=0.0,
    )
    row_cr = models.JournalEntryAccountDB(
        journal_entry_id=je.id,
        account=credit_account,
        party_type=credit_party_type,
        party=credit_party,
        debit=0.0,
        credit=amt,
    )
    db.add(row_dr)
    db.add(row_cr)
    db.flush()

    p_date_str = str(posting_dt)
    make_gl_entries(
        [
            {
                "posting_date": p_date_str,
                "account": debit_account,
                "party_type": debit_party_type,
                "party": debit_party,
                "debit": amt,
                "credit": 0.0,
                "against": credit_account,
                "voucher_type": "Journal Entry",
                "voucher_no": series,
                "company": pdc.company,
                "remarks": remark,
            },
            {
                "posting_date": p_date_str,
                "account": credit_account,
                "party_type": credit_party_type,
                "party": credit_party,
                "debit": 0.0,
                "credit": amt,
                "against": debit_account,
                "voucher_type": "Journal Entry",
                "voucher_no": series,
                "company": pdc.company,
                "remarks": remark,
            },
        ],
        db,
    )
    return je


@router.get("/dashboard")
def get_pdc_dashboard(
    company: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_pdc_table(db)
    check_doc_permission(db, current_user, "PDC Entry", "read")
    q = db.query(models.PDCEntry)
    if company:
        q = q.filter(models.PDCEntry.company == company)
    rows = q.all()

    today = date.today()
    upcoming_end = today + timedelta(days=7)

    active_statuses = {"Draft", "Received", "Deposited", "Approved", "Issued"}

    def _sum(items):
        return round(sum(float(r.cheque_amount or 0.0) for r in items), 2)

    received = [r for r in rows if r.pdc_type == "Received" and r.status != "Cancelled"]
    issued = [r for r in rows if r.pdc_type == "Issued" and r.status != "Cancelled"]
    upcoming = [r for r in rows if r.status in active_statuses and r.cheque_date and today < r.cheque_date <= upcoming_end]
    due_today = [r for r in rows if r.status in active_statuses and r.cheque_date == today]
    overdue = [r for r in rows if r.status in active_statuses and r.cheque_date and r.cheque_date < today]
    cleared = [r for r in rows if r.status == "Cleared"]
    bounced = [r for r in rows if r.status == "Bounced"]
    pending_approvals = [r for r in rows if r.pdc_type == "Issued" and r.status == "Draft"]

    alerts = []
    for r in due_today:
        alerts.append({
            "id": r.id,
            "pdc_number": r.pdc_number,
            "level": "warning",
            "title": f"Due Today: {r.pdc_number} ({r.party})",
            "message": f"{r.pdc_type} cheque #{r.cheque_number} for {r.currency or 'AED'} {r.cheque_amount:,.2f} matures today.",
        })
    for r in overdue:
        alerts.append({
            "id": r.id,
            "pdc_number": r.pdc_number,
            "level": "danger",
            "title": f"Overdue: {r.pdc_number} ({r.party})",
            "message": f"{r.pdc_type} cheque #{r.cheque_number} matured on {r.cheque_date} and is still {r.status}.",
        })
    for r in bounced[:10]:
        alerts.append({
            "id": r.id,
            "pdc_number": r.pdc_number,
            "level": "danger",
            "title": f"Bounced: {r.pdc_number} ({r.party})",
            "message": r.bounce_reason or f"Cheque #{r.cheque_number} bounced on {r.bounce_date or r.cheque_date}.",
        })

    return {
        "total_received": _sum(received),
        "received_count": len(received),
        "total_issued": _sum(issued),
        "issued_count": len(issued),
        "upcoming_amount": _sum(upcoming),
        "upcoming_count": len(upcoming),
        "due_today_amount": _sum(due_today),
        "due_today_count": len(due_today),
        "overdue_amount": _sum(overdue),
        "overdue_count": len(overdue),
        "cleared_amount": _sum(cleared),
        "cleared_count": len(cleared),
        "bounced_amount": _sum(bounced),
        "bounced_count": len(bounced),
        "pending_approvals_amount": _sum(pending_approvals),
        "pending_approvals_count": len(pending_approvals),
        "alerts": alerts,
    }


@router.get("/", response_model=List[schemas.PDCEntryResponse])
def list_pdc_entries(
    pdc_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    company: Optional[str] = Query(None),
    party_type: Optional[str] = Query(None),
    party: Optional[str] = Query(None),
    bank_name: Optional[str] = Query(None),
    from_date: Optional[date] = Query(None),
    to_date: Optional[date] = Query(None),
    min_amount: Optional[float] = Query(None),
    max_amount: Optional[float] = Query(None),
    report_type: Optional[str] = Query(None),  # register | upcoming | overdue | cleared | bounced | outstanding
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(200, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_pdc_table(db)
    check_doc_permission(db, current_user, "PDC Entry", "read")
    q = db.query(models.PDCEntry)

    if pdc_type:
        q = q.filter(models.PDCEntry.pdc_type == pdc_type)
    if status:
        q = q.filter(models.PDCEntry.status == status)
    if company:
        q = q.filter(models.PDCEntry.company == company)
    if party_type:
        q = q.filter(models.PDCEntry.party_type == party_type)
    if party:
        q = q.filter(models.PDCEntry.party.ilike(f"%{party}%"))
    if bank_name:
        q = q.filter(models.PDCEntry.bank_name.ilike(f"%{bank_name}%"))
    if from_date:
        q = q.filter(models.PDCEntry.cheque_date >= from_date)
    if to_date:
        q = q.filter(models.PDCEntry.cheque_date <= to_date)
    if min_amount is not None:
        q = q.filter(models.PDCEntry.cheque_amount >= min_amount)
    if max_amount is not None:
        q = q.filter(models.PDCEntry.cheque_amount <= max_amount)

    today = date.today()
    if report_type == "upcoming":
        q = q.filter(
            models.PDCEntry.status.in_(["Draft", "Received", "Deposited", "Approved", "Issued"]),
            models.PDCEntry.cheque_date >= today,
            models.PDCEntry.cheque_date <= today + timedelta(days=30),
        )
    elif report_type == "overdue":
        q = q.filter(
            models.PDCEntry.status.in_(["Draft", "Received", "Deposited", "Approved", "Issued"]),
            models.PDCEntry.cheque_date < today,
        )
    elif report_type == "cleared":
        q = q.filter(models.PDCEntry.status == "Cleared")
    elif report_type == "bounced":
        q = q.filter(models.PDCEntry.status == "Bounced")
    elif report_type == "outstanding":
        q = q.filter(models.PDCEntry.status.in_(["Draft", "Received", "Deposited", "Approved", "Issued"]))

    if search:
        s = search.strip()
        q = q.filter(
            or_(
                models.PDCEntry.pdc_number.ilike(f"%{s}%"),
                models.PDCEntry.cheque_number.ilike(f"%{s}%"),
                models.PDCEntry.party.ilike(f"%{s}%"),
                models.PDCEntry.bank_name.ilike(f"%{s}%"),
                models.PDCEntry.reference_name.ilike(f"%{s}%"),
            )
        )

    return q.order_by(models.PDCEntry.id.desc()).offset(skip).limit(limit).all()


@router.get("/{pdc_id}", response_model=schemas.PDCEntryResponse)
def get_pdc_entry(
    pdc_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_pdc_table(db)
    check_doc_permission(db, current_user, "PDC Entry", "read")
    pdc = db.query(models.PDCEntry).filter(models.PDCEntry.id == pdc_id).first()
    if not pdc:
        raise HTTPException(status_code=404, detail="PDC Entry not found")
    return pdc


@router.post("/", response_model=schemas.PDCEntryResponse, status_code=201)
def create_pdc_entry(
    payload: schemas.PDCEntryCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_pdc_table(db)
    check_doc_permission(db, current_user, "PDC Entry", "create")

    if payload.pdc_type not in ("Received", "Issued"):
        raise HTTPException(status_code=400, detail="pdc_type must be 'Received' or 'Issued'")
    if float(payload.cheque_amount or 0) <= 0:
        raise HTTPException(status_code=400, detail="Cheque amount must be greater than 0")

    # Duplicate cheque check
    dup_q = db.query(models.PDCEntry).filter(
        models.PDCEntry.cheque_number == payload.cheque_number.strip(),
        models.PDCEntry.status != "Cancelled",
    )
    if payload.company:
        dup_q = dup_q.filter(models.PDCEntry.company == payload.company)
    if payload.bank_name:
        dup_q = dup_q.filter(models.PDCEntry.bank_name == payload.bank_name)
    if dup_q.first():
        raise HTTPException(
            status_code=400,
            detail=f"Duplicate cheque number '{payload.cheque_number}' already exists for this company/bank.",
        )

    pdc_number = _generate_pdc_number(db, payload.posting_date)
    user_email = current_user.get("email") or current_user.get("sub") or "User"

    default_pdc_acc = "PDC Receivable" if payload.pdc_type == "Received" else "PDC Payable"
    default_party_acc = "Accounts Receivable" if payload.party_type == "Customer" else "Accounts Payable"

    pdc = models.PDCEntry(
        pdc_number=pdc_number,
        pdc_type=payload.pdc_type,
        company=payload.company,
        posting_date=payload.posting_date,
        cheque_date=payload.cheque_date,
        status="Draft",
        currency=payload.currency or "AED",
        party_type=payload.party_type,
        party=payload.party,
        party_name=payload.party_name or payload.party,
        reference_doctype=payload.reference_doctype,
        reference_name=payload.reference_name,
        cheque_number=payload.cheque_number.strip(),
        bank_name=payload.bank_name,
        bank_account=payload.bank_account,
        cheque_amount=float(payload.cheque_amount),
        attachment=payload.attachment,
        remarks=payload.remarks,
        pdc_account=payload.pdc_account or default_pdc_acc,
        bank_ledger_account=payload.bank_ledger_account or payload.bank_account or "Bank",
        party_account=payload.party_account or default_party_acc,
        accounting_status="Pending",
        payment_reference=payload.payment_reference,
        created_by=user_email,
    )
    db.add(pdc)
    db.commit()
    db.refresh(pdc)

    log_doc_activity(
        db=db,
        doctype="PDC Entry",
        doc_id=str(pdc.id),
        action="Created",
        details=f"Registered {pdc.pdc_type} PDC {pdc.pdc_number} (Cheque #{pdc.cheque_number}, Amount: {pdc.currency} {pdc.cheque_amount:,.2f})",
        created_by=user_email,
    )
    db.commit()
    return pdc


@router.put("/{pdc_id}", response_model=schemas.PDCEntryResponse)
def update_pdc_entry(
    pdc_id: int,
    payload: schemas.PDCEntryUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_pdc_table(db)
    pdc = db.query(models.PDCEntry).filter(models.PDCEntry.id == pdc_id).first()
    if not pdc:
        raise HTTPException(status_code=404, detail="PDC Entry not found")
    check_doc_permission(db, current_user, "PDC Entry", "write", record=pdc)

    if pdc.status != "Draft":
        raise HTTPException(status_code=400, detail="Only Draft PDC Entries can be edited directly. Use status transitions instead.")

    updates = payload.model_dump(exclude_unset=True)
    for k, v in updates.items():
        setattr(pdc, k, v)

    db.commit()
    db.refresh(pdc)
    return pdc


@router.post("/{pdc_id}/transition", response_model=schemas.PDCEntryResponse)
def transition_pdc_status(
    pdc_id: int,
    payload: schemas.PDCStatusTransition,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_pdc_table(db)
    pdc = db.query(models.PDCEntry).filter(models.PDCEntry.id == pdc_id).first()
    if not pdc:
        raise HTTPException(status_code=404, detail="PDC Entry not found")
    check_doc_permission(db, current_user, "PDC Entry", "write", record=pdc)

    target = payload.target_status
    allowed_map = RECEIVED_TRANSITIONS if pdc.pdc_type == "Received" else ISSUED_TRANSITIONS
    allowed_next = allowed_map.get(pdc.status, set())
    if target not in allowed_next:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot transition {pdc.pdc_type} PDC from '{pdc.status}' to '{target}'.",
        )

    user_email = current_user.get("email") or current_user.get("sub") or "User"
    old_status = pdc.status
    pdc_acc = pdc.pdc_account or ("PDC Receivable" if pdc.pdc_type == "Received" else "PDC Payable")
    party_acc = pdc.party_account or ("Accounts Receivable" if pdc.party_type == "Customer" else "Accounts Payable")
    bank_acc = pdc.bank_ledger_account or pdc.bank_account or "Bank"

    je_note = ""

    # 1. Recognition JE on Received / Deposited (for Received) or Approved / Issued (for Issued)
    if target in ("Received", "Deposited", "Approved", "Issued") and not pdc.journal_entry_id:
        if pdc.pdc_type == "Received":
            je = _create_pdc_journal_entry(
                db=db,
                pdc=pdc,
                posting_dt=pdc.posting_date,
                debit_account=pdc_acc,
                credit_account=party_acc,
                debit_party_type=None,
                debit_party=None,
                credit_party_type=pdc.party_type,
                credit_party=pdc.party,
                remark=f"PDC Recognition for {pdc.pdc_number} (Cheque #{pdc.cheque_number})",
            )
        else:
            je = _create_pdc_journal_entry(
                db=db,
                pdc=pdc,
                posting_dt=pdc.posting_date,
                debit_account=party_acc,
                credit_account=pdc_acc,
                debit_party_type=pdc.party_type,
                debit_party=pdc.party,
                credit_party_type=None,
                credit_party=None,
                remark=f"PDC Issued Recognition for {pdc.pdc_number} (Cheque #{pdc.cheque_number})",
            )
        pdc.journal_entry_id = je.id
        pdc.journal_entry_no = je.series
        pdc.accounting_status = "Posted"
        je_note = f" · JE: {je.series}"

    if target == "Approved":
        pdc.approved_by = user_email
        pdc.approved_at = datetime.now(timezone.utc)

    # 2. Clearance JE
    if target == "Cleared" and not pdc.clearance_journal_entry_id:
        if pdc.pdc_type == "Received":
            je = _create_pdc_journal_entry(
                db=db,
                pdc=pdc,
                posting_dt=pdc.cheque_date or date.today(),
                debit_account=bank_acc,
                credit_account=pdc_acc,
                debit_party_type=None,
                debit_party=None,
                credit_party_type=None,
                credit_party=None,
                remark=f"PDC Cleared for {pdc.pdc_number} (Cheque #{pdc.cheque_number})",
            )
        else:
            je = _create_pdc_journal_entry(
                db=db,
                pdc=pdc,
                posting_dt=pdc.cheque_date or date.today(),
                debit_account=pdc_acc,
                credit_account=bank_acc,
                debit_party_type=None,
                debit_party=None,
                credit_party_type=None,
                credit_party=None,
                remark=f"PDC Issued Cleared for {pdc.pdc_number} (Cheque #{pdc.cheque_number})",
            )
        pdc.clearance_journal_entry_id = je.id
        pdc.clearance_journal_entry_no = je.series
        pdc.accounting_status = "Cleared"
        je_note = f" · Clearance JE: {je.series}"

    # 3. Bounced / Cancelled reversal JE
    if target == "Bounced":
        if not payload.bounce_date:
            raise HTTPException(status_code=400, detail="bounce_date is required when marking a cheque as Bounced.")
        pdc.bounce_date = payload.bounce_date
        pdc.bounce_reason = payload.reason or "Cheque bounced"
        if pdc.journal_entry_id and not pdc.reversal_journal_entry_id:
            if pdc.pdc_type == "Received":
                je = _create_pdc_journal_entry(
                    db=db,
                    pdc=pdc,
                    posting_dt=payload.bounce_date,
                    debit_account=party_acc,
                    credit_account=pdc_acc,
                    debit_party_type=pdc.party_type,
                    debit_party=pdc.party,
                    credit_party_type=None,
                    credit_party=None,
                    remark=f"PDC Bounced Reversal for {pdc.pdc_number}: {pdc.bounce_reason}",
                )
            else:
                je = _create_pdc_journal_entry(
                    db=db,
                    pdc=pdc,
                    posting_dt=payload.bounce_date,
                    debit_account=pdc_acc,
                    credit_account=party_acc,
                    debit_party_type=None,
                    debit_party=None,
                    credit_party_type=pdc.party_type,
                    credit_party=pdc.party,
                    remark=f"PDC Issued Bounced Reversal for {pdc.pdc_number}: {pdc.bounce_reason}",
                )
            pdc.reversal_journal_entry_id = je.id
            pdc.reversal_journal_entry_no = je.series
            pdc.accounting_status = "Reversed"
            je_note = f" · Reversal JE: {je.series}"

    if target == "Cancelled":
        pdc.cancel_reason = payload.reason or "Cancelled"
        if pdc.journal_entry_id and not pdc.reversal_journal_entry_id:
            if pdc.pdc_type == "Received":
                je = _create_pdc_journal_entry(
                    db=db,
                    pdc=pdc,
                    posting_dt=date.today(),
                    debit_account=party_acc,
                    credit_account=pdc_acc,
                    debit_party_type=pdc.party_type,
                    debit_party=pdc.party,
                    credit_party_type=None,
                    credit_party=None,
                    remark=f"PDC Cancelled Reversal for {pdc.pdc_number}: {pdc.cancel_reason}",
                )
            else:
                je = _create_pdc_journal_entry(
                    db=db,
                    pdc=pdc,
                    posting_dt=date.today(),
                    debit_account=pdc_acc,
                    credit_account=party_acc,
                    debit_party_type=None,
                    debit_party=None,
                    credit_party_type=pdc.party_type,
                    credit_party=pdc.party,
                    remark=f"PDC Issued Cancelled Reversal for {pdc.pdc_number}: {pdc.cancel_reason}",
                )
            pdc.reversal_journal_entry_id = je.id
            pdc.reversal_journal_entry_no = je.series
            pdc.accounting_status = "Reversed"
            je_note = f" · Reversal JE: {je.series}"

    pdc.status = target
    db.commit()
    db.refresh(pdc)

    reason_note = f" · Reason: {payload.reason}" if payload.reason else ""
    log_doc_activity(
        db=db,
        doctype="PDC Entry",
        doc_id=str(pdc.id),
        action=target,
        details=f"Status: '{old_status}' → '{target}'{je_note}{reason_note}",
        created_by=user_email,
    )
    db.commit()
    return pdc


@router.delete("/{pdc_id}", status_code=204)
def delete_pdc_entry(
    pdc_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_pdc_table(db)
    pdc = db.query(models.PDCEntry).filter(models.PDCEntry.id == pdc_id).first()
    if not pdc:
        raise HTTPException(status_code=404, detail="PDC Entry not found")
    check_doc_permission(db, current_user, "PDC Entry", "delete", record=pdc)

    if pdc.status != "Draft" or pdc.journal_entry_id is not None:
        raise HTTPException(
            status_code=400,
            detail="Financially processed or non-Draft PDC Entries cannot be deleted. Use Cancel or Bounce instead.",
        )

    db.delete(pdc)
    db.commit()