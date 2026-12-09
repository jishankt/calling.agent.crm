from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.orm import Session
from app.database import Base, get_db
from app.auth import get_current_user

router = APIRouter(prefix="/activity-logs", tags=["Activity Logs"])


class ActivityLog(Base):
    __tablename__ = "doc_activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    doctype = Column(String(100), index=True, nullable=False)
    doc_id = Column(String(100), index=True, nullable=False)
    action = Column(String(50), nullable=False, default="Commented")
    details = Column(Text, nullable=True)
    created_by = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class ActivityLogCreate(BaseModel):
    doctype: str
    doc_id: str
    action: str = "Commented"
    details: Optional[str] = None


def _ensure_table(db: Session):
    ActivityLog.__table__.create(bind=db.get_bind(), checkfirst=True)


def log_doc_activity(
    db: Session,
    doctype: str,
    doc_id: str,
    action: str,
    details: Optional[str] = None,
    created_by: Optional[str] = None,
):
    _ensure_table(db)
    row = ActivityLog(
        doctype=doctype,
        doc_id=str(doc_id),
        action=action,
        details=details,
        created_by=created_by or "System",
    )
    db.add(row)
    return row


def _norm_doctype(dt: str) -> str:
    s = (dt or "").strip().lower().replace("-", "").replace("_", "").replace(" ", "")
    if s.endswith("ies") and len(s) > 3:
        s = s[:-3] + "y"
    elif s.endswith("s") and len(s) > 3:
        s = s[:-1]
    return s


@router.get("")
def list_activity_logs(
    doctype: str = Query(...),
    doc_id: str = Query(...),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_table(db)
    target_norm = _norm_doctype(doctype)
    all_rows = (
        db.query(ActivityLog)
        .filter(ActivityLog.doc_id == str(doc_id))
        .order_by(ActivityLog.id.desc())
        .limit(limit * 3)
        .all()
    )
    rows = [r for r in all_rows if _norm_doctype(r.doctype) == target_norm][:limit]
    return {
        "items": [
            {
                "id": r.id,
                "doctype": r.doctype,
                "doc_id": r.doc_id,
                "action": r.action,
                "details": r.details,
                "created_by": r.created_by,
                "created_at": (r.created_at.isoformat() + "Z") if r.created_at and r.created_at.tzinfo is None else (r.created_at.isoformat() if r.created_at else None),
            }
            for r in rows
        ]
    }


@router.get("/all")
def list_all_employee_activity_logs(
    date: Optional[str] = Query(None),
    created_by: Optional[str] = Query(None),
    doctype: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    limit: int = Query(200, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    from datetime import datetime as dt, timedelta

    _ensure_table(db)
    query = db.query(ActivityLog)

    if created_by and created_by != "All":
        query = query.filter(ActivityLog.created_by == created_by)
    if doctype and doctype != "All":
        query = query.filter(ActivityLog.doctype == doctype)
    if action and action != "All":
        query = query.filter(ActivityLog.action == action)
    if date:
        try:
            start_dt = dt.strptime(date, "%Y-%m-%d")
            end_dt = start_dt + timedelta(days=1)
            query = query.filter(ActivityLog.created_at >= start_dt, ActivityLog.created_at < end_dt)
        except ValueError:
            pass

    rows = query.order_by(ActivityLog.id.desc()).limit(limit).all()
    employees = sorted({r[0] for r in db.query(ActivityLog.created_by).distinct().all() if r[0]})
    doctypes = sorted({r[0] for r in db.query(ActivityLog.doctype).distinct().all() if r[0]})

    return {
        "items": [
            {
                "id": r.id,
                "doctype": r.doctype,
                "doc_id": r.doc_id,
                "action": r.action,
                "details": r.details,
                "created_by": r.created_by,
                "created_at": (r.created_at.isoformat() + "Z") if r.created_at and r.created_at.tzinfo is None else (r.created_at.isoformat() if r.created_at else None),
            }
            for r in rows
        ],
        "employees": employees,
        "doctypes": doctypes,
    }


@router.post("")
def create_activity_log(
    payload: ActivityLogCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_table(db)
    user_label = current_user.get("email") or current_user.get("sub") or "User"
    row = ActivityLog(
        doctype=payload.doctype,
        doc_id=str(payload.doc_id),
        action=payload.action,
        details=payload.details,
        created_by=user_label,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {
        "id": row.id,
        "doctype": row.doctype,
        "doc_id": row.doc_id,
        "action": row.action,
        "details": row.details,
        "created_by": row.created_by,
        "created_at": (row.created_at.isoformat() + "Z") if row.created_at and row.created_at.tzinfo is None else (row.created_at.isoformat() if row.created_at else None),
    }