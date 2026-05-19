from app.permissions import has_permission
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
from app.utils import ADMIN_ROLES, get_utc_now, convert_to_utc, sync_user_to_master, UPLOAD_DIR, LEADS_UPLOAD_DIR, log_activity

router = APIRouter()
DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency', 'Customer', 'PriceList','CustomerGroup','ModeOfPayment','PaymentTerm','PaymentTermsTemplate'
    ]


@router.post("/api/leads/{lead_id}/attachments")
async def upload_lead_attachment(
    lead_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    lead_folder = os.path.join(LEADS_UPLOAD_DIR, lead_id)
    if not os.path.exists(lead_folder):
        os.makedirs(lead_folder)
    file_path = os.path.join(lead_folder, file.filename)
    if os.path.exists(file_path):
        filename_parts = os.path.splitext(file.filename)
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        file_path = os.path.join(lead_folder, f"{filename_parts[0]}_{timestamp}{filename_parts[1]}")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    file_size = os.path.getsize(file_path)
    new_attachment = models.LeadAttachment(
        lead_id=lead_id,
        file_name=os.path.basename(file_path),
        file_path=file_path,
        file_type=file.content_type,
        file_size=file_size,
        uploaded_by=current_user.get("email"),
        created_at=get_utc_now()
    )
    db.add(new_attachment)
    db.commit()
    db.refresh(new_attachment)
    return new_attachment



@router.get("/api/leads/{lead_id}/attachments")
def get_lead_attachments(
    lead_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    attachments = db.query(models.LeadAttachment).filter(
        models.LeadAttachment.lead_id == lead_id
    ).order_by(models.LeadAttachment.created_at.desc()).all()
    result = []
    for att in attachments:
        relative_path = att.file_path.replace("\\", "/") 
        result.append({
            "id": att.id,
            "lead_id": att.lead_id,
            "file_name": att.file_name,
            "file_type": att.file_type,
            "file_size": att.file_size,
            "uploaded_by": att.uploaded_by,
            "created_at": att.created_at,
            "url": f"/{relative_path}"
        })
    return result



@router.post("/api/leads", response_model=schemas.LeadResponse)
async def create_lead(
    lead_data: schemas.LeadCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Lead", "create"):
        raise HTTPException(403, "You do not have permission to create leads")
    print("DEBUG - current_user:", current_user)
    
    # Check for unique email to avoid raw 500 UniqueViolation errors
    if lead_data.email:
        existing_lead = db.query(models.Lead).filter(models.Lead.email == lead_data.email).first()
        if existing_lead:
            raise HTTPException(
                status_code=400,
                detail=f"A lead with email '{lead_data.email}' already exists!"
            )
    current_year = datetime.now().year
    prefix = f"CRM-LEAD-{current_year}-"

    last_lead = db.query(models.Lead).filter(
        models.Lead.series.like(f"{prefix}%")
    ).order_by(models.Lead.series.desc()).first()

    if last_lead and last_lead.series:
        try:
            last_no = int(last_lead.series.split("-")[-1])
            new_no = last_no + 1
        except:
            new_no = 1
    else:
        new_no = 1

    new_generated_id = f"{prefix}{str(new_no).zfill(4)}"

    lead_dict = lead_data.dict()
    lead_dict["series"] = new_generated_id 
    lead_dict["created_at"] = get_utc_now()  # Add UTC created_at
    lead_dict["updated_at"] = get_utc_now()  # Add UTC updated_at 
    
    # Auto-populate lead_owner with the logged-in user's email
    lead_dict["lead_owner"] = current_user.get("email")
    
    new_lead = models.Lead(**lead_dict)

    if lead_data.first_name:
        last_name = lead_data.last_name if lead_data.last_name else ""
        new_lead.full_name = f"{lead_data.first_name} {last_name}".strip()

    db.add(new_lead)
    db.commit()
    db.refresh(new_lead)
    
    # ← ADD THIS ACTIVITY LOGGING
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=new_lead.id,
        action="CREATE",
        description=f"created this lead",
        user_email=current_user.get("email")
    )
    
    return new_lead


@router.get("/api/leads", response_model=list[schemas.LeadResponse])
async def get_leads(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_role = current_user.get("role")
    user_email = current_user.get("email")
    
    print(f" GET /leads - User: {user_email}, Role: {user_role}")
    
    # Check if user has read permission
    if not has_permission(db, user_role, "Lead", "read", None, user_email):
        raise HTTPException(status_code=403, detail="You don't have permission to view leads")
    
    # Get permission details to check if owner-restricted
    perm = db.query(RolePermission).filter(
        RolePermission.role_name == user_role,
        RolePermission.doctype == "Lead"
    ).first()
    
    query = db.query(models.Lead)
    
    # If user is not admin, only show their own leads
    if user_role not in ["super_admin", "admin", "System Admin", "Administrator"]:
        # Check if read_if_owner is True or just filter by owner
        if perm and perm.read_if_owner:
            print(f" Showing only leads owned by: {user_email}")
            query = query.filter(models.Lead.lead_owner == user_email)
        else:
            # Even if read_if_owner is False, non-admins should only see their own leads
            print(f" Filtering leads for: {user_email}")
            query = query.filter(models.Lead.lead_owner == user_email)
    
    leads = query.order_by(models.Lead.created_at.desc()).all()
    print(f" Returning {len(leads)} leads for {user_email}")
    return leads



@router.get("/api/leads/{lead_id}", response_model=schemas.LeadResponse)
async def get_lead(
    lead_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Optional permission check
    user_role = current_user.get("role")
    user_email = current_user.get("email")
    
    if user_role not in ["super_admin", "admin", "sales_manager"]:
        if db_lead.lead_owner != user_email:
            raise HTTPException(status_code=403, detail="Permission denied")
    
    return db_lead



@router.put("/api/leads/{lead_id}", response_model=schemas.LeadResponse)
async def update_lead(
    lead_id: str,
    lead_update: schemas.LeadCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not db_lead:
        raise HTTPException(404, "Lead not found")

    if not has_permission(db, current_user["role"], "Lead", "write", db_lead.lead_owner, current_user["email"]):
        raise HTTPException(403, "Not authorized to edit this lead")

    # Production-level ownership check
    user_role = current_user.get("role")
    user_email = current_user.get("email")

    if user_role not in ["super_admin", "admin", "sales_manager"]:
        if db_lead.lead_owner != user_email:
            raise HTTPException(status_code=403, detail="Not authorized to edit this lead")
            
    # Check for unique email to avoid raw 500 UniqueViolation errors during updates
    if lead_update.email:
        existing_lead = db.query(models.Lead).filter(
            models.Lead.email == lead_update.email,
            models.Lead.id != lead_id
        ).first()
        if existing_lead:
            raise HTTPException(
                status_code=400,
                detail=f"Another lead with email '{lead_update.email}' already exists!"
            )

    update_data = lead_update.dict(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_lead, key, value)

    if lead_update.first_name:
        last_name = lead_update.last_name if lead_update.last_name else ""
        db_lead.full_name = f"{lead_update.first_name} {last_name}".strip()

    db_lead.updated_at = get_utc_now()  # Use UTC instead of datetime.now()

    db.commit()
    db.refresh(db_lead)
    
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="UPDATE",
        description=f"last edited this",
        user_email=current_user.get("email")
    )
    
    return db_lead



@router.delete("/api/leads/{lead_id}")
async def delete_lead(
    lead_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not db_lead:
        raise HTTPException(404, "Lead not found")

    if not has_permission(db, current_user["role"], "Lead", "delete", db_lead.lead_owner, current_user["email"]):
        raise HTTPException(403, "Not authorized to delete this lead")

    db.delete(db_lead)
    db.commit()
    return {"message": "Lead deleted"}


@router.get("/api/admin/all-leads", response_model=list[schemas.LeadResponse])
async def get_all_leads_admin(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user.get("role") not in ["super_admin", "admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")
    leads = db.query(models.Lead).order_by(models.Lead.created_at.desc()).all()
    return leads


@router.get("/api/admin/master/leads/{lead_id}", response_model=schemas.LeadResponse)
async def get_master_lead_admin(
    lead_id: str,
    company_schema: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user.get("role") not in ["super_admin", "admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return db_lead


@router.delete("/api/admin/master/leads/{lead_id}")
async def delete_master_lead_admin(
    lead_id: str,
    company_schema: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user.get("role") not in ["super_admin", "admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    db.delete(db_lead)
    db.commit()
    return {"message": "Lead deleted successfully"}


