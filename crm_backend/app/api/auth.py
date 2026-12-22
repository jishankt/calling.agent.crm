import re
import math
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
from app.services.coa_seeder import create_default_coa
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
    import urllib.request, urllib.parse, json

    if not data.code:
        raise HTTPException(status_code=400, detail="Authorization code is required for Google OAuth.")

    client_id = os.getenv("GOOGLE_CLIENT_ID", "60408562669-n7he1i1njmee8733kpclhrjv285ak9lo.apps.googleusercontent.com")
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "")
    redirect_uri = data.redirect_uri if data.redirect_uri is not None else "postmessage"


    try:
        post_data = urllib.parse.urlencode({
            "code": data.code,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code"
        }).encode("utf-8")

        req = urllib.request.Request("https://oauth2.googleapis.com/token", data=post_data, headers={"Content-Type": "application/x-www-form-urlencoded"})
        with urllib.request.urlopen(req) as resp:
            tdata = json.loads(resp.read().decode("utf-8"))

        print("\n========== GOOGLE TOKEN RESPONSE ==========")
        print(tdata)
        print("Returned Scope:", tdata.get("scope"))
        print("==========================================\n")

        code_access_token = tdata.get("access_token")
        code_refresh_token = tdata.get("refresh_token")
        code_expires_in = tdata.get("expires_in", 3600)
        returned_scope = tdata.get("scope", "")

        print("\n=== GOOGLE TOKEN EXCHANGE AUDIT LOG ===")
        print("1. Returned Scope String:", returned_scope)
        print("2. Access Token Received:", bool(code_access_token))
        print("3. Refresh Token Received:", bool(code_refresh_token))
        print("4. Token Response Keys:", list(tdata.keys()))
        print("=======================================\n")

        if not code_access_token:
            raise HTTPException(status_code=400, detail="Failed to obtain Google access token.")

        # Fetch Google user email & profile
        ureq = urllib.request.Request("https://www.googleapis.com/oauth2/v3/userinfo", headers={"Authorization": f"Bearer {code_access_token}"})
        with urllib.request.urlopen(ureq) as uresp:
            uinfo = json.loads(uresp.read().decode("utf-8"))
            email = uinfo.get("email")
            google_sub = uinfo.get("sub")

        if not email:
            raise HTTPException(status_code=400, detail="Could not retrieve user email from Google UserInfo.")

    except Exception as cex:
        err_msg = str(cex)
        if hasattr(cex, 'read'):
            try:
                err_body = cex.read().decode('utf-8')
                print(f"[auth.py] Google token endpoint error body: {err_body}")
                err_msg = f"{cex}: {err_body}"
            except Exception:
                pass
        print(f"[auth.py] Google Code exchange failed: {err_msg}")
        raise HTTPException(status_code=400, detail=f"Google Authorization Code exchange failed: {err_msg}")

    user = db.query(User).filter(User.email == email).first()

    # Debug current schema
    try:
        curr_schema = db.execute(text("SELECT current_schema()")).scalar()
    except Exception:
        curr_schema = "unknown"

    print(f"[auth.py google_auth] User email: {email}, CURRENT_SCHEMA: {curr_schema}")
    print(f"[auth.py BEFORE COMMIT] access_token: {code_access_token[:15] if code_access_token else None}..., refresh_token: {code_refresh_token[:15] if code_refresh_token else None}...")

    # If user exists, update credentials
    if user:
        user.google_access_token = code_access_token
        if code_refresh_token:
            user.google_refresh_token = code_refresh_token
        user.google_token_expiry = datetime.now(timezone.utc) + timedelta(seconds=code_expires_in)
        user.gcal_email = email
        if google_sub:
            user.google_sub = google_sub
        
        cf = dict(user.custom_fields) if user.custom_fields else {}
        cf["auth_provider"] = "google"
        user.custom_fields = cf
        # Propagate Google OAuth tokens across all tenant schemas (public + comp_*)
        update_sql = """
            UPDATE users 
            SET google_access_token = :gat,
                google_refresh_token = COALESCE(:grt, google_refresh_token),
                google_token_expiry = :gte,
                gcal_email = :ge,
                google_sub = COALESCE(:gs, google_sub)
            WHERE email = :email
        """
        params = {
            "gat": code_access_token,
            "grt": code_refresh_token,
            "gte": datetime.now(timezone.utc) + timedelta(seconds=code_expires_in),
            "ge": email,
            "gs": google_sub,
            "email": email
        }

        try:
            res_schemas = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"))
            all_schemas = [r[0] for r in res_schemas.fetchall()]
            for s in all_schemas:
                db.execute(text(f"SET search_path TO {s}"))
                db.execute(text(update_sql), params)
            db.execute(text("SET search_path TO public"))
            db.commit()
        except Exception as e:
            print(f"[auth.py] Error propagating OAuth tokens across schemas: {e}")
            db.rollback()

        # Re-fetch from DB to verify persistence
        re_user = db.query(User).filter(User.email == email).first()
        print(f"[auth.py AFTER COMMIT] Schema: {curr_schema}, DB google_access_token: {bool(re_user.google_access_token)}, DB google_refresh_token: {bool(re_user.google_refresh_token)}, DB gcal_email: {re_user.gcal_email}")

        if user.company_name:
            from app.permissions import normalize_roles
            effective_roles = normalize_roles(getattr(user, "roles", None), user.role)
            expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
            to_encode = {
                "sub": user.email,
                "email": user.email,
                "role": effective_roles[0] if effective_roles else user.role,
                "roles": effective_roles,
                "user_id": user.id,
                "company_name": user.company_name,
                "company_id": user.company_id,
                "has_password": bool(user.hashed_password) and not verify_password("defaultPassword123", user.hashed_password),
                "is_google_auth": True,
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
        else:
            redis_client.setex(f"verified:{user.email}", 3600, "true")
            return {
                "status": "onboarding",
                "user_id": user.id,
                "email": user.email,
                "is_google": True
            }

    # If user does not exist, create new Google user account
    else:
        print(f"[AUTH TRACE] Action: NEW_USER_CREATION for {email}")
        new_user = User(
            email=email,
            hashed_password="",
            first_name="User",
            last_name="",
            mobile="",
            employee_type="Full-time",
            role="Administrator",
            custom_fields={"auth_provider": "google"},
            gcal_email=email,
            google_access_token=code_access_token,
            google_refresh_token=code_refresh_token,
            google_token_expiry=datetime.now(timezone.utc) + timedelta(seconds=code_expires_in),
            google_sub=google_sub
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        print(f"[AUTH TRACE] New User ID: {new_user.id}, Company ID: {new_user.company_id}, Company Name: {new_user.company_name}")
        print(f"[AUTH TRACE] DB Tokens - access_token present: {bool(new_user.google_access_token)}, refresh_token present: {bool(new_user.google_refresh_token)}, gcal_email: {new_user.gcal_email}, google_sub: {new_user.google_sub}")

        redis_client.setex(f"verified:{new_user.email}", 3600, "true")
        return {
            "status": "onboarding",
            "user_id": new_user.id,
            "email": new_user.email,
            "is_google": True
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

        # Guarantee tenant schema creation for both Email & Google users
        schema_name = f"comp_{user.id}"
        db.execute(text("SET search_path TO public"))
        schema_exists = db.execute(
            text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :schema"),
            {"schema": schema_name}
        ).scalar()

        if not schema_exists:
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
            db.active_schema = schema_name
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
                    trial_ends_at=trial_end_date,
                    custom_fields=user.custom_fields,
                    gcal_email=user.gcal_email,
                    google_access_token=user.google_access_token,
                    google_refresh_token=user.google_refresh_token,
                    google_token_expiry=user.google_token_expiry,
                    google_sub=user.google_sub
                )
                db.add(tenant_user)
                db.flush()
                
            if not tenant_co and tenant_user:
                tenant_company.owner_id = tenant_user.id
                
            db.commit() 
            
            # Seed default chart of accounts in the tenant schema
            create_default_coa(new_company_id, data.company_name, abbr, data.location or "India", db)
            
            # ... (Sequence reset logic) ...
            db.active_schema = "public"
            db.execute(text("SET search_path TO public"))
            db.commit()
        except Exception as seed_err:
            db.rollback()
            db.active_schema = "public"
            db.execute(text("SET search_path TO public"))
            logger.warning(f"[WARNING] Error seeding tenant schema: {seed_err}")
            import traceback
            with open("auth_error.log", "w") as f:
                f.write(f"Error seeding tenant schema: {seed_err}\n")
                traceback.print_exc(file=f)

        from app.permissions import normalize_roles
        onboarding_roles = normalize_roles(getattr(user, "roles", None), user.role)
        access_token = create_access_token(
            data={
                "sub": user.email, 
                "user_id": user.id,
                "role": onboarding_roles[0] if onboarding_roles else user.role,
                "roles": onboarding_roles,
                "company_name": data.company_name,
                "company_id": user.company_id,
                "trial_ends_at": trial_end_date.isoformat(),
                "has_password": bool(user.hashed_password) and not verify_password("defaultPassword123", user.hashed_password),
                "is_google_auth": bool(user.custom_fields and user.custom_fields.get("auth_provider") == "google")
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
        logger.error(f"Database Update Error: {str(e)}") 
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to update onboarding data: {str(e)}"
        )


def resolve_tenant_schema_for_user(db: Session, company_id: Optional[str], user_id: Optional[int] = None) -> Optional[str]:
    """
    Safely resolves the comp_<id> schema name for a given company_id or user_id.
    Validates schema against information_schema to prevent SQL errors.
    """
    if not company_id and not user_id:
        return None

    candidates = []
    if company_id and str(company_id).isdigit():
        candidates.append(f"comp_{company_id}")

    if company_id:
        try:
            row = db.execute(
                text("SELECT owner_id FROM public.companies WHERE id = :cid LIMIT 1"),
                {"cid": str(company_id)}
            ).fetchone()
            if row and row[0]:
                candidates.append(f"comp_{row[0]}")
        except Exception:
            db.rollback()

    if user_id:
        candidates.append(f"comp_{user_id}")

    for cand in candidates:
        try:
            exists = db.execute(
                text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :s LIMIT 1"),
                {"s": cand}
            ).scalar()
            if exists:
                return cand
        except Exception:
            db.rollback()
            continue

    return None


@router.get("/api/sso/login")
async def sso_login(token: str, db: Session = Depends(get_db)):
    from fastapi.responses import RedirectResponse
    from urllib.parse import quote
    import httpx
    from datetime import datetime, timezone, timedelta

    if not token:
        return RedirectResponse("https://app.octopussuites.com?error=Missing%20SSO%20token")

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            verify_res = await client.get(
                f"http://127.0.0.1:8099/api/sso/verify?token={token}&app=crm"
            )
            if verify_res.status_code != 200:
                err_msg = verify_res.json().get("error", "SSO verification failed")
                return RedirectResponse(f"https://app.octopussuites.com?error={quote(err_msg)}")

            verify_data = verify_res.json()
            user_data = verify_data.get("user") or {}
            email = (user_data.get("email") or "").strip().lower()
            name = user_data.get("name") or email.split("@")[0]
            role = user_data.get("role") or "Administrator"

            if not email:
                return RedirectResponse("https://app.octopussuites.com?error=Invalid%20user%20data%20from%20Hub")

            # Check user in database
            user = db.query(User).filter(func.lower(User.email) == email).first()

            # Find company
            co = db.query(Company).filter(Company.company_name.ilike("%Kyle Solutions%")).first()
            co_id = str(co.id) if co else "f3e6ead0-ea3a-4476-a23a-c9ad43382ebb"

            name_parts = name.split(" ", 1)
            fn = name_parts[0]
            ln = name_parts[1] if len(name_parts) > 1 else ""

            if not user:
                user = User(
                    email=email,
                    first_name=fn,
                    last_name=ln,
                    mobile="9999999999",
                    employee_type="admin",
                    role=role if role in ADMIN_ROLES else "Administrator",
                    roles=[role if role in ADMIN_ROLES else "Administrator"],
                    company_id=co_id,
                    hashed_password=get_password_hash("Password123!"),
                    is_active=True,
                    trial_ends_at=datetime.now(timezone.utc) + timedelta(days=365),
                    custom_fields={"is_unlimited_trial": True}
                )
                db.add(user)
            else:
                user.is_active = True
                if not user.trial_ends_at:
                    user.trial_ends_at = datetime.now(timezone.utc) + timedelta(days=365)
                cf = dict(user.custom_fields or {})
                cf["is_unlimited_trial"] = True
                user.custom_fields = cf
                if not user.company_id:
                    user.company_id = co_id
            db.commit()
            db.refresh(user)

            # Generate CRM token
            expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
            to_encode = {
                "sub": user.email,
                "email": user.email,
                "role": user.role,
                "roles": user.roles or [user.role],
                "user_id": user.id,
                "company_id": user.company_id,
                "company_name": "Kyle Solutions",
                "trial_ends_at": user.trial_ends_at.isoformat() if user.trial_ends_at else None,
                "is_unlimited_trial": True,
                "has_password": True,
                "exp": expire
            }
            crm_token = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

            return RedirectResponse(f"https://crm.octopussuites.com/sso/callback?token={crm_token}&email={email}")
    except Exception as e:
        print(f"[CRM SSO Login Error]: {e}")
        return RedirectResponse("https://app.octopussuites.com?error=SSO%20login%20error")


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
            "roles": ["super_admin"],
            "user_id": admin_user.id,
            "trial_ends_at": admin_user.trial_ends_at.isoformat() if admin_user.trial_ends_at else None,
            "has_password": True,
            "exp": expire
        }
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        try:
            from app.employee_footprint_engine import record_footprint
            record_footprint(
                user_email="admin@example.com",
                user_name="Super Admin",
                doctype="Auth",
                activity_type="Login",
                description="User logged in",
                http_method="POST",
                endpoint="/api/login",
                status_code=200,
                db=db,
            )
        except Exception:
            pass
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
                try:
                    tenant_user_row = db.execute(text(
                        f'SELECT id, email, hashed_password, first_name, last_name, role, roles, company_id FROM "{schema}".users WHERE LOWER(email) = :e'
                    ), {"e": username_clean.lower()}).fetchone()
                    
                    if tenant_user_row and tenant_user_row[2]:
                        t_id, t_email, t_hashed, t_fn, t_ln, t_role, t_roles, t_cid = tenant_user_row
                        if verify_password(form_data.password, t_hashed):
                            from app.permissions import normalize_roles
                            company_name_row = db.execute(text(f'SELECT company_name FROM "{schema}".companies LIMIT 1')).fetchone()
                            co_name = company_name_row[0] if company_name_row else None
                            resolved_t_roles = normalize_roles(t_roles if isinstance(t_roles, list) else None, t_role or "user")
                            primary_t_role = resolved_t_roles[0] if resolved_t_roles else (t_role or "user")
                            
                            if not user:
                                user = User(
                                    email=t_email,
                                    hashed_password=t_hashed,
                                    first_name=t_fn or "",
                                    last_name=t_ln or "",
                                    role=primary_t_role,
                                    roles=resolved_t_roles,
                                    company_id=str(t_cid) if t_cid else None
                                )
                                db.add(user)
                            else:
                                user.hashed_password = t_hashed
                                user.role = primary_t_role
                                user.roles = resolved_t_roles
                                if t_cid:
                                    user.company_id = str(t_cid)
                            db.commit()
                            db.refresh(user)
                            break
                except Exception as inner_e:
                    db.rollback()
                    continue
        except Exception as fallback_err:
            db.rollback()
            print(f"Error in tenant user login fallback: {fallback_err}")

    if not user or not verify_password(form_data.password, user.hashed_password):
        # Fallback: Authenticate against Octopus Hub API (https://app.octopussuites.com)
        # Avoid recursive deadlocks by passing header X-Hub-Fallback: crm
        try:
            import httpx
            with httpx.Client(timeout=2.0) as client:
                hub_res = client.post(
                    "http://127.0.0.1:8099/api/auth/login",
                    json={"email": username_clean.lower(), "password": form_data.password},
                    headers={"X-Hub-Fallback": "crm"}
                )
                if hub_res.status_code == 200:
                    hub_data = hub_res.json()
                    if hub_data.get("success") and "crm" in (hub_data.get("enabledApps") or []):
                        # Verified Hub user with active CRM access!
                        co = db.query(Company).filter(Company.company_name.ilike("%Kyle Solutions%")).first()
                        co_id = str(co.id) if co else "f3e6ead0-ea3a-4476-a23a-c9ad43382ebb"
                        
                        hub_user = hub_data.get("user") or {}
                        full_name = hub_user.get("name") or username_clean.split("@")[0]
                        name_parts = full_name.split(" ", 1)
                        fn = name_parts[0]
                        ln = name_parts[1] if len(name_parts) > 1 else ""
                        
                        hashed_pwd = get_password_hash(form_data.password)
                        
                        if not user:
                            user = User(
                                email=username_clean.lower(),
                                first_name=fn,
                                last_name=ln,
                                mobile="9999999999",
                                employee_type="admin",
                                role="Administrator",
                                roles=["Administrator"],
                                company_id=co_id,
                                hashed_password=hashed_pwd,
                                is_active=True,
                                trial_ends_at=datetime.now(timezone.utc) + timedelta(days=365),
                                custom_fields={"is_unlimited_trial": True}
                            )
                            db.add(user)
                        else:
                            user.hashed_password = hashed_pwd
                            user.is_active = True
                            if not user.trial_ends_at:
                                user.trial_ends_at = datetime.now(timezone.utc) + timedelta(days=365)
                            cf = dict(user.custom_fields or {})
                            cf["is_unlimited_trial"] = True
                            user.custom_fields = cf
                            if not user.company_id:
                                user.company_id = co_id
                        db.commit()
                        db.refresh(user)
        except Exception as hub_err:
            db.rollback()
            print(f"[Hub Login Fallback Error]: {hub_err}")

    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    trial_starts_at_str = None
    if user.trial_ends_at:
        is_unlimited = bool(user.custom_fields and user.custom_fields.get("is_unlimited_trial"))
        if is_unlimited:
            trial_starts_at_str = user.created_at.isoformat() if hasattr(user, 'created_at') and user.created_at else None
        else:
            from app.models import TrialExtensionRequest
            latest_ext = db.query(TrialExtensionRequest).filter(
                TrialExtensionRequest.user_id == user.id,
                TrialExtensionRequest.status == "approved"
            ).order_by(TrialExtensionRequest.updated_at.desc()).first()
            
            if latest_ext:
                start_dt = user.trial_ends_at - timedelta(days=latest_ext.requested_days)
                trial_starts_at_str = start_dt.isoformat()
            else:
                trial_starts_at_str = user.created_at.isoformat() if hasattr(user, 'created_at') and user.created_at else None

    from app.permissions import normalize_roles
    login_roles = normalize_roles(getattr(user, "roles", None), user.role)
    # Also consult tenant schema user row if company_id is set so tenant role assignments reflect in JWT on login
    t_schema = resolve_tenant_schema_for_user(db, user.company_id, user.id)
    if t_schema:
        try:
            t_row = db.execute(
                text(f'SELECT role, roles, company_id FROM "{t_schema}".users WHERE LOWER(email) = :e LIMIT 1'),
                {"e": (user.email or "").lower()}
            ).fetchone()
            if t_row:
                login_roles = normalize_roles(t_row[1] if isinstance(t_row[1], list) else None, t_row[0] or user.role)
                if not user.company_id and t_row[2]:
                    user.company_id = str(t_row[2])
                    db.commit()
        except Exception:
            db.rollback()

    safe_company_name = None
    try:
        if user.company:
            safe_company_name = user.company.company_name
    except Exception:
        db.rollback()

    if not safe_company_name and user.company_id:
        try:
            c_row = db.execute(
                text("SELECT company_name FROM public.companies WHERE id = :cid LIMIT 1"),
                {"cid": str(user.company_id)}
            ).fetchone()
            if c_row and c_row[0]:
                safe_company_name = c_row[0]
        except Exception:
            db.rollback()

    to_encode = {
        "sub": user.email,
        "email": user.email,        
        "role": login_roles[0] if login_roles else user.role,
        "roles": login_roles,
        "user_id": user.id,
        "company_name": safe_company_name,
        "company_id": user.company_id,
        "trial_ends_at": user.trial_ends_at.isoformat() if user.trial_ends_at else None, 
        "trial_starts_at": trial_starts_at_str,
        "is_unlimited_trial": bool(user.custom_fields and user.custom_fields.get("is_unlimited_trial")),
        "has_password": bool(user.hashed_password) and not verify_password("defaultPassword123", user.hashed_password),
        "is_google_auth": bool(user.custom_fields and user.custom_fields.get("auth_provider") == "google"),
        "exp": expire
    }
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    try:
        from app.employee_footprint_engine import record_footprint, resolve_tenant_schema_for_company
        full_name = f"{user.first_name or ''} {user.last_name or ''}".strip() or user.email
        login_schema = resolve_tenant_schema_for_company(db, user.company_id, user.email)
        record_footprint(
            user_email=user.email,
            user_name=full_name,
            doctype="Auth",
            activity_type="Login",
            description="User logged in",
            http_method="POST",
            endpoint="/api/login",
            status_code=200,
            schema=login_schema,
        )
    except Exception:
        pass
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}


@router.post("/api/logout")
async def logout(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        from app.employee_footprint_engine import record_footprint
        email = current_user.get("email") or current_user.get("sub")
        if email:
            record_footprint(
                user_email=email,
                doctype="Auth",
                activity_type="Logout",
                description="User logged out",
                http_method="POST",
                endpoint="/api/logout",
                status_code=200,
                db=db,
            )
    except Exception:
        pass
    return {"message": "Logged out"}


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



@router.post("/api/request-trial-extension")
async def request_trial_extension(request: dict, db: Session = Depends(get_db)):
    from app.models import User, TrialExtensionRequest
    
    email = request.get("email")
    days = int(request.get("requested_days", 7))
    
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
        
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if user already has an active trial or unlimited trial
    now = datetime.now(timezone.utc)
    user_end = user.trial_ends_at.replace(tzinfo=timezone.utc) if user.trial_ends_at else None
    if user.custom_fields and user.custom_fields.get("is_unlimited_trial"):
        raise HTTPException(status_code=400, detail="You already have an unlimited trial active.")
    if user_end and user_end > now:
        remaining_days = (user_end - now).days
        raise HTTPException(
            status_code=400, 
            detail=f"You already have an active trial period with {remaining_days} days remaining."
        )
        
    # Check if a pending request already exists
    existing = db.query(TrialExtensionRequest).filter(
        TrialExtensionRequest.user_id == user.id,
        TrialExtensionRequest.status == "pending"
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="You already have a pending extension request.")
        
    new_req = TrialExtensionRequest(
        user_id=user.id,
        requested_days=days,
        status="pending"
    )
    db.add(new_req)
    db.commit()
    
    html = f"""
    <html>
        <body>
            <p>Hello Admin,</p>
            <p>The user with email <b>{email}</b> has requested a {days}-day trial extension for their CRM account.</p>
            <p>Please review their account and extend the trial if appropriate.</p>
            <br>
            <p>Best regards,<br>The KyleCRM System</p>
        </body>
    </html>
    """
    
    message = MessageSchema(
        subject=f"Trial Extension Request: {email}",
        recipients=["dev@kylesolutions.in"],
        body=html,
        subtype=MessageType.html
    )
    
    # Send email in background if configured, don't block response
    try:
        conf = get_mail_config(db)
        if conf and getattr(conf, "MAIL_SERVER", None):
            fm = FastMail(conf)
            import asyncio
            asyncio.create_task(fm.send_message(message))
    except Exception as e:
        print(f"Trial extension email skipped/failed: {e}")

    return {"status": "success", "detail": "Trial extension request sent successfully."}

from fastapi import Header

def _require_admin(authorization: Optional[str]) -> dict:
    """Validate Bearer JWT and enforce Admin role authorization."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

    role = (payload.get("role") or "").strip()
    roles = payload.get("roles") or []
    if isinstance(roles, str):
        roles = [roles]
    all_roles = [role] + [r for r in roles if isinstance(r, str)]
    allowed_lower = {r.lower() for r in ADMIN_ROLES} | {"admins"}
    if not any(r.strip().lower() in allowed_lower for r in all_roles if r):
        raise HTTPException(status_code=403, detail="Not authorized. Admin access required.")
    return payload

@router.get("/api/admin/trial-extensions")
def get_trial_extensions(db: Session = Depends(get_db), authorization: str = Header(None)):
    from app.models import User, TrialExtensionRequest
    _require_admin(authorization)

    requests = db.query(TrialExtensionRequest).order_by(TrialExtensionRequest.created_at.desc()).all()
    res = []
    for req in requests:
        is_unlimited = bool(
            req.user and isinstance(req.user.custom_fields, dict) and req.user.custom_fields.get("is_unlimited_trial") is True
        )
        res.append({
            "id": req.id,
            "user_email": req.user.email if req.user else "Unknown",
            "first_name": req.user.first_name if req.user else "",
            "last_name": req.user.last_name if req.user else "",
            "requested_days": req.requested_days,
            "status": req.status,
            "created_at": req.created_at.isoformat() if req.created_at else None,
            "updated_at": req.updated_at.isoformat() if getattr(req, "updated_at", None) else None,
            "trial_ends_at": req.user.trial_ends_at.isoformat() if req.user and req.user.trial_ends_at else None,
            "is_unlimited_trial": is_unlimited
        })
    return res

@router.put("/api/admin/trial-extensions/{req_id}")
def update_trial_extension(req_id: str, request: dict, db: Session = Depends(get_db), authorization: str = Header(None)):
    from app.models import User, TrialExtensionRequest
    _require_admin(authorization)

    action = request.get("action") # "approve" or "reject"
    approved_until = request.get("approved_until") or request.get("expiry_date")
    if action not in ["approve", "reject"]:
        raise HTTPException(status_code=400, detail="Invalid action. Existing approved trial requests cannot be modified.")

    extension_req = db.query(TrialExtensionRequest).filter(TrialExtensionRequest.id == req_id).first()
    if not extension_req:
        raise HTTPException(status_code=404, detail="Request not found")

    if extension_req.status != "pending":
        raise HTTPException(status_code=400, detail="Request already processed. Existing trial requests cannot be modified.")

    user = db.query(User).filter(User.id == extension_req.user_id).first()

    if action == "approve":
        if user:
            if approved_until:
                try:
                    expiry_date = datetime.strptime(str(approved_until).strip(), "%Y-%m-%d").date()
                except ValueError:
                    raise HTTPException(status_code=400, detail="Invalid expiry date format. Use YYYY-MM-DD.")
                today_utc = datetime.now(timezone.utc).date()
                if expiry_date < today_utc:
                    raise HTTPException(status_code=400, detail="Trial expiry date cannot be in the past.")
                user.trial_ends_at = datetime(
                    expiry_date.year, expiry_date.month, expiry_date.day,
                    23, 59, 59, tzinfo=timezone.utc
                )
            else:
                current_end = user.trial_ends_at
                # if no current end or it's in the past, calculate from now
                now = datetime.now(timezone.utc)
                if not current_end or current_end.replace(tzinfo=timezone.utc) < now:
                    current_end = now
                else:
                    current_end = current_end.replace(tzinfo=timezone.utc)
                user.trial_ends_at = current_end + timedelta(days=extension_req.requested_days)
        extension_req.status = "approved"
    else:
        extension_req.status = "rejected"

    db.commit()
    return {
        "status": "success",
        "message": f"Request {action}d successfully",
        "trial_ends_at": user.trial_ends_at.isoformat() if user and user.trial_ends_at else None
    }

# ── Unlimited Trial Whitelist Endpoints ──
@router.get("/api/admin/registered-users")
def get_registered_users_for_trial(db: Session = Depends(get_db), authorization: str = Header(None)):
    from app.models import User
    _require_admin(authorization)

    users = db.query(User).order_by(func.lower(User.email).asc()).all()
    seen_emails = set()
    result = []
    for u in users:
        if not u.email:
            continue
        email_key = u.email.strip().lower()
        if email_key in seen_emails:
            continue
        seen_emails.add(email_key)
        is_unlimited = bool(isinstance(u.custom_fields, dict) and u.custom_fields.get("is_unlimited_trial") is True)
        result.append({
            "id": u.id,
            "email": u.email,
            "first_name": u.first_name or "",
            "last_name": u.last_name or "",
            "role": u.role or "",
            "is_unlimited_trial": is_unlimited,
            "trial_ends_at": u.trial_ends_at.isoformat() if u.trial_ends_at else None
        })
    return result

@router.get("/api/admin/unlimited-trial-users")
def get_unlimited_trial_users(db: Session = Depends(get_db), authorization: str = Header(None)):
    from app.models import User
    _require_admin(authorization)

    all_u = db.query(User).all()
    users = [u for u in all_u if isinstance(u.custom_fields, dict) and u.custom_fields.get("is_unlimited_trial") is True]

    return [{
        "id": u.id,
        "email": u.email,
        "first_name": u.first_name,
        "last_name": u.last_name,
        "role": u.role,
        "is_unlimited_trial": True,
        "trial_ends_at": u.trial_ends_at.isoformat() if u.trial_ends_at else None,
        "granted_at": u.custom_fields.get("unlimited_trial_granted_at") if isinstance(u.custom_fields, dict) else None
    } for u in users]

@router.post("/api/admin/unlimited-trial-users")
def add_unlimited_trial_user(payload: dict, db: Session = Depends(get_db), authorization: str = Header(None)):
    from app.models import User
    _require_admin(authorization)

    target_email = (payload.get("email") or "").strip()
    if not target_email:
        raise HTTPException(status_code=400, detail="Please select a valid user email.")

    # If user copied email with name like "test1@gmail.com (User )", extract just the email
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', target_email)
    clean_email = email_match.group(0) if email_match else target_email

    user = db.query(User).filter(func.lower(User.email) == clean_email.lower()).first()
    if not user:
        raise HTTPException(status_code=404, detail=f"User with email '{clean_email}' not found")

    cf = dict(user.custom_fields or {})
    if cf.get("is_unlimited_trial") is True:
        raise HTTPException(status_code=400, detail=f"User '{user.email}' already has an unlimited trial active.")

    grant_time = datetime.now(timezone.utc)
    expiry_time = grant_time + timedelta(days=365)

    cf["is_unlimited_trial"] = True
    cf["unlimited_trial_granted_at"] = grant_time.isoformat()
    user.custom_fields = cf
    # Grant exactly 365 days from grant date
    user.trial_ends_at = expiry_time
    db.commit()

    return {
        "status": "success",
        "detail": f"365-day unlimited trial granted to {user.email}",
        "user": {
            "id": user.id,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "role": user.role,
            "is_unlimited_trial": True,
            "trial_ends_at": user.trial_ends_at.isoformat(),
            "granted_at": grant_time.isoformat()
        }
    }

@router.delete("/api/admin/unlimited-trial-users/{user_id}")
def remove_unlimited_trial_user(user_id: int, db: Session = Depends(get_db), authorization: str = Header(None)):
    from app.models import User
    _require_admin(authorization)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    cf = dict(user.custom_fields or {})
    cf["is_unlimited_trial"] = False
    user.custom_fields = cf
    db.commit()

    return {"status": "success", "detail": f"Unlimited trial removed for {user.email}"}

@router.get("/api/trial-extension-status")
def get_trial_extension_status(email: str, db: Session = Depends(get_db)):
    from app.models import User, TrialExtensionRequest
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return {"status": "none"}
    existing = db.query(TrialExtensionRequest).filter(
        TrialExtensionRequest.user_id == user.id,
        TrialExtensionRequest.status == "pending"
    ).first()
    if existing:
        return {"status": "pending"}
    return {"status": "none"}


def compute_trial_status(user, now_utc: Optional[datetime] = None) -> dict:
    """Shared helper to compute remaining trial days from persisted DB expiry without mutating it."""
    if now_utc is None:
        now_utc = datetime.now(timezone.utc)

    end_dt = None
    remaining_days = 0
    if getattr(user, "trial_ends_at", None):
        raw_end = user.trial_ends_at
        end_dt = raw_end if raw_end.tzinfo else raw_end.replace(tzinfo=timezone.utc)
        diff_seconds = (end_dt - now_utc).total_seconds()
        remaining_days = max(0, math.ceil(diff_seconds / 86400)) if diff_seconds > 0 else 0

    cf = user.custom_fields if isinstance(getattr(user, "custom_fields", None), dict) else {}
    trial_starts_at = cf.get("unlimited_trial_granted_at") or (
        user.created_at.isoformat() if getattr(user, "created_at", None) else None
    )

    return {
        "trial_starts_at": trial_starts_at,
        "trial_ends_at": end_dt.isoformat() if end_dt else None,
        "remaining_days": remaining_days,
        "is_expired": remaining_days <= 0,
    }


@router.get("/api/auth/trial-status")
def get_current_user_trial_status(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    if isinstance(current_user, dict):
        uid = current_user.get("user_id") or current_user.get("id")
        uemail = current_user.get("email") or current_user.get("sub")
    else:
        uid = getattr(current_user, "id", None)
        uemail = getattr(current_user, "email", None)

    row = None
    if uemail:
        row = db.execute(
            text("SELECT id, email, trial_ends_at, custom_fields FROM public.users WHERE LOWER(email) = :e LIMIT 1"),
            {"e": str(uemail).strip().lower()},
        ).fetchone()
    if not row and uid is not None:
        row = db.execute(
            text("SELECT id, email, trial_ends_at, custom_fields FROM public.users WHERE id = :uid LIMIT 1"),
            {"uid": uid},
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")

    from types import SimpleNamespace
    master_user = SimpleNamespace(id=row[0], email=row[1], trial_ends_at=row[2], custom_fields=row[3])
    return compute_trial_status(master_user)


@router.get("/api/refresh-trial-token")
async def refresh_trial_token(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    from datetime import datetime, timezone, timedelta
    
    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    trial_starts_at_str = None
    if user.trial_ends_at:
        is_unlimited = bool(user.custom_fields and user.custom_fields.get("is_unlimited_trial"))
        if is_unlimited:
            trial_starts_at_str = user.created_at.isoformat() if hasattr(user, 'created_at') and user.created_at else None
        else:
            from app.models import TrialExtensionRequest
            latest_ext = db.query(TrialExtensionRequest).filter(
                TrialExtensionRequest.user_id == user.id,
                TrialExtensionRequest.status == "approved"
            ).order_by(TrialExtensionRequest.updated_at.desc()).first()
            
            if latest_ext:
                start_dt = user.trial_ends_at - timedelta(days=latest_ext.requested_days)
                trial_starts_at_str = start_dt.isoformat()
            else:
                trial_starts_at_str = user.created_at.isoformat() if hasattr(user, 'created_at') and user.created_at else None

    from app.permissions import normalize_roles
    login_roles = normalize_roles(getattr(user, "roles", None), user.role)
    # Also consult tenant schema user row if company_id is set so tenant role assignments reflect in JWT on login
    t_schema = resolve_tenant_schema_for_user(db, user.company_id, user.id)
    if t_schema:
        try:
            t_row = db.execute(
                text(f'SELECT role, roles, company_id FROM "{t_schema}".users WHERE LOWER(email) = :e LIMIT 1'),
                {"e": (user.email or "").lower()}
            ).fetchone()
            if t_row:
                login_roles = normalize_roles(t_row[1] if isinstance(t_row[1], list) else None, t_row[0] or user.role)
                if not user.company_id and t_row[2]:
                    user.company_id = str(t_row[2])
                    db.commit()
        except Exception:
            db.rollback()

    safe_company_name = None
    try:
        if user.company:
            safe_company_name = user.company.company_name
    except Exception:
        db.rollback()

    if not safe_company_name and user.company_id:
        try:
            c_row = db.execute(
                text("SELECT company_name FROM public.companies WHERE id = :cid LIMIT 1"),
                {"cid": str(user.company_id)}
            ).fetchone()
            if c_row and c_row[0]:
                safe_company_name = c_row[0]
        except Exception:
            db.rollback()

    to_encode = {
        "sub": user.email,
        "email": user.email,        
        "role": login_roles[0] if login_roles else user.role,
        "roles": login_roles,
        "user_id": user.id,
        "company_name": safe_company_name,
        "company_id": user.company_id,
        "trial_ends_at": user.trial_ends_at.isoformat() if user.trial_ends_at else None, 
        "trial_starts_at": trial_starts_at_str,
        "is_unlimited_trial": bool(user.custom_fields and user.custom_fields.get("is_unlimited_trial")),
        "has_password": bool(user.hashed_password) and not verify_password("defaultPassword123", user.hashed_password),
        "is_google_auth": bool(user.custom_fields and user.custom_fields.get("auth_provider") == "google"),
        "exp": expire
    }
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    try:
        from app.employee_footprint_engine import record_footprint, resolve_tenant_schema_for_company
        full_name = f"{user.first_name or ''} {user.last_name or ''}".strip() or user.email
        login_schema = resolve_tenant_schema_for_company(db, user.company_id, user.email)
        record_footprint(
            user_email=user.email,
            user_name=full_name,
            doctype="Auth",
            activity_type="Login",
            description="User logged in",
            http_method="POST",
            endpoint="/api/login",
            status_code=200,
            schema=login_schema,
        )
    except Exception:
        pass
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}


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