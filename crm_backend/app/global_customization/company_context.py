"""
Company-Context Resolution & Strict Isolation Helpers for Customization.

Validates company context solely from authenticated backend session/JWT data
(never trusting client-supplied company_id parameters) and builds strict
per-company database filters and cache tenant keys.
"""

from typing import Optional, Dict, Any
from fastapi import HTTPException, status
from sqlalchemy import text
from sqlalchemy.orm import Session


def _normalize_company_id(raw: Any) -> Optional[str]:
    if raw is None or isinstance(raw, bool):
        return None
    if not isinstance(raw, (str, int)):
        return None
    val = str(raw).strip()
    if not val or val.lower() in ("none", "null", "undefined"):
        return None
    return val


def resolve_validated_company_context(
    db: Session,
    current_user: Optional[Dict[str, Any]] = None,
    require_authenticated_company: bool = False
) -> Dict[str, Any]:
    """
    Validates and returns the authoritative company context from `current_user` and `db`.
    Never accepts or trusts a company_id sent in request payloads or query parameters.
    """
    raw_schema = getattr(db, "active_schema", "public")
    active_schema = raw_schema if isinstance(raw_schema, str) and raw_schema else "public"

    if not current_user or not isinstance(current_user, dict):
        return {
            "company_id": None,
            "active_schema": active_schema,
            "tenant_key": f"{active_schema}:cid___default__",
        }

    raw_role = current_user.get("role") or ""
    roles = current_user.get("roles") or ([raw_role] if raw_role else [])
    is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in roles)

    jwt_cid = _normalize_company_id(current_user.get("company_id"))
    user_id = current_user.get("user_id") or current_user.get("id")
    user_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()

    validated_cid = jwt_cid

    # Cross-check authenticated user's company context against the database when available
    if not is_super_admin and isinstance(db, Session) and (user_id or user_email):
        try:
            db_cid = None
            if active_schema != "public" and user_email:
                row = db.execute(
                    text(f'SELECT company_id FROM "{active_schema}".users WHERE LOWER(email) = :email LIMIT 1'),
                    {"email": user_email}
                ).first()
                if row and row[0] is not None:
                    db_cid = _normalize_company_id(row[0])

            if not db_cid and user_id is not None:
                row = db.execute(
                    text("SELECT company_id FROM public.users WHERE id = :uid LIMIT 1"),
                    {"uid": user_id}
                ).first()
                if row and row[0] is not None:
                    db_cid = _normalize_company_id(row[0])

            if db_cid:
                if jwt_cid and db_cid != jwt_cid:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Company context mismatch for authenticated user."
                    )
                validated_cid = db_cid
        except HTTPException:
            raise
        except Exception:
            pass

    # Verify the company exists and that active_schema does not belong to a different owner
    if validated_cid and isinstance(db, Session):
        try:
            exists = db.execute(
                text("SELECT id, owner_id FROM public.companies WHERE id = :cid LIMIT 1"),
                {"cid": validated_cid}
            ).first()
            if not exists and active_schema != "public":
                exists = db.execute(
                    text(f'SELECT id, owner_id FROM "{active_schema}".companies WHERE id = :cid LIMIT 1'),
                    {"cid": validated_cid}
                ).first()
            if exists and len(exists) > 1 and exists[1] and not is_super_admin:
                expected_schema = f"comp_{exists[1]}"
                if active_schema.startswith("comp_") and active_schema != expected_schema:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Tenant schema does not match authenticated company."
                    )
        except HTTPException:
            raise
        except Exception:
            pass

    if require_authenticated_company and not validated_cid and not is_super_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Authenticated company context is required."
        )

    return {
        "company_id": validated_cid,
        "active_schema": active_schema,
        "tenant_key": f"{active_schema}:cid_{validated_cid or '__default__'}",
    }


def apply_company_filter(query, model_cls, company_id: Optional[str]):
    """
    Strictly scopes a SQLAlchemy query to the specified company_id.
    When company_id is present, only rows with that exact company_id match.
    When company_id is None, only rows with company_id IS NULL match.
    """
    norm = _normalize_company_id(company_id)
    if norm is not None:
        return query.filter(model_cls.company_id == norm)
    return query.filter(model_cls.company_id.is_(None))
