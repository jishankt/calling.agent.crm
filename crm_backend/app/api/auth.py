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
from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context, setup_tenant_database
from app.utils import ADMIN_ROLES, get_utc_now, convert_to_utc, sync_user_to_master, UPLOAD_DIR, LEADS_UPLOAD_DIR

router = APIRouter()
DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency', 'Customer', 'PriceList','CustomerGroup','ModeOfPayment','PaymentTerm','PaymentTermsTemplate'
    ]

from sqlalchemy import text
from sqlalchemy.orm import Session



@router.post("/api/auth/initial-signup")
def initial_signup(data: schemas.EmailCheckRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == data.email).first()
    if existing_user:
        return {"status": "exists", "user_id": existing_user.id}
    
    new_user = User(
        email=data.email,
        hashed_password="",
        first_name="Admin",
        last_name="",
        mobile="",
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
            "has_password": bool(user.hashed_password) and not verify_password("defaultPassword123", user.hashed_password),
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
            first_name="User",
            last_name="",
            mobile="",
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
        user.country = data.location
        user.current_workflow = data.current_workflow
        user.team_structure = data.team_structure
        
        user.mobile = data.mobile
        user.position = data.position
        user.designation = data.designation
        user.primary_goal = data.primary_goal
        
        user.first_name = data.first_name
        user.last_name = data.last_name
        user.employee_type = data.employee_type
        user.role = "Administrator"
        
        if data.password:
            user.hashed_password = get_password_hash(data.password)

        # ---------------------------------------------------------
        # 🌟 1. Automatic Company Creation in Master DB (public)
        # ---------------------------------------------------------
        words = data.company_name.split()
        abbr = "".join([w[0].upper() for w in words if w])[:5] if words else "CO"
        if not abbr:
            abbr = "CO"

        new_company_id = None

        if data.company_name:
            existing_company = db.query(models.Company).filter(models.Company.company_name == data.company_name).first()
            if not existing_company:
                new_company = models.Company(
                    company_name=data.company_name,
                    abbr=abbr,
                    default_currency="INR",
                    country=data.location or "India",
                    is_group=False,
                    company_size=data.company_size,
                    industry=data.industry,
                    business_model=data.business_model,
                    company_website=data.company_website,
                    owner_id=user.id 
                )
                db.add(new_company)
                db.flush() 
                new_company_id = new_company.id
            else:
                new_company_id = existing_company.id

        if new_company_id:
            user.company_id = new_company_id

        db.commit()
        db.refresh(user)

        # ---------------------------------------------------------
        try:
            schema_name = f"comp_{user.id}"
            
            db.expunge_all()
            
            # Switch search path to the new tenant schema
            db.execute(text(f"SET search_path TO {schema_name}"))
            
            tenant_co = db.query(models.Company).filter(models.Company.id == new_company_id).first()
            if not tenant_co:
                tenant_company = models.Company(
                    id=new_company_id, # Same ID as public
                    company_name=data.company_name,
                    abbr=abbr,
                    default_currency="INR",
                    country=data.location or "India",
                    is_group=False,
                    company_size=data.company_size,
                    industry=data.industry,
                    business_model=data.business_model,
                    company_website=data.company_website,
                    owner_id=user.id
                )
                db.add(tenant_company)

            tenant_user = db.query(models.User).filter(models.User.id == user.id).first()
            if not tenant_user:
                tenant_user = models.User(
                    id=user.id, # Same ID as public
                    email=user.email,
                    hashed_password=user.hashed_password,
                    first_name=user.first_name,
                    last_name=user.last_name,
                    mobile=user.mobile,
                    role=user.role,
                    employee_type=user.employee_type,
                    location=None,
                    country=data.location,
                    designation=data.designation,
                    current_workflow=user.current_workflow,
                    team_structure=user.team_structure,
                    position=user.position,
                    primary_goal=user.primary_goal,
                    company_id=new_company_id ,
                )
                db.add(tenant_user)
                
            db.commit() 
            try:
                db.execute(text(f"SELECT setval(pg_get_serial_sequence('{schema_name}.users', 'id'), COALESCE((SELECT MAX(id) FROM {schema_name}.users), 1))"))
                db.commit()
            except Exception as seq_err:
                print(f"⚠️ Failed to reset tenant schema users sequence: {seq_err}")
                
            print(f"✅ Tenant schema {schema_name} seeded successfully!")
            
            db.execute(text("SET search_path TO public"))
            db.commit()
        except Exception as seed_err:
            db.rollback()
            print(f"⚠️ Error seeding tenant schema: {seed_err}")
            try:
                db.execute(text("SET search_path TO public"))
                db.commit()
            except:
                pass

        # ---------------------------------------------------------
        # 2. Dynamic Separate Database Setup (Database-per-tenant)
        # ---------------------------------------------------------
        cleaned = re.sub(r'[^a-zA-Z0-9_]', '_', data.company_name.lower())
        cleaned = re.sub(r'_+', '_', cleaned).strip('_')
        db_name = f"kylecrm_{cleaned}"

        try:
            from app.database import SQLALCHEMY_DATABASE_URL, Base
            system_url = SQLALCHEMY_DATABASE_URL.rsplit('/', 1)[0] + "/postgres"
            engine_master = create_engine(system_url, isolation_level="AUTOCOMMIT")
            
            with engine_master.connect() as conn:
                exists = conn.execute(text(f"SELECT 1 FROM pg_database WHERE datname='{db_name}'")).fetchone()
                if not exists:
                    conn.execute(text(f"CREATE DATABASE {db_name}"))
                    print(f"✅ Dynamic Database Created successfully: {db_name}")

            tenant_url = SQLALCHEMY_DATABASE_URL.rsplit('/', 1)[0] + f"/{db_name}"
            engine_tenant = create_engine(tenant_url)
            Base.metadata.create_all(bind=engine_tenant)
            print(f"✅ Schema Migrations completed on database: {db_name}")

            from sqlalchemy.orm import sessionmaker
            TenantSession = sessionmaker(bind=engine_tenant)
            tenant_db = TenantSession()
            try:
                tenant_co_exists = tenant_db.query(models.Company).filter(models.Company.id == new_company_id).first()
                if not tenant_co_exists:
                    tenant_company = models.Company(
                        id=new_company_id, # Same ID
                        company_name=data.company_name,
                        abbr=abbr,
                        default_currency="INR",
                        country=data.location or "India",
                        is_group=False,
                        company_size=data.company_size,
                        industry=data.industry,
                        business_model=data.business_model,
                        company_website=data.company_website,
                        owner_id=user.id
                    )
                    tenant_db.add(tenant_company)

                tenant_user_exists = tenant_db.query(models.User).filter(models.User.id == user.id).first()
                if not tenant_user_exists:
                    tenant_user = models.User(
                        id=user.id, # Same ID
                        email=user.email,
                        hashed_password=user.hashed_password,
                        first_name=user.first_name,
                        last_name=user.last_name,
                        mobile=user.mobile,
                        role=user.role,
                        employee_type=user.employee_type,
                        location=None,
                        country=data.location,
                        designation=user.designation,
                        current_workflow=user.current_workflow,
                        team_structure=user.team_structure,
                        position=user.position,
                        primary_goal=user.primary_goal,
                        company_id=new_company_id 
                    )
                    tenant_db.add(tenant_user)

                tenant_db.commit()
                try:
                    tenant_db.execute(text("SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1))"))
                    tenant_db.commit()
                except Exception as seq_err:
                    print(f"⚠️ Failed to reset tenant users sequence: {seq_err}")
                print(f"✅ Tenant database {db_name} seeded successfully!")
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
                "role": user.role, 
                "company_name": data.company_name,
                "has_password": bool(user.hashed_password) and not verify_password("defaultPassword123", user.hashed_password)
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
        "has_password": True,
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
    "has_password": bool(user.hashed_password) and not verify_password("defaultPassword123", user.hashed_password),
    "exp": expire
}
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}



@router.post("/api/forgot-password")
async def forgot_password(request: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    # pyrefly: ignore [missing-import]
    from app.models import User
    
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
    from app.models import User
    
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

from sqlalchemy.orm import Session

