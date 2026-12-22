# Monkeypatch bcrypt to fix passlib compatibility with bcrypt >= 4.0.0 / 5.0.0
import bcrypt
# Truncate password to 72 bytes to avoid ValueError: password cannot be longer than 72 bytes
_original_hashpw = bcrypt.hashpw
def _patched_hashpw(password, salt):
    if isinstance(password, str):
        password_bytes = password.encode('utf-8')
    else:
        password_bytes = password
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
    return _original_hashpw(password_bytes, salt)
bcrypt.hashpw = _patched_hashpw

_original_checkpw = bcrypt.checkpw
def _patched_checkpw(password, hashed_password):
    if isinstance(password, str):
        password_bytes = password.encode('utf-8')
    else:
        password_bytes = password
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
    return _original_checkpw(password_bytes, hashed_password)
bcrypt.checkpw = _patched_checkpw

# Add __about__ module to avoid warning: (trapped) error reading bcrypt version
if not hasattr(bcrypt, "__about__"):
    bcrypt.__about__ = type('About', (object,), {'__version__': bcrypt.__version__})

from dotenv import load_dotenv
import os
load_dotenv()

from app.database import engine, get_db, create_all_tables_in_all_schemas
from app.api import quotations
from app.api import item
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from sqlalchemy import text
import os
from app.database import engine, get_db
from app import models, schemas
from .models import  User
from app.permissions import has_permission
from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from . import models, schemas
from .database import get_db
from sqlalchemy.orm import Session
from . import models, schemas
from fastapi import APIRouter, Depends, HTTPException
from fastapi import Depends, HTTPException
from app.api import auth, dashboard, leads, opportunities, users, companies, activities, masters, customer, contact, naming_series_setup, supplier_group, sales_person, gcal
from app.api import address
from app.api import cost_center, Item_attributes
from app.api import sales_order
from app.api import purchase_order
from app.api import purchase_receipt
from app.api import purchase_invoice
from app.api import project
from app.api import cost_center
from app.api import purchase_tax_template
from app.api import project_template, task
from app.api import terms
from app.api import print_format_router
from app.api import letter_head_router, file_router
from app.api import project_type
from app.api import department
from app.api import leave_block_list
from app.api import item_modal

from app.api import system_settings
from app.api import fiscal_year
from app.api import document_permissions, document_attachments
from pydantic import BaseModel
from typing import Optional, Dict, Any
from app.api import sales_invoice
from app.api import delivery_note
from app.api import sales_return

from app.api import payment_entry
from app.api import bank_account
from app.api import bank
from app.api import bank_account_type
from app.api import bank_account_subtypes
from app.api import employees
from app.api import lead_settings
from app.api import journal_entry
from app.api import journal_entry_template

from app.api import delivery_trips
from app.api import drivers
from app.api import vehicles
from app.api import supplier_quotation
from app.api import email_domains

from app.api import user_group
from app.api import roles
from app.api import role_permissions
from app.api import user_permissions
from app.api import employee_footprint
# NEW
from app.api import modules,doctypes,docfields,dynamic_documents
from app.api import estimations
from app.api import estimation_based_on

from app.api import report
from app.api import doctype_schema
from app.api import customisation
from app.api import exchange_rate
from app.api import geography
from app.api import custom_dashboard
from app.api import email_account
from app.api import data_import
from app.api import sales_invoice, stock_entry, stock_entry_type, stock_ledger, subcontracting_orders, work_orders, batch
from app.api import item, quotations, uom, warehouse, integration, warehouse_type, account, supplier, tax_template, sales_taxes_template
from app.api import material_requests
from app.api import stock_reconciliation
from app.api import coupon
from app.api import pick_list
from app.api import stock_settings
from app.api import landed_cost_voucher
from app.api import bom

from app.api import universal_list_preferences
from app.api import universal_notifications



from app.api import universal_list_preferences
from app.api import universal_notifications

from app.api import shipping_rules
from app.api import incoterms
from app.api import client_script

def get_utc_now():
    """Return current UTC datetime"""
    return datetime.now(timezone.utc)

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
        user_tz = ZoneInfo(user_timezone)
        aware_dt = naive_dt.replace(tzinfo=user_tz)
        
        # Convert to UTC
        return aware_dt.astimezone(timezone.utc)
    except Exception as e:
        print(f"Date conversion error: {e}")
        return None

ADMIN_ROLES = ["admin", "super_admin", "superadmin", "System Admin", "Administrator"]
DATABASE_URL = "sqlite:///./sql_app.db"

import hashlib
db_notes = []

def safe_hash(password: str):
    return hashlib.sha256(password.encode()).hexdigest()

from app.meta_models.sidebar_config import SidebarConfig
# models.Base.metadata.create_all(bind=engine) - Handled once during startup

# LOGIN

# Configuration
SECRET_KEY = "your-secret-key-keep-it-hidden"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

# Password Hashing Logic
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")


# Uploads directory setup
UPLOAD_DIR = "uploads"
LEADS_UPLOAD_DIR = os.path.join(UPLOAD_DIR, "leads")
if not os.path.exists(LEADS_UPLOAD_DIR):
    os.makedirs(LEADS_UPLOAD_DIR)

# Serve uploaded files
app = FastAPI()
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
app.mount("/api/uploads", StaticFiles(directory=UPLOAD_DIR), name="api_uploads")

@app.on_event("startup")
def startup_db_migrations():
    from sqlalchemy import inspect
    try:
        with engine.connect() as conn:
            insp = inspect(conn)
            schemas = insp.get_schema_names()
            for schema in schemas:
                if schema not in ["information_schema", "pg_catalog", "pg_toast"]:
                    try:
                        conn.execute(text(f'ALTER TABLE "{schema}".journal_entries ADD COLUMN status VARCHAR DEFAULT \'Draft\''))
                        conn.commit()
                    except Exception as e:
                        conn.rollback()
                        with open("error_log.txt", "a") as f:
                            f.write(f"MIGRATION ERROR status schema {schema}: {str(e)}\n")
                    
                    try:
                        conn.execute(text(f'ALTER TABLE "{schema}".journal_entries ADD COLUMN amended_from VARCHAR'))
                        conn.commit()
                    except Exception as e:
                        conn.rollback()
                        with open("error_log.txt", "a") as f:
                            f.write(f"MIGRATION ERROR amended_from schema {schema}: {str(e)}\n")
    except Exception as e:
        with open("error_log.txt", "a") as f:
            f.write(f"MIGRATION ERROR CRITICAL: {str(e)}\n")

import asyncio
import requests
from app.database import SessionLocal
from app.models import Lead
from app.utils import get_utc_now

def sync_erp_leads_job():
    try:
        from sqlalchemy import text
        from datetime import datetime, timedelta
        import urllib.parse
        import requests

        db_integration = SessionLocal()
        active_integrations = []
        try:
            from app.models import Integration
            db_integration.execute(text("SET search_path TO public"))
            active_integrations = db_integration.query(Integration).filter(
                Integration.integration_name == "ERPNext", 
                Integration.is_active == True,
                Integration.base_url.isnot(None),
                Integration.api_key.isnot(None)
            ).all()
        finally:
            db_integration.close()

        if not active_integrations:
            return

        for integration in active_integrations:
            try:
                # Determine the timestamp to fetch leads from
                integration_time = integration.created_at
                if integration_time and integration_time.tzinfo:
                    integration_time = integration_time.astimezone().replace(tzinfo=None)
                elif not integration_time:
                    integration_time = datetime.now()
                    
                one_day_ago = datetime.now() - timedelta(days=1)
                sync_from = max(integration_time, one_day_ago)
                sync_from_str = sync_from.strftime("%Y-%m-%d %H:%M:%S")
                filters = f'[["creation", ">", "{sync_from_str}"]]'

                erp_base_url = integration.base_url.strip().rstrip("/")
                erp_token = integration.api_key.strip() if integration.api_key else ""
                if integration.api_secret and not erp_token.startswith("token "):
                    auth_val = f"token {erp_token}:{integration.api_secret.strip()}"
                elif not erp_token.startswith("token ") and ":" in erp_token:
                    auth_val = f"token {erp_token}"
                else:
                    auth_val = erp_token if erp_token.startswith("token ") else f"token {erp_token}"

                # Resolve this tenant's target schema
                target_schema = "public"
                db_p = SessionLocal()
                try:
                    db_p.execute(text("SET search_path TO public"))
                    comp_res = db_p.execute(
                        text("SELECT owner_id FROM public.companies WHERE id = :company_id LIMIT 1"),
                        {"company_id": integration.company_id}
                    ).first()
                    if comp_res and comp_res[0]:
                        target_schema = f"comp_{comp_res[0]}"
                    elif integration.company_id and integration.company_id.startswith("comp_"):
                        target_schema = integration.company_id
                finally:
                    db_p.close()

                import urllib.parse
                fields_to_fetch = '["name","lead_name","salutation","first_name","middle_name","last_name","job_title","gender","source","request_type","type","email_id","mobile_no","phone","phone_ext","company_name","no_of_employees","annual_revenue","industry","territory","country","city","state","qualification_status","qualified_by","qualified_on","company","campaign_name","language","disabled","unsubscribed","blog_subscriber","custom_date","lead_owner"]'
                order_by = urllib.parse.quote('creation desc')
                erp_url = f"{erp_base_url}/api/resource/Lead?fields={urllib.parse.quote(fields_to_fetch)}&filters={urllib.parse.quote(filters)}&order_by={order_by}&limit=10"
                headers = {
                    "Authorization": auth_val,
                    "Content-Type": "application/json"
                }
                res = requests.get(erp_url, headers=headers, timeout=2)
                if res.status_code == 200:
                    data = res.json().get("data", [])
                    db = SessionLocal()
                    db.active_schema = target_schema
                    try:
                        db.execute(text(f'SET LOCAL search_path TO "{target_schema}", public'))
                        from app.models import User, Industry, Campaign, Territory, SourceMaster, CountryMaster, SalutationMaster, GenderMaster
                        tenant_user = db.query(User).first()
                        tenant_owner_name = tenant_user.first_name if tenant_user else "Admin"
                        tenant_owner_email = tenant_user.email if tenant_user else "admin"

                        for erp_lead in reversed(data):
                            existing = db.query(Lead).filter(Lead.erp_lead_id == erp_lead.get("name")).first()
                            if not existing:
                                current_year = datetime.now().year
                                prefix = f"CRM-LEAD-{current_year}-"
                                all_series = [r[0] for r in db.query(Lead.series).filter(Lead.series.like(f"{prefix}%")).all()]
                                max_no = 0
                                for s in all_series:
                                    try:
                                        num = int(s.split("-")[-1])
                                        if num > max_no:
                                            max_no = num
                                    except Exception:
                                        pass
                                new_series = f"{prefix}{str(max_no + 1).zfill(4)}"
                                
                                # Auto-create master lookup records if they don't exist
                                if erp_lead.get("industry"):
                                    if not db.query(Industry).filter(Industry.industry_name == erp_lead.get("industry")).first():
                                        db.add(Industry(industry_name=erp_lead.get("industry")))
                                        db.flush()
                                if erp_lead.get("campaign_name"):
                                    if not db.query(Campaign).filter(Campaign.campaign_name == erp_lead.get("campaign_name")).first():
                                        db.add(Campaign(campaign_name=erp_lead.get("campaign_name")))
                                        db.flush()
                                if erp_lead.get("territory"):
                                    if not db.query(Territory).filter(Territory.territory_name == erp_lead.get("territory")).first():
                                        db.add(Territory(territory_name=erp_lead.get("territory"), territory_type="Custom Territory", country=erp_lead.get("country") or "Unknown"))
                                        db.flush()
                                if erp_lead.get("source"):
                                    if not db.query(SourceMaster).filter(SourceMaster.name == erp_lead.get("source")).first():
                                        db.add(SourceMaster(name=erp_lead.get("source")))
                                        db.flush()
                                if erp_lead.get("country"):
                                    if not db.query(CountryMaster).filter(CountryMaster.country_name == erp_lead.get("country")).first():
                                        db.add(CountryMaster(country_name=erp_lead.get("country")))
                                        db.flush()
                                if erp_lead.get("salutation"):
                                    if not db.query(SalutationMaster).filter(SalutationMaster.name == erp_lead.get("salutation")).first():
                                        db.add(SalutationMaster(name=erp_lead.get("salutation")))
                                        db.flush()
                                if erp_lead.get("gender"):
                                    if not db.query(GenderMaster).filter(GenderMaster.name == erp_lead.get("gender")).first():
                                        db.add(GenderMaster(name=erp_lead.get("gender")))
                                        db.flush()
                                
                                db.flush()
                                
                                new_lead = Lead(
                                    series=new_series,
                                    erp_lead_id=erp_lead.get("name"),
                                    salutation=erp_lead.get("salutation"),
                                    first_name=erp_lead.get("first_name") or erp_lead.get("lead_name") or "ERP Lead",
                                    middle_name=erp_lead.get("middle_name"),
                                    last_name=erp_lead.get("last_name"),
                                    full_name=erp_lead.get("lead_name"),
                                    job_title=erp_lead.get("job_title"),
                                    gender=erp_lead.get("gender"),
                                    source=erp_lead.get("source"),
                                    request_type=erp_lead.get("request_type"),
                                    lead_type=erp_lead.get("type"),
                                    email=erp_lead.get("email_id"),
                                    mobile_no=erp_lead.get("mobile_no"),
                                    phone=erp_lead.get("phone"),
                                    phone_ext=erp_lead.get("phone_ext"),
                                    whatsapp=erp_lead.get("whatsapp"),
                                    organization_name=erp_lead.get("company_name"),
                                    no_of_employees=erp_lead.get("no_of_employees"),
                                    annual_revenue=erp_lead.get("annual_revenue"),
                                    industry=erp_lead.get("industry"),
                                    territory=erp_lead.get("territory"),
                                    city=erp_lead.get("city"),
                                    state_province=erp_lead.get("state"),
                                    country=erp_lead.get("country"),
                                    qualification_status=erp_lead.get("qualification_status"),
                                    qualified_by=erp_lead.get("qualified_by"),
                                    qualified_on=erp_lead.get("qualified_on"),
                                    company=erp_lead.get("company"),
                                    campaign_name=erp_lead.get("campaign_name"),
                                    print_language=erp_lead.get("language"),
                                    disabled=erp_lead.get("disabled") == 1,
                                    unsubscribed=erp_lead.get("unsubscribed") == 1,
                                    blog_subscriber=erp_lead.get("blog_subscriber") == 1,
                                    date=erp_lead.get("custom_date"),
                                    lead_owner=tenant_owner_email,
                                    assigned_to=tenant_owner_name,
                                    is_from_erp=True,
                                    created_at=get_utc_now(),
                                    updated_at=get_utc_now()
                                )
                                db.add(new_lead)
                                db.commit()
                                print(f"[ERP POLLING] Successfully imported ERP Lead {erp_lead.get('name')} into {target_schema}.leads")
                    except Exception as ex:
                        print(f"[ERP POLLING ERROR INNER] Tenant {integration.company_id}: {ex}")
                        db.rollback()
                    finally:
                        db.close()
            except Exception as ex:
                print(f"[ERP POLLING ERROR] Tenant {integration.company_id}: {ex}")

    except Exception as e:
        print(f"[ERP POLLING ERROR] Exception: {e}")

async def poll_erp_leads():
    # Temporarily disabled to prevent unreachable ERP host timeouts from stalling the backend
    return
    if os.getenv("DISABLE_ERP_POLLING", "").lower() in ("1", "true", "yes"):
        return
    # Wait for the app to fully boot
    await asyncio.sleep(10)
    while True:
        try:
            await asyncio.to_thread(sync_erp_leads_job)
        except Exception as e:
            print(f"[ERP POLLING LOOP ERROR]: {e}")
        await asyncio.sleep(120)




async def poll_due_reminders():
    """Background task to check due reminders across tenants and broadcast via SSE."""
    while True:
        try:
            from app.api.universal_notifications import sse_manager
            from app.models import UniversalNotificationReminder
            from app.database import SessionLocal
            from sqlalchemy import inspect, text, or_, and_

            with engine.connect() as conn:
                insp = inspect(conn)
                db_schemas = [s for s in insp.get_schema_names() if s not in ["information_schema", "pg_catalog", "pg_toast"]]

            now_utc = datetime.now(timezone.utc)
            for schema in db_schemas:
                db = SessionLocal()
                try:
                    db.execute(text(f'SET LOCAL search_path TO "{schema}", public'))
                    due_items = db.query(UniversalNotificationReminder).filter(
                        UniversalNotificationReminder.is_reminder == True,
                        UniversalNotificationReminder.is_completed == False,
                        or_(
                            and_(
                                UniversalNotificationReminder.snooze_until.isnot(None),
                                UniversalNotificationReminder.snooze_until <= now_utc,
                                or_(UniversalNotificationReminder.triggered_at.is_(None), UniversalNotificationReminder.triggered_at < UniversalNotificationReminder.snooze_until)
                            ),
                            and_(
                                UniversalNotificationReminder.snooze_until.is_(None),
                                UniversalNotificationReminder.reminder_at <= now_utc,
                                or_(UniversalNotificationReminder.triggered_at.is_(None), UniversalNotificationReminder.triggered_at < UniversalNotificationReminder.reminder_at)
                            )
                        )
                    ).all()

                    for reminder in due_items:
                        reminder.triggered_at = now_utc
                        reminder.status = "unread"
                        db.commit()
                        payload = schemas.UniversalNotificationResponse.model_validate(reminder).model_dump(mode="json")
                        await sse_manager.broadcast_to_user(reminder.user_email, "reminder_due", payload)
                except Exception as ex:
                    db.rollback()
                finally:
                    db.close()
        except Exception as e:
            pass
        await asyncio.sleep(5)  # Fast 5-second polling interval for real-time reminder alarms






@app.on_event("startup")
async def start_polling():
    asyncio.create_task(poll_erp_leads())

@app.on_event("shutdown")
async def shutdown_sse_streams():
    from app.api.universal_notifications import sse_manager
    sse_manager.shutdown()

@app.get("/api/run-migrations-test")
def run_migrations_test():
    results = []
    from sqlalchemy import inspect
    try:
        with engine.begin() as conn:
            insp = inspect(conn)
            schemas = insp.get_schema_names()
            for schema in schemas:
                if schema not in ["information_schema", "pg_catalog", "pg_toast"]:
                    try:
                        conn.execute(text(f'ALTER TABLE "{schema}".journal_entries ADD COLUMN status VARCHAR DEFAULT \'Draft\''))
                        results.append(f"Added status to {schema}")
                    except Exception as e:
                        results.append(f"Failed status {schema}: {e}")
                    
                    try:
                        conn.execute(text(f'ALTER TABLE "{schema}".journal_entries ADD COLUMN amended_from VARCHAR'))
                        results.append(f"Added amended_from to {schema}")
                    except Exception as e:
                        results.append(f"Failed amended_from {schema}: {e}")
        return {"status": "ok", "results": results}
    except Exception as e:
        return {"status": "error", "message": str(e)}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi.exceptions import RequestValidationError
from fastapi import Request
from fastapi.encoders import jsonable_encoder

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    import traceback
    with open("error_log.txt", "a") as f:
        f.write("422 VALIDATION ERROR:\n")
        f.write(str(exc.errors()) + "\n")
        f.write(str(exc.body) + "\n")
    return JSONResponse(
        status_code=422,
        content={"detail": jsonable_encoder(exc.errors())}
    )

from fastapi.responses import JSONResponse
from fastapi import Request
import traceback

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"Unhandled Exception: {exc}")
    traceback.print_exc()
    with open("error_log.txt", "a") as f:
        f.write("500 INTERNAL SERVER ERROR:\n")
        f.write(f"{str(exc)}\n")
        f.write(traceback.format_exc() + "\n")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error", "error": str(exc)},
        headers={
            "Access-Control-Allow-Origin": request.headers.get("origin", "*"),
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Methods": "*",
            "Access-Control-Allow-Headers": "*",
        }
    )

# Helper: Hash a password
def get_password_hash(password):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    if not hashed_password:
        return False
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        return False

from app import schemas 

from app.utils import log_activity

def sync_user_to_master(db_user, action="create", company_name=None):
    from app.database import SessionLocal
    from app.models import User
    from sqlalchemy import text
    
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
                    designation=db_user.designation,
                    employee_type=db_user.employee_type,
                    company_name=company_name,
                    company_id=db_user.company_id,
                    custom_fields=db_user.custom_fields,
                    is_recording=db_user.is_recording
                )
                master_db.add(master_user)
                master_db.commit()
                try:
                    from sqlalchemy import text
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
                master_user.designation = db_user.designation
                master_user.employee_type = db_user.employee_type
                if db_user.company_id:
                    master_user.company_id = db_user.company_id
                master_user.hashed_password = db_user.hashed_password
                master_user.temp_password = db_user.temp_password
                master_user.custom_fields = db_user.custom_fields
                master_user.is_recording = db_user.is_recording
                master_db.commit()
                print(f"User {db_user.email} updated in master database")
    except Exception as e:
        master_db.rollback()
        print(f"Error syncing user {db_user.email} to master: {e}")
    finally:
        master_db.close()

from sqlalchemy.orm import Session
from app import models
# import removed
# Get all genders
from sqlalchemy.orm import Session

# ==================== SALUTATION ENDPOINTS ====================
from fastapi import APIRouter
from sqlalchemy.orm import Session
from app.api import uom, warehouse, warehouse_type, account, supplier, tax_template, sales_taxes_template, email_domains


# Create the router
router = APIRouter()
app.include_router(router, prefix="/api", tags=["salutations"])
app.include_router(gcal.router, prefix="/api")
app.include_router(email_domains.router, prefix="/api")
app.include_router(item.router)
app.include_router(quotations.router)
app.include_router(uom.router)
app.include_router(warehouse.router)
app.include_router(warehouse_type.router)
app.include_router(account.router)
app.include_router(supplier.router)
app.include_router(tax_template.router)
app.include_router(purchase_tax_template.router)
app.include_router(sales_taxes_template.router)
app.include_router(cost_center.router)
app.include_router(Item_attributes.router)
app.include_router(sales_order.router)
app.include_router(purchase_order.router)
app.include_router(purchase_receipt.router)
app.include_router(purchase_invoice.router)
app.include_router(project.router)
app.include_router(cost_center.router)
app.include_router(project_template.router)
app.include_router(task.router)
app.include_router(terms.router)
app.include_router(print_format_router.router)
app.include_router(letter_head_router.router)
app.include_router(file_router.router)
app.include_router(project_type.router)
app.include_router(department.router)
app.include_router(leave_block_list.router)
app.include_router(item_modal.router)
app.include_router(sales_invoice.router)
app.include_router(delivery_note.router)
app.include_router(sales_return.router)

app.include_router(bank_account.router)
app.include_router(bank.router)
app.include_router(bank_account_type.router)
app.include_router(bank_account_subtypes.router)
app.include_router(payment_entry.router)
app.include_router(employees.router)
app.include_router(lead_settings.router)
app.include_router(journal_entry.router)
app.include_router(journal_entry_template.router)
app.include_router(gcal.router)

app.include_router(delivery_trips.router)
app.include_router(drivers.router)
app.include_router(vehicles.router)

app.include_router(supplier_quotation.router)
app.include_router(user_group.router)
app.include_router(roles.router)
app.include_router(role_permissions.router)
app.include_router(user_permissions.router)
app.include_router(employee_footprint.router)


@app.middleware("http")
async def employee_footprint_middleware(request: Request, call_next):
    response = await call_next(request)
    try:
        if request.method in ("POST", "PUT", "PATCH", "DELETE") and (
            200 <= response.status_code < 300 or response.status_code == 403
        ):
            from app.employee_footprint_engine import (
                infer_doctype_and_action,
                extract_client_ip,
                record_footprint,
            )
            inferred = infer_doctype_and_action(request.method, request.url.path)
            if inferred:
                auth_hdr = request.headers.get("authorization") or ""
                if auth_hdr.lower().startswith("bearer "):
                    token = auth_hdr.split(" ", 1)[1].strip()
                    from jose import jwt as jose_jwt
                    from app.auth import SECRET_KEY, ALGORITHM
                    payload = jose_jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
                    user_email = payload.get("email") or payload.get("sub")
                    if user_email:
                        dt, act, doc_id = inferred
                        is_denied = response.status_code == 403
                        final_act = "Denied Attempt" if is_denied else act
                        desc = (
                            f"Blocked {act} on {dt}" + (f" ({doc_id})" if doc_id else "") + " (403 Forbidden)"
                            if is_denied
                            else f"{act} {dt}" + (f" ({doc_id})" if doc_id else "")
                        )
                        req_schema = None
                        try:
                            db_gen = get_db(request)
                            req_db = next(db_gen)
                            req_schema = getattr(req_db, "active_schema", None)
                            try:
                                next(db_gen)
                            except StopIteration:
                                pass
                        except Exception:
                            req_schema = None
                        record_footprint(
                            user_email=user_email,
                            doctype=dt,
                            doc_id=doc_id,
                            activity_type=final_act,
                            description=desc,
                            http_method=request.method,
                            endpoint=request.url.path,
                            ip_address=extract_client_ip(request),
                            status_code=response.status_code,
                            schema=req_schema,
                        )
    except Exception:
        pass
    return response
app.include_router(estimations.router, prefix="/api/estimations", tags=["Estimations"])
app.include_router(integration.router)
app.include_router(bom.router)
app.include_router(incoterms.router)

class CustomFieldCreate(BaseModel):
    doctype: str
    section: str
    label: str
    fieldname: str
    fieldtype: str
    options: Optional[str] = None
    idx: Optional[int] = 0




# Include modular API routers
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(leads.router)
app.include_router(opportunities.router)
app.include_router(users.router)
app.include_router(companies.router)
app.include_router(activities.router)
app.include_router(masters.router)
app.include_router(geography.router)
app.include_router(customer.router)
app.include_router(address.router)
app.include_router(contact.router)
app.include_router(naming_series_setup.router)
app.include_router(supplier_group.router)
app.include_router(document_permissions.router)
app.include_router(document_attachments.router)
app.include_router(sales_person.router)
# [BRAND_DOCTYPE_EDIT] Register Brand router
from app.api import journal_entry, brand
app.include_router(journal_entry.router)
app.include_router(brand.router)
app.include_router(fiscal_year.router)
app.include_router(system_settings.router)
app.include_router(material_requests.router)
# NEW
app.include_router(modules.router)
app.include_router(doctypes.router)
app.include_router(docfields.router)
app.include_router(dynamic_documents.router)
app.include_router(estimations.router)
app.include_router(estimation_based_on.router)
app.include_router(report.router)
from app.api import gl_entry, payment_reconciliation, activity_log, pdc
app.include_router(gl_entry.router, prefix="/api")
app.include_router(payment_reconciliation.router, prefix="/api")
app.include_router(activity_log.router, prefix="/api")
app.include_router(doctype_schema.router)
app.include_router(pdc.router)
app.include_router(customisation.router)
app.include_router(exchange_rate.router)
app.include_router(custom_dashboard.router)
app.include_router(email_account.router, prefix="/api")
app.include_router(data_import.router)
app.include_router(stock_entry.router, prefix="/api/stock-entries", tags=["Stock Entry"])
app.include_router(stock_entry_type.router, prefix="/api/stock-entry-type", tags=["Stock Entry Type"])
app.include_router(batch.router, prefix="/api/batches", tags=["Batch"])
app.include_router(subcontracting_orders.router)
app.include_router(work_orders.router)
app.include_router(stock_ledger.router, prefix="/api/stock-ledger", tags=["Stock Ledger"])
app.include_router(stock_reconciliation.router, prefix="/api/stock-reconciliation", tags=["Stock Reconciliation"])
app.include_router(coupon.router, tags=["Coupons"])
app.include_router(pick_list.router)
app.include_router(stock_settings.router, prefix='/api', tags=['Stock Settings'])
app.include_router(landed_cost_voucher.router, prefix="/api/landed-cost-vouchers", tags=["Landed Cost Voucher"])

app.include_router(universal_list_preferences.router)
app.include_router(universal_notifications.router)

app.include_router(shipping_rules.router)
app.include_router(client_script.router)
create_all_tables_in_all_schemas()

models.Base.metadata.create_all(bind=engine)

# ==================== AUTOMATIC MIGRATIONS ====================
try:
    with engine.begin() as conn:
        res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"))
        schemas = [row[0] for row in res.fetchall()]
        for schema in schemas:
            table_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'users'
                )
            """), {"schema": schema}).scalar()
            
            if table_exists:
                col_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'users' AND column_name = 'app_password'
                    )
                """), {"schema": schema}).scalar()
                
                if not col_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.users ADD COLUMN app_password VARCHAR"))
                    print(f"[OK] Added app_password column to {schema}.users successfully")
            
            # Check for item_master table and updated_by column
            item_master_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'item_master'
                )
            """), {"schema": schema}).scalar()
            
            if item_master_exists:
                item_col_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'item_master' AND column_name = 'updated_by'
                    )
                """), {"schema": schema}).scalar()
                
                if not item_col_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.item_master ADD COLUMN updated_by VARCHAR"))
                    print(f"[OK] Added updated_by column to {schema}.item_master successfully")

            # Check for opportunities table migrations
            opps_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'opportunities'
                )
            """), {"schema": schema}).scalar()
            
            if opps_exists:
                # 1. Check/migrate party -> lead_name
                lead_name_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'lead_name'
                    )
                """), {"schema": schema}).scalar()
                
                if not lead_name_exists:
                    party_exists = conn.execute(text("""
                        SELECT EXISTS (
                            SELECT FROM information_schema.columns 
                            WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'party'
                        )
                    """), {"schema": schema}).scalar()
                    
                    if party_exists:
                        conn.execute(text(f"ALTER TABLE {schema}.opportunities RENAME COLUMN party TO lead_name"))
                        print(f"[OK] Renamed party column to lead_name in {schema}.opportunities successfully")
                    else:
                        conn.execute(text(f"ALTER TABLE {schema}.opportunities ADD COLUMN lead_name VARCHAR DEFAULT 'Unknown Lead' NOT NULL"))
                        print(f"[OK] Added lead_name column to {schema}.opportunities successfully")

                # 2. Check/add company column
                company_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'company'
                    )
                """), {"schema": schema}).scalar()
                
                if not company_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.opportunities ADD COLUMN company VARCHAR DEFAULT 'Kyle Solutions' NOT NULL"))
                    print(f"[OK] Added company column to {schema}.opportunities successfully")

                # 3. Check/add contact_person column
                contact_person_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'contact_person'
                    )
                """), {"schema": schema}).scalar()
                
                if not contact_person_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.opportunities ADD COLUMN contact_person VARCHAR"))
                    print(f"[OK] Added contact_person column to {schema}.opportunities successfully")

                # 4. Check/add contact_email column
                contact_email_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'contact_email'
                    )
                """), {"schema": schema}).scalar()
                
                if not contact_email_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.opportunities ADD COLUMN contact_email VARCHAR"))
                    print(f"[OK] Added contact_email column to {schema}.opportunities successfully")

                # 5. Check/add contact_phone column
                contact_phone_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'contact_phone'
                    )
                """), {"schema": schema}).scalar()
                
                if not contact_phone_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.opportunities ADD COLUMN contact_phone VARCHAR"))
                    print(f"[OK] Added contact_phone column to {schema}.opportunities successfully")

                # 6. Check/add opportunity_date column
                opp_date_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'opportunity_date'
                    )
                """), {"schema": schema}).scalar()
                
                if not opp_date_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.opportunities ADD COLUMN opportunity_date DATE"))
                    print(f"[OK] Added opportunity_date column to {schema}.opportunities successfully")

                # 7. Check/add print_language column
                print_lang_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'print_language'
                    )
                """), {"schema": schema}).scalar()
                
                if not print_lang_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.opportunities ADD COLUMN print_language VARCHAR"))
                    print(f"[OK] Added print_language column to {schema}.opportunities successfully")

                # 8. Check/add stage column
                stage_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' AND column_name = 'stage'
                    )
                """), {"schema": schema}).scalar()
                
                if not stage_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.opportunities ADD COLUMN stage VARCHAR DEFAULT 'Prospecting' NOT NULL"))
                    print(f"[OK] Added stage column to {schema}.opportunities successfully")

                lead_id_col_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'opportunities' 
                        AND column_name = 'lead_id'
                    )
                """), {"schema": schema}).scalar()

                if not lead_id_col_exists:
                    conn.execute(text(
                        f"ALTER TABLE {schema}.opportunities ADD COLUMN lead_id VARCHAR"
                    ))
                    print(f"[OK] Added lead_id to {schema}.opportunities")


            companies_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'companies'
                )
            """), {"schema": schema}).scalar()

            if companies_exists:
                for col, col_type in [
                    ("allow_lead_distribution", "BOOLEAN DEFAULT FALSE"),
                    ("lead_distribution_type", "VARCHAR"),
                    ("custom_fields", "JSON DEFAULT '{}'::json"),
                ]:
                    col_exists = conn.execute(text("""
                        SELECT EXISTS (
                            SELECT FROM information_schema.columns 
                            WHERE table_schema = :schema AND table_name = 'companies' 
                            AND column_name = :col
                        )
                    """), {"schema": schema, "col": col}).scalar()
                    
                    if not col_exists:
                        conn.execute(text(
                            f"ALTER TABLE {schema}.companies ADD COLUMN {col} {col_type}"
                        ))
                        print(f"[OK] Added {col} to {schema}.companies")

            # Check for purchase_orders missing columns
            po_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'purchase_orders'
                )
            """), {"schema": schema}).scalar()
            
            if po_exists:
                for col, col_type in [
                    ('currency', 'VARCHAR DEFAULT \'\''),
                    ('price_list', 'VARCHAR DEFAULT \'\''),
                    ('exchange_rate', 'DOUBLE PRECISION DEFAULT 1.0'),
                    ('base_currency', 'VARCHAR'),
                    ('base_amount', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('tc_details', 'TEXT'),
                    ('reverse_charge_applicable_vat2', 'VARCHAR DEFAULT \'N\''),
                    ('net_total', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('custom_fields', 'JSON DEFAULT \'{}\'::json'),
                ]:
                    col_exists = conn.execute(text("""
                        SELECT EXISTS (
                            SELECT FROM information_schema.columns 
                            WHERE table_schema = :schema AND table_name = 'purchase_orders' AND column_name = :col
                        )
                    """), {"schema": schema, "col": col}).scalar()
                    
                    if not col_exists:
                        conn.execute(text(f"ALTER TABLE {schema}.purchase_orders ADD COLUMN {col} {col_type}"))
                        print(f"[OK] Added {col} to {schema}.purchase_orders")

            # Check for purchase_receipts missing columns
            pr_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'purchase_receipts'
                )
            """), {"schema": schema}).scalar()
            
            if pr_exists:
                for col, col_type in [
                    ('currency', 'VARCHAR DEFAULT \'\''),
                    ('price_list', 'VARCHAR DEFAULT \'\''),
                    ('supplier_delivery_note', 'VARCHAR'),
                    ('edit_posting_date_and_time', 'BOOLEAN DEFAULT FALSE'),
                    ('rejected_warehouse', 'VARCHAR'),
                    ('taxes_and_charges_added', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('taxes_and_charges_deducted', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('apply_additional_discount_on', 'VARCHAR DEFAULT \'Grand Total\''),
                    ('additional_discount_percentage', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('additional_discount_amount', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('tc_details', 'TEXT'),
                    ('reverse_charge_applicable_vat2', 'VARCHAR DEFAULT \'N\''),
                    ('transporter_name', 'VARCHAR'),
                    ('vehicle_number', 'VARCHAR'),
                    ('vehicle_date', 'VARCHAR'),
                    ('instructions', 'TEXT'),
                    ('remarks', 'TEXT'),
                    ('consumed_items', 'JSON DEFAULT \'[]\'::json'),
                    ('custom_fields', 'JSON DEFAULT \'{}\'::json'),
                ]:
                    col_exists = conn.execute(text("""
                        SELECT EXISTS (
                            SELECT FROM information_schema.columns 
                            WHERE table_schema = :schema AND table_name = 'purchase_receipts' AND column_name = :col
                        )
                    """), {"schema": schema, "col": col}).scalar()
                    
                    if not col_exists:
                        conn.execute(text(f"ALTER TABLE {schema}.purchase_receipts ADD COLUMN {col} {col_type}"))
                        print(f"[OK] Added {col} to {schema}.purchase_receipts")

            # Check for purchase_invoices missing columns
            pi_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'purchase_invoices'
                )
            """), {"schema": schema}).scalar()
            if pi_exists:
                for col, col_type in [
                    ('scan_barcode', 'VARCHAR'),
                    ('total_advance', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('apply_additional_discount_on', 'VARCHAR DEFAULT \'Grand Total\''),
                    ('additional_discount_percentage', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('additional_discount_amount', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('set_advances_and_allocate_fifo', 'BOOLEAN DEFAULT FALSE'),
                    ('write_off_amount', 'DOUBLE PRECISION DEFAULT 0.0'),
                    ('tc_details', 'TEXT'),
                    ('advances', 'JSON DEFAULT \'[]\'::json'),
                    ('print_language', 'VARCHAR'),
                    ('instructions', 'TEXT'),
                    ('reverse_charge_applicable_vat1', 'VARCHAR DEFAULT \'N\''),
                    ('reverse_charge_applicable_vat2', 'VARCHAR DEFAULT \'N\''),
                    ('custom_fields', 'JSON DEFAULT \'{}\'::json'),
                ]:
                    col_exists = conn.execute(text("""
                        SELECT EXISTS (
                            SELECT FROM information_schema.columns 
                            WHERE table_schema = :schema AND table_name = 'purchase_invoices' AND column_name = :col
                        )
                    """), {"schema": schema, "col": col}).scalar()
                    if not col_exists:
                        conn.execute(text(f"ALTER TABLE {schema}.purchase_invoices ADD COLUMN {col} {col_type}"))
                        print(f"[OK] Added {col} to {schema}.purchase_invoices")

            # Check for project_templates missing created_at column
            pt_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'project_templates'
                )
            """), {"schema": schema}).scalar()
            if pt_exists:
                pt_col_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'project_templates' AND column_name = 'created_at'
                    )
                """), {"schema": schema}).scalar()
                if not pt_col_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.project_templates ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()"))
                    print(f"[OK] Added created_at to {schema}.project_templates")
                conn.execute(text(f"UPDATE {schema}.project_templates SET created_at = NOW() WHERE created_at IS NULL"))

            # Check for purchase_taxes_templates missing created_at column
            ptt_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'purchase_taxes_templates'
                )
            """), {"schema": schema}).scalar()
            if ptt_exists:
                ptt_col_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = :schema AND table_name = 'purchase_taxes_templates' AND column_name = 'created_at'
                    )
                """), {"schema": schema}).scalar()
                if not ptt_col_exists:
                    conn.execute(text(f"ALTER TABLE {schema}.purchase_taxes_templates ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()"))
                    print(f"[OK] Added created_at to {schema}.purchase_taxes_templates")
                conn.execute(text(f"UPDATE {schema}.purchase_taxes_templates SET created_at = NOW() WHERE created_at IS NULL"))

            # Check for stock_settings missing columns
            ss_exists = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'stock_settings'
                )
            """), {"schema": schema}).scalar()
            if ss_exists:
                for col, col_type in [
                    ('allow_material_transfer_from_purchase_receipt_to_purchase_invoice', 'BOOLEAN DEFAULT FALSE'),
                    ('allow_material_transfer_from_delivery_note_to_sales_invoice', 'BOOLEAN DEFAULT FALSE'),
                    ('enable_stock_reservation', 'BOOLEAN DEFAULT FALSE'),
                    ('auto_reserve_stock', 'BOOLEAN DEFAULT FALSE'),
                    ('allow_partial_reservation', 'BOOLEAN DEFAULT FALSE'),
                    ('auto_reserve_stock_on_purchase', 'BOOLEAN DEFAULT FALSE'),
                    ('auto_reserve_serial_batch', 'BOOLEAN DEFAULT FALSE'),
                    ('stock_reservation_validity_based_on', "VARCHAR DEFAULT 'Days'"),
                    ('stock_reservation_validity_duration', 'INTEGER DEFAULT 7')
                ]:
                    col_exists = conn.execute(text("""
                        SELECT EXISTS (
                            SELECT FROM information_schema.columns 
                            WHERE table_schema = :schema AND table_name = 'stock_settings' AND column_name = :col
                        )
                    """), {"schema": schema, "col": col}).scalar()
                    if not col_exists:
                        conn.execute(text(f'ALTER TABLE "{schema}".stock_settings ADD COLUMN {col} {col_type}'))
                        print(f"[OK] Added {col} to {schema}.stock_settings")


except Exception as migration_err:
    print(f"[WARNING] Startup Migration Warning: {migration_err}")


# ==================== SEED ADDRESS PERMISSIONS ====================
def seed_address_permissions(db: Session):
    """Seed permissions for Address doctype"""
    try:
        # Check if permissions exist for Address
        exists = db.execute(text("""
            SELECT 1 FROM role_permissions 
            WHERE role_name = 'Administrator' AND doctype = 'Address'
        """)).fetchone()
        
        if not exists:
            # Insert full permissions for Administrator
            db.execute(text("""
                INSERT INTO role_permissions 
                (role_name, doctype, can_create, can_read, can_write, can_delete)
                VALUES ('Administrator', 'Address', TRUE, TRUE, TRUE, TRUE)
            """))
            print("[OK] Address permissions seeded for Administrator")
        
        # Add for other roles
        for role in ['Admin', 'super_admin']:
            exists = db.execute(text(f"""
                SELECT 1 FROM role_permissions 
                WHERE role_name = '{role}' AND doctype = 'Address'
            """)).fetchone()
            
            if not exists:
                db.execute(text(f"""
                    INSERT INTO role_permissions 
                    (role_name, doctype, can_create, can_read, can_write, can_delete)
                    VALUES ('{role}', 'Address', TRUE, TRUE, TRUE, TRUE)
                """))
                print(f"[OK] Address permissions seeded for {role}")
        
        db.commit()
        print("[OK] All Address permissions seeded successfully")
        
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Error seeding Address permissions: {e}")

def run_all_seeders_once():
    try:
        with Session(engine) as db:
            seed_address_permissions(db)
            from app.services.sidebar_seeder import seed_default_sidebar
            try:
                seed_default_sidebar(None, db)
                db.commit()
            except Exception:
                db.rollback()
    except Exception as e:
        print(f"[ERROR] run_all_seeders_once: {e}")

# Call seeders
run_all_seeders_once()





from app.services.exchange_rate_service import get_exchange_rate
from sqlalchemy.orm import Session
from app.database import get_db
from fastapi import Depends

from app.auth import get_current_user

@app.get("/api/exchange-rate")
async def exchange_rate(from_currency: str, to_currency: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        company_id = str(current_user.get("company_id")) if current_user.get("company_id") else None
        if not company_id and current_user.get("id"):
            company_id = f"comp_{current_user.get('id')}"
        return await get_exchange_rate(db, from_currency, to_currency, company_id=company_id)
    except Exception as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=str(e))

from app.seed_currencies import seed_currencies
from app.database import SessionLocal

def seed_currencies_all_schemas():
    try:
        with engine.begin() as conn:
            schemas_res = conn.execute(text(
                "SELECT schema_name FROM information_schema.schemata "
                "WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"
            ))
            schema_names = [row[0] for row in schemas_res.fetchall()]

        for schema in schema_names:
            db = SessionLocal()
            try:
                db.execute(text(f"SET search_path TO {schema}, public"))
                table_exists = db.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.tables 
                        WHERE table_schema = :schema AND table_name = 'currency_master'
                    )
                """), {"schema": schema}).scalar()

                if table_exists:
                    # Only seed if empty
                    count = db.execute(text(f"SELECT count(*) FROM {schema}.currency_master")).scalar() or 0
                    if count == 0:
                        seed_currencies(db)
            except Exception as e:
                db.rollback()
            finally:
                db.close()
    except Exception:
        pass

seed_currencies_all_schemas()


# Add this block in main.py, alongside seed_currencies_all_schemas()

from app.seed_countries import seed_countries

def seed_countries_all_schemas():
    try:
        with engine.begin() as conn:
            schemas_res = conn.execute(text(
                "SELECT schema_name FROM information_schema.schemata "
                "WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"
            ))
            schema_names = [row[0] for row in schemas_res.fetchall()]

        for schema in schema_names:
            db = SessionLocal()
            try:
                db.execute(text(f"SET search_path TO {schema}, public"))
                table_exists = db.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.tables 
                        WHERE table_schema = :schema AND table_name = 'country_master'
                    )
                """), {"schema": schema}).scalar()

                if table_exists:
                    # Only seed if empty
                    count = db.execute(text(f"SELECT count(*) FROM {schema}.country_master")).scalar() or 0
                    if count == 0:
                        seed_countries(db)
            except Exception as e:
                db.rollback()
            finally:
                db.close()
    except Exception:
        pass
seed_countries_all_schemas()

from app.seed_reports import seed_reports

def seed_reports_all_schemas():
    try:
        db = SessionLocal()
        try:
            schemas = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'public')")).fetchall()
            schema_names = [schema[0] for schema in schemas]
        finally:
            db.close()

        for schema in schema_names:
            db = SessionLocal()
            try:
                db.execute(text(f'SET search_path TO "{schema}", public'))
                table_exists = db.execute(text("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.tables 
                        WHERE table_schema = :schema AND table_name = 'reports'
                    )
                """), {"schema": schema}).scalar()

                if table_exists:
                    seed_reports(db)
            except Exception as e:
                db.rollback()
            finally:
                db.close()
    except Exception:
        pass

seed_reports_all_schemas()


# ─── STARTUP: Seed default sidebar for ALL existing companies ─────────────────
# This ensures that when deployed to a new/different database, every existing
# company automatically gets their default module groupings so tenant customization works.
def seed_sidebars_for_all_companies():
    from app.services.sidebar_seeder import seed_default_sidebar
    from app.database import SessionLocal
    from app.models import Company
    
    db = SessionLocal()
    try:
        db.execute(text("SET search_path TO public"))
        
        # Always seed system generic modules and doctypes first!
        try:
            seed_default_sidebar(None, db)
            db.commit()
            print("[OK] System default modules seeded.")
        except Exception as e:
            db.rollback()
            print(f"[ERROR] Failed to seed system default modules: {e}")

        companies = db.query(Company).all()
        for company in companies:
            try:
                seed_default_sidebar(str(company.id), db)
                db.commit()
                print(f"[OK] Sidebar seeded for company: {company.company_name}")
            except Exception as e:
                db.rollback()
                print(f"[ERROR] Failed to seed sidebar for company {company.company_name}: {e}")
    except Exception as e:
        print(f"[ERROR] seed_sidebars_for_all_companies: {e}")
    finally:
        db.close()

seed_sidebars_for_all_companies()

from app.api import field_section_permissions
app.include_router(field_section_permissions.router)

from app.api import notifications
app.include_router(notifications.router)

from app.api import voice
app.include_router(voice.router)