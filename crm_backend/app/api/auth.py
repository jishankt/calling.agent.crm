import re
from app.mail_config import conf
from fastapi_mail import FastMail
from fastapi_mail import MessageType
from fastapi_mail import MessageSchema
from jose import jwt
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
DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency', 'Customer', 'PriceList','CustomerGroup','ModeOfPayment','PaymentTerm','PaymentTermsTemplate'
    ]

from sqlalchemy import text
from sqlalchemy.orm import Session

def setup_tenant_database(db: Session, schema_name: str):
    try:
        db.execute(text(f"CREATE SCHEMA IF NOT EXISTS {schema_name}"))

        
        # Leads Table
        # ==========================================
        # 1. INDEPENDENT MASTER TABLES (No Foreign Keys)
        # ==========================================
        
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.source_master (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL,
                description VARCHAR(255),
                is_active BOOLEAN DEFAULT TRUE,
                sort_order INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.territories (
                id SERIAL PRIMARY KEY,
                territory_name VARCHAR(100) UNIQUE NOT NULL,
                parent_territory VARCHAR(100),
                is_group BOOLEAN DEFAULT FALSE,
                territory_manager VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.market_segments (
                id SERIAL PRIMARY KEY,
                name VARCHAR UNIQUE NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                sort_order INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.industries (
                id SERIAL PRIMARY KEY,
                industry_name VARCHAR(100) UNIQUE NOT NULL
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.campaigns (
                id SERIAL PRIMARY KEY,
                campaign_name VARCHAR(255) UNIQUE NOT NULL,
                description TEXT,
                status VARCHAR(50) DEFAULT 'Active',
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.custom_fields (
                id SERIAL PRIMARY KEY,
                doctype VARCHAR,
                section VARCHAR,
                label VARCHAR NOT NULL,
                fieldname VARCHAR NOT NULL,
                fieldtype VARCHAR NOT NULL,
                options TEXT,
                idx INTEGER DEFAULT 0
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.activity_logs (
                id SERIAL PRIMARY KEY,
                entity_type VARCHAR,
                entity_id VARCHAR,
                action VARCHAR,
                description TEXT,
                user_email VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.contacts (
                id VARCHAR PRIMARY KEY,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100),
                email VARCHAR UNIQUE,
                phone VARCHAR(20),
                mobile_no VARCHAR(20),
                organization_name VARCHAR(255),
                designation VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.role_permissions (
                id SERIAL PRIMARY KEY,
                role_name VARCHAR(100) NOT NULL,
                doctype VARCHAR(100) NOT NULL,
                can_create BOOLEAN DEFAULT FALSE,
                can_read BOOLEAN DEFAULT FALSE,
                can_write BOOLEAN DEFAULT FALSE,
                can_delete BOOLEAN DEFAULT FALSE,
                can_submit BOOLEAN DEFAULT FALSE,
                can_cancel BOOLEAN DEFAULT FALSE,
                create_if_owner BOOLEAN DEFAULT FALSE,
                read_if_owner BOOLEAN DEFAULT FALSE,
                write_if_owner BOOLEAN DEFAULT FALSE,
                delete_if_owner BOOLEAN DEFAULT FALSE,
                submit_if_owner BOOLEAN DEFAULT FALSE,
                cancel_if_owner BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT uix_role_doctype UNIQUE (role_name, doctype)
            );
        """))

        # ==========================================
        # 2. CORE TABLES (WITH ALL COLUMNS)
        # ==========================================
        
        # Users Table (Now with ALL columns from your model)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.users (
                id SERIAL PRIMARY KEY,
                email VARCHAR UNIQUE NOT NULL,
                hashed_password VARCHAR,
                first_name VARCHAR,
                middle_name VARCHAR,
                last_name VARCHAR,
                temp_password VARCHAR,
                language VARCHAR DEFAULT 'English',
                timezone VARCHAR DEFAULT 'Asia/Kolkata',
                gender VARCHAR,
                phone VARCHAR,
                mobile VARCHAR,
                birth_date DATE,
                location VARCHAR,
                country VARCHAR,
                designation VARCHAR DEFAULT 'Employee',
                employee_type VARCHAR,
                company_size VARCHAR,
                industry VARCHAR,
                position VARCHAR,
                primary_goal VARCHAR,
                company_name VARCHAR,
                business_model VARCHAR,
                current_workflow VARCHAR,
                team_structure VARCHAR,
                company_website VARCHAR,
                custom_fields JSON,
                is_recording BOOLEAN DEFAULT FALSE,
                role VARCHAR DEFAULT 'user',
                roles JSON DEFAULT '[]'::json
            );
        """))

        # Leads Table
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.leads (
                id VARCHAR PRIMARY KEY,
                series VARCHAR(50) UNIQUE NOT NULL,
                salutation VARCHAR(10),
                first_name VARCHAR(100) NOT NULL,
                middle_name VARCHAR(100),
                last_name VARCHAR(100),
                full_name VARCHAR(210),
                gender VARCHAR(20),
                status VARCHAR DEFAULT 'Lead',
                job_title VARCHAR(100),
                lead_owner VARCHAR(100),
                lead_type VARCHAR(50),
                request_type VARCHAR(100),
                source VARCHAR,
                email VARCHAR UNIQUE,
                mobile_no VARCHAR(20),
                phone VARCHAR(20),
                phone_ext VARCHAR(10),
                whatsapp VARCHAR(20),
                website VARCHAR(255),
                organization_name VARCHAR(255),
                annual_revenue VARCHAR(100),
                territory VARCHAR(100),
                no_of_employees VARCHAR(50),
                industry VARCHAR(100),
                fax VARCHAR(20),
                market_segment VARCHAR(100),
                address_line_1 VARCHAR(255),
                address_line_2 VARCHAR(255),
                landmark VARCHAR(255),
                city VARCHAR(100),
                state_province VARCHAR(100),
                country VARCHAR(100) DEFAULT 'India',
                postal_code VARCHAR(20),
                address_type VARCHAR(50) DEFAULT 'Office',
                qualification_status VARCHAR(50) DEFAULT 'Unqualified',
                qualified_by VARCHAR(100),
                qualified_on DATE,
                company VARCHAR(255),
                campaign_name VARCHAR(100),
                print_language VARCHAR(50) DEFAULT 'English',
                disabled BOOLEAN DEFAULT FALSE,
                unsubscribed BOOLEAN DEFAULT FALSE,
                blog_subscriber BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE,
                custom_fields JSON DEFAULT '{{}}'
            );
        """))

        # ==========================================
        # 3. DEPENDENT TABLES (Requires Foreign Keys)
        # ==========================================
        
    

        # Territory Targets Table (Depends on territories)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.territory_targets (
                id SERIAL PRIMARY KEY,
                territory_id INTEGER REFERENCES {schema_name}.territories(id) ON DELETE CASCADE,
                item_group VARCHAR(100),
                fiscal_year VARCHAR(20) NOT NULL,
                target_qty FLOAT DEFAULT 0,
                target_amount NUMERIC(15, 2) DEFAULT 0,
                target_distribution VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # Companies Table (Self-referencing Foreign Key)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.companies (
                id VARCHAR PRIMARY KEY,
                company_name VARCHAR(255) NOT NULL,
                abbr VARCHAR(50) NOT NULL,
                default_currency VARCHAR(10) NOT NULL,
                country VARCHAR(100) DEFAULT 'India',
                is_group BOOLEAN DEFAULT FALSE,
                default_holiday_list VARCHAR(255),
                default_letter_head VARCHAR(255),
                tax_id VARCHAR(100),
                domain VARCHAR(100),
                date_of_establishment DATE,
                parent_company_id VARCHAR REFERENCES {schema_name}.companies(id),
                registration_details TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # Opportunities Table (Depends on leads)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.opportunities (
                id VARCHAR PRIMARY KEY,
                deal_value NUMERIC(10, 2),
                closing_date TIMESTAMP WITHOUT TIME ZONE,
                series VARCHAR DEFAULT 'CRM-OPP-.YYYY.-',
                opportunity_from VARCHAR NOT NULL,
                party VARCHAR NOT NULL,
                status VARCHAR DEFAULT 'Open',
                opportunity_type VARCHAR DEFAULT 'Sales',
                source VARCHAR,
                opportunity_owner VARCHAR,
                title VARCHAR NOT NULL,
                lead_id VARCHAR REFERENCES {schema_name}.leads(id),
                stage VARCHAR DEFAULT 'Prospecting',
                expected_closing_date TIMESTAMP WITHOUT TIME ZONE,
                probability FLOAT DEFAULT 0.0,
                no_of_employees VARCHAR,
                annual_revenue NUMERIC(15, 2),
                industry VARCHAR,
                market_segment VARCHAR,
                website VARCHAR,
                city VARCHAR,
                state_province VARCHAR,
                country VARCHAR DEFAULT 'India',
                territory VARCHAR,
                currency VARCHAR(10) DEFAULT 'INR',
                exchange_rate FLOAT DEFAULT 1.0,
                opportunity_amount NUMERIC(15, 2),
                base_opportunity_amount NUMERIC(15, 2),
                loss_reason TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # Lead Tasks (Depends on Leads)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.lead_tasks (
                id SERIAL PRIMARY KEY,
                lead_id VARCHAR NOT NULL,
                title VARCHAR NOT NULL,
                description TEXT,
                due_date TIMESTAMP WITHOUT TIME ZONE,
                assigned_to VARCHAR,
                status VARCHAR DEFAULT 'Pending',
                attachments VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # Lead Events (Depends on Leads)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.lead_events (
                id SERIAL PRIMARY KEY,
                lead_id VARCHAR REFERENCES {schema_name}.leads(id),
                category VARCHAR DEFAULT 'Event',
                summary VARCHAR NOT NULL,
                description VARCHAR,
                date TIMESTAMP WITH TIME ZONE,
                timezone VARCHAR,
                assigned_to VARCHAR,
                attachments VARCHAR,
                is_public BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # Lead Attachments (Depends on Leads)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.lead_attachments (
                id SERIAL PRIMARY KEY,
                lead_id VARCHAR REFERENCES {schema_name}.leads(id),
                file_name VARCHAR NOT NULL,
                file_path VARCHAR NOT NULL,
                file_type VARCHAR,
                file_size INTEGER,
                uploaded_by VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"Error Initializing Tenant: {e}")
        return False


@router.post("/api/auth/initial-signup")
def initial_signup(data: schemas.EmailCheckRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == data.email).first()
    if existing_user:
        return {"status": "exists", "user_id": existing_user.id}
    
    new_user = User(
        email=data.email,
        first_name="Admin",
        role="admin",  
        employee_type="Administrator"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    schema_name = f"comp_{new_user.id}"
    
    setup_success = setup_tenant_database(db, schema_name)
    
    if setup_success:
        return {
            "status": "created", 
            "user_id": new_user.id, 
            "role": "admin",
            "workspace": schema_name
        }
    else:
        return {"status": "error", "message": "Could not create workspace"}



@router.post("/api/auth/google")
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

# EMAIL OTP
import random
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@router.post("/api/auth/send-otp")
async def send_onboarding_otp(request: dict, db: Session = Depends(get_db)):
    email = request.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
        
    user = db.query(User).filter(User.email == email).first()
    
    if not user:
        user = User(
            email=email,
            role="admin",
            employee_type="Administrator",
            hashed_password=""
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    otp_code = str(random.randint(100000, 999999))
    
    user.temp_password = otp_code
    db.commit()

    logger.info(f"\n\n\033[92m{'='*40}\033[0m")
    logger.info(f"\033[92m MAGIC OTP FOR {email} : {otp_code} \033[0m")
    logger.info(f"\033[92m{'='*40}\033[0m\n\n")

    html = f"""
    <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center;">
        <h2>Welcome to KyleCRM!</h2>
        <p>Your email verification code is:</p>
        <h1 style="color: #667eea; letter-spacing: 5px; background: #f4f5f7; padding: 15px; border-radius: 8px;">{otp_code}</h1>
        <p>Please enter this code in the onboarding screen to complete your signup.</p>
        <p style="color: #888; font-size: 12px; margin-top: 30px;">This code will expire soon. Please do not share it with anyone.</p>
    </div>
    """

    message = MessageSchema(
        subject="KyleCRM - Your Verification Code",
        recipients=[email],
        body=html,
        subtype=MessageType.html
    )

    try:
        fm = FastMail(conf)
        await fm.send_message(message)
        return {"status": "success", "message": "OTP sent to email"}
    except Exception as e:
        logger.error(f"\n\033[91m Failed to send email: {str(e)} \033[0m\n")
        return {"status": "success", "message": "Email failed, but OTP logged in terminal for testing"}


@router.post("/api/auth/verify-otp")
async def verify_onboarding_otp(request: dict, db: Session = Depends(get_db)):
    email = request.get("email")
    otp_entered = request.get("otp")
    
    if not email or not otp_entered:
        raise HTTPException(status_code=400, detail="Email and OTP are required")
        
    user = db.query(User).filter(User.email == email).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found. Please start onboarding again.")
    
    if user.temp_password == otp_entered:
        user.temp_password = None 
        db.commit()
        logger.info(f"\033[92m Email verified successfully for {email} \033[0m")
        return {"status": "success", "message": "Email verified successfully"}
    
    logger.warning(f"\033[93m Invalid OTP attempt for {email}. Entered: {otp_entered} \033[0m")
    raise HTTPException(status_code=400, detail="Invalid verification code. Please check and try again.")


@router.put("/api/auth/complete-onboarding")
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

        # 1b. Also seed the admin user and company record into the tenant schema of the current database!
        try:
            schema_name = f"comp_{user.id}"
            
            # Switch search path to the new tenant schema
            db.execute(text(f"SET search_path TO {schema_name}, public"))
            db.commit()
            
            # Check if user exists in the tenant schema
            tenant_user = db.query(models.User).filter(models.User.email == user.email).first()
            if not tenant_user:
                tenant_user = models.User(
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
                db.add(tenant_user)
                
            # Check if company exists in the tenant schema
            tenant_co = db.query(models.Company).filter(models.Company.company_name == data.company_name).first()
            if not tenant_co:
                tenant_company = models.Company(
                    company_name=data.company_name,
                    abbr=abbr,
                    default_currency="INR",
                    country=data.location or "India",
                    is_group=False
                )
                db.add(tenant_company)
                
            db.commit()
            
            # Reset sequence
            try:
                db.execute(text(f"SELECT setval(pg_get_serial_sequence('{schema_name}.users', 'id'), COALESCE((SELECT MAX(id) FROM {schema_name}.users), 1))"))
                db.commit()
            except Exception as seq_err:
                print(f"⚠️ Failed to reset tenant schema users sequence: {seq_err}")
                
            print(f"✅ Tenant schema {schema_name} seeded successfully with admin user and company!")
            
            # Switch search path back to public for safety
            db.execute(text("SET search_path TO public"))
            db.commit()
        except Exception as seed_err:
            db.rollback()
            print(f"⚠️ Error seeding tenant schema: {seed_err}")
            # Ensure we reset to public
            try:
                db.execute(text("SET search_path TO public"))
                db.commit()
            except:
                pass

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



@router.post("/api/login")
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



@router.post("/api/forgot-password")
async def forgot_password(request: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    # pyrefly: ignore [missing-import]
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



@router.post("/api/reset-password")
async def reset_password(data: schemas.ResetPassword, db: Session = Depends(get_db)):
    # pyrefly: ignore [missing-import]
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

