from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from typing import List, Optional
import logging

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.utils import ADMIN_ROLES, resolve_tenant_schema

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/role-master",
    tags=["Role Master"],
)


def get_active_schema(db: Session) -> str:
    """Resolve the active schema for the current request's tenant."""
    return getattr(db, "active_schema", None) or db.execute(text("SELECT current_schema()")).scalar() or "public"


def check_role_references(db: Session, schema: str, role_name: str) -> dict:
    """
    Check all five legacy reference locations for exact, case-sensitive matches
    in the active tenant schema. Handles optional/missing tables defensively.
    """
    existing_tables = set([
        t[0] for t in db.execute(text(f"""
            SELECT table_name FROM information_schema.tables WHERE table_schema = '{schema}'
        """)).fetchall()
    ])

    user_primary_count = 0
    user_roles_count = 0
    perm_count = 0
    field_perm_count = 0
    report_count = 0

    if "users" in existing_tables:
        # 1. users.role (exact string equality)
        user_primary_count = db.execute(
            text(f"SELECT COUNT(*) FROM {schema}.users WHERE role = :r"),
            {"r": role_name}
        ).scalar() or 0

        # 2. users.roles (exact JSON array containment)
        user_roles_count = db.execute(
            text(f"""
                SELECT COUNT(*) FROM {schema}.users 
                WHERE roles IS NOT NULL 
                  AND json_typeof(roles) = 'array'
                  AND CAST(roles AS jsonb) @> jsonb_build_array(CAST(:r AS text))
            """),
            {"r": role_name}
        ).scalar() or 0

    if "role_permissions" in existing_tables:
        # 3. role_permissions.role_name (exact string equality)
        perm_count = db.execute(
            text(f"SELECT COUNT(*) FROM {schema}.role_permissions WHERE role_name = :r"),
            {"r": role_name}
        ).scalar() or 0

    if "role_field_permissions" in existing_tables:
        # 4. role_field_permissions.role_name (exact string equality)
        field_perm_count = db.execute(
            text(f"SELECT COUNT(*) FROM {schema}.role_field_permissions WHERE role_name = :r"),
            {"r": role_name}
        ).scalar() or 0

    if "report_roles" in existing_tables:
        # 5. report_roles.role (exact string equality)
        report_count = db.execute(
            text(f"SELECT COUNT(*) FROM {schema}.report_roles WHERE role = :r"),
            {"r": role_name}
        ).scalar() or 0

    total_refs = user_primary_count + user_roles_count + perm_count + field_perm_count + report_count
    return {
        "total": total_refs,
        "users_primary": user_primary_count,
        "users_secondary": user_roles_count,
        "role_permissions": perm_count,
        "role_field_permissions": field_perm_count,
        "report_roles": report_count
    }


def require_admin(current_user: dict):
    """Enforce administrator-only authorization using the project's standard ADMIN_ROLES list."""
    from app.permissions import is_admin_user
    if not (is_admin_user(current_user.get("roles")) or is_admin_user(current_user.get("role"))):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators are authorized to perform this operation."
        )


@router.get("/", response_model=List[schemas.RoleResponse])
def list_roles(
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    List all Role records in the active tenant schema.
    Auto-discovers and syncs any roles present in role_permissions or user records.
    Requires authentication.
    """
    if company_id:
        resolve_tenant_schema(db, current_user, company_id)

    # Auto-discover any roles present in role_permissions or users that are missing from Role Master
    try:
        existing_names = {r.role_name.strip().lower() for r in db.query(models.Role).all() if r.role_name}
        
        # 1. Discover from role_permissions
        perm_roles = db.query(models.RolePermission.role_name).distinct().all()
        # 2. Discover from users.role
        user_roles = db.query(models.User.role).distinct().all()
        
        candidate_names = set()
        for r in perm_roles:
            if r[0] and str(r[0]).strip():
                candidate_names.add(str(r[0]).strip())
        for r in user_roles:
            if r[0] and str(r[0]).strip():
                candidate_names.add(str(r[0]).strip())
                
        for name in candidate_names:
            if name.lower() not in existing_names:
                new_role = models.Role(role_name=name)
                db.add(new_role)
                existing_names.add(name.lower())
        db.commit()
    except Exception as ex:
        db.rollback()

    roles = db.query(models.Role).order_by(models.Role.role_name.asc()).all()
    return roles


@router.get("/{role_id}", response_model=schemas.RoleResponse)
def get_role(
    role_id: int,
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Retrieve a single Role record by ID in the active tenant schema.
    Requires administrator authorization.
    """
    require_admin(current_user)
    if company_id:
        resolve_tenant_schema(db, current_user, company_id)
    role = db.query(models.Role).filter(models.Role.id == role_id).first()
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Role with ID {role_id} not found."
        )
    return role


@router.post("/", response_model=schemas.RoleResponse, status_code=status.HTTP_201_CREATED)
def create_role(
    payload: schemas.RoleCreate,
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new Role record in the active tenant schema.
    Requires administrator authorization.
    """
    require_admin(current_user)
    schema = resolve_tenant_schema(db, current_user, company_id) if company_id else get_active_schema(db)

    name = payload.role_name
    if not name or not name.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role Name is required and cannot be empty or whitespace-only."
        )

    # Check for existing duplicate in the active schema before attempting insertion
    existing = db.query(models.Role).filter(models.Role.role_name == name).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A role with name '{name}' already exists in this organization."
        )

    new_role = models.Role(role_name=name)
    try:
        db.add(new_role)
        db.commit()
        db.refresh(new_role)
        return new_role
    except IntegrityError as ex:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A role with name '{name}' already exists in this organization."
        )
    except Exception as ex:
        db.rollback()
        logger.error(f"Error creating role in schema '{schema}': {ex}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create role due to an internal server error."
        )


@router.put("/{role_id}", response_model=schemas.RoleResponse)
@router.patch("/{role_id}", response_model=schemas.RoleResponse)
def rename_role(
    role_id: int,
    payload: schemas.RoleUpdate,
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Rename an existing Role record in the active tenant schema.
    Requires administrator authorization.
    Renaming is blocked with 409 Conflict if active references exist.
    """
    require_admin(current_user)
    schema = resolve_tenant_schema(db, current_user, company_id) if company_id else get_active_schema(db)

    role = db.query(models.Role).filter(models.Role.id == role_id).first()
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Role with ID {role_id} not found."
        )

    protected_system_roles = {r.strip().lower() for r in ADMIN_ROLES} | {"user"}
    if (role.role_name or "").strip().lower() in protected_system_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"System role '{role.role_name}' cannot be renamed."
        )

    new_name = payload.role_name
    if not new_name or not new_name.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role Name is required and cannot be empty or whitespace-only."
        )

    # If the name is unchanged, return the existing role record
    if new_name == role.role_name:
        return role

    # Check if target name is already taken by another role
    conflict = db.query(models.Role).filter(
        models.Role.role_name == new_name,
        models.Role.id != role_id
    ).first()
    if conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A role with name '{new_name}' already exists in this organization."
        )

    # Dependency check on current role_name
    ref_info = check_role_references(db, schema, role.role_name)
    if ref_info["total"] > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Cannot rename role '{role.role_name}': it is actively referenced by {ref_info['total']} "
                f"record(s) (Users: {ref_info['users_primary'] + ref_info['users_secondary']}, "
                f"Permissions: {ref_info['role_permissions'] + ref_info['role_field_permissions']}, "
                f"Reports: {ref_info['report_roles']}). Renaming referenced roles is disabled to prevent data desynchronization."
            )
        )

    role.role_name = new_name
    try:
        db.commit()
        db.refresh(role)
        return role
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A role with name '{new_name}' already exists in this organization."
        )
    except Exception as ex:
        db.rollback()
        logger.error(f"Error renaming role in schema '{schema}': {ex}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to rename role due to an internal server error."
        )


@router.delete("/{role_id}")
def delete_role(
    role_id: int,
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Delete an existing Role record in the active tenant schema.
    Requires administrator authorization.
    Deletion is rejected with 409 Conflict if active references exist.
    """
    require_admin(current_user)
    schema = resolve_tenant_schema(db, current_user, company_id) if company_id else get_active_schema(db)

    role = db.query(models.Role).filter(models.Role.id == role_id).first()
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Role with ID {role_id} not found."
        )

    protected_system_roles = {r.strip().lower() for r in ADMIN_ROLES} | {"user"}
    if (role.role_name or "").strip().lower() in protected_system_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"System role '{role.role_name}' cannot be deleted."
        )

    # Dependency check on role_name
    ref_info = check_role_references(db, schema, role.role_name)
    if ref_info["total"] > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Cannot delete role '{role.role_name}': it is actively referenced by {ref_info['total']} "
                f"record(s) (Users: {ref_info['users_primary'] + ref_info['users_secondary']}, "
                f"Permissions: {ref_info['role_permissions'] + ref_info['role_field_permissions']}, "
                f"Reports: {ref_info['report_roles']}). Deletion of referenced roles is prohibited."
            )
        )

    deleted_name = role.role_name
    try:
        db.delete(role)
        db.commit()
        return {
            "success": True,
            "message": f"Role '{deleted_name}' deleted successfully."
        }
    except Exception as ex:
        db.rollback()
        logger.error(f"Error deleting role in schema '{schema}': {ex}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete role due to an internal server error."
        )
