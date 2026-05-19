from app.models import GenderMaster
from typing import Optional, List, Annotated
from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
from jose import jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from sqlalchemy import func, text, create_engine
import re
from uuid import UUID
import json
import os
import shutil

from app.database import engine, get_db
from app import models, schemas
from .auth import get_current_user, create_access_token, get_password_hash
from .models import NoteModel, User, Company, CountryMaster, CustomField, ActivityLog, RolePermission
from app.permissions import has_permission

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

models.Base.metadata.create_all(bind=engine)

# LOGIN

# Configuration
SECRET_KEY = "your-secret-key-keep-it-hidden"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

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

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "https://crm.kylesolutions.com",
        "http://crm.kylesolutions.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper: Hash a password
def get_password_hash(password):
    return pwd_context.hash(password)

# Helper: Verify a password
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

# --- ROUTES ---

@app.get("/api/dashboard")
async def dashboard(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # Change from token to current_user
):
    user_role = current_user.get("role")
    user_email = current_user.get("email")
    
    print(f"Dashboard requested by: {user_email} (Role: {user_role})")
    
    # Start with base queries
    leads_query = db.query(models.Lead)
    opportunities_query = db.query(models.Opportunity)
    revenue_query = db.query(models.Opportunity)
    
    # Apply role-based filters
    if user_role in ADMIN_ROLES:
        # Admins see everything - no filter needed
        print("Admin access - showing all data")
        
    elif user_role == "sales_manager":
        # Managers see all leads (can add territory filter later)
        print("Manager access - showing all data for now")
        
    else:
        # Regular users (sales_user, support_agent, user) see only their own records
        print(f"User access - showing only records owned by {user_email}")
        leads_query = leads_query.filter(models.Lead.lead_owner == user_email)
        opportunities_query = opportunities_query.filter(
            models.Opportunity.opportunity_owner == user_email
        )
        revenue_query = revenue_query.filter(
            models.Opportunity.opportunity_owner == user_email
        )
    
    # Execute queries
    total_leads = leads_query.count()
    total_opportunities = opportunities_query.count()
    
    total_revenue = revenue_query.with_entities(
        func.coalesce(func.sum(models.Opportunity.opportunity_amount), 0)
    ).scalar()
    
    return {
        "leads": total_leads,
        "opportunities": total_opportunities,
        "revenue": float(total_revenue or 0)
    }



@app.post("/api/auth/initial-signup")
def initial_signup(data: schemas.EmailCheckRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()

    if user:
        return {"status": "exists", "user_id": user.id}
    
    new_user = User(
        email=data.email,
        hashed_password="", 
        first_name="User",
        last_name="",
        mobile="",
        employee_type="Full-time",
        role="Administrator"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {"status": "created", "user_id": new_user.id}



@app.post("/api/auth/google")
def google_auth(data: schemas.GoogleLoginRequest, db: Session = Depends(get_db)):
    from datetime import datetime, timezone, timedelta
    user = db.query(User).filter(User.email == data.email).first()

    # If user exists and has a company name, onboarding is complete. Direct login.
    if user and user.company_name:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        to_encode = {
            "sub": user.email,
            "email": user.email,
            "role": user.role,
            "user_id": user.id,
            "company_name": user.company_name,
            "exp": expire
        }
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        return {
            "status": "success",
            "access_token": encoded_jwt,
            "token_type": "bearer",
            "email": user.email,
            "user_id": user.id,
            "company_name": user.company_name
        }

    # If user exists but has no company name, onboarding is incomplete. Redirect to onboarding.
    elif user:
        return {
            "status": "onboarding",
            "user_id": user.id,
            "email": user.email
        }

    # If user does not exist, do initial sign-up and return status: onboarding.
    else:
        new_user = User(
            email=data.email,
            hashed_password="",
            first_name="User",
            last_name="",
            mobile="",
            employee_type="Full-time",
            role="Administrator"
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        return {
            "status": "onboarding",
            "user_id": new_user.id,
            "email": new_user.email
        }



@app.put("/api/auth/complete-onboarding")
def complete_onboarding(data: schemas.OnboardingComplete, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == data.user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    try:
        user.company_name = data.company_name
        user.location = data.location
        user.business_model = data.business_model
        user.current_workflow = data.current_workflow
        user.team_structure = data.team_structure
        user.company_website = data.company_website
        
        user.mobile = data.mobile
        user.company_size = data.company_size
        user.industry = data.industry
        user.position = data.position
        user.primary_goal = data.primary_goal
        
        user.first_name = data.first_name
        user.last_name = data.last_name
        user.employee_type = data.employee_type
        user.role = "Administrator"
        
        if data.password:
            user.hashed_password = get_password_hash(data.password)

        # 1. Automatic Company Creation in Master DB
        words = data.company_name.split()
        abbr = "".join([w[0].upper() for w in words if w])[:5] if words else "CO"
        if not abbr:
            abbr = "CO"

        if data.company_name:
            existing_company = db.query(models.Company).filter(models.Company.company_name == data.company_name).first()
            if not existing_company:
                new_company = models.Company(
                    company_name=data.company_name,
                    abbr=abbr,
                    default_currency="INR",
                    country=data.location or "India",
                    is_group=False
                )
                db.add(new_company)

        db.commit()
        db.refresh(user)

        # 2. Dynamic Separate Database Setup (Database-per-tenant architecture)
        cleaned = re.sub(r'[^a-zA-Z0-9_]', '_', data.company_name.lower())
        cleaned = re.sub(r'_+', '_', cleaned).strip('_')
        db_name = f"kylecrm_{cleaned}"

        try:
            # Connect to system 'postgres' database to run CREATE DATABASE (cannot run in standard transaction)
            from app.database import SQLALCHEMY_DATABASE_URL, Base
            system_url = SQLALCHEMY_DATABASE_URL.rsplit('/', 1)[0] + "/postgres"
            engine_master = create_engine(system_url, isolation_level="AUTOCOMMIT")
            
            with engine_master.connect() as conn:
                exists = conn.execute(text(f"SELECT 1 FROM pg_database WHERE datname='{db_name}'")).fetchone()
                if not exists:
                    conn.execute(text(f"CREATE DATABASE {db_name}"))
                    print(f"✅ Dynamic Database Created successfully: {db_name}")

            # Create all tables on the newly created database
            tenant_url = SQLALCHEMY_DATABASE_URL.rsplit('/', 1)[0] + f"/{db_name}"
            engine_tenant = create_engine(tenant_url)
            Base.metadata.create_all(bind=engine_tenant)
            print(f"✅ Schema Migrations completed on database: {db_name}")

            # Seed the admin user and company record into the new tenant database
            from sqlalchemy.orm import sessionmaker
            TenantSession = sessionmaker(bind=engine_tenant)
            tenant_db = TenantSession()
            try:
                # Copy/insert admin user to the new database
                tenant_user_exists = tenant_db.query(User).filter(User.email == user.email).first()
                if not tenant_user_exists:
                    tenant_user = User(
                        id=user.id,
                        email=user.email,
                        hashed_password=user.hashed_password,
                        first_name=user.first_name,
                        last_name=user.last_name,
                        mobile=user.mobile,
                        role=user.role,
                        employee_type=user.employee_type,
                        company_name=user.company_name,
                        location=user.location,
                        business_model=user.business_model,
                        current_workflow=user.current_workflow,
                        team_structure=user.team_structure,
                        company_website=user.company_website,
                        company_size=user.company_size,
                        industry=user.industry,
                        position=user.position,
                        primary_goal=user.primary_goal
                    )
                    tenant_db.add(tenant_user)

                # Copy/insert company record to the new database
                tenant_co_exists = tenant_db.query(models.Company).filter(models.Company.company_name == data.company_name).first()
                if not tenant_co_exists:
                    tenant_company = models.Company(
                        company_name=data.company_name,
                        abbr=abbr,
                        default_currency="INR",
                        country=data.location or "India",
                        is_group=False
                    )
                    tenant_db.add(tenant_company)
                tenant_db.commit()
                try:
                    from sqlalchemy import text
                    tenant_db.execute(text("SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1))"))
                    tenant_db.commit()
                except Exception as seq_err:
                    print(f"⚠️ Failed to reset tenant users sequence: {seq_err}")
                print(f"✅ Tenant database {db_name} seeded successfully with admin user and company!")
            except Exception as seed_err:
                tenant_db.rollback()
                print(f"⚠️ Error seeding tenant database: {seed_err}")
            finally:
                tenant_db.close()
                
        except Exception as db_err:
            print(f"⚠️ Dynamic Database Creation Warning: {db_err}")

        access_token = create_access_token(
            data={
                "sub": user.email, 
                "user_id": user.id,
                "role": user.role, # Use actual database role (e.g. super_admin)
                "company_name": user.company_name # Store the company_name in the token for dynamic routing!
            }
        )
        
        return {
            "status": "success",
            "message": "Onboarding completed successfully",
            "access_token": access_token,
            "token_type": "bearer",
            "company_name": data.company_name
        }

    except Exception as e:
        db.rollback()
        print(f"Database Update Error: {str(e)}") 
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to update onboarding data: {str(e)}"
        )


@app.post("/api/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    from datetime import datetime, timezone, timedelta

    # Check for hardcoded admin login
    if form_data.username == "admin" and form_data.password == "admin@123":
        # Create or update admin in database
        admin_user = db.query(User).filter(User.email == "admin@example.com").first()
        
        if not admin_user:
            # Create new admin user in database
            hashed_pwd = get_password_hash("admin123")
            admin_user = User(
                email="admin@example.com",
                first_name="Super",
                last_name="Admin",
                mobile="9999999999",
                employee_type="admin",
                role="super_admin",
                hashed_password=hashed_pwd,
                is_recording=False
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            print("Admin user created in database")
        
        # Generate token
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        to_encode = {
        "sub": "admin@example.com",
        "email": "admin@example.com",  # ← ADD THIS
        "role": "super_admin",
        "user_id": admin_user.id,
        "exp": expire
        }
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        return {"access_token": encoded_jwt, "token_type": "bearer"}

    # Regular user login
    user = db.query(User).filter(User.email == form_data.username).first()

    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {
    "sub": user.email,
    "email": user.email,         
    "role": user.role,
    "user_id": user.id,
    "company_name": user.company_name,
    "exp": expire
}
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}

# --- LEADS ---
# --- Lead Attachments ---

@app.post("/api/leads/{lead_id}/attachments")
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

@app.get("/api/leads/{lead_id}/attachments")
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


from app import schemas 

def log_activity(
    db: Session,
    entity_type: str,
    entity_id: str,
    action: str,
    description: str,
    user_email: str
):
    """Helper function to log activities"""
    activity = ActivityLog(
        entity_type=entity_type,
        entity_id=entity_id,
        action=action,
        description=description,
        user_email=user_email,
        created_at=datetime.now()
    )
    db.add(activity)
    db.commit()

@app.post("/api/leads", response_model=schemas.LeadResponse)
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


@app.get("/api/leads", response_model=list[schemas.LeadResponse])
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

@app.get("/api/leads/{lead_id}", response_model=schemas.LeadResponse)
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


@app.put("/api/leads/{lead_id}", response_model=schemas.LeadResponse)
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


@app.delete("/api/leads/{lead_id}")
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

@app.get("/api/activities/{entity_type}/{entity_id}")
def get_activities(
    entity_type: str, 
    entity_id: str, 
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """Get activity log for a specific entity"""
    activities = db.query(ActivityLog).filter(
        ActivityLog.entity_type == entity_type,
        ActivityLog.entity_id == entity_id
    ).order_by(ActivityLog.created_at.desc()).limit(limit).all()
    
    # Convert to list of dicts for JSON serialization
    result = []
    for activity in activities:
        result.append({
            "id": activity.id,
            "action": activity.action,
            "description": activity.description,
            "user_email": activity.user_email,
            "created_at": (
    activity.created_at.replace(tzinfo=timezone.utc).isoformat().replace("+00:00", "Z")
    if activity.created_at else None
)
        })
    
    return result

@app.get("/api/activities/{entity_type}/{entity_id}")
def get_activities(
    entity_type: str, 
    entity_id: str, 
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """Get activity log for a specific entity"""
    activities = db.query(ActivityLog).filter(
        ActivityLog.entity_type == entity_type,
        ActivityLog.entity_id == entity_id
    ).order_by(ActivityLog.created_at.desc()).limit(limit).all()
    
    # Convert to list of dicts for JSON serialization
    result = []
    for activity in activities:
        result.append({
            "id": activity.id,
            "action": activity.action,
            "description": activity.description,
            "user_email": activity.user_email,
            "created_at": activity.created_at.isoformat() if activity.created_at else None
        })
    
    return result

# OPPORTUNITY

from . import models, schemas
from sqlalchemy.orm import Session
from fastapi import Depends, FastAPI

# post
@app.post("/api/opportunities", response_model=schemas.OpportunityResponse)
def create_opportunity(opportunity: schemas.OpportunityCreate, db: Session = Depends(get_db)):
    db_opportunity = models.Opportunity(**opportunity.dict())
    db.add(db_opportunity)
    db.commit()
    db.refresh(db_opportunity)
    return db_opportunity

# get
@app.get("/api/opportunities", response_model=list[schemas.OpportunityResponse])
def get_opportunities(db: Session = Depends(get_db)):
    return db.query(models.Opportunity).all()


# Update
from fastapi import HTTPException, status

@app.put("/api/opportunities/{opp_id}", response_model=schemas.OpportunityResponse)
async def update_opportunity(
    opp_id: str, 
    opp_update: schemas.OpportunityCreate, 
    db: Session = Depends(get_db)
):
    db_opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
    
    if not db_opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    update_data = opp_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_opp, key, value)

    db.commit()
    db.refresh(db_opp)
    return db_opp


# Delete

@app.delete("/api/opportunities/{opp_id}")
async def delete_opportunity(opp_id: str, db: Session = Depends(get_db)):
    db_opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
    
    if not db_opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
        
    opp_title = db_opp.title 
    
    db.delete(db_opp)
    db.commit()   
    
    return {"message": f"Opportunity '{opp_title}' has been successfully deleted"}


@app.get("/api/users/me")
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

@app.post("/api/create-user")
async def create_user(
    user_data: schemas.UserCreate,
    current_user: Annotated[dict, Depends(get_current_user)],
    db: Session = Depends(get_db)  # Add this
):
    current_role = current_user.get("role")

    if current_role not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized")

    if user_data.role == "admin" and current_role != "super_admin":
        raise HTTPException(status_code=403, detail="Only Super Admin can create Admin accounts")

    # Check if user exists - using SQLAlchemy
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = get_password_hash(user_data.password)

    base_fields = set(schemas.UserCreate.model_fields.keys())
    all_data = user_data.model_dump()
    custom_fields_data = {k: v for k, v in all_data.items() if k not in base_fields}

    # Create new user using SQLAlchemy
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
        custom_fields=custom_fields_data
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    # After db.refresh(new_user) in create_user endpoint:
    DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency'
    ]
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
                can_create=False,
                can_write=False,
                can_delete=False,
                can_submit=False,
                can_cancel=False,
                create_if_owner=False,
                read_if_owner=False,
                write_if_owner=False,
                delete_if_owner=False,
                submit_if_owner=False,
                cancel_if_owner=False,
            ))
    db.commit()
    db.refresh(new_user)
    
    # Replicate user to master database so they can log in
    sync_user_to_master(new_user, action="create", company_name=current_user.get("company_name"))
    
    return {"success": True, "detail": "User created successfully!", "id": new_user.id}

from sqlalchemy.orm import Session
from app.database import get_db
from app import models

@app.get("/api/users")
@app.get("/api/users/")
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




@app.put("/api/users/{user_id}")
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


@app.delete("/api/users/{user_id}")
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

@app.get("/api/users/{user_id}")
async def get_user_by_id(
    user_id: int, 
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)  # Add this
):
    is_own_profile = current_user["user_id"] == user_id
    is_admin = current_user["role"] in ADMIN_ROLES

    if not is_own_profile and not is_admin:
        raise HTTPException(status_code=403, detail="You don't have permission to view this user's details")

    user = db.query(User).filter(User.id == user_id).first()
    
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


@app.post("/api/users/{user_id}/change-password")
async def change_password(
    user_id: int,
    request: dict,
    current_user: Annotated[dict, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    # Check if user is changing their own password or has admin rights
    if current_user["user_id"] != user_id and current_user["role"] not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Verify current password - removed to allow setting/changing password directly without current password
    # current_password = request.get("current_password")
    # if not verify_password(current_password, user.hashed_password):
    #     raise HTTPException(status_code=400, detail="Current password is incorrect")
    new_password = request.get("new_password")
    user.hashed_password = get_password_hash(new_password)
    db.commit()
    db.refresh(user)
    
    # Sync password update to master DB
    sync_user_to_master(user, action="update")
    
    return {"success": True, "message": "Password updated successfully"}



# forgot password

from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType

conf = ConnectionConfig(
    MAIL_USERNAME="testkyle15@gmail.com", 
    MAIL_PASSWORD="iarqmigjmgnekeef",   
    MAIL_FROM="testkyle15@gmail.com",
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

@app.post("/api/forgot-password")
async def forgot_password(request: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    from .models import User
    
    user = db.query(User).filter(User.email == request.email).first()
    
    if not user:
        return {"detail": "If this email is registered, a reset link will be sent."}
    
    reset_token = jwt.encode(
        {"sub": user.email, "exp": datetime.utcnow() + timedelta(minutes=15)}, 
        SECRET_KEY, 
        algorithm=ALGORITHM
    )
    
    reset_link = f"http://localhost:5173/reset-password?token={reset_token}"

    html = f"""
    <html>
        <body>
            <p>Hello,</p>
            <p>We received a request to reset your password for <b>KyleCRM</b>.</p>
            <p>Please click the button below to set a new password:</p>
            <div style="margin: 20px 0;">
                <a href="{reset_link}" 
                   style="background-color: #4CAF50; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                   Reset Password
                </a>
            </div>
            <p><b>Note:</b> This link will expire in 15 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
            <br>
            <p>Best regards,<br>The KyleCRM Team</p>
        </body>
    </html>
    """

    message = MessageSchema(
        subject="KyleCRM Password Reset",
        recipients=[request.email],
        body=html,
        subtype=MessageType.html
    )

    fm = FastMail(conf)
    try:
        await fm.send_message(message)
        return {"detail": "Password reset link has been sent to your email."}
    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail="Error in sending email")



@app.post("/api/reset-password")
async def reset_password(data: schemas.ResetPassword, db: Session = Depends(get_db)):
    from .models import User
    
    try:
        payload = jwt.decode(data.token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
    except:
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.hashed_password = get_password_hash(data.new_password)
    db.commit()
    
    return {"success": True, "detail": "Password has been reset successfully."}

# Get all genders
from sqlalchemy.orm import Session
from app.database import get_db

@app.get("/api/genders", response_model=list[str])
def get_genders(
    is_active: bool = True,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Gender", "read"):
        raise HTTPException(403, "No permission to view genders")
    genders = db.query(GenderMaster).filter(
        GenderMaster.is_active == is_active
    ).order_by(GenderMaster.sort_order, GenderMaster.id).all()

    return [g.name for g in genders]

@app.get("/api/genders/details", response_model=list[schemas.GenderResponse])
def get_genders_details(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Gender", "read"):
        raise HTTPException(403, "No permission to view genders")
    query = db.query(GenderMaster)

    if is_active is not None:
        query = query.filter(GenderMaster.is_active == is_active)

    return query.order_by(GenderMaster.sort_order, GenderMaster.id).all()

@app.get("/api/genders/{gender_id}", response_model=schemas.GenderResponse)
def get_gender(
    gender_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Gender", "read"):
        raise HTTPException(403, "No permission to view genders")
    gender = db.query(GenderMaster).filter(GenderMaster.id == gender_id).first()
    if not gender:
        raise HTTPException(status_code=404, detail="Gender not found")
    return gender

@app.post("/api/genders", response_model=schemas.GenderResponse)
def create_gender(
    gender_data: schemas.GenderCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Gender", "create"):
        raise HTTPException(403, "No permission to create genders")
    existing = db.query(GenderMaster).filter(
        GenderMaster.name == gender_data.name
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Gender already exists")

    max_sort = db.query(func.max(GenderMaster.sort_order)).scalar() or -1

    new_gender = GenderMaster(
        name=gender_data.name,
        is_active=gender_data.is_active,
        sort_order=max_sort + 1
    )

    db.add(new_gender)
    db.commit()
    db.refresh(new_gender)

    return new_gender

@app.put("/api/genders/{gender_id}")
def update_gender(
    gender_id: int,
    gender_data: schemas.GenderUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Gender", "write"):
        raise HTTPException(403, "No permission to edit genders")
    gender = db.query(GenderMaster).filter(GenderMaster.id == gender_id).first()

    if not gender:
        raise HTTPException(status_code=404, detail="Gender not found")

    if gender_data.name:
        gender.name = gender_data.name
    if gender_data.is_active is not None:
        gender.is_active = gender_data.is_active
    if gender_data.sort_order is not None:
        gender.sort_order = gender_data.sort_order

    db.commit()
    return {"success": True}

@app.delete("/api/genders/{gender_id}")
def delete_gender(
    gender_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Gender", "delete"):
        raise HTTPException(403, "No permission to delete genders")
    gender = db.query(GenderMaster).filter(GenderMaster.id == gender_id).first()

    if not gender:
        raise HTTPException(status_code=404, detail="Gender not found")

    db.delete(gender)
    db.commit()

    return {"success": True}

# Hard delete gender (admin only)
@app.delete("/api/genders/{gender_id}/hard")
async def hard_delete_gender(
    gender_id: int,
    current_user: dict = Depends(get_current_user)
):
    """Permanently delete a gender option (Admin only)"""
    if current_user.get("role") not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    query = GenderMaster.__table__.delete().where(GenderMaster.__table__.c.id == gender_id)
    await database.execute(query)
    return {"success": True, "detail": "Gender permanently deleted"}

# ==================== SALUTATION ENDPOINTS ====================
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db 
from app.models import SalutationMaster
from app.schemas import SalutationCreate, SalutationResponse

# Create the router
router = APIRouter()


@router.get("/salutations/", response_model=list[SalutationResponse])
def get_salutations(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Salutation", "read"):
        raise HTTPException(403, "No permission to view salutations")
    return db.query(SalutationMaster).all()

# Get single salutation by ID (MISSING - ADD THIS)
@router.get("/salutations/{salutation_id}", response_model=schemas.SalutationResponse)
def get_salutation(
    salutation_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Salutation", "read"):
        raise HTTPException(403, "No permission to view salutations")
    salutation = db.query(SalutationMaster).filter(SalutationMaster.id == salutation_id).first()
    if not salutation:
        raise HTTPException(status_code=404, detail="Salutation not found")
    return salutation

# Create new salutation
@router.post("/salutations/", response_model=SalutationResponse)
def create_salutation(salutation: SalutationCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Salutation", "create"):
        raise HTTPException(403, "No permission to create salutations")
    existing = db.query(SalutationMaster).filter(SalutationMaster.name == salutation.name).first()
    if existing:
        raise HTTPException(400, "Salutation already exists")
    new_sal = SalutationMaster(name=salutation.name)
    db.add(new_sal)
    db.commit()
    db.refresh(new_sal)
    return new_sal

# Update salutation (MISSING - ADD THIS)
@router.put("/salutations/{salutation_id}", response_model=schemas.SalutationResponse)
def update_salutation(
    salutation_id: int,
    salutation: schemas.SalutationCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)

):
    if not has_permission(db, current_user["role"], "Salutation", "write"):
        raise HTTPException(403, "No permission to edit salutations")
    db_salutation = db.query(SalutationMaster).filter(SalutationMaster.id == salutation_id).first()
    
    if not db_salutation:
        raise HTTPException(status_code=404, detail="Salutation not found")
    
    # Check if name already exists (excluding current record)
    existing = db.query(SalutationMaster).filter(
        SalutationMaster.name == salutation.name,
        SalutationMaster.id != salutation_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Salutation already exists")
    
    db_salutation.name = salutation.name
    db.commit()
    db.refresh(db_salutation)
    
    return {"id": db_salutation.id, "name": db_salutation.name}

# Delete salutation (MISSING - ADD THIS)
@router.delete("/salutations/{salutation_id}")
def delete_salutation(
    salutation_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)

):
    if not has_permission(db, current_user["role"], "Salutation", "delete"):
        raise HTTPException(403, "No permission to delete salutations")
    salutation = db.query(SalutationMaster).filter(SalutationMaster.id == salutation_id).first()
    
    if not salutation:
        raise HTTPException(status_code=404, detail="Salutation not found")
    
    db.delete(salutation)
    db.commit()
    
    return {"message": f"Salutation '{salutation.name}' deleted successfully"}

app.include_router(router, prefix="/api", tags=["salutations"])



# ==================== SALUTATION INITIALIZATION ====================
@app.on_event("startup")
async def init_salutation_data():
    """Initialize default salutation options if not exists"""
    from app.database import SessionLocal
    from app.models import SalutationMaster
    
    db = SessionLocal()
    try:
        default_salutations = ["Dr", "Madam", "Master", "Miss", "Mr", "Mrs", "Ms", "Mx", "Prof"]
        
        for salutation in default_salutations:
            existing = db.query(SalutationMaster).filter(
                SalutationMaster.name == salutation
            ).first()
            if not existing:
                new_salutation = SalutationMaster(name=salutation)
                db.add(new_salutation)
                print(f"Added salutation: {salutation}")
        db.commit()
        print("✅ Salutation data initialized successfully")
    except Exception as e:
        print(f"Error initializing salutation data: {e}")
        db.rollback()
    finally:
        db.close()

        
from sqlalchemy import func

# Get all sources
@app.get("/api/sources", response_model=list[str])
async def get_sources(
    is_active: bool = True,
    db: Session = Depends(get_db),  # ✅ CORRECT - Add db as parameter
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    
    if not has_permission(db, current_user["role"], "Source", "read"):
        raise HTTPException(403, "No permission to view sources")
    
    sources = db.query(SourceMaster).filter(
        SourceMaster.is_active == is_active
    ).order_by(SourceMaster.sort_order).all()
    
    return [s.name for s in sources]

# Get sources with details
@app.get("/api/sources/details", response_model=list[schemas.SourceResponse])
async def get_sources_details(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),  # ✅ Add db as parameter
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    
    if not has_permission(db, current_user["role"], "Source", "read"):
        raise HTTPException(403, "No permission to view sources")
    
    query = db.query(SourceMaster)
    if is_active is not None:
        query = query.filter(SourceMaster.is_active == is_active)
    
    return query.order_by(SourceMaster.sort_order).all()

@app.get("/api/sources/{source_name}", response_model=schemas.SourceResponse)
def get_source(
    source_name: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    if not has_permission(db, current_user["role"], "Source", "read"):
        raise HTTPException(403, "No permission to view sources")
    source = db.query(SourceMaster).filter(SourceMaster.name == source_name).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    return source

@app.put("/api/sources/{source_name}", response_model=schemas.SourceResponse)
def update_source(
    source_name: str,
    source_data: schemas.SourceCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    if not has_permission(db, current_user["role"], "Source", "write"):
        raise HTTPException(403, "No permission to edit sources")
    source = db.query(SourceMaster).filter(SourceMaster.name == source_name).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    
    source.name = source_data.name
    source.is_active = source_data.is_active
    db.commit()
    db.refresh(source)
    return source

@app.delete("/api/sources/{source_name}")
def delete_source(
    source_name: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    if not has_permission(db, current_user["role"], "Source", "delete"):
        raise HTTPException(403, "No permission to delete sources")
    source = db.query(SourceMaster).filter(SourceMaster.name == source_name).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    
    db.delete(source)
    db.commit()
    return {"status": "deleted"}

# Create new source
@app.post("/api/sources", response_model=schemas.SourceResponse)
async def create_source(
    source_data: schemas.SourceCreate,
    db: Session = Depends(get_db),  # ✅ Add db as parameter
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    
    if not has_permission(db, current_user["role"], "Source", "create"):
        raise HTTPException(403, "No permission to create sources")
    
    existing = db.query(SourceMaster).filter(SourceMaster.name == source_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Source '{source_data.name}' already exists")
    
    max_sort = db.query(func.max(SourceMaster.sort_order)).scalar() or -1
    
    new_source = SourceMaster(
        name=source_data.name,
        description=source_data.description,  
        is_active=source_data.is_active,
        sort_order=max_sort + 1
    )
    db.add(new_source)
    db.commit()
    db.refresh(new_source)
    return new_source


# ==================== SOURCE INITIALIZATION ====================
@app.on_event("startup")
async def init_source_data_event():
    """Initialize default source options if not exists"""
    from app.database import SessionLocal
    from app.models import SourceMaster
    
    db = SessionLocal()
    try:
        default_sources = [
            "Advertisement", "Campaign", "Cold Calling", "Customer's Vendor", 
            "Exhibition", "Existing Customer", "Mass Mailing", "Reference", 
            "Supplier Reference", "Walk In"
        ]
        
        for idx, source in enumerate(default_sources):
            existing = db.query(SourceMaster).filter(SourceMaster.name == source).first()
            if not existing:
                new_source = SourceMaster(name=source, sort_order=idx, is_active=True)
                db.add(new_source)
        db.commit()
        print("✅ Source data initialized")
    except Exception as e:
        print(f"Error initializing source data: {e}")
    finally:
        db.close()
        
# ==================== COMPANY ENDPOINTS ====================

# Create a new Company
@app.post("/api/companies", response_model=schemas.CompanyResponse)
def create_company(
    company_data: schemas.CompanyCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check if company with same name already exists
    if not has_permission(db, current_user["role"], "Company", "create"):
        raise HTTPException(403, "No permission to create companies")
    existing_company = db.query(Company).filter(Company.company_name == company_data.company_name).first()
    if existing_company:
        raise HTTPException(status_code=400, detail="Company with this name already exists")
    
    # Create new company instance
    new_company = Company(**company_data.model_dump())
    
    db.add(new_company)
    db.commit()
    db.refresh(new_company)
    
    return new_company


# Get all Companies
@app.get("/api/companies", response_model=list[schemas.CompanyResponse])
def get_all_companies(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Company", "read"):
        raise HTTPException(403, "No permission to view companies")
    companies = db.query(Company).all()
    return companies


# Get a single Company by ID
@app.get("/api/companies/{company_id}", response_model=schemas.CompanyResponse)
def get_company(
    company_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Company", "read"):
        raise HTTPException(403, "No permission to view companies")
    company = db.query(Company).filter(Company.id == company_id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    return company


# Update a Company
@app.put("/api/companies/{company_id}", response_model=schemas.CompanyResponse)
def update_company(
    company_id: str, 
    company_update: schemas.CompanyUpdate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Company", "write"):
        raise HTTPException(403, "No permission to edit companies")
    db_company = db.query(Company).filter(Company.id == company_id).first()
    
    if not db_company:
        raise HTTPException(status_code=404, detail="Company not found")

    # Check if updating name to an existing one
    if company_update.company_name:
        name_check = db.query(Company).filter(
            Company.company_name == company_update.company_name,
            Company.id != company_id
        ).first()
        if name_check:
            raise HTTPException(status_code=400, detail="Another company with this name already exists")

    # Update only the provided fields
    update_data = company_update.model_dump(exclude_unset=True)
    
    for key, value in update_data.items():
        setattr(db_company, key, value)
        
    db.commit()
    db.refresh(db_company)
    
    return db_company


# Delete a Company
@app.delete("/api/companies/{company_id}")
def delete_company(
    company_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Optional: Restrict deletion to admins only
    if not has_permission(db, current_user["role"], "Company", "delete"):
        raise HTTPException(403, "No permission to delete companies")

    db_company = db.query(Company).filter(Company.id == company_id).first()
    
    if not db_company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    company_name = db_company.company_name
    
    db.delete(db_company)
    db.commit()
    
    return {"message": f"Company '{company_name}' has been successfully deleted"}

# ==================== COUNTRY ENDPOINTS ====================

@app.get("/api/countries", response_model=list[schemas.CountryResponse])
def get_countries(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ← ADD THIS
):
    if not has_permission(db, current_user["role"], "Country", "read"):
        raise HTTPException(403, "No permission to view countries")
    return db.query(CountryMaster).order_by(CountryMaster.country_name).all()

@app.post("/api/countries", response_model=schemas.CountryResponse)
def create_country(
    country_data: schemas.CountryCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ← ADD THIS
):
    if not has_permission(db, current_user["role"], "Country", "create"):
        raise HTTPException(403, "No permission to create countries")
    
    existing = db.query(CountryMaster).filter(CountryMaster.country_name == country_data.country_name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Country '{country_data.country_name}' already exists")
    
    new_country = CountryMaster(**country_data.model_dump())
    db.add(new_country)
    db.commit()
    db.refresh(new_country)
    return new_country

@app.put("/api/countries/{country_id}", response_model=schemas.CountryResponse)
def update_country(
    country_id: int,
    country_data: schemas.CountryUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ← ADD THIS
):
    if not has_permission(db, current_user["role"], "Country", "write"):
        raise HTTPException(403, "No permission to edit countries")
    
    db_country = db.query(CountryMaster).filter(CountryMaster.id == country_id).first()
    if not db_country:
        raise HTTPException(status_code=404, detail="Country not found")
        
    if country_data.country_name:
        existing = db.query(CountryMaster).filter(
            CountryMaster.country_name == country_data.country_name,
            CountryMaster.id != country_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Country name already exists")

    update_data = country_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_country, key, value)
        
    db.commit()
    db.refresh(db_country)
    return db_country

@app.delete("/api/countries/{country_id}")
def delete_country(
    country_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ← ADD THIS
):
    if not has_permission(db, current_user["role"], "Country", "delete"):
        raise HTTPException(403, "No permission to delete countries")
    
    db_country = db.query(CountryMaster).filter(CountryMaster.id == country_id).first()
    if not db_country:
        raise HTTPException(status_code=404, detail="Country not found")
        
    country_name = db_country.country_name
    db.delete(db_country)
    db.commit()
    return {"message": f"Country '{country_name}' deleted successfully"}
        

from app.schemas import CurrencyCreate, CurrencyUpdate, CurrencyResponse
from app.models import CurrencyMaster

# ==================== CURRENCY ENDPOINTS ====================

@app.get("/api/currencies", response_model=list[schemas.CurrencyResponse])
def get_currencies(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    if not has_permission(db, current_user["role"], "Currency", "read"):
        raise HTTPException(403, "No permission to view currencies")
    
    return db.query(CurrencyMaster).order_by(CurrencyMaster.currency_name).all()

@app.post("/api/currencies", response_model=schemas.CurrencyResponse)
def create_currency(
    currency_data: schemas.CurrencyCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    if not has_permission(db, current_user["role"], "Currency", "create"):
        raise HTTPException(403, "No permission to create currencies")
    
    existing = db.query(CurrencyMaster).filter(CurrencyMaster.currency_name == currency_data.currency_name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Currency '{currency_data.currency_name}' already exists")
    
    new_currency = CurrencyMaster(**currency_data.model_dump())
    db.add(new_currency)
    db.commit()
    db.refresh(new_currency)
    return new_currency

@app.put("/api/currencies/{currency_id}", response_model=schemas.CurrencyResponse)
def update_currency(
    currency_id: int,
    currency_data: schemas.CurrencyUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    if not has_permission(db, current_user["role"], "Currency", "write"):
        raise HTTPException(403, "No permission to edit currencies")
    
    db_currency = db.query(CurrencyMaster).filter(CurrencyMaster.id == currency_id).first()
    if not db_currency:
        raise HTTPException(status_code=404, detail="Currency not found")
        
    if currency_data.currency_name:
        existing = db.query(CurrencyMaster).filter(
            CurrencyMaster.currency_name == currency_data.currency_name,
            CurrencyMaster.id != currency_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Currency name already exists")

    update_data = currency_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_currency, key, value)
        
    db.commit()
    db.refresh(db_currency)
    return db_currency

@app.delete("/api/currencies/{currency_id}")
def delete_currency(
    currency_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    if not has_permission(db, current_user["role"], "Currency", "delete"):
        raise HTTPException(403, "No permission to delete currencies")
    
    db_currency = db.query(CurrencyMaster).filter(CurrencyMaster.id == currency_id).first()
    if not db_currency:
        raise HTTPException(status_code=404, detail="Currency not found")
        
    curr_name = db_currency.currency_name
    db.delete(db_currency)
    db.commit()
    return {"message": f"Currency '{curr_name}' deleted successfully"}


# ==================== TERRITORY ENDPOINTS ====================
from app.models import Territory, TerritoryTarget
from app.schemas import TerritoryCreate, TerritoryUpdate, TerritoryResponse

@app.get("/api/territories", response_model=list[schemas.TerritoryResponse])
def get_territories(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Territory", "read"):
        raise HTTPException(403, "No permission to view territories")
    territories = db.query(Territory).order_by(Territory.territory_name).all()
    result = []
    for t in territories:
        targets = db.query(TerritoryTarget).filter(TerritoryTarget.territory_id == t.id).all()
        t_dict = {
            "id": t.id,
            "territory_name": t.territory_name,
            "parent_territory": t.parent_territory,
            "is_group": t.is_group,
            "territory_manager": t.territory_manager,
            "created_at": t.created_at,
            "updated_at": t.updated_at,
            "targets": targets
        }
        result.append(t_dict)
    return result

@app.get("/api/territories/{territory_id}", response_model=schemas.TerritoryResponse)
def get_territory(territory_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Territory", "read"):
        raise HTTPException(403, "No permission to view territories")
    t = db.query(Territory).filter(Territory.id == territory_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Territory not found")
    targets = db.query(TerritoryTarget).filter(TerritoryTarget.territory_id == territory_id).all()
    return {**t.__dict__, "targets": targets}

@app.post("/api/territories", response_model=schemas.TerritoryResponse)
def create_territory(
    data: schemas.TerritoryCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check for duplicate territory name
    if not has_permission(db, current_user["role"], "Territory", "create"):
        raise HTTPException(403, "No permission to create territories")
    existing = db.query(Territory).filter(Territory.territory_name == data.territory_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Territory already exists")
    
    # Create new territory
    new_territory = Territory(
        territory_name=data.territory_name,
        parent_territory=data.parent_territory,
        is_group=data.is_group,
        territory_manager=data.territory_manager
    )
    db.add(new_territory)
    db.flush()  # Get the ID without committing
    
    # Add targets if provided
    targets = []
    for target in (data.targets or []):
        new_target = TerritoryTarget(
            territory_id=new_territory.id,
            item_group=target.item_group,
            fiscal_year=target.fiscal_year,
            target_qty=target.target_qty,
            target_amount=target.target_amount,
            target_distribution=target.target_distribution
        )
        db.add(new_target)
        targets.append(new_target)
    
    db.commit()
    db.refresh(new_territory)
    
    # Build the response dictionary manually
    targets_response = []
    for t in targets:
        targets_response.append({
            "id": t.id,
            "territory_id": t.territory_id,
            "item_group": t.item_group,
            "fiscal_year": t.fiscal_year,
            "target_qty": t.target_qty,
            "target_amount": float(t.target_amount) if t.target_amount else 0,
            "target_distribution": t.target_distribution
        })
    
    # Return a dictionary that matches schemas.TerritoryResponse schema
    return {
        "id": new_territory.id,
        "territory_name": new_territory.territory_name,
        "parent_territory": new_territory.parent_territory,
        "is_group": new_territory.is_group,
        "territory_manager": new_territory.territory_manager,
        "created_at": new_territory.created_at,
        "updated_at": new_territory.updated_at,
        "targets": targets_response
    }

@app.put("/api/territories/{territory_id}", response_model=schemas.TerritoryResponse)
def update_territory(
    territory_id: int,
    data: schemas.TerritoryUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Territory", "write"):
        raise HTTPException(403, "No permission to edit territories")
    t = db.query(Territory).filter(Territory.id == territory_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Territory not found")
    
    if data.territory_name is not None: t.territory_name = data.territory_name
    if data.parent_territory is not None: t.parent_territory = data.parent_territory
    if data.is_group is not None: t.is_group = data.is_group
    if data.territory_manager is not None: t.territory_manager = data.territory_manager
    
    # Replace targets if provided
    if data.targets is not None:
        db.query(TerritoryTarget).filter(TerritoryTarget.territory_id == territory_id).delete()
        for target in data.targets:
            db.add(TerritoryTarget(territory_id=territory_id, **target.dict()))
    
    db.commit()
    db.refresh(t)
    targets = db.query(TerritoryTarget).filter(TerritoryTarget.territory_id == territory_id).all()
    return {**t.__dict__, "targets": targets}

@app.delete("/api/territories/{territory_id}")
def delete_territory(
    territory_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Territory", "delete"):
        raise HTTPException(403, "No permission to delete territories")
    t = db.query(Territory).filter(Territory.id == territory_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Territory not found")
    
    db.query(TerritoryTarget).filter(TerritoryTarget.territory_id == territory_id).delete()
    db.delete(t)
    db.commit()
    return {"message": f"Territory '{t.territory_name}' deleted successfully"}

# ==================== TERRITORY INITIALIZATION ====================
@app.on_event("startup")
async def init_territory_data():
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        defaults = [
            {"name": "All Territories", "is_group": True, "parent": None},
            {"name": "India", "is_group": False, "parent": "All Territories"},
            {"name": "Rest Of The World", "is_group": False, "parent": "All Territories"},
        ]
        for t in defaults:
            existing = db.query(Territory).filter(Territory.territory_name == t["name"]).first()
            if not existing:
                db.add(Territory(
                    territory_name=t["name"],
                    is_group=t["is_group"],
                    parent_territory=t["parent"]
                ))
        db.commit()
        print("✅ Territory data initialized")
    except Exception as e:
        print(f"Error initializing territory data: {e}")
    finally:
        db.close()
        
        
# ==================== MARKET SEGMENT ENDPOINTS ====================
from app.models import MarketSegment
from app.schemas import MarketSegmentCreate, MarketSegmentUpdate, MarketSegmentResponse

# Get all market segments (just names for dropdown)
@app.get("/api/market-segments", response_model=list[str])
async def get_market_segments(
    is_active: bool = True,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "MarketSegment", "read"):
        raise HTTPException(403, "No permission to view market segments")
    segments = db.query(MarketSegment).filter(
        MarketSegment.is_active == is_active
    ).order_by(MarketSegment.sort_order).all()
    return [s.name for s in segments]

# Get market segments with full details (for admin management)
@app.get("/api/market-segments/details", response_model=list[schemas.MarketSegmentResponse])
async def get_market_segments_details(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "MarketSegment", "read"):
        raise HTTPException(403, "No permission to view market segments")
    query = db.query(MarketSegment)
    if is_active is not None:
        query = query.filter(MarketSegment.is_active == is_active)
    return query.order_by(MarketSegment.sort_order).all()

# Create new market segment
@app.post("/api/market-segments", response_model=schemas.MarketSegmentResponse)
async def create_market_segment(
    segment_data: schemas.MarketSegmentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "MarketSegment", "create"):
        raise HTTPException(403, "No permission to create market segments")
    existing = db.query(MarketSegment).filter(MarketSegment.name == segment_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Market segment '{segment_data.name}' already exists")
    
    max_sort = db.query(func.max(MarketSegment.sort_order)).scalar() or -1
    
    new_segment = MarketSegment(
        name=segment_data.name,
        is_active=segment_data.is_active,
        sort_order=max_sort + 1
    )
    db.add(new_segment)
    db.commit()
    db.refresh(new_segment)  # This populates created_at and updated_at
    
    return new_segment  # Make sure your response model includes created_at

# Update market segment
@app.put("/api/market-segments/{segment_id}", response_model=schemas.MarketSegmentResponse)
async def update_market_segment(
    segment_id: int,
    segment_data: schemas.MarketSegmentUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "MarketSegment", "write"):
        raise HTTPException(403, "No permission to edit market segments")
    segment = db.query(MarketSegment).filter(MarketSegment.id == segment_id).first()
    if not segment:
        raise HTTPException(status_code=404, detail="Market segment not found")
    
    if segment_data.name is not None:
        # Check if new name already exists
        existing = db.query(MarketSegment).filter(
            MarketSegment.name == segment_data.name,
            MarketSegment.id != segment_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"Market segment '{segment_data.name}' already exists")
        segment.name = segment_data.name
    
    if segment_data.is_active is not None:
        segment.is_active = segment_data.is_active
    if segment_data.sort_order is not None:
        segment.sort_order = segment_data.sort_order
    
    db.commit()
    db.refresh(segment)
    return segment

@app.delete("/api/market-segments/{segment_id}")
async def delete_market_segment(
    segment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "MarketSegment", "delete"):
        raise HTTPException(403, "No permission to delete market segments")
    segment = db.query(MarketSegment).filter(MarketSegment.id == segment_id).first()
    if not segment:
        raise HTTPException(status_code=404, detail="Market segment not found")
    
    # Hard delete - permanently remove from database
    db.delete(segment)
    db.commit()
    return {"success": True, "detail": "Market segment deleted successfully"}

@app.on_event("startup")
async def init_market_segment_data():
    """Initialize default market segment options if not exists"""
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        default_segments = [
            "Lower Income",
            "Middle Income", 
            "Upper Income"
        ]
        
        for idx, segment in enumerate(default_segments):
            existing = db.query(MarketSegment).filter(MarketSegment.name == segment).first()
            if not existing:
                new_segment = MarketSegment(
                    name=segment,
                    sort_order=idx,
                    is_active=True
                )
                db.add(new_segment)
        db.commit()
        print("✅ Market Segment data initialized")
    except Exception as e:
        print(f"Error initializing market segment data: {e}")
    finally:
        db.close()

@app.on_event("startup")
async def init_market_segment_data():
    """Initialize default market segment options if not exists"""
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        default_segments = [
            "Lower Income",
            "Middle Income", 
            "Upper Income"
        ]
        
        for idx, segment in enumerate(default_segments):
            existing = db.query(MarketSegment).filter(MarketSegment.name == segment).first()
            if not existing:
                new_segment = MarketSegment(
                    name=segment,
                    sort_order=idx,
                    is_active=True
                )
                db.add(new_segment)
        db.commit()
        print("✅ Market Segment data initialized")
    except Exception as e:
        print(f"Error initializing market segment data: {e}")
    finally:
        db.close()
        
        
from pydantic import BaseModel
from typing import Optional, Dict, Any

class CustomFieldCreate(BaseModel):
    doctype: str
    section: str
    label: str
    fieldname: str
    fieldtype: str
    options: Optional[str] = None
    idx: Optional[int] = 0

# --- CUSTOM FIELDS API ---
@app.get("/api/custom-fields/{doctype}")
def get_custom_fields(doctype: str, db: Session = Depends(get_db)):
    fields = db.query(CustomField).filter(CustomField.doctype == doctype).order_by(CustomField.idx).all()
    return fields

@app.post("/api/custom-fields")
def create_custom_field(field: CustomFieldCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    new_field = CustomField(**field.model_dump())
    db.add(new_field)
    
    # Log this activity
    log = ActivityLog(
        entity_type="DocType", entity_id=field.doctype, 
        action="Field Added", description=f"Added custom field '{field.label}' in section '{field.section}'",
        user_email=current_user.get("email", "System")
    )
    db.add(log)
    db.commit()
    return new_field

@app.put("/api/custom-fields/{field_id}")
def update_custom_field(field_id: int, field_data: CustomFieldCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    existing_field = db.query(CustomField).filter(CustomField.id == field_id).first()
    if not existing_field:
        raise HTTPException(status_code=404, detail="Custom field not found")
    
    for key, value in field_data.model_dump().items():
        setattr(existing_field, key, value)
        
    db.commit()
    db.refresh(existing_field)
    return existing_field

@app.delete("/api/custom-fields/{field_id}")
def delete_custom_field(field_id: int, db: Session = Depends(get_db)):
    field = db.query(CustomField).filter(CustomField.id == field_id).first()
    if field:
        db.delete(field)
        db.commit()
    return {"status": "success"}

# --- ACTIVITY LOG API ---
@app.get("/api/activities/{entity_type}/{entity_id}")
def get_activities(entity_type: str, entity_id: str, db: Session = Depends(get_db)):
    logs = db.query(ActivityLog).filter(
        ActivityLog.entity_type == entity_type,
        ActivityLog.entity_id == entity_id
    ).order_by(ActivityLog.created_at.desc()).all()
    return logs


# ==================== INDUSTRY ENDPOINTS ====================

from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from . import models, schemas
from .database import get_db


@app.post("/api/industries", response_model=schemas.IndustryResponse)
def create_industry(industry: schemas.IndustryCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Industry", "create"):
        raise HTTPException(403, "No permission to create industries")
    db_industry = db.query(models.Industry).filter(models.Industry.industry_name == industry.industry_name).first()
    if db_industry:
        raise HTTPException(status_code=400, detail="Industry name already exists")
    
    new_ind = models.Industry(industry_name=industry.industry_name)
    db.add(new_ind)
    db.commit()
    db.refresh(new_ind)
    return new_ind

@app.get("/api/industries", response_model=List[schemas.IndustryResponse])
def get_industries(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Industry", "read"):
        raise HTTPException(403, "No permission to view industries")
    return db.query(models.Industry).all()

@app.get("/api/industries/{industry_id}", response_model=schemas.IndustryResponse)
def get_industry(industry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Industry", "read"):
        raise HTTPException(403, "No permission to view industries")
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    return db_industry

@app.put("/api/industries/{industry_id}", response_model=schemas.IndustryResponse)
def update_industry(industry_id: int, updated_industry: schemas.IndustryCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Industry", "write"):
        raise HTTPException(403, "No permission to edit industries")
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    
    db_industry.industry_name = updated_industry.industry_name
    db.commit()
    db.refresh(db_industry)
    return db_industry

@app.delete("/api/industries/{industry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_industry(industry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if not has_permission(db, current_user["role"], "Industry", "delete"):
        raise HTTPException(403, "No permission to delete industries")
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    
    db.delete(db_industry)
    db.commit()
    return None


from sqlalchemy.orm import Session
from typing import List
from . import models, schemas, database
from app.permissions import has_permission

@app.post("/api/campaigns", response_model=schemas.CampaignResponse, status_code=status.HTTP_201_CREATED)
def create_campaign(
    campaign: schemas.CampaignCreate, 
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    if not has_permission(db, current_user["role"], "Campaign", "create"):
        raise HTTPException(403, "No permission to create campaigns")
    
    db_campaign = db.query(models.Campaign).filter(models.Campaign.campaign_name == campaign.campaign_name).first()
    if db_campaign:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Campaign name already exists")
    
    new_campaign = models.Campaign(**campaign.dict())
    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)
    return new_campaign

@app.get("/api/campaigns", response_model=List[schemas.CampaignResponse])
def get_all_campaigns(
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    if not has_permission(db, current_user["role"], "Campaign", "read"):
        raise HTTPException(403, "No permission to view campaigns")
    
    return db.query(models.Campaign).all()

@app.get("/api/campaigns/{id}", response_model=schemas.CampaignResponse)
def get_campaign(
    id: int, 
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    if not has_permission(db, current_user["role"], "Campaign", "read"):
        raise HTTPException(403, "No permission to view campaigns")
    
    campaign = db.query(models.Campaign).filter(models.Campaign.id == id).first()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    return campaign

@app.put("/api/campaigns/{id}", response_model=schemas.CampaignResponse)
def update_campaign(
    id: int, 
    campaign_update: schemas.CampaignCreate, 
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    if not has_permission(db, current_user["role"], "Campaign", "write"):
        raise HTTPException(403, "No permission to edit campaigns")
    
    db_campaign = db.query(models.Campaign).filter(models.Campaign.id == id).first()
    if not db_campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    
    db_campaign.campaign_name = campaign_update.campaign_name
    db_campaign.description = campaign_update.description
    db_campaign.status = campaign_update.status
    
    db.commit()
    db.refresh(db_campaign)
    return db_campaign

@app.delete("/api/campaigns/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_campaign(
    id: int, 
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    if not has_permission(db, current_user["role"], "Campaign", "delete"):
        raise HTTPException(403, "No permission to delete campaigns")
    
    db_campaign = db.query(models.Campaign).filter(models.Campaign.id == id).first()
    if not db_campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    
    db.delete(db_campaign)
    db.commit()
    return None

from app.models import LeadTask
from app.schemas import LeadTaskCreate, LeadTaskResponse

# Get all tasks for a lead
@app.get("/api/leads/{lead_id}/tasks", response_model=list[schemas.LeadTaskResponse])
def get_lead_tasks(
    lead_id: str, 
    db: Session = Depends(get_db)
):
    # Simple query - no relationship needed
    tasks = db.query(LeadTask).filter(
        LeadTask.lead_id == lead_id
    ).order_by(LeadTask.created_at.desc()).all()
    
    return tasks

@app.post("/api/leads/{lead_id}/tasks", response_model=schemas.LeadTaskResponse)
def create_lead_task(
    lead_id: str,
    task_data: schemas.LeadTaskCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_timezone = task_data.timezone or "Asia/Kolkata"
    
    # Parse due date ONCE here
    due_date_utc = None
    if task_data.due_date:
        try:
            if isinstance(task_data.due_date, str):
                date_str = task_data.due_date
            else:
                date_str = task_data.due_date.isoformat()
            
            naive_dt = datetime.fromisoformat(date_str)
            user_tz = ZoneInfo(user_timezone)
            aware_dt = naive_dt.replace(tzinfo=user_tz)
            due_date_utc = aware_dt.astimezone(timezone.utc)
            print(f"DEBUG Task date: {date_str} in {user_timezone} -> UTC {due_date_utc}")
        except Exception as e:
            print(f"Task date parsing error: {e}")
            due_date_utc = None
    
    new_task = LeadTask(
        lead_id=lead_id,
        title=task_data.title,
        description=task_data.description,
        due_date=due_date_utc,
        assigned_to=task_data.assigned_to,
        status=task_data.status or "Pending",
        created_at=get_utc_now(),
        updated_at=get_utc_now()
    )
    
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    
    assigned_to_name = task_data.assigned_to if task_data.assigned_to else "themselves"
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="TASK",
        description=f"assigned {assigned_to_name} a task: {task_data.title}",
        user_email=current_user.get("email")
    )
    
    # Send email
    import threading

# Send email in background thread (non-blocking)
    if task_data.assigned_to:
        def send_email_background():
            try:
                import re
                import asyncio
                
                lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
                lead_name = lead.full_name if lead and lead.full_name else "Unknown Lead"
                
                due_date_str = "No due date"
                if due_date_utc:
                    try:
                        user_tz = ZoneInfo(user_timezone)
                        local_due = due_date_utc.astimezone(user_tz)
                        due_date_str = local_due.strftime("%d %B %Y at %H:%M") + f" ({user_timezone})"
                    except Exception as e:
                        due_date_str = due_date_utc.strftime("%d %B %Y at %H:%M UTC")
                
                assigner_email = current_user.get("email", "System")
                assigner_user = db.query(User).filter(User.email == assigner_email).first()
                assigner_name = f"{assigner_user.first_name} {assigner_user.last_name}".strip() if assigner_user else assigner_email
                
                raw_description = task_data.description or ""
                clean_description = re.sub(r'<[^>]+>', '', raw_description).strip()
                
                task_link = f"http://localhost:5173/leads/{lead_id}"
                
                html = f"""
                <html>
                    <body style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; margin: 0; padding: 0;">
                        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                            <div style="background: #111827; padding: 28px 36px;">
                                <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 600;">KyleCRM</h1>
                            </div>
                            <div style="padding: 36px;">
                                <h2 style="color: #111827; font-size: 22px; margin: 0 0 8px;">You have been assigned a task</h2>
                                <p style="color: #6b7280; margin: 0 0 28px; font-size: 15px;">
                                    {assigner_name} assigned you a new task in KyleCRM.
                                </p>
                                <div style="background: #f9fafb; border: 1px solid #e2e6ea; border-radius: 10px; padding: 24px; margin-bottom: 28px;">
                                    <div style="margin-bottom: 16px;">
                                        <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Task</div>
                                        <div style="font-size: 18px; font-weight: 700; color: #111827;">{task_data.title}</div>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Lead</div>
                                            <div style="font-size: 14px; color: #374151;">{lead_name}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Due Date</div>
                                            <div style="font-size: 14px; color: #374151;">{due_date_str}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Assigned By</div>
                                            <div style="font-size: 14px; color: #374151;">{assigner_name} ({assigner_email})</div>
                                        </div>
                                        {"<div><div style='font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;'>Description</div><div style='font-size: 14px; color: #374151;'>" + clean_description + "</div></div>" if clean_description else ""}
                                    </div>
                                </div>
                                <div style="text-align: center; margin-bottom: 28px;">
                                    <a href="{task_link}" style="display: inline-block; background: #111827; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600;">
                                        View Task in CRM
                                    </a>
                                </div>
                                <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                                    You received this email because you were assigned a task in KyleCRM.
                                </p>
                            </div>
                            <div style="background: #f9fafb; padding: 20px 36px; border-top: 1px solid #e2e6ea;">
                                <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center;">© 2026 KyleCRM · Task Notification</p>
                            </div>
                        </div>
                    </body>
                </html>
                """
                
                message = MessageSchema(
                    subject=f"[KyleCRM] New Task Assigned: {task_data.title}",
                    recipients=[task_data.assigned_to],
                    body=html,
                    subtype=MessageType.html
                )
                
                fm = FastMail(conf)
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                loop.run_until_complete(fm.send_message(message))
                loop.close()
                print(f" Task assignment email sent to {task_data.assigned_to}")
                
            except Exception as e:
                print(f" Failed to send task assignment email: {e}")
        
        # Fire and forget - don't wait for email to send
        email_thread = threading.Thread(target=send_email_background, daemon=True)
        email_thread.start()

    return new_task

# Update task status
@app.patch("/api/tasks/{task_id}/status")
def update_task_status(
    task_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    task = db.query(LeadTask).filter(LeadTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task.status = status
    db.commit()
    
    return {"success": True}


from app.models import LeadEvent
from app.schemas import LeadEventCreate, LeadEventUpdate, LeadEventResponse

# Get all events for a lead
@app.get("/api/leads/{lead_id}/events")
def get_lead_events(lead_id: str, db: Session = Depends(get_db)):
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    events = db.query(LeadEvent).filter(
        LeadEvent.lead_id == lead_id
    ).order_by(LeadEvent.date.desc()).all()
    
    result = []
    for event in events:
        # Format the date in ISO format with timezone info
        date_str = None
        if event.date:
            # Convert UTC datetime to ISO format with timezone
            date_str = event.date.isoformat()
        
        result.append({
            "id": event.id,
            "lead_id": event.lead_id,
            "category": event.category,
            "summary": event.summary,
            "description": event.description,
            "date": date_str,  # Send as ISO string with timezone
            "assigned_to": event.assigned_to,
            "attachments": event.attachments,
            "is_public": event.is_public,
            "created_at": event.created_at.isoformat() if event.created_at else None,
            "updated_at": event.updated_at.isoformat() if event.updated_at else None
        })
    
    return result

# Create a new event for a lead
from datetime import datetime
from pydantic import ValidationError

@app.post("/api/leads/{lead_id}/events", response_model=schemas.LeadEventResponse)
def create_lead_event(
    lead_id: str,
    event_data: schemas.LeadEventCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Verify lead exists
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Priority 1: Use timezone from request (browser timezone)
    user_timezone = None
    
    if event_data.timezone:
        user_timezone = event_data.timezone
        print(f" Using timezone from request (browser): {user_timezone}")
    else:
        # Priority 2: Get user's timezone from database
        user_email = current_user.get("email") or current_user.get("sub")
        if user_email:
            user = db.query(User).filter(User.email == user_email).first()
            if user and user.timezone:
                user_timezone = user.timezone
                print(f" Using timezone from database: {user_timezone} for user {user_email}")
    
    # Priority 3: Default fallback
    if not user_timezone:
        user_timezone = "Asia/Kolkata"
        print(f" No timezone found, using default: {user_timezone}")
    
    # Convert date to UTC
    event_datetime_utc = None
    if event_data.date:
        try:
            date_str = event_data.date
            naive_dt = datetime.fromisoformat(date_str)
            print(f" Parsed naive datetime: {naive_dt}")
            
            # Make timezone-aware using the detected timezone
            from zoneinfo import ZoneInfo
            user_tz = ZoneInfo(user_timezone)
            aware_dt = naive_dt.replace(tzinfo=user_tz)
            print(f" Aware datetime in {user_timezone}: {aware_dt}")
            
            # Convert to UTC for storage
            event_datetime_utc = aware_dt.astimezone(timezone.utc)
            print(f" Converted to UTC: {event_datetime_utc}")
            
        except Exception as e:
            print(f" Date parsing error: {e}")
            raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    
    # Handle attachments
    attachments_str = None
    if event_data.attachments:
        if isinstance(event_data.attachments, list):
            attachments_str = ",".join(event_data.attachments)
        elif isinstance(event_data.attachments, str):
            attachments_str = event_data.attachments
    
    # Create new event with proper datetime objects
    new_event = LeadEvent(
        lead_id=lead_id,
        category=event_data.category or "Event",
        summary=event_data.summary,
        description=event_data.description,
        date=event_datetime_utc,  # Now storing as datetime object, not string
        assigned_to=event_data.assigned_to,
        attachments=attachments_str,
        is_public=event_data.is_public or False,
        # created_at and updated_at will be auto-set by server_default/onupdate
    )
    
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    
    # Log activity
    assigned_to_name = event_data.assigned_to if event_data.assigned_to else "themselves"
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="EVENT",
        description=f"scheduled {assigned_to_name} for an event: {event_data.summary}",
        user_email=current_user.get("email")
    )
    # Send email notification in background
    if event_data.assigned_to:
        def send_event_email_background():
            try:
                import re
                import asyncio

                # Format event date for email in user's timezone
                event_date_str = "No date set"
                if event_datetime_utc:
                    try:
                        user_tz = ZoneInfo(user_timezone)
                        local_event = event_datetime_utc.astimezone(user_tz)
                        event_date_str = local_event.strftime("%d %B %Y at %H:%M") + f" ({user_timezone})"
                    except Exception as e:
                        event_date_str = event_datetime_utc.strftime("%d %B %Y at %H:%M UTC")

                lead_name = lead.full_name if lead and lead.full_name else "Unknown Lead"

                assigner_email = current_user.get("email", "System")
                assigner_user = db.query(User).filter(User.email == assigner_email).first()
                assigner_name = f"{assigner_user.first_name} {assigner_user.last_name}".strip() if assigner_user else assigner_email

                raw_description = event_data.description or ""
                clean_description = re.sub(r'<[^>]+>', '', raw_description).strip()

                event_link = f"http://localhost:5173/leads/{lead_id}"

                # Category badge color
                category_colors = {
                    "Meeting": ("#e8f0fe", "#1a56db"),
                    "Call": ("#e6f7e6", "#0e9f0e"),
                    "Sent/Received Email": ("#fef3e2", "#d97706"),
                    "Event": ("#f3e8ff", "#7e22ce"),
                }
                bg_color, text_color = category_colors.get(event_data.category, ("#f1f3f5", "#6b7280"))

                html = f"""
                <html>
                    <body style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; margin: 0; padding: 0;">
                        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                            <div style="background: #111827; padding: 28px 36px;">
                                <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 600;">KyleCRM</h1>
                            </div>
                            <div style="padding: 36px;">
                                <h2 style="color: #111827; font-size: 22px; margin: 0 0 8px;">You have been scheduled for an event</h2>
                                <p style="color: #6b7280; margin: 0 0 28px; font-size: 15px;">
                                    {assigner_name} scheduled you for a new event in KyleCRM.
                                </p>
                                <div style="background: #f9fafb; border: 1px solid #e2e6ea; border-radius: 10px; padding: 24px; margin-bottom: 28px;">
                                    <div style="margin-bottom: 16px;">
                                        <span style="display: inline-block; padding: 4px 12px; background: {bg_color}; color: {text_color}; font-size: 12px; font-weight: 600; border-radius: 6px; margin-bottom: 12px;">
                                            {event_data.category or "Event"}
                                        </span>
                                        <div style="font-size: 18px; font-weight: 700; color: #111827;">{event_data.summary}</div>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Lead</div>
                                            <div style="font-size: 14px; color: #374151;">{lead_name}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Date & Time</div>
                                            <div style="font-size: 14px; color: #374151;">{event_date_str}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Scheduled By</div>
                                            <div style="font-size: 14px; color: #374151;">{assigner_name} ({assigner_email})</div>
                                        </div>
                                        {"<div><div style='font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;'>Description</div><div style='font-size: 14px; color: #374151;'>" + clean_description + "</div></div>" if clean_description else ""}
                                    </div>
                                </div>
                                <div style="text-align: center; margin-bottom: 28px;">
                                    <a href="{event_link}" style="display: inline-block; background: #111827; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600;">
                                        View Event in CRM
                                    </a>
                                </div>
                                <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                                    You received this email because you were scheduled for an event in KyleCRM.
                                </p>
                            </div>
                            <div style="background: #f9fafb; padding: 20px 36px; border-top: 1px solid #e2e6ea;">
                                <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center;">© 2026 KyleCRM · Event Notification</p>
                            </div>
                        </div>
                    </body>
                </html>
                """

                message = MessageSchema(
                    subject=f"[KyleCRM] New Event Scheduled: {event_data.summary}",
                    recipients=[event_data.assigned_to],
                    body=html,
                    subtype=MessageType.html
                )

                fm = FastMail(conf)
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                loop.run_until_complete(fm.send_message(message))
                loop.close()
                print(f" Event notification email sent to {event_data.assigned_to}")

            except Exception as e:
                print(f" Failed to send event notification email: {e}")

        import threading
        email_thread = threading.Thread(target=send_event_email_background, daemon=True)
        email_thread.start()
    
    return new_event

# Update an event
@app.put("/api/events/{event_id}", response_model=schemas.LeadEventResponse)
def update_event(
    event_id: int,
    event_data: schemas.LeadEventUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    event = db.query(LeadEvent).filter(LeadEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Update only provided fields
    update_data = event_data.model_dump(exclude_unset=True)
    
    # Convert date if present (using user's timezone)
    if 'date' in update_data and update_data['date']:
        try:
            # Get user's timezone
            user_timezone = "Asia/Kolkata"  # default
            if current_user and current_user.get("email"):
                user = db.query(User).filter(User.email == current_user.get("email")).first()
                if user and user.timezone:
                    user_timezone = user.timezone
            
            # Parse and convert to UTC
            naive_dt = datetime.fromisoformat(update_data['date'])
            user_tz = ZoneInfo(user_timezone)
            aware_dt = naive_dt.replace(tzinfo=user_tz)
            update_data['date'] = aware_dt.astimezone(timezone.utc)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    
    # Handle attachments conversion if present
    if 'attachments' in update_data and update_data['attachments']:
        if isinstance(update_data['attachments'], list):
            update_data['attachments'] = ",".join(update_data['attachments'])
    
    for key, value in update_data.items():
        setattr(event, key, value)
    
    db.commit()
    db.refresh(event)
    
    return event

@app.delete("/api/events/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    print(f"Deleting event with ID: {event_id}")
    
    event = db.query(LeadEvent).filter(LeadEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    event_summary = event.summary
    lead_id = event.lead_id
    assigned_to = event.assigned_to
    event_category = event.category
    
    # Get lead details for email
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    lead_name = lead.full_name if lead and lead.full_name else "Unknown Lead"
    
    db.delete(event)
    db.commit()
    
    # Log activity for event deletion
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="EVENT_DELETE",
        description=f"removed event '{event_summary}' scheduled for {assigned_to}",
        user_email=current_user.get("email")
    )
    
    # Send email notification in background
    if assigned_to:
        import threading
        import asyncio
        
        def send_event_deletion_email_background():
            try:
                assigner_email = current_user.get("email", "System")
                assigner_user = db.query(User).filter(User.email == assigner_email).first()
                assigner_name = f"{assigner_user.first_name} {assigner_user.last_name}".strip() if assigner_user else assigner_email
                
                event_link = f"http://localhost:5173/leads/{lead_id}"
                
                # Category badge color
                category_colors = {
                    "Meeting": ("#e8f0fe", "#1a56db"),
                    "Call": ("#e6f7e6", "#0e9f0e"),
                    "Sent/Received Email": ("#fef3e2", "#d97706"),
                    "Event": ("#f3e8ff", "#7e22ce"),
                }
                bg_color, text_color = category_colors.get(event_category, ("#f1f3f5", "#6b7280"))
                
                html = f"""
                <html>
                    <body style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; margin: 0; padding: 0;">
                        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                            <div style="background: #dc2626; padding: 28px 36px;">
                                <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 600;">KyleCRM</h1>
                            </div>
                            <div style="padding: 36px;">
                                <h2 style="color: #111827; font-size: 22px; margin: 0 0 8px;">Event Removed</h2>
                                <p style="color: #6b7280; margin: 0 0 28px; font-size: 15px;">
                                    An event you were scheduled for has been removed from KyleCRM.
                                </p>
                                <div style="background: #f9fafb; border: 1px solid #e2e6ea; border-radius: 10px; padding: 24px; margin-bottom: 28px;">
                                    <div style="margin-bottom: 16px;">
                                        <span style="display: inline-block; padding: 4px 12px; background: {bg_color}; color: {text_color}; font-size: 12px; font-weight: 600; border-radius: 6px; margin-bottom: 12px;">
                                            {event_category or "Event"}
                                        </span>
                                        <div style="font-size: 18px; font-weight: 700; color: #111827;">{event_summary}</div>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Lead</div>
                                            <div style="font-size: 14px; color: #374151;">{lead_name}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Removed By</div>
                                            <div style="font-size: 14px; color: #374151;">{assigner_name} ({assigner_email})</div>
                                        </div>
                                    </div>
                                </div>
                                <div style="text-align: center; margin-bottom: 28px;">
                                    <a href="{event_link}" style="display: inline-block; background: #111827; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600;">
                                        View Lead in CRM
                                    </a>
                                </div>
                                <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                                    This event has been removed from the system. No action is required.
                                </p>
                            </div>
                            <div style="background: #f9fafb; padding: 20px 36px; border-top: 1px solid #e2e6ea;">
                                <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center;">© 2026 KyleCRM · Event Notification</p>
                            </div>
                        </div>
                    </body>
                </html>
                """
                
                message = MessageSchema(
                    subject=f"[KyleCRM] Event Removed: {event_summary}",
                    recipients=[assigned_to],
                    body=html,
                    subtype=MessageType.html
                )
                
                fm = FastMail(conf)
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                loop.run_until_complete(fm.send_message(message))
                loop.close()
                print(f" Event deletion email sent to {assigned_to}")
                
            except Exception as e:
                print(f" Failed to send event deletion email: {e}")
        
        email_thread = threading.Thread(target=send_event_deletion_email_background, daemon=True)
        email_thread.start()
    
    return {"success": True, "message": f"Event '{event_summary}' deleted successfully"}


from app.models import LeadTask
from app.schemas import LeadTaskCreate, LeadTaskResponse

# Get all tasks for a lead
@app.get("/api/leads/{lead_id}/tasks", response_model=list[schemas.LeadTaskResponse])
def get_lead_tasks(
    lead_id: str, 
    db: Session = Depends(get_db)
):
    # Simple query - no relationship needed
    tasks = db.query(LeadTask).filter(
        LeadTask.lead_id == lead_id
    ).order_by(LeadTask.created_at.desc()).all()
    
    return tasks

# Delete task
@app.delete("/api/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    task = db.query(LeadTask).filter(LeadTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task_title = task.title
    lead_id = task.lead_id
    assigned_to = task.assigned_to
    
    # Get lead details for email
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    lead_name = lead.full_name if lead and lead.full_name else "Unknown Lead"
    
    db.delete(task)
    db.commit()
    
    # Log activity for task deletion
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="TASK_DELETE",
        description=f"removed task '{task_title}' assigned to {assigned_to}",
        user_email=current_user.get("email")
    )
    
    # Send email notification in background
    if assigned_to:
        import threading
        import asyncio
        import re
        
        def send_task_deletion_email_background():
            try:
                assigner_email = current_user.get("email", "System")
                assigner_user = db.query(User).filter(User.email == assigner_email).first()
                assigner_name = f"{assigner_user.first_name} {assigner_user.last_name}".strip() if assigner_user else assigner_email
                
                task_link = f"http://localhost:5173/leads/{lead_id}"
                
                html = f"""
                <html>
                    <body style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; margin: 0; padding: 0;">
                        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                            <div style="background: #dc2626; padding: 28px 36px;">
                                <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 600;">KyleCRM</h1>
                            </div>
                            <div style="padding: 36px;">
                                <h2 style="color: #111827; font-size: 22px; margin: 0 0 8px;">Task Removed</h2>
                                <p style="color: #6b7280; margin: 0 0 28px; font-size: 15px;">
                                    A task assigned to you has been removed from KyleCRM.
                                </p>
                                <div style="background: #f9fafb; border: 1px solid #e2e6ea; border-radius: 10px; padding: 24px; margin-bottom: 28px;">
                                    <div style="margin-bottom: 16px;">
                                        <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Task</div>
                                        <div style="font-size: 18px; font-weight: 700; color: #111827;">{task_title}</div>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Lead</div>
                                            <div style="font-size: 14px; color: #374151;">{lead_name}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Removed By</div>
                                            <div style="font-size: 14px; color: #374151;">{assigner_name} ({assigner_email})</div>
                                        </div>
                                    </div>
                                </div>
                                <div style="text-align: center; margin-bottom: 28px;">
                                    <a href="{task_link}" style="display: inline-block; background: #111827; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600;">
                                        View Lead in CRM
                                    </a>
                                </div>
                                <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                                    This task has been removed from the system. No action is required.
                                </p>
                            </div>
                            <div style="background: #f9fafb; padding: 20px 36px; border-top: 1px solid #e2e6ea;">
                                <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center;">© 2026 KyleCRM · Task Notification</p>
                            </div>
                        </div>
                    </body>
                </html>
                """
                
                message = MessageSchema(
                    subject=f"[KyleCRM] Task Removed: {task_title}",
                    recipients=[assigned_to],
                    body=html,
                    subtype=MessageType.html
                )
                
                fm = FastMail(conf)
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                loop.run_until_complete(fm.send_message(message))
                loop.close()
                print(f" Task deletion email sent to {assigned_to}")
                
            except Exception as e:
                print(f" Failed to send task deletion email: {e}")
        
        email_thread = threading.Thread(target=send_task_deletion_email_background, daemon=True)
        email_thread.start()
    
    return {"success": True, "message": f"Task '{task_title}' deleted successfully"}

from app.models import LeadEvent
from app.schemas import LeadEventCreate, LeadEventUpdate, LeadEventResponse
from datetime import datetime
from pydantic import ValidationError

# Update an event
@app.put("/api/events/{event_id}", response_model=schemas.LeadEventResponse)
def update_event(
    event_id: int,
    event_data: schemas.LeadEventUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    event = db.query(LeadEvent).filter(LeadEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Update only provided fields
    update_data = event_data.model_dump(exclude_unset=True)
    
    # Convert date if present
    if 'date' in update_data and update_data['date']:
        try:
            if 'T' in update_data['date']:
                update_data['date'] = datetime.fromisoformat(update_data['date'])
            else:
                update_data['date'] = datetime.strptime(update_data['date'], "%Y-%m-%d %H:%M:%S")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    
    # Handle attachments conversion if present
    if 'attachments' in update_data and update_data['attachments']:
        if isinstance(update_data['attachments'], list):
            update_data['attachments'] = ",".join(update_data['attachments'])
    
    for key, value in update_data.items():
        setattr(event, key, value)
    
    db.commit()
    db.refresh(event)
    
    return event


@app.get("/api/notes/{parent_type}/{parent_id}", response_model=List[schemas.NoteResponse])
async def get_notes(parent_type: str, parent_id: str):
    return [n for n in db_notes if n.parent_type == parent_type and n.parent_id == parent_id]

@app.post("/api/notes/{parent_type}/{parent_id}", response_model=schemas.NoteResponse)
async def create_note(
    parent_type: str,
    parent_id: str,
    note_in: schemas.NoteCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_note = NoteModel(
        content=note_in.content,
        parent_type=parent_type,
        parent_id=parent_id,
        user_email=current_user.get("email")  # ← CHANGE from "sub" to "email"
    )
    db_notes.append(new_note)

    # Log activity for note creation
    if parent_type == "Lead":
        log_activity(
            db=db,
            entity_type="Lead",
            entity_id=parent_id,
            action="NOTE",
            description=f"added a note: {note_in.content[:50]}{'...' if len(note_in.content) > 50 else ''}",
            user_email=current_user.get("email")  # ← CHANGE from "sub" to "email"
        )

    return new_note

@app.put("/api/notes/{note_id}", response_model=schemas.NoteResponse)
async def update_note(note_id: UUID, note_in: schemas.NoteCreate):
    for n in db_notes:
        if n.id == note_id:
            n.content = note_in.content
            return n
    raise HTTPException(status_code=404, detail="Note not found")

@app.delete("/api/notes/{note_id}")
async def delete_note(
    note_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    global db_notes
    note_to_delete = next((n for n in db_notes if n.id == note_id), None)

    if not note_to_delete:
        raise HTTPException(status_code=404, detail="Note not found")

    note_content = note_to_delete.content

    # Log activity for note deletion
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=note_to_delete.parent_id,
        action="NOTE_DELETE",
        description=f"deleted a note: {note_content[:50]}{'...' if len(note_content) > 50 else ''}",
        user_email=current_user.get("email")  # ← CHANGE from "sub" to "email"
    )

    db_notes[:] = [n for n in db_notes if n.id != note_id]
    return {"status": "deleted"}

@app.get("/api/states", response_model=List[schemas.StateResponse])
async def get_states_by_country(country: str, db: Session = Depends(get_db)):

    db_country = db.query(models.CountryMaster).filter(
        models.CountryMaster.country_name.ilike(country)
    ).first()
    
    if not db_country:
        return [] 
    states = db.query(models.State).filter(
        models.State.country_id == db_country.id
    ).order_by(models.State.state_name).all()
    
    return states

@app.post("/api/states", response_model=schemas.StateResponse)
async def create_state(state: schemas.StateCreate, db: Session = Depends(get_db)):
    db_country = db.query(models.CountryMaster).filter(
        models.CountryMaster.id == state.country_id
    ).first()
    
    if not db_country:
        raise HTTPException(status_code=404, detail="Country not found")
        
    new_state = models.State(
        state_name=state.state_name,
        country_id=state.country_id
    )
    db.add(new_state)
    db.commit()
    db.refresh(new_state)
    return new_state


from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

@app.get("/api/states/{state_id}", response_model=schemas.StateResponse)
async def get_state_by_id(state_id: str, db: Session = Depends(get_db)):
    state = db.query(models.State).filter(models.State.id == state_id).first()
    
    if not state:
        raise HTTPException(status_code=404, detail="State not found")
        
    return state

@app.delete("/api/states/{state_id}")
async def delete_state(state_id: str, db: Session = Depends(get_db)):
    state = db.query(models.State).filter(models.State.id == state_id).first()
    
    if not state:
        raise HTTPException(status_code=404, detail="State not found")
        
    db.delete(state)
    db.commit()
    return {"message": "State deleted successfully"}



@app.put("/api/states/{state_id}", response_model=schemas.StateResponse)
async def update_state(
    state_id: int, 
    updated_state: schemas.StateCreate, 
    db: Session = Depends(get_db)
):
    db_state = db.query(models.State).filter(models.State.id == state_id).first()
    
    if not db_state:
        raise HTTPException(status_code=404, detail="State not found")
    
    db_country = db.query(models.CountryMaster).filter(
        models.CountryMaster.id == updated_state.country_id
    ).first()
    
    if not db_country:
        raise HTTPException(status_code=404, detail="Country not found")

    db_state.state_name = updated_state.state_name
    db_state.country_id = updated_state.country_id
    
    db.commit()
    db.refresh(db_state)
    
    return db_state

from app.permissions import has_permission
from app.models import RolePermission
from sqlalchemy.orm import Session
from fastapi import Depends, HTTPException

# Get permissions for a specific role
@app.get("/api/role-permissions/{role_name}")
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
    
    if missing_doctypes:
        for doctype in missing_doctypes:
            db.add(RolePermission(
                role_name=role_name,
                doctype=doctype,
                can_read=True,        # ← default read = True
                can_create=False,
                can_write=False,
                can_delete=False,
                can_submit=False,
                can_cancel=False,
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


@app.post("/api/role-permissions/bulk")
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

# --- Tasks & Events ---
from app.models import LeadEvent, LeadTask
from app.schemas import LeadEventCreate, LeadEventUpdate, LeadEventResponse, LeadTaskResponse

@app.get("/api/events/all", response_model=List[schemas.LeadEventResponse])
async def get_all_events(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    events = db.query(LeadEvent).all()
    return events

@app.get("/api/leads/{lead_id}/events", response_model=List[schemas.LeadEventResponse])
async def get_lead_events(
    lead_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    events = db.query(LeadEvent).filter(
        LeadEvent.lead_id == lead_id
    ).order_by(LeadEvent.date.desc()).all()
    return events

