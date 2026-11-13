import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_, text

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user, get_optional_current_user
from app.permissions import ADMIN_ROLES, has_permission

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/client-scripts",
    tags=["Client Scripts"]
)


def _check_client_script_permission(
    db: Session,
    current_user: dict,
    action: str
):
    """
    Client scripts execute custom JavaScript in the client browser.
    Permissions check:
    1. Admins / SuperAdmins are granted unrestricted access.
    2. Otherwise checks dynamic RolePermission for doctype 'Client Script' or 'System Settings'.
    """
    user_role = current_user.get("role") or ""
    user_email = current_user.get("email") or ""

    admin_roles_lower = {a.lower() for a in ADMIN_ROLES}
    if user_role.lower() in admin_roles_lower:
        return True

    # Check via has_permission
    if has_permission(db, user_role, "Client Script", action, current_user_email=user_email):
        return True

    if has_permission(db, user_role, "System Settings", action, current_user_email=user_email):
        return True

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=f"You do not have permission to {action} Client Scripts."
    )


# ==============================================================================
# 1. LIST CLIENT SCRIPTS (Admin List View with Filtering)
# ==============================================================================
@router.get("/doctypes-list", response_model=List[str])
def list_available_doctypes(
    db: Session = Depends(get_db),
    current_user: Optional[dict] = Depends(get_current_user)
):
    """
    Returns the exact system doctypes list matching /api/system/doctypes (System DocTypes registry).
    Reflects all SQLAlchemy models and custom DocTypes in the system.
    """
    import re
    doctype_set = set()

    # 1. Inspect SQLAlchemy models (exactly matching get_all_doctypes in doctype_schema.py)
    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
            if name.endswith("DB"):
                name = name[:-2]
            s1 = re.sub(r'([a-z])([A-Z])', r'\1 \2', name)
            formatted_name = re.sub(r'([A-Z])([A-Z][a-z])', r'\1 \2', s1)
            doctype_set.add(formatted_name)

    # 2. Query dynamic DocTypes table
    try:
        from app.meta_models.doctype import DocType
        dynamic_doctypes = db.query(DocType).all()
        for dt in dynamic_doctypes:
            if dt.name and not dt.name.startswith("debug_"):
                doctype_set.add(dt.name)
    except Exception as e:
        logger.warning(f"Error querying DocType table: {e}")

    # 3. Query existing client scripts target doctypes
    try:
        cs_dts = db.query(models.ClientScript.dt).distinct().all()
        for r in cs_dts:
            if r[0] and r[0].strip():
                doctype_set.add(r[0].strip())
    except Exception:
        pass

    # 4. Integrate registered DocTypes from role permissions and tenant models
    try:
        from app.api.role_permissions import get_all_registered_doctypes, get_active_schema
        schema = get_active_schema(db)
        registered = get_all_registered_doctypes(db, schema)
        doctype_set.update(registered)
    except Exception:
        pass

    return sorted(list(doctype_set))


@router.get("", response_model=List[schemas.ClientScriptResponse])
@router.get("/", response_model=List[schemas.ClientScriptResponse], include_in_schema=False)
def list_client_scripts(
    dt: Optional[str] = Query(None, description="Filter by target DocType e.g., 'Lead'"),
    view: Optional[str] = Query(None, description="Filter by view e.g., 'Form', 'List'"),
    enabled: Optional[bool] = Query(None, description="Filter by enabled status"),
    search: Optional[str] = Query(None, description="Search term for name or DocType"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _check_client_script_permission(db, current_user, "read")

    query = db.query(models.ClientScript)

    # Tenant company filtering if present
    company_id = current_user.get("company_id")
    if company_id:
        try:
            cid_int = int(company_id)
            query = query.filter(
                or_(
                    models.ClientScript.company_id == cid_int,
                    models.ClientScript.company_id.is_(None)
                )
            )
        except (ValueError, TypeError):
            pass

    if dt:
        query = query.filter(func.lower(models.ClientScript.dt) == dt.strip().lower())

    if view:
        query = query.filter(func.lower(models.ClientScript.view) == view.strip().lower())

    if enabled is not None:
        query = query.filter(models.ClientScript.enabled == enabled)

    if search:
        s = f"%{search.strip().lower()}%"
        query = query.filter(
            or_(
                func.lower(models.ClientScript.name).like(s),
                func.lower(models.ClientScript.dt).like(s),
                func.lower(models.ClientScript.description).like(s)
            )
        )

    return query.order_by(models.ClientScript.id.desc()).all()


# ==============================================================================
# 2. GET ACTIVE SCRIPTS BY DOCTYPE (Runtime Form & List Engine Loader)
# ==============================================================================
@router.get("/doctype/{doctype}", response_model=List[schemas.ClientScriptResponse])
def get_scripts_for_doctype(
    doctype: str,
    view: Optional[str] = Query(None, description="Optional view filter: 'Form' or 'List'"),
    db: Session = Depends(get_db),
    current_user: Optional[dict] = Depends(get_optional_current_user)
):
    """
    Called dynamically by the frontend Client Script Engine when rendering a DocType form.
    Returns only active (enabled=True) scripts for this DocType.
    Falls back across tenant schema and public schema so global scripts always resolve.
    """
    # Normalize doctype variants: handle plural "Cost Centers" -> "Cost Center", hyphens, spaces
    clean_dt = doctype.strip().lower().replace("-", " ").replace("_", " ")
    # Normalize common plural suffixes if present
    dt_variants = [clean_dt]
    if clean_dt.endswith("ies"):
        dt_variants.append(clean_dt[:-3] + "y")
    elif clean_dt.endswith("s") and not clean_dt.endswith("ss"):
        dt_variants.append(clean_dt[:-1])

    query = db.query(models.ClientScript).filter(
        func.lower(models.ClientScript.dt).in_(dt_variants),
        models.ClientScript.enabled == True
    )

    company_id = current_user.get("company_id") if current_user else None
    if company_id:
        try:
            cid_int = int(company_id)
            query = query.filter(
                or_(
                    models.ClientScript.company_id == cid_int,
                    models.ClientScript.company_id.is_(None)
                )
            )
        except (ValueError, TypeError):
            pass

    if view:
        query = query.filter(
            or_(
                func.lower(models.ClientScript.view) == view.strip().lower(),
                models.ClientScript.view.is_(None)
            )
        )

    return query.order_by(models.ClientScript.idx, models.ClientScript.id).all()


# ==============================================================================
# 3. GET SINGLE CLIENT SCRIPT BY ID
# ==============================================================================
@router.get("/{script_id}", response_model=schemas.ClientScriptResponse)
def get_client_script(
    script_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _check_client_script_permission(db, current_user, "read")
    script = db.query(models.ClientScript).filter(models.ClientScript.id == script_id).first()
    if not script:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Client Script with ID {script_id} not found."
        )
    return script


# ==============================================================================
# 4. CREATE CLIENT SCRIPT
# ==============================================================================
@router.post("", response_model=schemas.ClientScriptResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=schemas.ClientScriptResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_client_script(
    payload: schemas.ClientScriptCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _check_client_script_permission(db, current_user, "create")

    name_clean = payload.name.strip()
    dt_clean = payload.dt.strip()

    if not name_clean:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Client Script name is required."
        )
    if not dt_clean:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Target DocType (dt) is required."
        )

    # Determine company_id
    company_id = payload.company_id
    if company_id is None and current_user.get("company_id"):
        try:
            company_id = int(current_user["company_id"])
        except (ValueError, TypeError):
            pass

    # Check for duplicate name within tenant scope
    existing = db.query(models.ClientScript).filter(
        func.lower(models.ClientScript.name) == name_clean.lower(),
        models.ClientScript.company_id == company_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A Client Script named '{name_clean}' already exists."
        )

    new_script = models.ClientScript(
        name=name_clean,
        dt=dt_clean,
        script_type=payload.script_type or "DocType Event",
        script=payload.script or "",
        enabled=payload.enabled if payload.enabled is not None else True,
        view=payload.view or "Form",
        description=payload.description,
        idx=payload.idx or 0,
        company_id=company_id,
        created_by=current_user.get("email")
    )

    db.add(new_script)
    db.commit()
    db.refresh(new_script)
    return new_script


# ==============================================================================
# 5. UPDATE CLIENT SCRIPT
# ==============================================================================
@router.put("/{script_id}", response_model=schemas.ClientScriptResponse)
def update_client_script(
    script_id: int,
    payload: schemas.ClientScriptUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _check_client_script_permission(db, current_user, "write")

    script = db.query(models.ClientScript).filter(models.ClientScript.id == script_id).first()
    if not script:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Client Script with ID {script_id} not found."
        )

    data = payload.model_dump(exclude_unset=True)

    if "name" in data and data["name"] is not None:
        name_clean = data["name"].strip()
        if not name_clean:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Client Script name cannot be empty."
            )
        # Check duplicate if name changed
        if name_clean.lower() != script.name.lower():
            dup = db.query(models.ClientScript).filter(
                func.lower(models.ClientScript.name) == name_clean.lower(),
                models.ClientScript.company_id == script.company_id,
                models.ClientScript.id != script.id
            ).first()
            if dup:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"A Client Script named '{name_clean}' already exists."
                )
        script.name = name_clean

    if "dt" in data and data["dt"] is not None:
        script.dt = data["dt"].strip()

    if "script_type" in data:
        script.script_type = data["script_type"]

    if "script" in data and data["script"] is not None:
        script.script = data["script"]

    if "enabled" in data and data["enabled"] is not None:
        script.enabled = data["enabled"]

    if "view" in data:
        script.view = data["view"]

    if "description" in data:
        script.description = data["description"]

    if "idx" in data and data["idx"] is not None:
        script.idx = data["idx"]

    db.commit()
    db.refresh(script)
    return script


# ==============================================================================
# 6. TOGGLE ENABLE / DISABLE SCRIPT
# ==============================================================================
@router.patch("/{script_id}/toggle-enabled", response_model=schemas.ClientScriptResponse)
def toggle_client_script(
    script_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _check_client_script_permission(db, current_user, "write")

    script = db.query(models.ClientScript).filter(models.ClientScript.id == script_id).first()
    if not script:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Client Script with ID {script_id} not found."
        )

    script.enabled = not bool(script.enabled)
    db.commit()
    db.refresh(script)
    return script


# ==============================================================================
# 7. DELETE CLIENT SCRIPT
# ==============================================================================
@router.delete("/{script_id}")
def delete_client_script(
    script_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _check_client_script_permission(db, current_user, "delete")

    script = db.query(models.ClientScript).filter(models.ClientScript.id == script_id).first()
    if not script:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Client Script with ID {script_id} not found."
        )

    db.delete(script)
    db.commit()
    return {"status": "success", "detail": f"Client Script '{script.name}' deleted successfully."}

