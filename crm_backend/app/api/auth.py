import re
from app.mail_config import get_mail_config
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


import time

class MockRedis:
    def __init__(self):
        self.store = {}
    def setex(self, key, time_seconds, value):
        self.store[key] = {'value': value, 'expiry': time.time() + time_seconds}
    def get(self, key):
        if key in self.store:
            item = self.store[key]
            if time.time() < item['expiry']:
                return item['value']
            else:
                del self.store[key]
        return None
    def delete(self, key):
        if key in self.store:
            del self.store[key]

# Using in-memory dict instead of Redis server to avoid connection issues on Windows
redis_client = MockRedis()

@router.post("/api/auth/initial-signup")
def initial_signup(data: schemas.EmailCheckRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == data.email).first()
    if existing_user:
        return {"status": "exists", "user_id": existing_user.id}
    
    # Just return success, do NOT create the user in the database yet.
    # The actual user creation is deferred to complete_onboarding.
    return {
        "status": "success", 
        "message": "Email is available. Proceed to OTP verification."
    }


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
            "company_id": user.company_id,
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
    
    if user and user.company_name:
        return {"status": "exists", "message": "User already exists. Please login."}

    otp_code = str(random.randint(100000, 999999))
    
    # Store OTP in Redis with 10 minutes expiration
    redis_client.setex(f"otp:{email}", 600, otp_code)

    logger.info(f"\n\n\033[92m{'='*40}\033[0m")
    logger.info(f"\033[92m MAGIC OTP FOR {email} : {otp_code} \033[0m")
    logger.info(f"\033[92m{'='*40}\033[0m\n\n")

    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
    </head>
    <body style="margin: 0; padding: 0; background-color: #ffffff;">
        <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center;">
            <h2>Welcome to KyleCRM!</h2>
            <p>Your email verification code is:</p>
            <h1 style="color: #667eea; letter-spacing: 5px; background: #f4f5f7; padding: 15px; border-radius: 8px;">{otp_code}</h1>
            <p>Please enter this code in the onboarding screen to complete your signup.</p>
            <p style="color: #888; font-size: 12px; margin-top: 30px;">This code will expire soon. Please do not share it with anyone.</p>
        </div>
    </body>
    </html>
    """

    message = MessageSchema(
        subject="KyleCRM - Your Verification Code",
        recipients=[email],
        body=html,
        subtype=MessageType.html
    )

    try:
        conf = get_mail_config(db)
        fm = FastMail(conf)
        logger.info(f"Attempting to send email to {email} using {conf.MAIL_SERVER}...")
        await fm.send_message(message)
        logger.info(f"✅ EMAIL SUCCESSFULLY ACCEPTED BY {conf.MAIL_SERVER} AND SENT TO {email}")
        return {"status": "success", "message": "OTP sent to email"}
    except Exception as e:
        import traceback
        logger.error(f"\n\033[91m Failed to send email: {str(e)} \n {traceback.format_exc()} \033[0m\n")
        return {"status": "success", "message": "Email failed, but OTP logged in terminal for testing"}


@router.post("/api/auth/verify-otp")
async def verify_onboarding_otp(request: dict, db: Session = Depends(get_db)):
    email = request.get("email")
    otp_entered = request.get("otp")
    
    if not email or not otp_entered:
        raise HTTPException(status_code=400, detail="Email and OTP are required")
        
    stored_otp = redis_client.get(f"otp:{email}")
    
    if not stored_otp:
        raise HTTPException(status_code=404, detail="OTP expired or not found. Please resend.")
    
    if stored_otp == otp_entered:
        redis_client.delete(f"otp:{email}")
        redis_client.setex(f"verified:{email}", 3600, "true") # 1 hour expiry for completion
        logger.info(f"\033[92m Email verified successfully for {email} \033[0m")
        return {"status": "success", "message": "Email verified successfully"}
    
    logger.warning(f"\033[93m Invalid OTP attempt for {email}. Entered: {otp_entered} \033[0m")
    raise HTTPException(status_code=400, detail="Invalid verification code. Please check and try again.")


@router.put("/api/auth/complete-onboarding")
def complete_onboarding(data: schemas.OnboardingComplete, db: Session = Depends(get_db)):
    verified = redis_client.get(f"verified:{data.email}")
    if not verified:
        raise HTTPException(status_code=403, detail="Email not verified. Please complete OTP verification first.")
        
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if user and user.company_name:
        raise HTTPException(status_code=400, detail="User already onboarded")

    try:
        trial_end_date = datetime.now(timezone.utc) + timedelta(days=14)

        if not user:
            user = models.User(
                email=data.email,
                first_name=data.first_name,
                last_name=data.last_name,
                mobile=data.mobile,
                country=data.location,
                current_workflow=data.current_workflow,
                team_structure=data.team_structure,
                position=data.position,
                designation=data.designation,
                primary_goal=data.primary_goal,
                employee_type=data.employee_type,
                role="Administrator",
                trial_ends_at=trial_end_date,
                hashed_password=get_password_hash(data.password) if data.password else ""
            )
            db.add(user)
            db.commit()
            db.refresh(user)

            # Create tenant schema now
            schema_name = f"comp_{user.id}"
            setup_success = setup_tenant_database(db, schema_name)
            db.execute(text("SET search_path TO public"))
            if not setup_success:
                raise HTTPException(status_code=500, detail="Could not create workspace")

        # ---------------------------------------------------------
        # 1. Automatic Company Creation in Master DB (public)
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
        # Schema-based Tenant Creation
        # ---------------------------------------------------------
        try:
            schema_name = f"comp_{user.id}"
            db.expunge_all()
            db.execute(text(f"SET search_path TO {schema_name}"))
            
            tenant_co = db.query(models.Company).filter(models.Company.id == new_company_id).first()
            if not tenant_co:
                tenant_company = models.Company(
                    id=new_company_id,
                    company_name=data.company_name,
                    abbr=abbr,
                    default_currency="INR",
                    country=data.location or "India",
                    is_group=False,
                    company_size=data.company_size,
                    industry=data.industry,
                    business_model=data.business_model,
                    company_website=data.company_website,
                    owner_id=None # Set later to avoid circular dependency
                )
                db.add(tenant_company)
                db.flush()

            tenant_user = db.query(models.User).filter(models.User.id == user.id).first()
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
                    location=None,
                    country=data.location,
                    designation=data.designation,
                    current_workflow=user.current_workflow,
                    team_structure=user.team_structure,
                    position=user.position,
                    primary_goal=user.primary_goal,
                    company_id=new_company_id,
                    trial_ends_at=trial_end_date 
                )
                db.add(tenant_user)
                db.flush()
                
            if not tenant_co and tenant_user:
                tenant_company.owner_id = tenant_user.id
                
            db.commit() 
            # ... (Sequence reset logic) ...
            db.execute(text("SET search_path TO public"))
            db.commit()
        except Exception as seed_err:
            db.rollback()
            db.execute(text("SET search_path TO public"))
            print(f"⚠️ Error seeding tenant schema: {seed_err}")



        access_token = create_access_token(
            data={
                "sub": user.email, 
                "user_id": user.id,
                "role": user.role, 
                "company_name": data.company_name,
                "company_id": user.company_id,
                "trial_ends_at": trial_end_date.isoformat(),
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

    # ---------------------------------------------------------
    # 1. Check for hardcoded admin login
    # ---------------------------------------------------------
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
        
        # Generate token for Admin
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        to_encode = {
            "sub": "admin@example.com",
            "email": "admin@example.com",
            "role": "super_admin",
            "user_id": admin_user.id,
            "trial_ends_at": admin_user.trial_ends_at.isoformat() if admin_user.trial_ends_at else None,
            "has_password": True,
            "exp": expire
        }
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        return {"access_token": encoded_jwt, "token_type": "bearer"}


    # ---------------------------------------------------------
    username_clean = (form_data.username or "").strip()
    user = db.query(User).filter(func.lower(User.email) == username_clean.lower()).first()

    # Fallback lookup in tenant schemas if user is missing in public or lacks a hashed_password
    if not user or not user.hashed_password:
        try:
            schemas_res = db.execute(text(
                "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"
            )).fetchall()
            tenant_schemas = [row[0] for row in schemas_res]
            for schema in tenant_schemas:
                tenant_user_row = db.execute(text(
                    f"SELECT id, email, hashed_password, first_name, last_name, role, company_id FROM {schema}.users WHERE LOWER(email) = :e"
                ), {"e": username_clean.lower()}).fetchone()
                
                if tenant_user_row and tenant_user_row[2]:
                    t_id, t_email, t_hashed, t_fn, t_ln, t_role, t_cid = tenant_user_row
                    if verify_password(form_data.password, t_hashed):
                        company_name_row = db.execute(text(f"SELECT company_name FROM {schema}.companies LIMIT 1")).fetchone()
                        co_name = company_name_row[0] if company_name_row else None
                        
                        if not user:
                            user = User(
                                email=t_email,
                                hashed_password=t_hashed,
                                first_name=t_fn or "",
                                last_name=t_ln or "",
                                role=t_role or "user",
                                company_id=str(t_cid) if t_cid else None,
                                company_name=co_name
                            )
                            db.add(user)
                        else:
                            user.hashed_password = t_hashed
                            if t_cid:
                                user.company_id = str(t_cid)
                            if co_name:
                                user.company_name = co_name
                        db.commit()
                        db.refresh(user)
                        break
        except Exception as fallback_err:
            print(f"Error in tenant user login fallback: {fallback_err}")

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
        "company_id": user.company_id,
        "trial_ends_at": user.trial_ends_at.isoformat() if user.trial_ends_at else None, 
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
    conf = get_mail_config(db)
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