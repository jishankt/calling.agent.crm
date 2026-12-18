from datetime import datetime, timezone
from zoneinfo import ZoneInfo
import os
import re
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import User

ADMIN_ROLES = ["admin", "super_admin", "superadmin", "System Admin", "Administrator"]

SCHEMA_NAME_REGEX = re.compile(r"^(public|comp_[a-zA-Z0-9_]+)$")


def validate_schema_identifier(schema: str) -> str:
    """Validate that the schema identifier strictly adheres to expected tenant naming conventions."""
    if not schema or not SCHEMA_NAME_REGEX.match(schema):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid tenant schema identifier: '{schema}'"
        )
    return schema


def resolve_tenant_schema(
    db: Session,
    current_user: dict,
    company_id: Optional[str] = None
) -> str:
    """
    Safely resolves and activates the target tenant schema on the active database session.
    - If user is Super Admin: company_id is REQUIRED. The schema is resolved from public.companies.
      Invalid, non-existent, or unmapped companies are rejected with 400/404 errors (never falling back to public).
    - If user is not Super Admin: tenant admins are restricted to their own active schema.
      Attempting to target another company raises 403 Forbidden.
    - Sets search_path TO "{target_schema}", public and db.active_schema = target_schema.
    """
    user_role = (current_user.get("role") or "").lower()
    is_super = user_role in ["super_admin", "superadmin"]

    if is_super:
        if not company_id or not company_id.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Super Admin must select a tenant company (company_id is required)."
            )

        cid = company_id.strip()
        db.execute(text("SET search_path TO public"))
        comp_row = db.execute(
            text("SELECT id, company_name, owner_id FROM public.companies WHERE id = :cid LIMIT 1"),
            {"cid": cid}
        ).first()

        if not comp_row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Tenant company '{cid}' not found."
            )

        owner_id = comp_row[2]
        if not owner_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Company '{comp_row[1]}' does not have an assigned tenant schema."
            )

        target_schema = f"comp_{owner_id}"
        validate_schema_identifier(target_schema)

        exists = db.execute(
            text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :schema"),
            {"schema": target_schema}
        ).scalar()

        if not exists:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Tenant schema '{target_schema}' for company '{comp_row[1]}' does not exist."
            )

        db.execute(text(f'SET search_path TO "{target_schema}", public'))
        setattr(db, "active_schema", target_schema)
        return target_schema

    else:
        # Non-super admin
        if company_id and company_id.strip():
            user_company_id = str(current_user.get("company_id") or "")
            if company_id.strip() != user_company_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Tenant administrators are only authorized to manage permissions for their own company."
                )

        active_schema = getattr(db, "active_schema", None)
        if not active_schema or active_schema == "public":
            cid = current_user.get("company_id")
            if cid:
                candidate = f"comp_{cid}"
                exists = db.execute(
                    text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :schema"),
                    {"schema": candidate}
                ).scalar()
                if exists:
                    active_schema = candidate
                else:
                    owner_row = db.execute(
                        text("SELECT owner_id FROM public.companies WHERE id = :cid LIMIT 1"),
                        {"cid": str(cid)}
                    ).first()
                    if owner_row and owner_row[0]:
                        owner_cand = f"comp_{owner_row[0]}"
                        if db.execute(text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :s"), {"s": owner_cand}).scalar():
                            active_schema = owner_cand

            if not active_schema or active_schema == "public":
                user_id = current_user.get("user_id")
                if user_id:
                    candidate = f"comp_{user_id}"
                    exists = db.execute(
                        text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :schema"),
                        {"schema": candidate}
                    ).scalar()
                    if exists:
                        active_schema = candidate

            if not active_schema or active_schema == "public":
                email = current_user.get("email") or current_user.get("sub")
                if email:
                    try:
                        schemas_res = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
                        for row in schemas_res:
                            sch = row[0]
                            try:
                                if db.execute(text(f'SELECT 1 FROM "{sch}".users WHERE LOWER(email) = :e LIMIT 1'), {"e": email.strip().lower()}).scalar():
                                    active_schema = sch
                                    break
                            except Exception:
                                db.rollback()
                    except Exception:
                        db.rollback()

            if not active_schema:
                active_schema = "public"

        validate_schema_identifier(active_schema)
        db.execute(text(f'SET search_path TO "{active_schema}", public'))
        setattr(db, "active_schema", active_schema)
        return active_schema


UPLOAD_DIR = "uploads"
LEADS_UPLOAD_DIR = os.path.join(UPLOAD_DIR, "leads")

def get_utc_now():
    """Return current UTC datetime"""
    return datetime.now(timezone.utc)

TIMEZONE_ALIASES = {
    "Asia/Calcutta": "Asia/Kolkata",
    "Asia/Katmandu": "Asia/Kathmandu",
    "Asia/Saigon": "Asia/Ho_Chi_Minh",
    "Asia/Rangoon": "Asia/Yangon",
}

def get_safe_zoneinfo(tz_name="Asia/Kolkata"):
    if not tz_name:
        return ZoneInfo("Asia/Kolkata")
    
    clean_tz = str(tz_name).strip()
    clean_tz = TIMEZONE_ALIASES.get(clean_tz, clean_tz)
    
    try:
        return ZoneInfo(clean_tz)
    except Exception:
        try:
            return ZoneInfo("Asia/Kolkata")
        except Exception:
            return timezone.utc

def convert_to_utc(dt_str, user_timezone="Asia/Kolkata"):
    """Convert datetime string from user's timezone to UTC"""
    if not dt_str:
        return None
    
    try:
        # Parse the datetime string (handles both 'T' and space formats)
        if 'T' in dt_str:
            naive_dt = datetime.fromisoformat(dt_str)
        else:
            naive_dt = datetime.strptime(dt_str, "%Y-%m-%d %H:%M:%S")
        
        # Make it timezone-aware using user's timezone
        user_tz = get_safe_zoneinfo(user_timezone)
        aware_dt = naive_dt.replace(tzinfo=user_tz)
        
        # Convert to UTC
        return aware_dt.astimezone(timezone.utc)
    except Exception as e:
        print(f"Date conversion error: {e}")
        return None

def sync_user_to_master(db_user, action="create", company_name=None):
    """Sync user record to the master database for replication"""
    master_db = SessionLocal()
    try:
        master_db.execute(text("SET search_path TO public"))
        master_user = master_db.query(User).filter(User.email == db_user.email).first()
        if action == "delete":
            if master_user:
                master_db.delete(master_user)
                master_db.commit()
                print(f"User {db_user.email} deleted from master database")
        elif action == "create":
            if not master_user:
                # Copy/insert user to the master database
                master_user = User(
                    id=db_user.id,
                    email=db_user.email,
                    hashed_password=db_user.hashed_password,
                    first_name=db_user.first_name,
                    middle_name=db_user.middle_name,
                    last_name=db_user.last_name,
                    mobile=db_user.mobile,
                    phone=db_user.phone,
                    gender=db_user.gender,
                    birth_date=db_user.birth_date,
                    location=db_user.location,
                    language=db_user.language,
                    timezone=db_user.timezone,
                    role=db_user.role,
                    roles=db_user.roles if isinstance(db_user.roles, list) else ([db_user.role] if db_user.role else []),
                    designation=db_user.designation,
                    employee_type=db_user.employee_type,
                    company_name=company_name,
                    company_id=db_user.company_id,
                    custom_fields=db_user.custom_fields,
                    is_recording=db_user.is_recording,
                    trial_ends_at=db_user.trial_ends_at
                )
                master_db.add(master_user)
                master_db.commit()
                try:
                    master_db.execute(text("SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1))"))
                    master_db.commit()
                except Exception as seq_err:
                    print(f"Failed to reset master users sequence: {seq_err}")
                print(f"User {db_user.email} replicated to master database for company {company_name}")
        elif action == "update":
            if master_user:
                master_user.first_name = db_user.first_name
                master_user.middle_name = db_user.middle_name
                master_user.last_name = db_user.last_name
                master_user.mobile = db_user.mobile
                master_user.phone = db_user.phone
                master_user.gender = db_user.gender
                master_user.birth_date = db_user.birth_date
                master_user.location = db_user.location
                master_user.language = db_user.language
                master_user.timezone = db_user.timezone
                master_user.role = db_user.role
                setattr(
                    master_user,
                    "roles",
                    db_user.roles if isinstance(db_user.roles, list) else ([db_user.role] if db_user.role else []),
                )
                master_user.designation = db_user.designation
                master_user.employee_type = db_user.employee_type
                if db_user.company_id:
                    master_user.company_id = db_user.company_id
                master_user.hashed_password = db_user.hashed_password
                master_user.temp_password = db_user.temp_password
                master_user.custom_fields = db_user.custom_fields
                master_user.is_recording = db_user.is_recording
                master_user.trial_ends_at = db_user.trial_ends_at

                master_db.commit()
                print(f"User {db_user.email} updated in master database")
    except Exception as e:
        master_db.rollback()
        print(f"Error syncing user {db_user.email} to master: {e}")
    finally:
        master_db.close()

def format_field_changes(old_obj, updates: dict, labels: Optional[dict] = None) -> str:
    """Return a human-readable summary of changed fields and child/table rows."""
    labels = labels or {}
    changes = []
    for field, new_val in updates.items():
        if new_val is None:
            continue
        old_val = getattr(old_obj, field, None)
        if old_val == new_val:
            continue
        label = labels.get(field, field.replace("_", " ").title())
        if isinstance(new_val, list) or isinstance(old_val, list):
            old_list = old_val or []
            new_list = new_val or []
            old_summary = ", ".join(
                f"{r.get('company_name') or r.get('company_id') or 'Row ' + str(i+1)}: {r.get('account_name') or '-'}"
                if isinstance(r, dict) else str(r)
                for i, r in enumerate(old_list)
            ) or "Empty"
            new_summary = ", ".join(
                f"{r.get('company_name') or r.get('company_id') or 'Row ' + str(i+1)}: {r.get('account_name') or '-'}"
                if isinstance(r, dict) else str(r)
                for i, r in enumerate(new_list)
            ) or "Empty"
            if old_summary != new_summary:
                changes.append(f"{label}: [{old_summary}] → [{new_summary}]")
        else:
            if old_val in (None, "") and new_val not in (None, ""):
                changes.append(f"Added {label}: '{new_val}'")
            elif new_val in (None, "") and old_val not in (None, ""):
                changes.append(f"Removed {label}: '{old_val}'")
            else:
                changes.append(f"{label}: '{old_val}' → '{new_val}'")
    return "\n".join(changes)


def log_activity(
    db,
    entity_type: str,
    entity_id: str,
    action: str,
    description: str,
    user_email: str
):
    """Helper function to log activities"""
    from app.models import ActivityLog
    
    activity = ActivityLog(
        entity_type=entity_type,
        entity_id=entity_id,
        action=action,
        description=description,
        user_email=user_email,
        created_at=datetime.now(timezone.utc)
    )
    db.add(activity)
    db.commit()


def check_no_linked_docs(
    db: Session,
    parent_label: str,
    parent_name: str,
    checks: list,
    action: str = "cancel",
):
    """
    Prevent cancelling or deleting a document if active linked downstream documents exist.

    Args:
        db: SQLAlchemy Session
        parent_label: Human-readable parent DocType (e.g. "Sales Order")
        parent_name: Parent document identifier/series (e.g. "SO-001")
        checks: List of tuples (Model, filter_condition, child_label, name_attr)
        action: "cancel" or "delete"
    """
    for model, condition, child_label, name_attr in checks:
        query = db.query(model).filter(condition)
        if action == "cancel":
            if hasattr(model, "doc_status"):
                query = query.filter(model.doc_status != "Cancelled")
            elif hasattr(model, "docstatus"):
                col_type = getattr(getattr(model, "docstatus").property.columns[0], "type", None)
                if col_type is not None and getattr(col_type, "python_type", None) is str:
                    query = query.filter(~model.docstatus.in_(["Cancelled", "2"]))
                else:
                    query = query.filter(model.docstatus != 2)
            elif hasattr(model, "status"):
                query = query.filter(model.status != "Cancelled")

        linked = query.limit(5).all()
        if linked:
            names = [
                str(getattr(r, name_attr, None) or getattr(r, "id", ""))
                for r in linked
            ]
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Cannot {action} {parent_label} '{parent_name}' because it is linked "
                    f"with {child_label} ({', '.join(names)}). "
                    f"Please cancel or delete the linked {child_label} first."
                ),
            )


LEGACY_SYSTEM_TERRITORIES = {"all territories"}


def validate_transaction_territory(
    db: Session,
    *,
    territory_name: Optional[str] = None,
    territory_id: Optional[int] = None,
    existing_name: Optional[str] = None,
    existing_id: Optional[int] = None,
    is_update: bool = False,
) -> None:
    """
    Validate a Territory assignment (by ID for Supplier or by name for other DocTypes)
    against the current tenant's territories table.

    - Preserves unchanged Territory values during updates (even if inactive/expired).
    - Preserves explicit legacy system default ('All Territories') unless a matching
      tenant Territory record exists and is inactive/expired.
    - Rejects unknown, inactive, expired, or future-effective Territories with HTTP 400.
    """
    from datetime import date
    from sqlalchemy import func
    from app.models import Territory

    active_schema = getattr(db, "active_schema", "public")

    if territory_id is not None:
        if is_update and territory_id == existing_id:
            return
        if active_schema == "public":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Tenant company context is required to validate Territory.",
            )
        terr = db.query(Territory).filter(Territory.id == territory_id).first()
        if not terr:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Territory ID {territory_id} does not exist in this company.",
            )
    elif territory_name is not None:
        norm_new = str(territory_name).strip()
        if not norm_new:
            return
        if is_update and norm_new.lower() == str(existing_name or "").strip().lower():
            return
        if active_schema == "public":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Tenant company context is required to validate Territory.",
            )
        terr = (
            db.query(Territory)
            .filter(func.lower(func.trim(Territory.territory_name)) == norm_new.lower())
            .first()
        )
        if not terr:
            if norm_new.lower() in LEGACY_SYSTEM_TERRITORIES:
                return
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Territory '{norm_new}' does not exist in this company.",
            )
    else:
        return

    if terr.is_active is False:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Territory '{terr.territory_name}' is inactive and cannot be assigned.",
        )

    today = date.today()
    if terr.effective_from and terr.effective_from > today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Territory '{terr.territory_name}' is not yet effective "
                f"(effective from {terr.effective_from})."
            ),
        )
    if terr.effective_to and terr.effective_to < today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Territory '{terr.territory_name}' expired on {terr.effective_to} "
                f"and cannot be assigned."
            ),
        )