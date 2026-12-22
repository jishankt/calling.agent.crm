from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Optional, Dict, Any
import logging

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.permissions import is_admin_user, get_canonical_doctype, resolve_user_effective_roles, check_doc_permission
from app.api.role_permissions import get_all_registered_doctypes, get_active_schema

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/user-permissions",
    tags=["User Permissions"],
)

# Maps canonical DocType -> (model_attr_name, label_attr_candidates, value_attr_candidates)
RECORD_LOOKUP_MAP: Dict[str, tuple] = {
    "Company": ("Company", ["company_name", "name"], ["company_name", "id"]),
    "Customer": ("Customer", ["customer_name", "name", "customer_code"], ["customer_name", "customer_code", "id"]),
    "Supplier": ("Supplier", ["supplier_name", "name"], ["supplier_name", "id"]),
    "Territory": ("Territory", ["territory_name", "name"], ["territory_name", "id"]),
    "Warehouse": ("Warehouse", ["warehouse_name", "name"], ["warehouse_name", "id"]),
    "CostCenter": ("CostCenter", ["cost_center_name", "name"], ["cost_center_name", "id"]),
    "Department": ("Department", ["department_name", "name"], ["department_name", "id"]),
    "Project": ("Project", ["project_name", "name"], ["project_name", "id"]),
    "SalesPerson": ("SalesPersonDB", ["sales_person_name", "name"], ["sales_person_name", "id"]),
    "PriceList": ("PriceList", ["price_list_name", "name"], ["price_list_name", "id"]),
    "Lead": ("Lead", ["lead_name", "company_name", "erp_lead_id", "name"], ["erp_lead_id", "id"]),
    "Opportunity": ("Opportunity", ["opportunity_name", "title", "name"], ["opportunity_name", "id"]),
    "Item": ("Item", ["item_name", "item_code", "name"], ["item_code", "item_name", "id"]),
    "ItemGroup": ("ItemGroup", ["item_group_name", "name"], ["item_group_name", "id"]),
    "CustomerGroup": ("CustomerGroup", ["customer_group_name", "name"], ["customer_group_name", "id"]),
    "SupplierGroup": ("SupplierGroup", ["supplier_group_name", "name"], ["supplier_group_name", "id"]),
    "Account": ("Account", ["account_name", "name"], ["account_name", "id"]),
    "User": ("User", ["email", "first_name"], ["email"]),
    "Campaign": ("Campaign", ["campaign_name", "name"], ["campaign_name", "id"]),
    "Brand": ("Brand", ["brand_name", "name"], ["brand_name", "id"]),
    "Employee": ("Employee", ["employee_name", "first_name", "name"], ["employee_name", "id"]),
    "Country": ("CountryMaster", ["country_name", "name"], ["country_name", "id"]),
    "Currency": ("CurrencyMaster", ["currency_name", "name"], ["currency_name", "id"]),
}


def _is_admin(db: Session, current_user: dict) -> bool:
    eff = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_user.get("email") or current_user.get("sub"),
        jwt_roles=current_user.get("roles"),
    )
    return is_admin_user(eff)


def _require_admin(db: Session, current_user: dict):
    if not _is_admin(db, current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators are authorized to manage User Permissions.",
        )


def _normalize_user_permission_fields(
    user: str,
    allow: str,
    for_value: str,
    apply_to_all_doctypes: bool,
    applicable_for: Optional[str],
):
    clean_user = (user or "").strip()
    clean_allow = get_canonical_doctype((allow or "").strip()) or (allow or "").strip()
    clean_val = (for_value or "").strip()
    if not clean_user or not clean_allow or not clean_val:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="User, Allow DocType, and For Value are required.",
        )

    clean_applicable = None
    if not apply_to_all_doctypes:
        raw_app = (applicable_for or "").strip()
        if not raw_app:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Applicable For DocType is required when 'Apply to All DocTypes' is unchecked.",
            )
        clean_applicable = get_canonical_doctype(raw_app) or raw_app

    return clean_user, clean_allow, clean_val, clean_applicable


def _find_duplicate(
    db: Session,
    user: str,
    allow: str,
    for_value: str,
    apply_to_all_doctypes: bool,
    applicable_for: Optional[str],
    exclude_id: Optional[int] = None,
) -> Optional[models.UserPermission]:
    q = db.query(models.UserPermission).filter(
        func.lower(models.UserPermission.user) == user.lower(),
        func.lower(models.UserPermission.allow) == allow.lower(),
        func.lower(models.UserPermission.for_value) == for_value.lower(),
        models.UserPermission.apply_to_all_doctypes == apply_to_all_doctypes,
    )
    if applicable_for is None:
        q = q.filter(models.UserPermission.applicable_for.is_(None))
    else:
        q = q.filter(func.lower(models.UserPermission.applicable_for) == applicable_for.lower())
    if exclude_id is not None:
        q = q.filter(models.UserPermission.id != exclude_id)
    return q.first()


def _clear_other_defaults(
    db: Session, user: str, allow: str, exclude_id: Optional[int] = None
):
    q = db.query(models.UserPermission).filter(
        func.lower(models.UserPermission.user) == user.lower(),
        func.lower(models.UserPermission.allow) == allow.lower(),
        models.UserPermission.is_default.is_(True),
    )
    if exclude_id is not None:
        q = q.filter(models.UserPermission.id != exclude_id)
    for row in q.all():
        row.is_default = False


@router.get("/doctypes")
async def get_available_doctypes(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Return all registered DocTypes for the `allow` and `applicable_for` selectors."""
    schema = get_active_schema(db)
    doctypes = get_all_registered_doctypes(db, schema)
    return {"doctypes": doctypes}


@router.get("/for-values/{doctype}")
async def get_for_value_options(
    doctype: str,
    search: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Return dynamic record options (`value`, `label`) for the given `allow` DocType."""
    _require_admin(db, current_user)
    canon = get_canonical_doctype(doctype) or doctype
    cfg = RECORD_LOOKUP_MAP.get(canon)
    if not cfg:
        return {"doctype": canon, "options": []}

    model_name, label_attrs, value_attrs = cfg
    model = getattr(models, model_name, None)
    if model is None:
        return {"doctype": canon, "options": []}

    try:
        rows = db.query(model).limit(limit * 2).all()
        options = []
        seen = set()
        search_l = (search or "").strip().lower()
        for r in rows:
            val = None
            for va in value_attrs:
                v = getattr(r, va, None)
                if v is not None and str(v).strip() != "":
                    val = str(v).strip()
                    break
            if not val or val in seen:
                continue

            lbl = val
            for la in label_attrs:
                lv = getattr(r, la, None)
                if lv is not None and str(lv).strip() != "":
                    lbl = str(lv).strip()
                    break

            if search_l and search_l not in val.lower() and search_l not in lbl.lower():
                continue

            seen.add(val)
            options.append({"value": val, "label": lbl if lbl == val else f"{lbl} ({val})"})
            if len(options) >= limit:
                break

        return {"doctype": canon, "options": options}
    except Exception as ex:
        logger.warning(f"for-values lookup failed for {canon}: {ex}")
        return {"doctype": canon, "options": []}


@router.get("/my-permissions")
async def get_my_user_permissions(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Return all User Permissions and default values for the currently logged-in user."""
    user_email = (current_user.get("email") or current_user.get("sub") or "").strip()
    if not user_email:
        return {"permissions": [], "defaults": {}}

    rows = (
        db.query(models.UserPermission)
        .filter(func.lower(models.UserPermission.user) == user_email.lower())
        .order_by(models.UserPermission.allow.asc(), models.UserPermission.id.asc())
        .all()
    )

    defaults: Dict[str, str] = {}
    for r in rows:
        if r.is_default and r.allow not in defaults:
            defaults[r.allow] = r.for_value

    return {
        "permissions": [schemas.UserPermissionResponse.model_validate(r) for r in rows],
        "defaults": defaults,
    }


@router.get("/my-defaults")
async def get_my_user_defaults(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Return `{ allow_doctype: default_for_value }` for pre-filling new documents."""
    user_email = (current_user.get("email") or current_user.get("sub") or "").strip()
    if not user_email:
        return {"defaults": {}}

    rows = (
        db.query(models.UserPermission)
        .filter(
            func.lower(models.UserPermission.user) == user_email.lower(),
            models.UserPermission.is_default.is_(True),
        )
        .all()
    )
    return {"defaults": {r.allow: r.for_value for r in rows}}


@router.get("", response_model=List[schemas.UserPermissionResponse])
async def list_user_permissions(
    user: Optional[str] = Query(None),
    allow: Optional[str] = Query(None),
    for_value: Optional[str] = Query(None),
    applicable_for: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(200, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """List User Permissions. Requires read permission on UserPermission (admins see all)."""
    check_doc_permission(db, current_user, "UserPermission", "read")
    q = db.query(models.UserPermission)

    if not _is_admin(db, current_user):
        user_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
        q = q.filter(func.lower(models.UserPermission.user) == user_email)
    elif user:
        q = q.filter(func.lower(models.UserPermission.user).contains(user.strip().lower()))

    if allow:
        canon_allow = get_canonical_doctype(allow.strip()) or allow.strip()
        q = q.filter(func.lower(models.UserPermission.allow) == canon_allow.lower())

    if for_value:
        q = q.filter(func.lower(models.UserPermission.for_value).contains(for_value.strip().lower()))

    if applicable_for:
        canon_app = get_canonical_doctype(applicable_for.strip()) or applicable_for.strip()
        q = q.filter(func.lower(models.UserPermission.applicable_for) == canon_app.lower())

    if search:
        s = search.strip().lower()
        q = q.filter(
            or_(
                func.lower(models.UserPermission.user).contains(s),
                func.lower(models.UserPermission.allow).contains(s),
                func.lower(models.UserPermission.for_value).contains(s),
                func.lower(models.UserPermission.applicable_for).contains(s),
            )
        )

    return q.order_by(models.UserPermission.id.desc()).offset(skip).limit(limit).all()


@router.get("/{permission_id}", response_model=schemas.UserPermissionResponse)
async def get_user_permission(
    permission_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UserPermission", "read")
    perm = db.query(models.UserPermission).filter(models.UserPermission.id == permission_id).first()
    if not perm:
        raise HTTPException(status_code=404, detail="User Permission not found")

    if not _is_admin(db, current_user):
        user_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
        if perm.user.lower() != user_email:
            raise HTTPException(status_code=403, detail="Not authorized to view this User Permission")

    return perm


@router.post("", response_model=schemas.UserPermissionResponse, status_code=status.HTTP_201_CREATED)
async def create_user_permission(
    payload: schemas.UserPermissionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Create a new User Permission rule (Admin only)."""
    _require_admin(db, current_user)

    clean_user, clean_allow, clean_val, clean_applicable = _normalize_user_permission_fields(
        payload.user,
        payload.allow,
        payload.for_value,
        payload.apply_to_all_doctypes,
        payload.applicable_for,
    )

    if _find_duplicate(
        db, clean_user, clean_allow, clean_val, payload.apply_to_all_doctypes, clean_applicable
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"User Permission already exists for {clean_user} -> {clean_allow}: {clean_val}.",
        )

    if payload.is_default:
        _clear_other_defaults(db, clean_user, clean_allow)

    new_perm = models.UserPermission(
        user=clean_user,
        allow=clean_allow,
        for_value=clean_val,
        is_default=payload.is_default,
        apply_to_all_doctypes=payload.apply_to_all_doctypes,
        applicable_for=clean_applicable,
        hide_descendants=payload.hide_descendants,
        owner=current_user.get("email") or current_user.get("sub"),
    )
    db.add(new_perm)
    db.commit()
    db.refresh(new_perm)
    return new_perm


@router.post("/bulk")
async def bulk_create_user_permissions(
    payload: schemas.UserPermissionBulkCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Bulk-assign User Permissions for multiple users and values (Admin only)."""
    _require_admin(db, current_user)

    created = 0
    skipped = 0
    owner_email = current_user.get("email") or current_user.get("sub")

    for u in payload.users:
        for val in payload.for_values:
            clean_user, clean_allow, clean_val, clean_applicable = _normalize_user_permission_fields(
                u, payload.allow, val, payload.apply_to_all_doctypes, payload.applicable_for
            )
            if _find_duplicate(
                db, clean_user, clean_allow, clean_val, payload.apply_to_all_doctypes, clean_applicable
            ):
                skipped += 1
                continue

            if payload.is_default:
                _clear_other_defaults(db, clean_user, clean_allow)

            db.add(
                models.UserPermission(
                    user=clean_user,
                    allow=clean_allow,
                    for_value=clean_val,
                    is_default=payload.is_default,
                    apply_to_all_doctypes=payload.apply_to_all_doctypes,
                    applicable_for=clean_applicable,
                    hide_descendants=payload.hide_descendants,
                    owner=owner_email,
                )
            )
            created += 1

    db.commit()
    return {"created": created, "skipped": skipped}


@router.put("/{permission_id}", response_model=schemas.UserPermissionResponse)
async def update_user_permission(
    permission_id: int,
    payload: schemas.UserPermissionUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Update an existing User Permission rule (Admin only)."""
    _require_admin(db, current_user)

    perm = db.query(models.UserPermission).filter(models.UserPermission.id == permission_id).first()
    if not perm:
        raise HTTPException(status_code=404, detail="User Permission not found")

    next_user = payload.user if payload.user is not None else perm.user
    next_allow = payload.allow if payload.allow is not None else perm.allow
    next_val = payload.for_value if payload.for_value is not None else perm.for_value
    next_apply_all = (
        payload.apply_to_all_doctypes
        if payload.apply_to_all_doctypes is not None
        else perm.apply_to_all_doctypes
    )
    next_applicable = (
        payload.applicable_for if payload.applicable_for is not None else perm.applicable_for
    )
    if next_apply_all:
        next_applicable = None

    clean_user, clean_allow, clean_val, clean_applicable = _normalize_user_permission_fields(
        next_user, next_allow, next_val, next_apply_all, next_applicable
    )

    if _find_duplicate(
        db, clean_user, clean_allow, clean_val, next_apply_all, clean_applicable, exclude_id=permission_id
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Another User Permission already exists for {clean_user} -> {clean_allow}: {clean_val}.",
        )

    next_default = payload.is_default if payload.is_default is not None else perm.is_default
    if next_default:
        _clear_other_defaults(db, clean_user, clean_allow, exclude_id=permission_id)

    perm.user = clean_user
    perm.allow = clean_allow
    perm.for_value = clean_val
    perm.is_default = next_default
    perm.apply_to_all_doctypes = next_apply_all
    perm.applicable_for = clean_applicable
    if payload.hide_descendants is not None:
        perm.hide_descendants = payload.hide_descendants

    db.commit()
    db.refresh(perm)
    return perm


@router.delete("/{permission_id}")
async def delete_user_permission(
    permission_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Delete a User Permission rule (Admin only)."""
    _require_admin(db, current_user)

    perm = db.query(models.UserPermission).filter(models.UserPermission.id == permission_id).first()
    if not perm:
        raise HTTPException(status_code=404, detail="User Permission not found")

    db.delete(perm)
    db.commit()
    return {"message": "User Permission deleted successfully", "id": permission_id}
