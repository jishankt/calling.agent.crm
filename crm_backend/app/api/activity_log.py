from typing import Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import Column, Integer, String, Text, DateTime, select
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


def _get_doc_created_at(db: Session, target_norm: str, doc_id: str) -> Optional[str]:
    for table in Base.metadata.tables.values():
        if _norm_doctype(table.name) != target_norm:
            continue
        if "id" not in table.c or "created_at" not in table.c:
            continue
        try:
            id_col = table.c.id
            lookup_val = int(doc_id) if getattr(id_col.type, "python_type", None) is int else str(doc_id)
            val = db.execute(select(table.c.created_at).where(id_col == lookup_val).limit(1)).scalar()
            if val is not None:
                return (val.isoformat() + "Z") if getattr(val, "tzinfo", None) is None else val.isoformat()
        except Exception:
            continue
    return None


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
    items = [
        {
            "id": r.id,
            "doctype": r.doctype,
            "doc_id": r.doc_id,
            "action": r.action,
            "details": r.details,
            "created_by": r.created_by,
            "created_at": (r.created_at.isoformat() + "Z") if r.created_at and r.created_at.tzinfo is None else (r.created_at.isoformat() if r.created_at else None),
            "_sort_ts": (r.created_at.replace(tzinfo=timezone.utc).timestamp() if r.created_at.tzinfo is None else r.created_at.timestamp()) if r.created_at else 0.0,
        }
        for r in rows
    ]

    try:
        from app.models import ActivityLog as ModelActivityLog
        model_rows = (
            db.query(ModelActivityLog)
            .filter(ModelActivityLog.entity_id == str(doc_id))
            .order_by(ModelActivityLog.id.desc())
            .limit(limit * 3)
            .all()
        )
        for mr in model_rows:
            if _norm_doctype(mr.entity_type) != target_norm:
                continue
            items.append({
                "id": f"m-{mr.id}",
                "doctype": mr.entity_type,
                "doc_id": mr.entity_id,
                "action": mr.action,
                "details": mr.description,
                "created_by": mr.user_email,
                "created_at": mr.created_at.isoformat() if mr.created_at else None,
                "_sort_ts": mr.created_at.timestamp() if mr.created_at else 0.0,
            })
    except Exception:
        pass

    items.sort(key=lambda x: x.get("_sort_ts", 0.0), reverse=True)
    for it in items:
        it.pop("_sort_ts", None)

    doc_created_at = _get_doc_created_at(db, target_norm, str(doc_id))
    return {
        "doc_created_at": doc_created_at,
        "items": items[:limit],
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