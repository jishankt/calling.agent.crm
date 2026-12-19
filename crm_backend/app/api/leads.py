from app.permissions import (
    has_permission,
    check_doc_permission,
    normalize_roles,
    is_admin_user,
    resolve_user_effective_roles,
)
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request, Response, Form, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func, text, create_engine, or_
from typing import Optional, List, Annotated
from uuid import UUID
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
import os
import shutil
import json
import re
import requests

from app.database import get_db
from app import database, models, schemas
from app.schemas import *
from app.models import *
from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context
from app.utils import ADMIN_ROLES, get_utc_now, convert_to_utc, sync_user_to_master, UPLOAD_DIR, LEADS_UPLOAD_DIR, log_activity
from app.mail_config import get_mail_config
from fastapi_mail import FastMail, MessageSchema, MessageType

router = APIRouter()


def _apply_validated_company_schema(db: Session, current_user: dict, company_schema: Optional[str]):
    """Allow Super Admin to switch to a validated tenant schema; reject all other callers."""
    if not company_schema:
        return

    user_role = (current_user or {}).get("role")
    user_email = (current_user or {}).get("email")
    jwt_roles = (current_user or {}).get("roles")
    effective_roles = (
        normalize_roles(jwt_roles, user_role)
        if jwt_roles
        else resolve_user_effective_roles(db, user_role=user_role, user_email=user_email)
    )
    is_super_admin = any(
        str(r or "").strip().lower() in ("super_admin", "superadmin")
        for r in effective_roles
    )
    if not is_super_admin:
        raise HTTPException(
            status_code=403,
            detail="Cross-tenant schema switching is restricted to Super Admin.",
        )

    cleaned = company_schema.strip()
    if not re.fullmatch(r"(?:public|comp_[A-Za-z0-9_]+)", cleaned):
        raise HTTPException(status_code=400, detail="Invalid company schema.")

    schema_exists = db.execute(
        text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :schema_name LIMIT 1"),
        {"schema_name": cleaned},
    ).scalar()
    if not schema_exists:
        raise HTTPException(status_code=404, detail="Company schema not found.")

    db.active_schema = cleaned
    db.execute(text(f'SET search_path TO "{cleaned}", public'))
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
    check_doc_permission(db, current_user, "Lead", "write", record=lead)
    
    lead_folder = os.path.join(LEADS_UPLOAD_DIR, lead_id)
    if not os.path.exists(lead_folder):
        os.makedirs(lead_folder)
    
    # Generate unique filename
    import uuid
    file_extension = os.path.splitext(file.filename)[1]
    safe_filename = f"{uuid.uuid4().hex}{file_extension}"
    file_path = os.path.join(lead_folder, safe_filename)
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    file_size = os.path.getsize(file_path)
    
    # Create database record
    new_attachment = models.LeadAttachment(
        lead_id=lead_id,
        file_name=file.filename,
        file_path=file_path,
        file_type=file.content_type,
        file_size=file_size,
        uploaded_by=current_user.get("email"),
        created_at=get_utc_now()
    )
    
    
    db.add(new_attachment)
    db.commit()
    db.refresh(new_attachment)
    
    response_data = {
        "id": new_attachment.id,
        "lead_id": new_attachment.lead_id,
        "file_name": new_attachment.file_name,
        "file_type": new_attachment.file_type,
        "file_size": new_attachment.file_size,
        "uploaded_by": new_attachment.uploaded_by,
        "created_at": new_attachment.created_at,
        "url": f"/uploads/leads/{lead_id}/{safe_filename}"
    }
    
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="DOCUMENT_UPLOAD",
        description=file.filename,
        user_email=current_user.get("email")
    )
    
    return response_data



@router.get("/api/leads/{lead_id}/attachments")
def get_lead_attachments(
    lead_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    check_doc_permission(db, current_user, "Lead", "read", record=lead)

    attachments = db.query(models.LeadAttachment).filter(
        models.LeadAttachment.lead_id == lead_id
    ).order_by(models.LeadAttachment.created_at.desc()).all()
    
    result = []
    for att in attachments:
        # Get just the filename from the full path
        filename = os.path.basename(att.file_path)
        
        result.append({
            "id": att.id,
            "lead_id": att.lead_id,
            "file_name": att.file_name,
            "file_type": att.file_type,
            "file_size": att.file_size,
            "uploaded_by": att.uploaded_by,
            "created_at": att.created_at.isoformat() if att.created_at else None,
            "url": f"/uploads/leads/{lead_id}/{filename}"  # Remove /api prefix
        })
    
    return result


@router.delete("/api/leads/attachments/{attachment_id}")
async def delete_lead_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Delete a lead attachment by ID"""
    
    # Find the attachment
    attachment = db.query(models.LeadAttachment).filter(models.LeadAttachment.id == attachment_id).first()
    
    if not attachment:
        raise HTTPException(status_code=404, detail="Attachment not found")
    
    # Check permission - only lead owner or admin can delete
    lead = db.query(models.Lead).filter(models.Lead.id == attachment.lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Associated lead not found")
    
    # Check if user has permission to delete this attachment
    check_doc_permission(db, current_user, "Lead", "delete", record=lead)
    
    # Delete the physical file from disk
    if attachment.file_path and os.path.exists(attachment.file_path):
        try:
            os.remove(attachment.file_path)
            print(f"Deleted file: {attachment.file_path}")
        except Exception as e:
            print(f"Error deleting file: {e}")
            # Continue even if file deletion fails - we'll still remove the database record
    
    # Delete the database record
    db.delete(attachment)
    db.commit()
    
    # Log the activity
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=attachment.lead_id,
        action="ATTACHMENT_DELETE",
        description=f"deleted attachment '{attachment.file_name}'",
        user_email=current_user.get("email")
    )
    
    return {"message": "Attachment deleted successfully", "id": attachment_id}


# Optional: Alternative endpoint with lead_id in path (more RESTful)
@router.delete("/api/leads/{lead_id}/attachments/{attachment_id}")
async def delete_lead_attachment_with_lead(
    lead_id: str,
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Delete a lead attachment by lead ID and attachment ID"""
    
    # Verify lead exists
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    check_doc_permission(db, current_user, "Lead", "write", record=lead)
    
    # Find the attachment
    attachment = db.query(models.LeadAttachment).filter(
        models.LeadAttachment.id == attachment_id,
        models.LeadAttachment.lead_id == lead_id
    ).first()
    
    if not attachment:
        raise HTTPException(status_code=404, detail="Attachment not found")
    
    # Check permission
    check_doc_permission(db, current_user, "Lead", "delete", record=lead)
    
    # Delete the physical file
    if attachment.file_path and os.path.exists(attachment.file_path):
        try:
            os.remove(attachment.file_path)
        except Exception as e:
            print(f"Error deleting file: {e}")
    
    # Delete the database record
    db.delete(attachment)
    db.commit()
    
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="ATTACHMENT_DELETE",
        description=f"deleted attachment '{attachment.file_name}'",
        user_email=current_user.get("email")
    )
    
    return {"message": "Attachment deleted successfully"}



@router.post("/api/leads", response_model=schemas.LeadResponse)
async def create_lead(
    lead_data: schemas.LeadCreate, 
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Lead", "create")
    print("DEBUG - current_user:", current_user)
    
    # Check for unique email to avoid raw 500 UniqueViolation errors
    if lead_data.email:
        existing_lead = db.query(models.Lead).filter(models.Lead.email == lead_data.email).first()
        if existing_lead:
            raise HTTPException(
                status_code=400,
                detail=f"A lead with email '{lead_data.email}' already exists!"
            )
            
    # Validate mandatory fields required by ERPNext
    missing_fields = []
    if not lead_data.email: missing_fields.append("Email")
    if not lead_data.mobile_no and not lead_data.phone: missing_fields.append("Mobile No or Phone")
    if not lead_data.organization_name: missing_fields.append("Company/Organization Name")
    if not lead_data.industry: missing_fields.append("Industry")
    if not lead_data.territory: missing_fields.append("Territory")
    if not lead_data.country: missing_fields.append("Country")
    if not lead_data.date: missing_fields.append("Date")
    if not lead_data.status: missing_fields.append("Status")
    
    if missing_fields:
        raise HTTPException(
            400, 
            f"The following fields are mandatory for ERP Sync: {', '.join(missing_fields)}"
        )

    from app.utils import validate_transaction_territory
    validate_transaction_territory(db, territory_name=lead_data.territory)
        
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
    
    # Set lead_owner to the user who creates it (or what frontend passes)
    if not lead_dict.get("lead_owner"):
        lead_dict["lead_owner"] = current_user.get("email") 
        
    # Auto-assign 'assigned_to' based on active tenant's Territory mapping
    if (
        not lead_dict.get("assigned_to")
        and lead_dict.get("country")
        and lead_dict.get("territory")
        and getattr(db, "active_schema", "public") != "public"
    ):
        from app.models import UserAreaMapping, User
        # Find if a user in the active tenant is mapped to this country and territory
        mappings = db.query(UserAreaMapping).all()
        
        def _match_ignore_case(val, val_list):
            if not val or not val_list: return False
            return str(val).lower().strip() in [str(x).lower().strip() for x in val_list]

        mapping = next((m for m in mappings if _match_ignore_case(lead_dict.get("country"), m.countries) and _match_ignore_case(lead_dict.get("territory"), m.territories)), None)
        
        if mapping:
            mapped_user = db.query(User).filter(User.id == mapping.user_id).first()
            if mapped_user and mapped_user.email:
                lead_dict["assigned_to"] = mapped_user.email
        
    new_lead = models.Lead(**lead_dict)

    if lead_data.first_name:
        last_name = lead_data.last_name if lead_data.last_name else ""
        new_lead.full_name = f"{lead_data.first_name} {last_name}".strip()

    db.add(new_lead)
    db.commit()

    print(f"[INFO] new_lead.id after commit: {new_lead.id}")
    
    # Generate Notifications for assignment
    lead_display = getattr(new_lead, "series", None) or getattr(new_lead, "full_name", getattr(new_lead, "id", "Unknown"))
    
    if new_lead.assigned_to:
        assigned_emails = set([e.strip() for e in new_lead.assigned_to.split(",") if e.strip()])
        for user_email in assigned_emails:
            if user_email != current_user.get("email"):
                notification = models.Notification(
                    user_email=user_email,
                    message=f"You have been assigned to a new Lead: {lead_display}",
                    link=f"/leadlist?search={lead_display}"
                )
                db.add(notification)
                
    if new_lead.lead_owner and new_lead.lead_owner != current_user.get("email"):
        if not new_lead.assigned_to or new_lead.lead_owner not in new_lead.assigned_to:
            notification = models.Notification(
                user_email=new_lead.lead_owner,
                message=f"You are the owner of a new Lead: {lead_display}",
                link=f"/leadlist?search={lead_display}"
            )
            db.add(notification)
            
    db.commit()
    
    # ← ADD THIS ACTIVITY LOGGING
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=new_lead.id,
        action="CREATE",
        description=f"created this lead",
        user_email=current_user.get("email")
    )
    
    # -------------------------------------------------------------
    # OUTBOUND SYNC TO ERP (TENANT-SPECIFIC CREDENTIALS)
    # -------------------------------------------------------------
    if not new_lead.is_from_erp:
        target_schema_name = getattr(db, "active_schema", "public")
        company_id_for_sync = current_user.get("company_id")
        user_id_for_sync = current_user.get("id") or current_user.get("user_id")

        def push_to_erp(lead_id: str, lead_dict: dict, comp_id: str, u_id: str, schema_name: str):
            from app.database import SessionLocal
            from app.models import Integration, IntegrationAuditLog, Lead

            # 1. Fetch Tenant's specific ERPNext integration settings
            db_pub = SessionLocal()
            integration = None
            try:
                db_pub.execute(text("SET search_path TO public"))
                resolved_comp_id = comp_id
                if not resolved_comp_id and u_id:
                    comp_row = db_pub.execute(
                        text("SELECT id FROM public.companies WHERE owner_id = :owner_id LIMIT 1"),
                        {"owner_id": u_id}
                    ).first()
                    if comp_row:
                        resolved_comp_id = str(comp_row[0])
                if not resolved_comp_id:
                    resolved_comp_id = f"comp_{u_id}"

                integration = db_pub.query(Integration).filter(
                    Integration.company_id == str(resolved_comp_id),
                    Integration.integration_name == "ERPNext",
                    Integration.is_active == True
                ).first()
            finally:
                db_pub.close()

            if not integration or not integration.base_url or not integration.api_key:
                print(f"[ERP OUTBOUND SKIPPED] No active ERPNext integration for tenant {comp_id or u_id}")
                return

            if integration.sync_direction in ["inbound_only"]:
                print(f"[ERP OUTBOUND SKIPPED] Sync direction is inbound_only for tenant {comp_id or u_id}")
                return

            # Prepare auth header: handles "token key:secret" or direct key/secret format
            erp_token = integration.api_key.strip() if integration.api_key else ""
            if integration.api_secret and not erp_token.startswith("token "):
                auth_header_val = f"token {erp_token}:{integration.api_secret.strip()}"
            elif not erp_token.startswith("token ") and ":" in erp_token:
                auth_header_val = f"token {erp_token}"
            else:
                auth_header_val = erp_token if erp_token.startswith("token ") else f"token {erp_token}"

            erp_url = f"{integration.base_url.strip().rstrip('/')}/api/resource/Lead"
            headers = {
                "Authorization": auth_header_val,
                "Content-Type": "application/json"
            }

            erp_payload = {
                "lead_name": lead_dict.get("full_name") or f"{lead_dict.get('first_name', '')} {lead_dict.get('last_name', '')}".strip(),
                "first_name": lead_dict.get("first_name"),
                "middle_name": lead_dict.get("middle_name"),
                "last_name": lead_dict.get("last_name"),
                "salutation": lead_dict.get("salutation"),
                "gender": lead_dict.get("gender"),
                "job_title": lead_dict.get("job_title"),
                "source": lead_dict.get("source"),
                "request_type": lead_dict.get("request_type"),
                "type": lead_dict.get("lead_type"),
                "email_id": lead_dict.get("email"),
                "mobile_no": lead_dict.get("mobile_no"),
                "phone": lead_dict.get("phone") or lead_dict.get("mobile_no"),
                "phone_ext": lead_dict.get("phone_ext"),
                "company_name": lead_dict.get("organization_name"),
                "no_of_employees": lead_dict.get("no_of_employees"),
                "annual_revenue": lead_dict.get("annual_revenue"),
                "industry": lead_dict.get("industry"),
                "market_segment": lead_dict.get("market_segment"),
                "territory": lead_dict.get("territory"),
                "country": lead_dict.get("country"),
                "city": lead_dict.get("city"),
                "state": lead_dict.get("state_province"),
                "custom_date": str(lead_dict.get("date")) if lead_dict.get("date") else None,
                "status": lead_dict.get("status"),
                "qualification_status": lead_dict.get("qualification_status"),
                "qualified_by": lead_dict.get("qualified_by"),
                "qualified_on": str(lead_dict.get("qualified_on")) if lead_dict.get("qualified_on") else None,
                "campaign_name": lead_dict.get("campaign_name"),
                "language": lead_dict.get("print_language"),
                "disabled": 1 if lead_dict.get("disabled") else 0,
                "unsubscribed": 1 if lead_dict.get("unsubscribed") else 0,
                "blog_subscriber": 1 if lead_dict.get("blog_subscriber") else 0
            }

            try:
                res = requests.post(erp_url, json=erp_payload, headers=headers, timeout=12)
                
                # Auto-remediation for Frappe LinkValidationError (417)
                if res.status_code == 417 and "LinkValidationError" in res.text:
                    try:
                        import re
                        match = re.search(r'Could not find ([^"\\]*)', res.text)
                        if match:
                            missing_str = match.group(1)
                            field_info = {
                                "Salutation": ("Salutation", "salutation", lambda v: {"salutation": v}),
                                "Source": ("Lead Source", "source", lambda v: {"source_name": v}),
                                "Territory": ("Territory", "territory", lambda v: {"territory_name": v, "parent_territory": "All Territories"}),
                                "Campaign Name": ("Campaign", "campaign_name", lambda v: {"campaign_name": v}),
                                "Print Language": ("Print Language", "language", lambda v: {"print_language": v}),
                                "Industry": ("Industry Type", "industry", lambda v: {"industry": v}),
                                "Market Segment": ("Market Segment", "market_segment", lambda v: {"market_segment": v}),
                                "Country": ("Country", "country", lambda v: {"country_name": v}),
                            }
                            
                            erp_base = integration.base_url.strip().rstrip('/')
                            for part in missing_str.split(','):
                                if ':' in part:
                                    label, value = [p.strip() for p in part.split(':', 1)]
                                    info = field_info.get(label)
                                    if info:
                                        doctype, key, doc_builder = info
                                        try:
                                            # Try to create the missing master record in ERPNext over HTTP
                                            c_res = requests.post(f"{erp_base}/api/resource/{doctype}", json=doc_builder(value), headers=headers, timeout=5)
                                            if not c_res.ok:
                                                # Fallback: if auto-creation fails, strip the field so the Lead can still sync
                                                erp_payload.pop(key, None)
                                        except Exception:
                                            erp_payload.pop(key, None)
                                    else:
                                        # Unknown field, just strip it
                                        erp_payload.pop(label.lower().replace(' ', '_'), None)
                            
                            # Retry the request with the newly created link fields
                            print(f"[ERP SYNC] Retrying Lead {lead_id} after auto-creating missing links via API...")
                            res = requests.post(erp_url, json=erp_payload, headers=headers, timeout=12)
                            
                            # Second fallback: If it STILL fails with 417, brutally strip the fields and retry one last time
                            if res.status_code == 417 and "LinkValidationError" in res.text:
                                match2 = re.search(r'Could not find ([^"\\]*)', res.text)
                                if match2:
                                    missing_str2 = match2.group(1)
                                    for part in missing_str2.split(','):
                                        if ':' in part:
                                            label, _ = [p.strip() for p in part.split(':', 1)]
                                            info = field_info.get(label)
                                            if info:
                                                erp_payload.pop(info[1], None)
                                            else:
                                                erp_payload.pop(label.lower().replace(' ', '_'), None)
                                    print(f"[ERP SYNC] Second retry for Lead {lead_id} by brutally stripping remaining invalid links...")
                                    res = requests.post(erp_url, json=erp_payload, headers=headers, timeout=12)
                    except Exception as ex:
                        print(f"[ERP SYNC] Auto-remediation failed: {ex}")

                erp_lead_name = None
                if res.status_code in [200, 201]:
                    res_data = res.json().get("data", {})
                    erp_lead_name = res_data.get("name")
                    
                    # Update local lead with erp_lead_id in tenant schema
                    db_t = SessionLocal()
                    try:
                        db_t.execute(text(f"SET LOCAL search_path TO {schema_name}, public"))
                        saved_lead = db_t.query(Lead).filter(Lead.id == lead_id).first()
                        if saved_lead:
                            saved_lead.erp_lead_id = erp_lead_name
                            saved_lead.is_from_erp = True
                            db_t.commit()
                    finally:
                        db_t.close()

                # Audit Log
                db_aud = SessionLocal()
                try:
                    db_aud.execute(text("SET search_path TO public"))
                    aud = IntegrationAuditLog(
                        company_id=str(resolved_comp_id),
                        integration_id=integration.id,
                        direction="OUTBOUND",
                        entity_type="Lead",
                        erp_entity_id=erp_lead_name,
                        crm_entity_id=str(lead_id),
                        status="SUCCESS" if res.status_code in [200, 201] else "FAILED",
                        http_status_code=res.status_code,
                        error_message=None if res.status_code in [200, 201] else res.text[:500],
                        created_at=get_utc_now()
                    )
                    db_aud.add(aud)
                    db_aud.commit()
                finally:
                    db_aud.close()

                msg = f"[ERP SYNC] Synced Lead {lead_id} to ERP ({erp_lead_name}). Status: {res.status_code}"
                print(msg)

            except Exception as e:
                msg = f"[ERP SYNC ERROR] Failed to sync Lead {lead_id} for schema {schema_name}: {e}"
                print(msg)
                db_aud = SessionLocal()
                try:
                    db_aud.execute(text("SET search_path TO public"))
                    aud = IntegrationAuditLog(
                        company_id=str(resolved_comp_id),
                        integration_id=integration.id if integration else None,
                        direction="OUTBOUND",
                        entity_type="Lead",
                        crm_entity_id=str(lead_id),
                        status="FAILED",
                        http_status_code=500,
                        error_message=str(e),
                        created_at=get_utc_now()
                    )
                    db_aud.add(aud)
                    db_aud.commit()
                finally:
                    db_aud.close()

        # Send it to run in the background so it doesn't block the UI
        background_tasks.add_task(push_to_erp, new_lead.id, lead_dict, str(company_id_for_sync or ""), str(user_id_for_sync or ""), target_schema_name)
    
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
    check_doc_permission(db, current_user, "Lead", "read")
    
    # Get permission details to check if owner-restricted
    perm = db.query(RolePermission).filter(
        RolePermission.role_name == user_role,
        RolePermission.doctype == "Lead"
    ).first()
    
    query = db.query(models.Lead)
    
    # If user is not admin, only show leads assigned to them (supporting multi-user assignment)
    effective_roles = (
        normalize_roles(current_user.get("roles"), user_role)
        if current_user.get("roles")
        else resolve_user_effective_roles(db, user_role=user_role, user_email=user_email)
    )
    if not is_admin_user(effective_roles):
        print(f" Filtering leads for assignee: {user_email}")
        user_idents = [user_email.strip().lower()] if user_email else []
        try:
            db_user = db.query(models.User).filter(func.lower(models.User.email) == user_email.lower()).first() if user_email else None
            if db_user:
                if db_user.first_name:
                    user_idents.append(db_user.first_name.strip().lower())
                full_n = f"{db_user.first_name or ''} {db_user.last_name or ''}".strip().lower()
                if full_n:
                    user_idents.append(full_n)
                user_idents.append(str(db_user.id))
        except Exception as ex:
            print("Error resolving user idents:", ex)

        filters = []
        for ident in user_idents:
            if not ident:
                continue
            filters.append(func.lower(models.Lead.assigned_to) == ident)
            filters.append(func.lower(models.Lead.assigned_to).like(f"{ident},%"))
            filters.append(func.lower(models.Lead.assigned_to).like(f"%, {ident},%"))
            filters.append(func.lower(models.Lead.assigned_to).like(f"%,{ident},%"))
            filters.append(func.lower(models.Lead.assigned_to).like(f"%, {ident}"))
            filters.append(func.lower(models.Lead.assigned_to).like(f"%,{ident}"))
            filters.append(func.lower(models.Lead.assigned_to).ilike(f"%{ident}%"))
            filters.append(func.lower(models.Lead.lead_owner) == ident)
            filters.append(func.lower(models.Lead.lead_owner).ilike(f"%{ident}%"))

        if filters:
            query = query.filter(or_(*filters))
    
    try:
        leads = query.order_by(models.Lead.created_at.desc()).all()
    except Exception as e:
        import traceback
        with open("error_log.txt", "w") as f_err:
            traceback.print_exc(file=f_err)
        raise
    print(f" Returning {len(leads)} leads for {user_email}")
    return leads



@router.get("/api/leads/{lead_id}", response_model=schemas.LeadResponse)
async def get_lead(
    lead_id: str, 
    company_schema: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _apply_validated_company_schema(db, current_user, company_schema)
    db_lead = db.query(models.Lead).filter((models.Lead.id == lead_id) | (models.Lead.series == lead_id)).first()
    
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Check permission
    check_doc_permission(db, current_user, "Lead", "read", record=db_lead)
    
    return db_lead



@router.put("/api/leads/{lead_id}", response_model=schemas.LeadResponse)
async def update_lead(
    lead_id: str,
    lead_update: schemas.LeadCreate,
    company_schema: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _apply_validated_company_schema(db, current_user, company_schema)
    db_lead = db.query(models.Lead).filter((models.Lead.id == lead_id) | (models.Lead.series == lead_id)).first()
    if not db_lead:
        raise HTTPException(404, "Lead not found")

    team = db_lead.custom_fields.get("team", []) if isinstance(db_lead.custom_fields, dict) else []
    is_editor = any(t.get("email") == current_user["email"] and t.get("role") == "Editor" for t in team)
    
    if not is_editor:
        check_doc_permission(db, current_user, "Lead", "write", record=db_lead)

    # Production-level ownership check
    user_role = current_user.get("role")
    user_email = current_user.get("email")

    if user_role not in ["super_admin", "admin", "Administrator", "sales_manager", "Sales Manager"]:
        # Support comma-separated assigned_to for multi-user assignment
        assigned_emails = [e.strip() for e in (db_lead.assigned_to or "").split(',') if e.strip()]
        is_assigned = user_email in assigned_emails
        if not is_assigned and not is_editor:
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
    if "territory" in update_data:
        from app.utils import validate_transaction_territory
        validate_transaction_territory(
            db,
            territory_name=update_data.get("territory"),
            existing_name=db_lead.territory,
            is_update=True,
        )

    changed_fields = []
    ignored_fields = {"updated_at", "id", "created_at"}
    field_mapping = {
        "first_name": "first name",
        "last_name": "last name",
        "full_name": "name",
        "job_title": "job title",
        "lead_owner": "lead owner",
        "salutation": "salutation",
        "gender": "gender",
        "status": "status",
        "source": "source",
        "request_type": "request type",
        "lead_category": "lead category",
        "email": "email",
        "mobile_no": "mobile number",
        "phone": "phone number",
        "website": "website",
        "whatsapp": "whatsapp number",
        "phone_ext": "phone extension",
        "primary_contact": "primary contact",
        "organization_name": "organization name",
        "annual_revenue": "annual revenue",
        "territory": "territory",
        "no_of_employees": "number of employees",
        "industry": "industry",
        "fax": "fax",
        "currency": "currency",
        "market_segment": "market segment",
        "city": "city",
        "state": "state",
        "country": "country",
        "qualification": "qualification",
        "next_follow_up": "next follow-up",
    }

    # Store old values before updating
    old_assigned_to_str = getattr(db_lead, "assigned_to", "") or ""
    old_lead_owner = getattr(db_lead, "lead_owner", None)

    for key, value in update_data.items():
        if key in ignored_fields:
            continue
            
        old_value = getattr(db_lead, key, None)
        
        if isinstance(value, dict) and isinstance(old_value, dict):
            for cf_key, cf_value in value.items():
                old_val = old_value.get(cf_key)
                if str(old_val) != str(cf_value):
                    if (old_val is None and cf_value == "") or (old_val == "" and cf_value is None):
                        continue
                    changed_fields.append(field_mapping.get(cf_key, cf_key.replace("_", " ")))
        else:
            if str(old_value) != str(value):
                if (old_value is None and value == "") or (old_value == "" and value is None):
                    pass
                else:
                    changed_fields.append(field_mapping.get(key, key.replace("_", " ")))
                    
        setattr(db_lead, key, value)

    if lead_update.first_name:
        last_name = lead_update.last_name if lead_update.last_name else ""
        new_full_name = f"{lead_update.first_name} {last_name}".strip()
        if db_lead.full_name != new_full_name:
            if "first name" not in changed_fields and "last name" not in changed_fields:
                changed_fields.append("name")
        db_lead.full_name = new_full_name

    db_lead.updated_at = get_utc_now()  # Use UTC instead of datetime.now()

    # Generate Notifications for assignment
    if "assigned_to" in update_data:
        old_assigned = set([e.strip() for e in old_assigned_to_str.split(",") if e.strip()])
        new_assigned = set([e.strip() for e in (update_data["assigned_to"] or "").split(",") if e.strip()])
        new_users = new_assigned - old_assigned
        lead_display = getattr(db_lead, "series", None) or getattr(db_lead, "full_name", getattr(db_lead, "id", "Unknown"))
        for user_email in new_users:
            notification = models.Notification(
                user_email=user_email,
                message=f"You have been assigned to Lead: {lead_display}",
                link=f"/leadlist?search={lead_display}"
            )
            db.add(notification)
            
    if "lead_owner" in update_data:
        new_owner = update_data["lead_owner"]
        lead_display = getattr(db_lead, "series", None) or getattr(db_lead, "full_name", getattr(db_lead, "id", "Unknown"))
        if new_owner and new_owner != old_lead_owner:
            notification = models.Notification(
                user_email=new_owner,
                message=f"You are now the owner of Lead: {lead_display}",
                link=f"/leadlist?search={lead_display}"
            )
            db.add(notification)

    db.commit()

    if changed_fields:
        if len(changed_fields) == 1:
            description_text = f"updated {changed_fields[0]}"
        elif len(changed_fields) == 2:
            description_text = f"updated {changed_fields[0]} and {changed_fields[1]}"
        else:
            description_text = f"updated {', '.join(changed_fields[:2])} and {len(changed_fields) - 2} other fields"
    else:
        description_text = "last edited this"

    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="UPDATE",
        description=description_text,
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

    check_doc_permission(db, current_user, "Lead", "delete", record=db_lead)

    lead_keys = [k for k in [lead_id, db_lead.series] if k]
    linked_refs = []

    linked_customer = db.query(models.Customer).filter(
        models.Customer.lead_id.in_(lead_keys)
    ).first()
    if linked_customer:
        linked_refs.append(f"Customer ({linked_customer.customer_name or linked_customer.id})")

    linked_opportunity = db.query(models.Opportunity).filter(
        (models.Opportunity.lead_id.in_(lead_keys)) |
        ((models.Opportunity.opportunity_from == "Lead") & (models.Opportunity.lead_name.in_(lead_keys)))
    ).first()
    if linked_opportunity:
        linked_refs.append(f"Opportunity ({linked_opportunity.series or linked_opportunity.id})")

    linked_quotation = db.query(models.Quotation).filter(
        models.Quotation.quotation_to == "Lead",
        models.Quotation.customer.in_(lead_keys)
    ).first()
    if linked_quotation:
        linked_refs.append(f"Quotation ({linked_quotation.series or linked_quotation.id})")

    linked_sales_order = db.query(models.SalesOrder).filter(
        models.SalesOrder.lead_id.in_(lead_keys)
    ).first()
    if linked_sales_order:
        linked_refs.append(f"Sales Order ({linked_sales_order.series or linked_sales_order.id})")

    if linked_refs:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete Lead '{db_lead.series or lead_id}' because it is linked with: {', '.join(linked_refs)}. Please delete the linked document(s) first."
        )

    db.delete(db_lead)
    db.commit()
    return {"message": "Lead deleted"}


def sync_lead_status(db: Session, lead_ref: Optional[str]):
    """Recalculate a Lead's status from its remaining linked Customers, Sales Orders, Quotations, and Opportunities."""
    if not lead_ref:
        return
    lead = db.query(models.Lead).filter(
        (models.Lead.id == str(lead_ref)) | (models.Lead.series == str(lead_ref))
    ).first()
    if not lead:
        return

    lead_keys = [k for k in [lead.id, lead.series] if k]

    # 1. Sales Order
    active_so = db.query(models.SalesOrder).filter(
        models.SalesOrder.lead_id.in_(lead_keys),
        models.SalesOrder.doc_status != "Cancelled"
    ).first()
    if active_so:
        lead.status = "Ordered"
        return

    # 2. Customer
    linked_customer = db.query(models.Customer).filter(
        models.Customer.lead_id.in_(lead_keys)
    ).first()
    if linked_customer:
        lead.status = "Converted"
        return

    # 3. Quotations (directly for Lead, or via an Opportunity linked to this Lead)
    lead_opp_ids = [
        opp.id for opp in db.query(models.Opportunity.id).filter(
            (models.Opportunity.lead_id.in_(lead_keys)) |
            ((models.Opportunity.opportunity_from == "Lead") & (models.Opportunity.lead_name.in_(lead_keys)))
        ).all()
    ]
    quot_query = db.query(models.Quotation).filter(
        models.Quotation.docstatus != 2,
        models.Quotation.status != "Cancelled"
    )
    if lead_opp_ids:
        quot_query = quot_query.filter(
            ((models.Quotation.quotation_to == "Lead") & (models.Quotation.customer.in_(lead_keys))) |
            (models.Quotation.opportunity.in_(lead_opp_ids))
        )
    else:
        quot_query = quot_query.filter(
            models.Quotation.quotation_to == "Lead",
            models.Quotation.customer.in_(lead_keys)
        )
    active_quotations = quot_query.all()
    if active_quotations:
        if all(q.status == "Lost" for q in active_quotations):
            lead.status = "Lost Quotation"
        else:
            lead.status = "Quotation"
        return

    # 4. Open Opportunities
    open_opp = db.query(models.Opportunity).filter(
        (models.Opportunity.lead_id.in_(lead_keys)) |
        ((models.Opportunity.opportunity_from == "Lead") & (models.Opportunity.lead_name.in_(lead_keys))),
        models.Opportunity.status.notin_(["Lost", "Closed"])
    ).first()
    if open_opp:
        lead.status = "Opportunity"
        return

    # 5. Revert downstream statuses back to Open / Lead when no linked records remain
    if lead.status in ("Quotation", "Lost Quotation", "Opportunity", "Ordered", "Converted"):
        if getattr(lead, "qualification_status", None) in ("Qualified", "In Process") or getattr(lead, "sales_stage", None):
            lead.status = "Open"
        else:
            lead.status = "Lead"


@router.get("/api/admin/all-leads", response_model=list[schemas.LeadResponse])
async def get_all_leads_admin(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_role = (current_user.get("role") or "").lower()
    admin_roles_lower = [r.lower() for r in ADMIN_ROLES]
    if user_role not in admin_roles_lower:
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
    user_role = (current_user.get("role") or "").lower()
    admin_roles_lower = [r.lower() for r in ADMIN_ROLES]
    if user_role not in admin_roles_lower:
        raise HTTPException(status_code=403, detail="Permission denied")
    _apply_validated_company_schema(db, current_user, company_schema)
    db_lead = db.query(models.Lead).filter((models.Lead.id == lead_id) | (models.Lead.series == lead_id)).first()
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
    user_role = (current_user.get("role") or "").lower()
    admin_roles_lower = [r.lower() for r in ADMIN_ROLES]
    if user_role not in admin_roles_lower:
        raise HTTPException(status_code=403, detail="Permission denied")
    _apply_validated_company_schema(db, current_user, company_schema)
    db_lead = db.query(models.Lead).filter((models.Lead.id == lead_id) | (models.Lead.series == lead_id)).first()
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    db.delete(db_lead)
    db.commit()
    return {"message": "Lead deleted successfully"}






@router.post("/api/leads/{lead_id}/todos", response_model=schemas.TaskResponse)
async def create_todo(
    lead_id: str, 
    todo: TodoCreate, 
    db: Session = Depends(get_db), 
    current_user: dict = Depends(get_current_user)
):
    try:
        # Verify lead exists
        lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
        if not lead:
            raise HTTPException(status_code=404, detail="Lead not found")
        
        # Check permission
        user_email = current_user.get("email")
        check_doc_permission(db, current_user, "Lead", "write", record=lead)
        
        # Create as a Task
        title = f"Todo: {todo.priority}"
        if todo.comment:
            title = f"Todo: {todo.comment[:50]}{'...' if len(todo.comment) > 50 else ''}"
        
        db_todo = models.Task(
            lead_id=lead_id,
            title=f"Todo: {todo.priority}",
            description=todo.comment or "",
            due_date=todo.due_date if todo.due_date else None,
            assigned_to=todo.assigned_to,
            assigned_group=todo.assigned_group,
            priority=todo.priority,
            status="Open",
            created_by=user_email,
            created_at=get_utc_now()
        )
        
        db.add(db_todo)

        # Update lead's assigned_to if provided and trigger in-app notifications
        if todo.assigned_to:
            current_assigned = [e.strip() for e in (lead.assigned_to or "").split(',') if e.strip()]
            new_assignees = [e.strip() for e in todo.assigned_to.split(',') if e.strip()]
            lead_display = getattr(lead, "series", None) or getattr(lead, "full_name", getattr(lead, "id", "Unknown"))

            for na in new_assignees:
                if na not in current_assigned:
                    current_assigned.append(na)
                    if na != user_email:
                        notification = models.Notification(
                            user_email=na,
                            message=f"You have been assigned to Lead: {lead_display}",
                            link=f"/leadlist?search={lead_display}"
                        )
                        db.add(notification)
            lead.assigned_to = ", ".join(current_assigned)

        db.commit()
        db.refresh(db_todo)
        
        # Log activity
        log_activity(
            db=db,
            entity_type="Lead",
            entity_id=lead_id,
            action="TASK",
            description=f"added a todo '{todo.priority}' task",
            user_email=user_email
        )
        
        return db_todo
    except Exception as e:
        import traceback
        error_msg = "".join(traceback.format_exception(type(e), e, e.__traceback__))
        raise HTTPException(status_code=500, detail=error_msg)



@router.post("/api/leads/{lead_id}/tags", response_model=schemas.LeadTagResponse)
async def add_lead_tag(
    lead_id: str,
    tag: schemas.LeadTagCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    current_schema = db.execute(text("SELECT current_schema()")).scalar()
    db.execute(text(f"SET search_path TO {current_schema}, public"))

    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    check_doc_permission(db, current_user, "Lead", "write", record=lead)

    existing = db.query(models.LeadTag).filter(
        models.LeadTag.lead_id == lead_id,
        models.LeadTag.tag_name == tag.tag_name.strip()
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="This tag already exists on this lead")

    new_tag = models.LeadTag(
        lead_id=lead_id,
        tag_name=tag.tag_name.strip(),
        color=tag.color or "#099268",
        created_by=current_user.get("email"),
        created_at=get_utc_now()
    )
    db.add(new_tag)
    db.commit()
    # ❌ removed: db.refresh(new_tag)

    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="TAG",
        description=f"added tag '{new_tag.tag_name}'",
        user_email=current_user.get("email")
    )

    db.execute(text(f"SET search_path TO {current_schema}, public"))
    return new_tag


@router.get("/api/leads/{lead_id}/tags", response_model=List[schemas.LeadTagResponse])
async def get_lead_tags(
    lead_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    current_schema = db.execute(text("SELECT current_schema()")).scalar()
    db.execute(text(f"SET search_path TO {current_schema}, public"))

    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    check_doc_permission(db, current_user, "Lead", "read", record=lead)

    tags = db.query(models.LeadTag).filter(
        models.LeadTag.lead_id == lead_id
    ).order_by(models.LeadTag.created_at.asc()).all()
    return tags


@router.delete("/api/leads/{lead_id}/tags/{tag_id}")
async def delete_lead_tag(
    lead_id: str,
    tag_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    current_schema = db.execute(text("SELECT current_schema()")).scalar()
    db.execute(text(f"SET search_path TO {current_schema}, public"))

    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    check_doc_permission(db, current_user, "Lead", "write", record=lead)

    tag = db.query(models.LeadTag).filter(
        models.LeadTag.id == tag_id,
        models.LeadTag.lead_id == lead_id
    ).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")

    db.delete(tag)
    db.commit()

    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="TAG_DELETE",
        description=f"removed tag '{tag.tag_name}'",
        user_email=current_user.get("email")
    )

    db.execute(text(f"SET search_path TO {current_schema}, public"))
    return {"message": "Tag deleted successfully"}

@router.post("/api/leads/{lead_id}/send-email")
async def send_lead_email(
    lead_id: str,
    email_data: schemas.SendEmailRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    check_doc_permission(db, current_user, "Lead", "write", record=lead)

    # Permission check - same pattern as update_lead
    user_email = current_user.get("email")
    check_doc_permission(db, current_user, "Lead", "write", record=lead)

    message = MessageSchema(
        subject=email_data.subject,
        recipients=[email_data.to],
        body=email_data.body,
        subtype=MessageType.html
    )

    try:
        conf = get_mail_config(db)
        fm = FastMail(conf)
        await fm.send_message(message)
    except Exception as e:
        print(f"Failed to send email: {e}")
        raise HTTPException(status_code=500, detail="Failed to send email")

    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="EMAIL",
        description=f"sent an email to {email_data.to} — \"{email_data.subject}\"",
        user_email=user_email
    )

    return {"status": "success", "message": "Email sent successfully"}

@router.put("/api/leads/{lead_id}/status", response_model=schemas.LeadResponse)
async def update_lead_status(
    lead_id: str,
    status_data: schemas.LeadStatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not db_lead:
        raise HTTPException(404, "Lead not found")

    team = db_lead.custom_fields.get("team", []) if isinstance(db_lead.custom_fields, dict) else []
    is_editor = any(t.get("email") == current_user["email"] and t.get("role") == "Editor" for t in team)
    
    if not is_editor:
        check_doc_permission(db, current_user, "Lead", "write", record=db_lead)

    user_role = current_user.get("role")
    user_email = current_user.get("email")

    if user_role not in ["super_admin", "admin", "Administrator", "sales_manager", "Sales Manager"]:
        if db_lead.lead_owner != user_email and not is_editor:
            raise HTTPException(status_code=403, detail="Not authorized to edit this lead")

    db_lead.status = status_data.status
    db_lead.updated_at = get_utc_now()
    db.commit()

    current_schema = db.execute(text("SELECT current_schema()")).scalar()
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="UPDATE",
        description=f"updated status to {status_data.status}",
        user_email=current_user.get("email")
    )
    db.execute(text(f"SET search_path TO {current_schema}, public"))

    db.refresh(db_lead)
    return db_lead