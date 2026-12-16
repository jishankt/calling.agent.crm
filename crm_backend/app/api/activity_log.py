from typing import Optional
import re
from contextvars import ContextVar
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import Column, Integer, String, Text, DateTime, select, event, inspect
from sqlalchemy.orm import Session
from app.database import Base, get_db, SessionLocal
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
    return {
        "purchasetaxestemplate": "purchasetaxesandchargestemplate",
        "salestaxestemplate": "salestaxesandchargestemplate",
    }.get(s, s)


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


def _authorize_project_activity(db: Session, current_user: dict, target_norm: str, doc_id: str, action: str):
    if target_norm != "project":
        return
    from app.models import DBProject
    from app.permissions import check_doc_permission
    s_id = str(doc_id).strip()
    proj = (
        db.query(DBProject).filter(DBProject.id == int(s_id)).first()
        if s_id.isdigit()
        else db.query(DBProject).filter(DBProject.project_name == s_id).first()
    )
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    check_doc_permission(db, current_user, "Project", action, record=proj)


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
    _authorize_project_activity(db, current_user, target_norm, str(doc_id), "read")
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
            mr_ts = (
                (mr.created_at.replace(tzinfo=timezone.utc).timestamp() if mr.created_at.tzinfo is None else mr.created_at.timestamp())
                if mr.created_at else 0.0
            )
            if (mr.action or "").strip().upper() == "UPDATE" and any(
                abs(it.get("_sort_ts", 0.0) - mr_ts) <= 5.0 for it in items
            ):
                continue
            items.append({
                "id": f"m-{mr.id}",
                "doctype": mr.entity_type,
                "doc_id": mr.entity_id,
                "action": mr.action,
                "details": mr.description,
                "created_by": mr.user_email,
                "created_at": mr.created_at.isoformat() if mr.created_at else None,
                "_sort_ts": mr_ts,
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
    _authorize_project_activity(db, current_user, _norm_doctype(payload.doctype), str(payload.doc_id), "write")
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


_ACTIVITY_SKIP_TABLES = {
    "doc_activity_logs",
    "activity_logs",
    "universal_notifications",
    "notification_reads",
    "column_preferences",
    "form_layouts",
    "alembic_version",
}
_ACTIVITY_SKIP_ATTRS = {
    "updated_at",
    "created_at",
    "modified",
    "modified_by",
    "password",
    "hashed_password",
}
_ENSURED_ACTIVITY_SCHEMAS = set()
_CURRENT_ACTIVITY_USER: ContextVar[Optional[str]] = ContextVar("_CURRENT_ACTIVITY_USER", default=None)

_LINK_FIELD_TABLE_MAP = {
    "account": "accounts",
    "account_id": "accounts",
    "default_account": "accounts",
    "parent_account": "accounts",
    "warehouse_type": "warehouse_types",
    "warehouse": "warehouses",
    "parent_warehouse": "warehouses",
    "default_in_transit_warehouse": "warehouses",
    "company": "companies",
    "company_id": "companies",
    "cost_center": "cost_centers_new",
    "payroll_cost_center": "cost_centers_new",
    "department": "departments",
    "parent_department": "departments",
    "customer": "customers",
    "customer_id": "customers",
    "supplier": "suppliers",
    "supplier_id": "suppliers",
    "project": "projects",
    "project_id": "projects",
}

_DISPLAY_COL_CANDIDATES = (
    "account_name",
    "warehouse_type_name",
    "warehouse_name",
    "company_name",
    "costCenterName",
    "cost_center_name",
    "department_name",
    "customer_name",
    "supplier_name",
    "project_name",
    "price_list_name",
    "mode_name",
    "item_name",
    "full_name",
    "name",
    "title",
    "email",
)


_UUID_OR_INT_RE = re.compile(r"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}|\d+)$")
_CHILD_TABLE_SUFFIXES = (
    "_items",
    "_approvers",
    "_rows",
    "_conditions",
    "_countries",
    "_targets",
    "_details",
    "_users",
    "_charges",
    "_operations",
    "_scrap_items",
    "_purchase_receipts",
    "_accounts",
)


def _looks_like_id(val) -> bool:
    if isinstance(val, int) and not isinstance(val, bool):
        return True
    return bool(isinstance(val, str) and _UUID_OR_INT_RE.match(val.strip()))


def _infer_target_table(attr_key: str):
    """Infer target SQLAlchemy Table from an un-keyed link column name."""
    if attr_key in _LINK_FIELD_TABLE_MAP:
        return Base.metadata.tables.get(_LINK_FIELD_TABLE_MAP[attr_key])
    cand = attr_key.lower()
    if cand.endswith("_id"):
        cand = cand[:-3]
    for prefix in ("parent_", "default_", "rejected_", "source_", "target_", "from_", "to_", "primary_"):
        if cand.startswith(prefix) and len(cand) > len(prefix):
            cand = cand[len(prefix):]
            break
    cand_norm = _norm_doctype(cand)
    if not cand_norm:
        return None
    for tbl_name, tbl in Base.metadata.tables.items():
        if _norm_doctype(tbl_name) == cand_norm:
            return tbl
    return None


def _resolve_display_value(session, obj, attr_key: str, val) -> str:
    """Resolve foreign-key or linked ID values to human-readable names when possible."""
    if val is None or val == "":
        return ""
    try:
        table = getattr(obj, "__table__", None)
        target_table = None
        pk_col = None

        if table is not None and attr_key in table.c:
            col = table.c[attr_key]
            if col.foreign_keys:
                fk = next(iter(col.foreign_keys))
                pk_col = fk.column
                target_table = pk_col.table

        if target_table is None and _looks_like_id(val):
            target_table = _infer_target_table(attr_key)
            if target_table is not None and "id" in target_table.c:
                pk_col = target_table.c.id

        if target_table is not None and pk_col is not None:
            display_col = None
            for cand in _DISPLAY_COL_CANDIDATES:
                if cand in target_table.c:
                    display_col = target_table.c[cand]
                    break
            if display_col is not None:
                lookup_val = int(val) if getattr(pk_col.type, "python_type", None) is int else str(val)
                resolved = session.execute(
                    select(display_col).where(pk_col == lookup_val).limit(1)
                ).scalar()
                if resolved is not None and str(resolved).strip():
                    return str(resolved)
    except Exception:
        pass
    return str(val)


def _get_parent_ref(obj):
    """If obj is a child-table row, return (parent_doctype, parent_id) via its ForeignKey."""
    table = getattr(obj, "__table__", None)
    if table is None:
        return None, None
    tbl_name = getattr(obj, "__tablename__", "")
    if not tbl_name.endswith(_CHILD_TABLE_SUFFIXES):
        return None, None
    for col in table.columns:
        if col.foreign_keys:
            fk = next(iter(col.foreign_keys))
            parent_tbl = fk.column.table.name
            if parent_tbl in _ACTIVITY_SKIP_TABLES:
                continue
            parent_id = getattr(obj, col.name, None)
            if parent_id is not None:
                return parent_tbl, str(parent_id)
    return None, None


def _summarize_child_row(session, obj) -> str:
    table = getattr(obj, "__table__", None)
    if table is None:
        return obj.__class__.__name__
    for cand in ("item_name", "item_code", "approver", "user", "account_name", "account", "tax_type", "country", "name", "title", "description"):
        if cand in table.c:
            v = getattr(obj, cand, None)
            if v not in (None, ""):
                return _resolve_display_value(session, obj, cand, v)
    return f"Row #{getattr(obj, 'id', '')}".strip()


def set_activity_user(email: Optional[str]):
    _CURRENT_ACTIVITY_USER.set(email)


@event.listens_for(SessionLocal, "before_flush")
def auto_log_doc_activity(session, flush_context, instances):
    """Automatically record field-level and child-table updates to doc_activity_logs."""
    if getattr(session, "_skip_auto_activity", False):
        return
    try:
        pending_manual = set()
        for new_obj in session.new:
            if isinstance(new_obj, ActivityLog):
                pending_manual.add((_norm_doctype(new_obj.doctype), str(new_obj.doc_id)))

        user_email = _CURRENT_ACTIVITY_USER.get() or getattr(session, "active_user_email", None) or "System"
        grouped_changes = {}  # (norm_doctype, doc_id) -> {"doctype": str, "lines": [str]}

        def _add_change(doctype_name: str, doc_id_val: str, line: str):
            key = (_norm_doctype(doctype_name), str(doc_id_val))
            if key in pending_manual:
                return
            if key not in grouped_changes:
                grouped_changes[key] = {"doctype": doctype_name, "lines": []}
            grouped_changes[key]["lines"].append(line)

        # 1. Dirty parent & child rows
        for obj in list(session.dirty):
            table_name = getattr(obj, "__tablename__", "")
            if not table_name or table_name in _ACTIVITY_SKIP_TABLES:
                continue
            if not session.is_modified(obj, include_collections=False):
                continue

            insp = inspect(obj)
            if not insp.has_identity:
                continue

            changes = []
            for attr in insp.attrs:
                if attr.key in _ACTIVITY_SKIP_ATTRS:
                    continue
                mapper_prop = insp.mapper.attrs.get(attr.key)
                if mapper_prop is not None and hasattr(mapper_prop, "target"):
                    continue
                hist = attr.history
                if not hist.has_changes():
                    continue
                old_val = hist.deleted[0] if hist.deleted else None
                new_val = hist.added[0] if hist.added else getattr(obj, attr.key, None)
                if old_val == new_val:
                    continue
                if (old_val is None or old_val == "" or old_val == {}) and (new_val is None or new_val == "" or new_val == {}):
                    continue
                label = attr.key.replace("_", " ").title()
                old_str = _resolve_display_value(session, obj, attr.key, old_val)
                new_str = _resolve_display_value(session, obj, attr.key, new_val)
                changes.append(f"{label}: '{old_str}' → '{new_str}'")

            if not changes:
                continue

            parent_dt, parent_id = _get_parent_ref(obj)
            if parent_dt and parent_id:
                child_label = obj.__class__.__name__
                for ch in changes:
                    _add_change(parent_dt, parent_id, f"{child_label} ({ch})")
                continue

            doc_id = getattr(obj, "id", None)
            if doc_id is None and insp.identity:
                doc_id = insp.identity[0]
            if doc_id is None:
                continue

            doctype = {
                "DBProject": "Project",
                "DBProjectUser": "ProjectUser",
                "TaskDB": "Task",
                "PurchaseTaxesTemplate": "Purchase Taxes and Charges Template",
                "SalesTaxesTemplate": "Sales Taxes and Charges Template",
            }.get(obj.__class__.__name__, obj.__class__.__name__)
            for ch in changes:
                _add_change(doctype, str(doc_id), ch)

        # 2. Newly added child rows (only if parent already existed, not brand-new parent creation)
        new_parent_ids = {
            (_norm_doctype(getattr(o, "__tablename__", "")), str(getattr(o, "id", "")))
            for o in session.new
            if getattr(o, "id", None) is not None
        }
        for obj in list(session.new):
            table_name = getattr(obj, "__tablename__", "")
            if not table_name or table_name in _ACTIVITY_SKIP_TABLES:
                continue
            parent_dt, parent_id = _get_parent_ref(obj)
            if parent_dt and parent_id and (_norm_doctype(parent_dt), str(parent_id)) not in new_parent_ids:
                _add_change(parent_dt, parent_id, f"Added {obj.__class__.__name__}: '{_summarize_child_row(session, obj)}'")

        # 3. Deleted child rows
        for obj in list(session.deleted):
            table_name = getattr(obj, "__tablename__", "")
            if not table_name or table_name in _ACTIVITY_SKIP_TABLES:
                continue
            parent_dt, parent_id = _get_parent_ref(obj)
            if parent_dt and parent_id:
                _add_change(parent_dt, parent_id, f"Removed {obj.__class__.__name__}: '{_summarize_child_row(session, obj)}'")

        logs_to_add = [
            ActivityLog(
                doctype=entry["doctype"],
                doc_id=key[1],
                action="Updated",
                details="\n".join(entry["lines"]),
                created_by=user_email,
            )
            for key, entry in grouped_changes.items()
            if entry["lines"]
        ]

        if logs_to_add:
            schema = getattr(session, "active_schema", "public")
            if schema not in _ENSURED_ACTIVITY_SCHEMAS:
                ActivityLog.__table__.create(bind=session.get_bind(), checkfirst=True)
                _ENSURED_ACTIVITY_SCHEMAS.add(schema)
            for row in logs_to_add:
                session.add(row)
    except Exception:
        pass