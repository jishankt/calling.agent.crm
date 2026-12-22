from datetime import date, datetime, timedelta, timezone
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.permissions import (
    check_doc_permission,
    is_admin_user,
    resolve_user_effective_roles,
)

router = APIRouter(
    prefix="/api/employee-footprints",
    tags=["Employee Footprint"],
)


def _is_admin(db: Session, current_user: dict) -> bool:
    eff = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_user.get("email") or current_user.get("sub"),
        jwt_roles=current_user.get("roles"),
    )
    return is_admin_user(eff)


def _resolve_date_range(
    period: str,
    ref_date: Optional[date],
    start_date: Optional[date],
    end_date: Optional[date],
):
    today = ref_date or datetime.now().date()
    p = (period or "day").strip().lower()
    if p == "day":
        return today, today
    if p == "week":
        week_start = today - timedelta(days=today.weekday())
        week_end = week_start + timedelta(days=6)
        return week_start, week_end
    if p == "month":
        month_start = today.replace(day=1)
        if today.month == 12:
            next_month = today.replace(year=today.year + 1, month=1, day=1)
        else:
            next_month = today.replace(month=today.month + 1, day=1)
        month_end = next_month - timedelta(days=1)
        return month_start, month_end
    if p == "custom":
        return start_date, end_date
    return None, None


def _apply_common_filters(
    q,
    db: Session,
    current_user: dict,
    period: str,
    ref_date: Optional[date],
    start_date: Optional[date],
    end_date: Optional[date],
    user_email: Optional[str],
    doctype: Optional[str],
    activity_type: Optional[str],
    search: Optional[str],
):
    admin = _is_admin(db, current_user)
    self_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()

    if not admin:
        if user_email and user_email.strip().lower() != self_email:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are only authorized to view your own Employee Footprint.",
            )
        q = q.filter(func.lower(models.EmployeeFootprint.user_email) == self_email)
    elif user_email and user_email.strip():
        q = q.filter(func.lower(models.EmployeeFootprint.user_email) == user_email.strip().lower())

    d_start, d_end = _resolve_date_range(period, ref_date, start_date, end_date)
    if d_start is not None:
        q = q.filter(models.EmployeeFootprint.activity_date >= d_start)
    if d_end is not None:
        q = q.filter(models.EmployeeFootprint.activity_date <= d_end)

    if doctype and doctype.strip():
        q = q.filter(func.lower(models.EmployeeFootprint.doctype) == doctype.strip().lower())

    if activity_type and activity_type.strip():
        q = q.filter(func.lower(models.EmployeeFootprint.activity_type) == activity_type.strip().lower())

    if search and search.strip():
        s = search.strip().lower()
        q = q.filter(
            or_(
                func.lower(models.EmployeeFootprint.user_email).contains(s),
                func.lower(models.EmployeeFootprint.doctype).contains(s),
                func.lower(models.EmployeeFootprint.doc_id).contains(s),
                func.lower(models.EmployeeFootprint.activity_type).contains(s),
                func.lower(models.EmployeeFootprint.description).contains(s),
            )
        )

    return q


@router.get("/filters")
async def get_footprint_filters(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Return available filter values (users, doctypes, activity_types) scoped to user access."""
    check_doc_permission(db, current_user, "EmployeeFootprint", "read")
    admin = _is_admin(db, current_user)
    self_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()

    base_q = db.query(models.EmployeeFootprint)
    if not admin:
        base_q = base_q.filter(func.lower(models.EmployeeFootprint.user_email) == self_email)

    users = sorted(
        {
            r[0]
            for r in base_q.with_entities(models.EmployeeFootprint.user_email).distinct().all()
            if r[0]
        }
    )
    doctypes = sorted(
        {
            r[0]
            for r in base_q.with_entities(models.EmployeeFootprint.doctype).distinct().all()
            if r[0]
        }
    )
    activity_types = sorted(
        {
            r[0]
            for r in base_q.with_entities(models.EmployeeFootprint.activity_type).distinct().all()
            if r[0]
        }
    )
    return {
        "is_admin": admin,
        "users": users,
        "doctypes": doctypes,
        "activity_types": activity_types,
    }


@router.get("/summary", response_model=List[schemas.EmployeeFootprintDaySummary])
async def get_footprint_daily_summary(
    period: str = Query("week", pattern="^(day|week|month|custom|all)$"),
    ref_date: Optional[date] = Query(None),
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    user_email: Optional[str] = Query(None),
    doctype: Optional[str] = Query(None),
    activity_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Daily Login -> Activity -> Logout summary grouped by date."""
    check_doc_permission(db, current_user, "EmployeeFootprint", "read")
    q = _apply_common_filters(
        db.query(models.EmployeeFootprint),
        db,
        current_user,
        period,
        ref_date,
        start_date,
        end_date,
        user_email,
        doctype,
        activity_type,
        search,
    )
    rows = q.order_by(models.EmployeeFootprint.activity_date.desc(), models.EmployeeFootprint.id.asc()).limit(2000).all()

    by_day: Dict[str, Dict[str, Any]] = {}
    for r in rows:
        d_key = r.activity_date.isoformat() if r.activity_date else "Unknown"
        bucket = by_day.setdefault(
            d_key,
            {
                "date": d_key,
                "first_login": None,
                "last_logout": None,
                "total_activities": 0,
                "counts_by_activity": {},
                "doctypes_touched": set(),
            },
        )
        bucket["total_activities"] += 1
        bucket["counts_by_activity"][r.activity_type] = bucket["counts_by_activity"].get(r.activity_type, 0) + 1
        if r.doctype and r.doctype != "Auth":
            bucket["doctypes_touched"].add(r.doctype)
        if r.activity_type == "Login" and bucket["first_login"] is None:
            bucket["first_login"] = r.activity_time
        if r.activity_type == "Logout":
            bucket["last_logout"] = r.activity_time

    return [
        schemas.EmployeeFootprintDaySummary(
            date=v["date"],
            first_login=v["first_login"],
            last_logout=v["last_logout"],
            total_activities=v["total_activities"],
            counts_by_activity=v["counts_by_activity"],
            doctypes_touched=sorted(v["doctypes_touched"]),
        )
        for v in by_day.values()
    ]


@router.get("", response_model=List[schemas.EmployeeFootprintResponse])
async def list_employee_footprints(
    period: str = Query("day", pattern="^(day|week|month|custom|all)$"),
    ref_date: Optional[date] = Query(None),
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    user_email: Optional[str] = Query(None),
    doctype: Optional[str] = Query(None),
    activity_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(200, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """List immutable Employee Footprint logs with Day/Week/Month/Custom filtering."""
    check_doc_permission(db, current_user, "EmployeeFootprint", "read")
    q = _apply_common_filters(
        db.query(models.EmployeeFootprint),
        db,
        current_user,
        period,
        ref_date,
        start_date,
        end_date,
        user_email,
        doctype,
        activity_type,
        search,
    )
    return (
        q.order_by(models.EmployeeFootprint.activity_date.desc(), models.EmployeeFootprint.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{footprint_id}", response_model=schemas.EmployeeFootprintResponse)
async def get_employee_footprint(
    footprint_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "EmployeeFootprint", "read")
    row = db.query(models.EmployeeFootprint).filter(models.EmployeeFootprint.id == footprint_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Employee Footprint record not found")

    if not _is_admin(db, current_user):
        self_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
        if (row.user_email or "").lower() != self_email:
            raise HTTPException(status_code=403, detail="Not authorized to view this Employee Footprint")

    return row
