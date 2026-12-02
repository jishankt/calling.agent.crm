from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app import models

router = APIRouter(prefix="/gl-entries", tags=["GL Entry"])


def _format_gl_id(entry_id: int, posting_date: Optional[str]) -> str:
    yr = (posting_date or "2026")[:4]
    return f"ACC-GLE-{yr}-{entry_id:05d}"


def _serialize(row: models.GLEntry) -> dict:
    return {
        "id": row.id,
        "name": _format_gl_id(row.id, row.posting_date),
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
):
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
        if s.isdigit():
            q = q.filter(models.GLEntry.id == int(s))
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
        "items": [_serialize(r) for r in rows],
    }


@router.get("/{entry_id}")
def get_gl_entry(entry_id: int, db: Session = Depends(get_db)):
    row = db.query(models.GLEntry).filter(models.GLEntry.id == entry_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="GL Entry not found")
    return _serialize(row)
