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

router = APIRouter()




@router.get("/api/users/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("user_id")
    email = current_user.get("email") or current_user.get("sub")
    role = current_user.get("role")
    
    # For admin user
    if email == "admin@example.com":
        return {
            "success": True,
            "user": {
                "id": user_id,
                "email": "admin@example.com",
                "role": "super_admin",
                "first_name": "Super",
                "last_name": "Admin",
            }
        }
    
    # For regular users, fetch from database
    try:
        from app.database import SessionLocal
        from app.models import User
        
        db = SessionLocal()
        user = db.query(User).filter(User.id == user_id).first()
        db.close()
        
        if user:
            return {
                "success": True,
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "role": user.role,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "designation": user.designation,
        "position": user.position,
                }
            }
    except Exception as e:
        print(f"Error fetching user: {e}")
    
    return {
        "success": True,
        "user": {
            "id": user_id,
            "email": email,
            "role": role,
            "first_name": "",
            "last_name": "",
        }
    }


def sync_user_to_master(db_user, action="create", company_name=None):
    from app.database import SessionLocal
    from app.models import User
    from sqlalchemy import text
    import traceback
    
    with open("sync_debug.log", "a") as f:
        f.write(f"\n--- Sync started for {db_user.email} (action={action}) ---\n")
        
    master_db = SessionLocal()
    try:
        path_before = master_db.execute(text("SHOW search_path")).scalar()
        master_db.execute(text("SET search_path TO public"))
        path_after = master_db.execute(text("SHOW search_path")).scalar()
        
        with open("sync_debug.log", "a") as f:
            f.write(f"Search path before reset: {path_before}\n")
            f.write(f"Search path after reset: {path_after}\n")
            
        master_user = master_db.query(User).filter(User.email == db_user.email).first()
        
        with open("sync_debug.log", "a") as f:
            f.write(f"Master user found: {master_user is not None}\n")
            if master_user:
                f.write(f"Master user email: {master_user.email}, hash before: {master_user.hashed_password}\n")

        if action == "delete":
            if master_user:
                master_db.delete(master_user)
                master_db.commit()
                with open("sync_debug.log", "a") as f:
                    f.write("User deleted from master database\n")

        elif action == "create":
            if not master_user:
                # Copy/insert user to the master database
                master_user = User(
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
                    designation=db_user.designation,
                    employee_type=db_user.employee_type,
                    company_name=company_name,
                    custom_fields=db_user.custom_fields,
                    is_recording=db_user.is_recording
                )
                master_db.add(master_user)
                master_db.commit()
                with open("sync_debug.log", "a") as f:
                    f.write("User replicated to master database\n")
            else:
                action = "update"

        if action == "update":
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
                master_user.designation = db_user.designation
                master_user.employee_type = db_user.employee_type
                master_user.hashed_password = db_user.hashed_password
                master_user.temp_password = getattr(db_user, 'temp_password', None)
                master_user.custom_fields = db_user.custom_fields
                master_user.is_recording = db_user.is_recording
                master_user.company_name = company_name or master_user.company_name
                
                master_db.commit()
                with open("sync_debug.log", "a") as f:
                    f.write(f"User updated in master database, new hash: {master_user.hashed_password}\n")

    except Exception as e:
        master_db.rollback()
        with open("sync_debug.log", "a") as f:
            f.write(f"EXCEPTION: {e}\n")
            f.write(traceback.format_exc() + "\n")
    finally:
        master_db.close()
        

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
        current_role = current_user.get("role")
        if current_role not in ADMIN_ROLES:
            raise HTTPException(status_code=403, detail="Not authorized")

        if user_data.role == "admin" and current_role != "super_admin":
            raise HTTPException(status_code=403, detail="Only Super Admin can create Admin accounts")

        # 2. Check if user exists
        existing_user = db.query(User).filter(User.email == user_data.email).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")

        # 3. Password Hashing
        hashed = get_password_hash(user_data.password)

        # 4. Handle Custom Fields
        base_fields = set(schemas.UserCreate.model_fields.keys())
        all_data = user_data.model_dump()
        custom_fields_data = {k: v for k, v in all_data.items() if k not in base_fields}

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
            role=user_data.role,
            designation=user_data.designation or "Employee",
            employee_type=user_data.employee_type,
         company_id=current_user.get("company_id"),
            
            custom_fields=custom_fields_data
        )
        
        db.add(new_user)
        db.commit() # Initial Save

        # 6. Roles & Permissions Logic
        DOCTYPES = [
            'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
            'Salutation', 'Source', 'Territory', 'Industry',
            'MarketSegment', 'Gender', 'Country', 'Currency', 
            'Customer', 'PriceList', 'CustomerGroup'
        ]
        
        is_admin_role = new_user.role in ADMIN_ROLES or (new_user.role and new_user.role.lower() in ["super_admin", "superadmin", "admin", "system admin", "administrator"])
        for doctype in DOCTYPES:
            existing_perm = db.query(RolePermission).filter_by(
                role_name=new_user.role,
                doctype=doctype
            ).first()
            
            if not existing_perm:
                db.add(RolePermission(
                    role_name=new_user.role,
                    doctype=doctype,
                    can_read=True,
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
            "id": new_user.id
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
    limit: int = 20,
    search: str = "",
    exclude_admins: bool = False,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(models.User)

    current_role = current_user.get("role")
    current_user_id = current_user.get("user_id")

    # Only superadmins/admins can see all users; regular users only see themselves
    if current_role not in ["super_admin", "superadmin", "admin", "System Admin", "Administrator"]:
        query = query.filter(models.User.email == (current_user.get("email") or current_user.get("sub")))
    else:
        # If they are a company administrator (not super_admin), they shouldn't see the global super_admin
        if current_role not in ["super_admin", "superadmin"]:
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
            "app_password": user.app_password if current_role in ["super_admin", "superadmin", "admin", "System Admin", "Administrator"] else None,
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

    current_role = current_user.get("role")
    current_user_id = current_user.get("user_id")

    # Only superadmins/admins can see all users; regular users only see themselves
    if current_role not in ["super_admin", "superadmin", "admin", "System Admin", "Administrator"]:
        query = query.filter(models.User.email == (current_user.get("email") or current_user.get("sub")))
    else:
        # If they are a company administrator (not super_admin), they shouldn't see the global super_admin
        if current_role not in ["super_admin", "superadmin"]:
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
    is_own_profile = current_user["user_id"] == user_id
    is_admin = current_user["role"] in ADMIN_ROLES

    # Must be editing own profile OR be an admin
    if not is_own_profile and not is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")

    existing_user = db.query(User).filter(User.id == user_id).first()
    if not existing_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Non-admins cannot change their own role
    if not is_admin and data.role is not None:
        raise HTTPException(status_code=403, detail="Only admins can change roles")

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
            existing_user.roles = data.roles
            existing_user.role = data.roles[0] if data.roles else 'user'
        elif data.role is not None:
            existing_user.role = data.role
            existing_user.roles = [data.role]
    if data.employee_type is not None:
        existing_user.employee_type = data.employee_type
    if data.gender is not None:
        existing_user.gender = data.gender
    if data.language is not None:
        existing_user.language = data.language
    if data.timezone is not None:
        existing_user.timezone = data.timezone

        # USER FOUR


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
    if custom_fields_data:
        existing_user.custom_fields = custom_fields_data

    db.commit()
    db.refresh(existing_user)
    
    # Sync update to master DB
    sync_user_to_master(existing_user, action="update")
    
    return {"success": True, "detail": "User updated successfully"}


@router.delete("/api/users/{user_id}")
async def delete_user(
    user_id: int, 
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)  # Add this
):
    if current_user["role"] not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized to delete users")

    user_to_delete = db.query(User).filter(User.id == user_id).first()
    if not user_to_delete:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user_to_delete.role == "super_admin":
        raise HTTPException(status_code=400, detail="Cannot delete super admin")
    
    if user_to_delete.email == current_user["email"]:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")

    db.delete(user_to_delete)
    db.commit()
    
    # Sync deletion to master DB
    sync_user_to_master(user_to_delete, action="delete")
    
    return {"success": True, "detail": "User deleted"}



@router.get("/api/users/{user_id}")
async def get_user_by_id(
    user_id: int, 
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)  # Add this
):
    # Cast user IDs to integers for a bulletproof comparison
    current_uid = int(current_user["user_id"]) if current_user.get("user_id") is not None else None
    target_uid = int(user_id) if user_id is not None else None
    
    is_own_profile = (current_uid == target_uid)
    
    # Check if user is admin or super_admin case-insensitively
    user_role = str(current_user.get("role", "")).strip().lower()
    is_admin = user_role in [r.lower() for r in ADMIN_ROLES] or user_role in ["super_admin", "superadmin", "admin"]

    if not is_own_profile and not is_admin:
        raise HTTPException(status_code=403, detail="You don't have permission to view this user's details")

    user = db.query(User).filter(User.id == user_id).first()
    
    # SAFEGUARD: If user is not found in the current tenant schema (search path),
    # check if they exist in the public schema and replicate/load them.
    if not user:
        try:
            # Switch search path to public
            db.execute(text("SET search_path TO public"))
            public_user = db.query(User).filter(User.id == user_id).first()
            
            if public_user:
                # If target is a super_admin, we can load them directly from public schema
                if public_user.role == "super_admin":
                    user = public_user
                else:
                    # Copy/insert to the tenant schema
                    schema_name = f"comp_{current_user['user_id']}"
                    db.execute(text(f"SET search_path TO {schema_name}, public"))
                    
                    # Double check to prevent unique constraint violation
                    tenant_user_exists = db.query(User).filter(User.id == user_id).first()
                    if not tenant_user_exists:
                        new_tenant_user = User(
                            id=public_user.id,
                            email=public_user.email,
                            hashed_password=public_user.hashed_password,
                            first_name=public_user.first_name,
                            middle_name=public_user.middle_name,
                            last_name=public_user.last_name,
                            mobile=public_user.mobile,
                            phone=public_user.phone,
                            gender=public_user.gender,
                            birth_date=public_user.birth_date,
                            location=public_user.location,
                            language=public_user.language,
                            timezone=public_user.timezone,
                            role=public_user.role,
                            designation=public_user.designation,
                            employee_type=public_user.employee_type,
                            company_name=public_user.company_name,
                            custom_fields=public_user.custom_fields,
                            is_recording=public_user.is_recording
                        )
                        db.add(new_tenant_user)
                        db.commit()
                        user = new_tenant_user
                        print(f"✅ Safeguard: Replicated user {public_user.email} (ID {user_id}) to schema {schema_name}")
                    else:
                        user = tenant_user_exists
            else:
                # Switch search path back to tenant schema
                schema_name = f"comp_{current_user['user_id']}"
                db.execute(text(f"SET search_path TO {schema_name}, public"))
        except Exception as e:
            print(f"⚠️ Safeguard replication failed: {e}")
            db.rollback()
            # Try to switch back
            try:
                schema_name = f"comp_{current_user['user_id']}"
                db.execute(text(f"SET search_path TO {schema_name}, public"))
            except:
                pass

    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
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
    # Check if user is changing their own password or has admin rights
    if current_user["user_id"] != user_id and current_user["role"] not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    with open("sync_debug.log", "a") as f:
        f.write(f"\n=== change_password called for user_id={user_id} ===\n")
        
    try:
        path = db.execute(text("SHOW search_path")).scalar()
        with open("sync_debug.log", "a") as f:
            f.write(f"Endpoint search_path: {path}\n")
            
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            with open("sync_debug.log", "a") as f:
                f.write("User not found in current schema!\n")
            raise HTTPException(status_code=404, detail="User not found")
            
        with open("sync_debug.log", "a") as f:
            f.write(f"Loaded user email: {user.email}, company: {user.company_name}, hashed_pwd before: {user.hashed_password}\n")
            
        new_password = request.get("new_password")
        hashed = get_password_hash(new_password)
        with open("sync_debug.log", "a") as f:
            f.write(f"Generated new hash for update: {hashed}\n")
            
        user.hashed_password = hashed
        db.commit()
        db.refresh(user)
        
        with open("sync_debug.log", "a") as f:
            f.write(f"User after commit & refresh email: {user.email}, hashed_pwd: {user.hashed_password}\n")
            
        # Sync password update to master DB
        sync_user_to_master(user, action="update")
        
        return {"success": True, "message": "Password updated successfully"}
    except Exception as e:
        with open("sync_debug.log", "a") as f:
            f.write(f"Endpoint EXCEPTION: {e}\n")
        raise e



@router.get("/api/role-permissions/{role_name}")
async def get_role_permissions(role_name: str, db: Session = Depends(get_db)):
    DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency'
    ]
    
    existing_perms = db.query(RolePermission).filter(
        RolePermission.role_name == role_name
    ).all()
    
    existing_doctypes = {p.doctype for p in existing_perms}
    
    # Only seed doctypes that are completely missing for this role
    missing_doctypes = [d for d in DOCTYPES if d not in existing_doctypes]
    
    is_admin_role = role_name in ADMIN_ROLES or (role_name and role_name.lower() in ["super_admin", "superadmin", "admin", "system admin", "administrator"])
    if missing_doctypes:
        for doctype in missing_doctypes:
            db.add(RolePermission(
                role_name=role_name,
                doctype=doctype,
                can_read=True,        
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
        RolePermission.role_name == role_name
    ).all()
    
    is_admin_role = role_name in ADMIN_ROLES or role_name.lower() in ["super_admin", "superadmin", "admin", "system admin", "administrator"]
    
    return {
        "role": role_name,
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
    if current_user["role"] not in ADMIN_ROLES:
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
    user_role = current_user.get("role")
    if user_role not in ["super_admin", "Administrator"]:
        raise HTTPException(status_code=403, detail="സൂപ്പർ അഡ്മിന് മാത്രമേ അനുവാദമുള്ളൂ")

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
        
        return {"status": "success", "data": all_users}

    except Exception as e:
        print(f"Master API Loop Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


def sync_user_to_master(db_user, action="create"): 
    from app.database import SessionLocal
    from app.models import User
    from sqlalchemy import text
    
    master_db = SessionLocal()
    try:
        master_user = master_db.query(User).filter(User.email == db_user.email).first()

        if action == "delete":
            if master_user:
                master_db.delete(master_user)
                master_db.commit()
                print(f"User {db_user.email} deleted from master database")

        elif action == "create":
            if not master_user:
                master_user = User(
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
                    designation=db_user.designation,
                    employee_type=db_user.employee_type,
                    
                    company_id=db_user.company_id, 
                    
                    custom_fields=db_user.custom_fields,
                    is_recording=db_user.is_recording
                )
                master_db.add(master_user)
                master_db.commit()
                print(f"User {db_user.email} replicated to master database")
            else:
                action = "update"

        if action == "update":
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
                master_user.designation = db_user.designation
                master_user.employee_type = db_user.employee_type
                master_user.hashed_password = db_user.hashed_password
                master_user.temp_password = getattr(db_user, 'temp_password', None)
                master_user.custom_fields = db_user.custom_fields
                master_user.is_recording = db_user.is_recording
                
                master_user.company_id = db_user.company_id 
                
                master_db.commit()
                print(f"User {db_user.email} updated in master database")

    except Exception as e:
        master_db.rollback()
        print(f"Error syncing user {db_user.email} to master: {e}")
    finally:
        master_db.close()