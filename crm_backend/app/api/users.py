from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request, Response, Form, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func, text, create_engine
from typing import Optional, List, Annotated
from uuid import UUID
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
import os
import shutil
import json

from app.database import get_db
from app import database, models, schemas
from app.schemas import *
from app.models import *
from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context
from app.utils import ADMIN_ROLES, get_utc_now, convert_to_utc, sync_user_to_master, UPLOAD_DIR, LEADS_UPLOAD_DIR
from app.permissions import (
    normalize_roles,
    is_admin_user,
    resolve_user_effective_roles,
    get_resolved_permissions,
)

router = APIRouter()




@router.get("/api/users/me")
@router.get("/users/me")
async def get_current_user_info(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from app.api.role_permissions import get_all_registered_doctypes, get_active_schema
    from app.utils import resolve_tenant_schema

    user_id = current_user.get("user_id")
    email = current_user.get("email") or current_user.get("sub")
    jwt_role = current_user.get("role")
    jwt_roles = current_user.get("roles")

    # For super admin user
    if email == "admin@example.com" or (jwt_role and jwt_role.lower() in ["super_admin", "superadmin"]):
        effective_roles = ["super_admin"]
        return {
            "success": True,
            "user": {
                "id": user_id,
                "email": email or "admin@example.com",
                "role": "super_admin",
                "roles": effective_roles,
                "is_admin": True,
                "company_id": current_user.get("company_id"),
                "company_name": current_user.get("company_name"),
                "first_name": "Super",
                "last_name": "Admin",
                "permissions": get_resolved_permissions(db, effective_roles, get_all_registered_doctypes(db, "public")),
            }
        }

    # Ensure the user's tenant schema is active on the db session
    try:
        schema = resolve_tenant_schema(db, current_user, company_id)
    except Exception:
        schema = None
    active_schema = schema or get_active_schema(db)
    registered_doctypes = get_all_registered_doctypes(db, active_schema)

    # Resolve user from active tenant DB so updated roles & permissions apply immediately
    user = None
    try:
        if email:
            user = db.query(User).filter(func.lower(User.email) == email.strip().lower()).first()
        if not user and user_id is not None:
            user = db.query(User).filter(User.id == user_id).first()
    except Exception as e:
        print(f"Error fetching user in /api/users/me: {e}")

    effective_roles = resolve_user_effective_roles(
        db,
        user_role=jwt_role,
        user_email=email,
        jwt_roles=jwt_roles,
    )
    is_admin = is_admin_user(effective_roles)
    permissions_map = get_resolved_permissions(db, effective_roles, registered_doctypes)

    if user:
        return {
            "success": True,
            "user": {
                "id": user.id,
                "email": user.email,
                "role": effective_roles[0] if effective_roles else user.role,
                "roles": effective_roles,
                "is_admin": is_admin,
                "company_id": user.company_id or current_user.get("company_id"),
                "company_name": current_user.get("company_name"),
                "first_name": user.first_name,
                "last_name": user.last_name,
                "designation": user.designation,
                "position": user.position,
                "permissions": permissions_map,
            }
        }

    return {
        "success": True,
        "user": {
            "id": user_id,
            "email": email,
            "role": effective_roles[0] if effective_roles else jwt_role,
            "roles": effective_roles,
            "is_admin": is_admin,
            "company_id": current_user.get("company_id"),
            "company_name": current_user.get("company_name"),
            "first_name": "",
            "last_name": "",
            "permissions": permissions_map,
        }
    }


from fastapi import HTTPException, Depends
from sqlalchemy.orm import Session
from typing import Annotated
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@router.post("/api/create-user")
async def create_user(
    user_data: schemas.UserCreate,
    current_user: Annotated[dict, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    try:
        # 1. Authorization Check
        caller_roles = resolve_user_effective_roles(
            db,
            user_role=current_user.get("role"),
            user_email=current_user.get("email") or current_user.get("sub"),
            jwt_roles=current_user.get("roles"),
        )
        if not is_admin_user(caller_roles):
            raise HTTPException(status_code=403, detail="Not authorized")

        if user_data.roles and len(user_data.roles) > 0:
            assigned_roles = normalize_roles(user_data.roles)
        elif user_data.role:
            assigned_roles = normalize_roles([user_data.role])
        else:
            assigned_roles = ["user"]
        primary_role = assigned_roles[0] if assigned_roles else "user"

        if any(r.lower() in ("admin", "super_admin", "superadmin") for r in assigned_roles) and not any(
            r.lower() == "super_admin" for r in caller_roles
        ):
            raise HTTPException(status_code=403, detail="Only Super Admin can create Admin accounts")

        # 2. Check if user exists (case-insensitive)
        existing_user = db.query(User).filter(func.lower(User.email) == user_data.email.strip().lower()).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")

        # 3. Password Hashing
        hashed = get_password_hash(user_data.password)

        # 4. Handle Custom Fields
        base_fields = set(schemas.UserCreate.model_fields.keys())
        all_data = user_data.model_dump()
        custom_fields_data = {k: v for k, v in all_data.items() if k not in base_fields}
        if "custom_fields" in all_data and isinstance(all_data["custom_fields"], dict):
            custom_fields_data.update(all_data["custom_fields"])

        # Verify company_id exists
        company_id = current_user.get("company_id")
        if company_id:
            from app.models import Company
            company_exists = db.query(Company).filter(Company.id == company_id).first()
            if not company_exists:
                company_id = None

        # 5. Create User Instance
        new_user = User(
            email=user_data.email,
            first_name=user_data.firstName,
            middle_name=user_data.middleName or None,
            last_name=user_data.lastName,
            language=user_data.language or "English",
            timezone=user_data.timezone or "Asia/Kolkata",
            gender=user_data.gender,
            phone=user_data.phone,
            mobile=user_data.mobile,
            birth_date=user_data.birthDate,
            location=user_data.location,
            hashed_password=hashed,
            temp_password=user_data.temp_password,
            role=primary_role,
            roles=assigned_roles,
            designation=user_data.designation or "Employee",
            employee_type=user_data.employee_type,
            company_id=company_id,
            is_active=all_data.get("enabled", True) if all_data.get("enabled") is not None else True,
            custom_fields=custom_fields_data
        )
        
        # Auto-sync sequence to MAX(id) to prevent duplicate key constraint violations (e.g. Key (id)=(1) already exists)
        try:
            db.execute(text("SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1))"))
        except Exception as seq_err:
            logger.warning(f"Could not sync users sequence: {seq_err}")

        db.add(new_user)
        db.commit() # Initial Save

        # 6. Roles & Permissions Logic
        # Preserve explicitly configured Role Master roles & existing permission rules without clobbering them.
        from app.api.role_permissions import get_all_registered_doctypes, get_active_schema
        schema = get_active_schema(db)
        DOCTYPES = get_all_registered_doctypes(db, schema)

        for role_name in assigned_roles:
            is_managed_role = db.query(models.Role).filter(
                func.lower(models.Role.role_name) == role_name.lower()
            ).first() is not None
            if not is_managed_role and role_name.strip():
                try:
                    db.add(models.Role(role_name=role_name.strip()))
                    db.commit()
                except Exception:
                    db.rollback()

            has_any_perm = db.query(RolePermission).filter(
                func.lower(RolePermission.role_name) == role_name.lower()
            ).first() is not None
            is_admin_role = is_admin_user([role_name])

            if has_any_perm:
                continue

            for doctype in DOCTYPES:
                db.add(RolePermission(
                    role_name=role_name,
                    doctype=doctype,
                    can_read=True if is_admin_role else False,
                    can_create=True if is_admin_role else False,
                    can_write=True if is_admin_role else False,
                    can_delete=True if is_admin_role else False,
                    can_submit=True if is_admin_role else False,
                    can_cancel=True if is_admin_role else False,
                    create_if_owner=False,
                    read_if_owner=False,
                    write_if_owner=False,
                    delete_if_owner=False,
                    submit_if_owner=False,
                    cancel_if_owner=False,
                ))
        
        db.commit()
        db.refresh(new_user)
        
        try:
            sync_user_to_master(new_user, action="create")
        except Exception as sync_error:
            logger.error(f"Sync Error: {str(sync_error)}")

        return {
            "success": True, 
            "detail": "User created successfully!", 
            "id": new_user.id,
            "role": new_user.role,
            "roles": new_user.roles,
        }

    except HTTPException as http_ex:
        db.rollback()
        raise http_ex

    except Exception as e:
        db.rollback()
        logger.error(f"CRITICAL ERROR IN CREATE_USER: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

from sqlalchemy.orm import Session
from app.database import get_db
from app import models

@router.get("/api/users")
@router.get("/api/users/")
def get_all_users(
    skip: int = 0,
    limit: int = 500,
    search: str = "",
    exclude_admins: bool = False,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    print("\n========== USERS API ==========")
    print("email:", current_user.get("email"))
    print("company:", current_user.get("company_name"))
    print("user_id:", current_user.get("user_id"))
    print("current_schema:", db.execute(text("SELECT current_schema()")).scalar())
    print("search_path:", db.execute(text("SHOW search_path")).scalar())
    print("===============================\n")

    query = db.query(models.User)

    current_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_email,
        jwt_roles=current_user.get("roles"),
    )
    is_admin = is_admin_user(caller_roles)
    is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in caller_roles)

    # Only superadmins/admins can see all users; regular users only see themselves
    if not is_admin:
        query = query.filter(models.User.email == (current_user.get("email") or current_user.get("sub")))
    else:
        # If they are a company administrator (not super_admin), they shouldn't see the global super_admin
        if not is_super_admin:
            query = query.filter(~models.User.email.in_(["admin@example.com", "admin"]))

    if exclude_admins:
        query = query.filter(~models.User.role.in_([
            "admin", "super_admin", "System Admin", "Administrator"
        ]))

    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (models.User.email.like(search_filter)) |
            (models.User.first_name.like(search_filter)) |
            (models.User.last_name.like(search_filter))
        )

    #  total count
    total = query.count()

    #  pagination
    users = query.order_by(models.User.id.desc()).offset(skip).limit(limit).all()

    users_list = []
        # USER FIVE

    for user in users:
        full_name = f"{user.first_name or ''} {user.last_name or ''}".strip().title()
        user_dict = {
            "id": user.id,
            "email": user.email,
            "first_name": user.first_name,
            "middle_name": user.middle_name,
            "last_name": user.last_name,
            "full_name": full_name,
            "role": user.role,
            "roles": user.roles or ([user.role] if user.role else []),
            "app_password": user.app_password if is_admin else None,
            "designation": user.designation,
            "position": user.position,
            "mobile": user.mobile,
            "phone": user.phone,
            "gender": user.gender,
            "birth_date": str(user.birth_date) if user.birth_date else None,
            "location": user.location,
            "language": user.language,
            "timezone": user.timezone,
            "employee_type": user.employee_type,
            "is_recording": user.is_recording,
        }

        #  custom fields
        if user.custom_fields:
            if isinstance(user.custom_fields, dict):
                user_dict.update(user.custom_fields)

        users_list.append(user_dict)

    return {
        "success": True,
        "users": users_list,
        "total": total
    }

def get_all_users(
    skip: int = 0,
    limit: int = 20,
    search: str = "",
    exclude_admins: bool = False,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(models.User)

    current_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_email,
        jwt_roles=current_user.get("roles"),
    )
    is_admin = is_admin_user(caller_roles)
    is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in caller_roles)

    # Only superadmins/admins can see all users; regular users only see themselves
    if not is_admin:
        query = query.filter(models.User.email == (current_user.get("email") or current_user.get("sub")))
    else:
        # If they are a company administrator (not super_admin), they shouldn't see the global super_admin
        if not is_super_admin:
            query = query.filter(~models.User.email.in_(["admin@example.com", "admin"]))

    if exclude_admins:
        query = query.filter(~models.User.role.in_([
            "admin", "super_admin", "System Admin", "Administrator"
        ]))

    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (models.User.email.like(search_filter)) |
            (models.User.first_name.like(search_filter)) |
            (models.User.last_name.like(search_filter))
        )

    #  total count
    total = query.count()

    #  pagination
    users = query.order_by(models.User.id.desc()).offset(skip).limit(limit).all()

    users_list = []

    for user in users:
        full_name = f"{user.first_name or ''} {user.last_name or ''}".strip().title()

        user_dict = {
            "id": user.id,
            "email": user.email,
            "first_name": user.first_name,
            "middle_name": user.middle_name,
            "last_name": user.last_name,
            "full_name": full_name,
            "role": user.role,
            "roles": user.roles or ([user.role] if user.role else []),  # ← add this
            "designation": user.designation,
            "position": user.position,
            "mobile": user.mobile,
            "phone": user.phone,
            "gender": user.gender,
            "birth_date": str(user.birth_date) if user.birth_date else None,
            "location": user.location,
            "language": user.language,
            "timezone": user.timezone,
            "employee_type": user.employee_type,
            "is_recording": user.is_recording,
        }

        #  custom fields
        if user.custom_fields:
            if isinstance(user.custom_fields, dict):
                user_dict.update(user.custom_fields)

        users_list.append(user_dict)

    return {
        "success": True,
        "users": users_list,
        "total": total
    }



@router.put("/api/users/{user_id}")
async def update_user_details(
    user_id: int, 
    data: schemas.UserUpdate, 
    current_user: Annotated[dict, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(User.id == user_id).first()
    if not existing_user:
        raise HTTPException(status_code=404, detail="User not found")

    current_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
    target_email = (existing_user.email or "").strip().lower()
    current_uid = int(current_user["user_id"]) if current_user.get("user_id") is not None else None
    target_uid = int(user_id) if user_id is not None else None

    is_own_profile = (current_uid == target_uid) or (bool(current_email) and current_email == target_email)
    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_email,
        jwt_roles=current_user.get("roles"),
    )
    is_admin = is_admin_user(caller_roles)
    caller_is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in caller_roles)
    target_roles = [existing_user.role] + (existing_user.roles if isinstance(existing_user.roles, list) else [])
    target_is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in target_roles if r)

    from app.permissions import has_permission
    has_write_perm = is_admin or has_permission(
        db,
        current_user.get("role"),
        "User",
        "write",
        current_user_email=current_email,
        roles=current_user.get("roles"),
    )

    # Must be editing own profile OR have write permission / admin
    if not is_own_profile and not has_write_perm:
        raise HTTPException(status_code=403, detail="Not authorized")

    # Non-admins cannot change their own role or roles list
    if not is_admin and (data.role is not None or data.roles is not None):
        raise HTTPException(status_code=403, detail="Only admins can change roles")

    # Tenant Administrators cannot modify a Super Admin account or its privileged fields
    if target_is_super_admin and not caller_is_super_admin:
        if not is_own_profile or data.role is not None or data.roles is not None or data.app_password is not None:
            raise HTTPException(status_code=403, detail="Only Super Admin can modify a Super Admin account")

    # Update fields
    if data.firstName is not None:
        existing_user.first_name = data.firstName
    if data.lastName is not None:
        existing_user.last_name = data.lastName
    if data.middleName is not None:
        existing_user.middle_name = data.middleName
    if data.email is not None:
        # Check if email already exists for another user
        dup = db.query(User).filter(User.email == data.email, User.id != user_id).first()
        if dup:
            raise HTTPException(status_code=400, detail="Email already registered")
        existing_user.email = data.email
    if data.mobile is not None:
        existing_user.mobile = data.mobile
    if data.location is not None:
        existing_user.location = data.location
    if data.country is not None:
        existing_user.country = data.country
    if data.designation is not None:
        existing_user.designation = data.designation
    if is_admin:
        if data.roles is not None:
            if len(data.roles) > 0:
                normalized_roles = normalize_roles(data.roles)
            elif data.role:
                normalized_roles = normalize_roles([data.role])
            else:
                normalized_roles = ["user"]
            if any(r.lower() in ("admin", "super_admin", "superadmin") for r in normalized_roles) and not caller_is_super_admin:
                raise HTTPException(status_code=403, detail="Only Super Admin can assign Admin or Super Admin roles")
            existing_user.roles = normalized_roles
            existing_user.role = normalized_roles[0] if normalized_roles else "user"
        elif data.role is not None:
            normalized_roles = normalize_roles([data.role])
            if any(r.lower() in ("admin", "super_admin", "superadmin") for r in normalized_roles) and not caller_is_super_admin:
                raise HTTPException(status_code=403, detail="Only Super Admin can assign Admin or Super Admin roles")
            existing_user.role = normalized_roles[0] if normalized_roles else data.role
            existing_user.roles = normalized_roles
    if data.employee_type is not None:
        existing_user.employee_type = data.employee_type
    if data.gender is not None:
        existing_user.gender = data.gender
    if data.language is not None:
        existing_user.language = data.language
    if data.timezone is not None:
        existing_user.timezone = data.timezone

    if getattr(data, "assigned_to", None) is not None:
        existing_user.assigned_to = data.assigned_to

    if data.app_password is not None:
        if not is_admin:
            raise HTTPException(status_code=403, detail="Only admins can set/change App Password")
        
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        existing_user.app_password = pwd_context.hash(data.app_password)
    
    # Date handling
    if data.birth_date is not None:
        try:
            from datetime import datetime
            existing_user.birth_date = datetime.strptime(data.birth_date, "%Y-%m-%d").date()
        except:
            pass

    # Extra fields collection
    base_fields = set(schemas.UserUpdate.model_fields.keys())
    all_data = data.model_dump()
    custom_fields_data = {k: v for k, v in all_data.items() if k not in base_fields}
    if "custom_fields" in all_data and isinstance(all_data["custom_fields"], dict):
        custom_fields_data.update(all_data["custom_fields"])
    if custom_fields_data:
        cf = dict(existing_user.custom_fields) if isinstance(existing_user.custom_fields, dict) else {}
        cf.update(custom_fields_data)
        existing_user.custom_fields = cf

    db.commit()
    db.refresh(existing_user)
    
    # Sync update to master DB
    sync_user_to_master(existing_user, action="update")
    
    return {"success": True, "detail": "User updated successfully"}


@router.delete("/api/users/{user_id}")
async def delete_user(
    user_id: int, 
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_email,
        jwt_roles=current_user.get("roles"),
    )
    if not is_admin_user(caller_roles):
        raise HTTPException(status_code=403, detail="Not authorized to delete users")
    caller_is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in caller_roles)

    # Lock tenant user rows to prevent concurrent deletion of the last active administrator
    locked_users = db.query(User).with_for_update().all()
    user_to_delete = next((u for u in locked_users if u.id == user_id), None)
    if not user_to_delete:
        raise HTTPException(status_code=404, detail="User not found")

    target_roles = [user_to_delete.role] + (user_to_delete.roles if isinstance(user_to_delete.roles, list) else [])
    target_is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in target_roles if r)
    if target_is_super_admin and not caller_is_super_admin:
        raise HTTPException(status_code=403, detail="Cannot delete super admin")
    if target_is_super_admin:
        raise HTTPException(status_code=400, detail="Cannot delete super admin")
    
    if (user_to_delete.email or "").strip().lower() == current_email:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")

    # Prevent deletion of the last active administrator in the tenant
    if is_admin_user(target_roles):
        remaining_active_admins = [
            u for u in locked_users
            if u.id != user_to_delete.id
            and (u.is_active is None or bool(u.is_active))
            and is_admin_user([u.role] + (u.roles if isinstance(u.roles, list) else []))
        ]
        if not remaining_active_admins:
            raise HTTPException(status_code=400, detail="Cannot delete the last active administrator")

    db.delete(user_to_delete)
    db.commit()
    
    # Sync deletion to master DB
    sync_user_to_master(user_to_delete, action="delete")
    
    return {"success": True, "detail": "User deleted"}



@router.get("/api/users/{user_id}")
async def get_user_by_id(
    user_id: int, 
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_uid = int(current_user["user_id"]) if current_user.get("user_id") is not None else None
    target_uid = int(user_id) if user_id is not None else None
    current_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()

    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_email,
        jwt_roles=current_user.get("roles"),
    )
    is_admin = is_admin_user(caller_roles)
    caller_is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in caller_roles)

    user = db.query(User).filter(User.id == user_id).first()

    # Only explicitly authorized Super Admin may inspect a public/platform user when not in tenant schema.
    # Never mutate the request session's search_path for normal tenant users.
    if not user and caller_is_super_admin:
        from app.database import SessionLocal
        master_db = SessionLocal()
        try:
            master_db.execute(text("SET search_path TO public"))
            public_user = master_db.query(User).filter(User.id == user_id).first()
            if public_user:
                master_db.expunge(public_user)
                user = public_user
        except Exception:
            pass
        finally:
            master_db.close()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    target_email = (user.email or "").strip().lower()
    is_own_profile = (current_uid == target_uid) or (bool(current_email) and current_email == target_email)

    from app.permissions import has_permission
    has_read_perm = is_admin or has_permission(
        db,
        current_user.get("role"),
        "User",
        "read",
        current_user_email=current_email,
        roles=current_user.get("roles"),
    )

    if not is_own_profile and not has_read_perm:
        raise HTTPException(status_code=403, detail="You don't have permission to view this user's details")
    
    full_name = f"{user.first_name or ''} {user.last_name or ''}".strip().title()
    
    user_dict = {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "middle_name": user.middle_name,
        "last_name": user.last_name,
        "full_name": full_name,
        "role": user.role,
        "roles": user.roles or ([user.role] if user.role else []),  # ← add this
        "designation": user.designation,
        "mobile": user.mobile,
        "phone": user.phone,
        "gender": user.gender,
        "birth_date": str(user.birth_date) if user.birth_date else None,
        "location": user.location,
        "country": user.country,
        "language": user.language,
        "timezone": user.timezone,
        "employee_type": user.employee_type,
        "is_recording": user.is_recording,
    }

    if user.custom_fields:
        if isinstance(user.custom_fields, dict):
            user_dict.update(user.custom_fields)
            
    return {"success": True, "user": user_dict}



@router.post("/api/users/{user_id}/change-password")
async def change_password(
    user_id: int,
    request: dict,
    current_user: Annotated[dict, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    current_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_email,
        jwt_roles=current_user.get("roles"),
    )
    is_admin = is_admin_user(caller_roles)
    caller_is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in caller_roles)

    target_user = db.query(User).filter(User.id == user_id).first()
    current_uid = int(current_user["user_id"]) if current_user.get("user_id") is not None else None
    is_own_profile = (current_uid == user_id) or (
        target_user is not None and bool(current_email) and (target_user.email or "").strip().lower() == current_email
    )

    # Check if user is changing their own password or has admin rights
    if not is_own_profile and not is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")

    if target_user is not None:
        target_roles = [target_user.role] + (target_user.roles if isinstance(target_user.roles, list) else [])
        target_is_super_admin = any(str(r).strip().lower() in ("super_admin", "superadmin") for r in target_roles if r)
        if target_is_super_admin and not caller_is_super_admin:
            raise HTTPException(status_code=403, detail="Only Super Admin can reset a Super Admin password")
    
    new_password = request.get("new_password")
    if not new_password:
        raise HTTPException(status_code=400, detail="Password is required")
        
    hashed = get_password_hash(new_password)
    
    from app.database import SessionLocal
    
    # 1. Update in master database (public schema) using an isolated session
    master_db = SessionLocal()
    master_user_email = None
    master_user_id = None
    master_user_fields = {}
    try:
        master_db.execute(text("SET search_path TO public"))
        master_user_obj = master_db.query(User).filter(User.id == user_id).first()
        if not master_user_obj:
            master_user_obj = master_db.query(User).filter(User.email == (current_user.get("email") or current_user.get("sub"))).first()
            
        if not master_user_obj:
            raise HTTPException(status_code=404, detail="User not found in master database")
            
        master_user_obj.hashed_password = hashed
        master_db.commit()
        
        # Save essential attributes for tenant update before closing
        master_user_email = master_user_obj.email
        master_user_id = master_user_obj.id
        master_user_fields = {
            "first_name": master_user_obj.first_name,
            "middle_name": master_user_obj.middle_name,
            "last_name": master_user_obj.last_name,
            "mobile": master_user_obj.mobile,
            "phone": master_user_obj.phone,
            "gender": master_user_obj.gender,
            "birth_date": master_user_obj.birth_date,
            "location": master_user_obj.location,
            "language": master_user_obj.language,
            "timezone": master_user_obj.timezone,
            "role": master_user_obj.role,
            "designation": master_user_obj.designation,
            "employee_type": master_user_obj.employee_type,
            "company_name": master_user_obj.company_name,
            "custom_fields": master_user_obj.custom_fields,
            "is_recording": master_user_obj.is_recording
        }
    except Exception as e:
        master_db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to update master password: {str(e)}")
    finally:
        master_db.close()
        
    # 2. Update in tenant database schema (comp_{user_id} or comp_{master_user_id}) using an isolated session
    # Try updating the schema of the request user_id, and also the schema of the master user_id just in case they differ
    schemas_to_update = {f"comp_{user_id}", f"comp_{master_user_id}"}
    
    for schema_name in schemas_to_update:
        tenant_db = SessionLocal()
        try:
            # Check if schema exists
            schema_exists = tenant_db.execute(
                text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :schema"),
                {"schema": schema_name}
            ).scalar()
            
            if schema_exists:
                tenant_db.execute(text(f"SET search_path TO {schema_name}, public"))
                tenant_user = tenant_db.query(User).filter(User.email == master_user_email).first()
                if tenant_user:
                    tenant_user.hashed_password = hashed
                    tenant_db.commit()
                else:
                    # Safe replication safeguard
                    tenant_user = User(
                        id=master_user_id,
                        email=master_user_email,
                        hashed_password=hashed,
                        **master_user_fields
                    )
                    tenant_db.add(tenant_user)
                    tenant_db.commit()
        except Exception as e:
            tenant_db.rollback()
            # Log or handle exception (non-fatal so it tries the other schema if applicable)
            print(f"Error updating schema {schema_name}: {e}")
        finally:
            tenant_db.close()
            
    return {"success": True, "message": "Password updated successfully"}


@router.get("/api/roles/")
async def get_roles(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    # Combine Role Master roles + distinct roles from RolePermission table + standard fallbacks
    perm_roles = db.query(RolePermission.role_name).distinct().all()
    role_list = set([r[0] for r in perm_roles if r[0]])
    try:
        master_roles = db.query(models.Role.role_name).all()
        role_list.update([r[0] for r in master_roles if r[0]])
    except Exception:
        pass
    role_list.update(["Administrator", "System Manager", "super_admin", "user"])
    return sorted(list(role_list), key=lambda s: s.lower())


@router.get("/api/role-permissions/{role_name}")
async def get_role_permissions(
    role_name: str,
    company_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.api.role_permissions import get_all_registered_doctypes, get_active_schema
    from app.utils import resolve_tenant_schema

    current_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_email,
        jwt_roles=current_user.get("roles"),
    )
    is_admin = is_admin_user(caller_roles)
    caller_role_set = {str(r).strip().lower() for r in caller_roles if r}
    if not is_admin and role_name.strip().lower() not in caller_role_set:
        raise HTTPException(status_code=403, detail="Not authorized to view permissions for other roles")

    schema = resolve_tenant_schema(db, current_user, company_id)
    DOCTYPES = get_all_registered_doctypes(db, schema)
    
    existing_perms = db.query(RolePermission).filter(
        func.lower(RolePermission.role_name) == role_name.strip().lower()
    ).all()
    
    existing_doctypes = {p.doctype for p in existing_perms}
    is_admin_role = is_admin_user([role_name])
    is_managed_role = db.query(models.Role).filter(
        func.lower(models.Role.role_name) == role_name.strip().lower()
    ).first() is not None

    # Only seed defaults when admin reads an untracked legacy role with no configured permissions yet
    if is_admin and not existing_perms and not is_managed_role:
        missing_doctypes = [d for d in DOCTYPES if d not in existing_doctypes]
        if missing_doctypes:
            for doctype in missing_doctypes:
                db.add(RolePermission(
                    role_name=role_name,
                    doctype=doctype,
                    can_read=True if is_admin_role else False,        
                    can_create=True if is_admin_role else False,
                    can_write=True if is_admin_role else False,
                    can_delete=True if is_admin_role else False,
                    can_submit=True if is_admin_role else False,
                    can_cancel=True if is_admin_role else False,
                    create_if_owner=False,
                    read_if_owner=False,
                    write_if_owner=False,
                    delete_if_owner=False,
                    submit_if_owner=False,
                    cancel_if_owner=False,
                ))
            db.commit()
    
    # Re-fetch all perms after potential insert
    perms = db.query(RolePermission).filter(
        func.lower(RolePermission.role_name) == role_name.strip().lower()
    ).all()
    
    return {
        "role": role_name,
        "doctypes": DOCTYPES,
        "permissions": [
            {
                "doctype": p.doctype,
                "can_create": True if is_admin_role else p.can_create,
                "can_read": True if is_admin_role else p.can_read,
                "can_write": True if is_admin_role else p.can_write,
                "can_delete": True if is_admin_role else p.can_delete,
                "can_submit": True if is_admin_role else p.can_submit,
                "can_cancel": True if is_admin_role else p.can_cancel,
                "create_if_owner": p.create_if_owner,
                "read_if_owner": p.read_if_owner,
                "write_if_owner": p.write_if_owner,
                "delete_if_owner": p.delete_if_owner,
                "submit_if_owner": p.submit_if_owner,
                "cancel_if_owner": p.cancel_if_owner,
            } for p in perms
        ]
    }



@router.post("/api/role-permissions/bulk")
async def save_role_permissions(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.permissions import is_admin_user
    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_user.get("email") or current_user.get("sub"),
        jwt_roles=current_user.get("roles"),
    )
    if not is_admin_user(caller_roles):
        raise HTTPException(status_code=403, detail="Only admins can manage permissions")

    role_name = payload["role_name"]
    permissions = payload["permissions"]  # list of dicts

    for item in permissions:
        perm = db.query(RolePermission).filter_by(
            role_name=role_name,
            doctype=item["doctype"]
        ).first()

        if not perm:
            perm = RolePermission(role_name=role_name, doctype=item["doctype"])

        # Main permissions
        perm.can_create = item.get("can_create", False)
        perm.can_read = item.get("can_read", False)
        perm.can_write = item.get("can_write", False)
        perm.can_delete = item.get("can_delete", False)
        perm.can_submit = item.get("can_submit", False)
        perm.can_cancel = item.get("can_cancel", False)
        
        # "If Owner" permissions
        perm.create_if_owner = item.get("create_if_owner", False)
        perm.read_if_owner = item.get("read_if_owner", False)
        perm.write_if_owner = item.get("write_if_owner", False)
        perm.delete_if_owner = item.get("delete_if_owner", False)
        perm.submit_if_owner = item.get("submit_if_owner", False)
        perm.cancel_if_owner = item.get("cancel_if_owner", False)

        db.add(perm)

    db.commit()
    return {"success": True, "message": f"Permissions updated for role: {role_name}"}



@router.get("/api/admin/master/users")
def get_all_tenant_users(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    current_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
    caller_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=current_email,
        jwt_roles=current_user.get("roles"),
    )
    if not any(str(r).strip().lower() in ("super_admin", "superadmin") for r in caller_roles):
        raise HTTPException(status_code=403, detail="Only Super Admin can access cross-tenant users")

    all_users = []
    
    db.execute(text("SET search_path TO public"))

    try:
        public_query = text("""
            SELECT 
                'public' AS company_schema, 
                id, 
                email, 
                COALESCE(first_name, 'Admin') as first_name, 
                COALESCE(last_name, 'User') as last_name, 
                'admin' as role, 
                'Active' as status 
            FROM public.users
        """)
        public_res = db.execute(public_query).mappings().all()
        print(f"DEBUG: Public users found: {len(public_res)}") 
        all_users.extend([dict(row) for row in public_res])
    except Exception as e:
        print(f"ERROR reading public schema: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Public DB Error: {str(e)}")

    try:
        schema_query = text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")
        schemas = db.execute(schema_query).scalars().all()

        for schema in schemas:
            users_query = text(f"""
                SELECT 
                    '{schema}' AS company_schema, 
                    id, 
                    email, 
                    COALESCE(first_name, '') as first_name, 
                    COALESCE(last_name, '') as last_name, 
                    role, 
                    'Active' as status 
                FROM {schema}.users
            """)
            try:
                schema_users = db.execute(users_query).mappings().all()
                all_users.extend([dict(row) for row in schema_users])
            except Exception as e:
                print(f"Skipping {schema} due to: {str(e)}")
                continue
        
        # Deduplicate users by email, preferring tenant records over public ones
        seen_emails = {}
        for u in all_users:
            email = u.get("email")
            if not email:
                continue
            existing = seen_emails.get(email)
            if not existing:
                seen_emails[email] = u
            else:
                if existing.get("company_schema") == "public" and u.get("company_schema") != "public":
                    seen_emails[email] = u
                    
        unique_users = list(seen_emails.values())
        return {"status": "success", "data": unique_users}

    except Exception as e:
        print(f"Master API Loop Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))