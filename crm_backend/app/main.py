from pdb import main
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from datetime import datetime, timedelta
from jose import jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from app.database import engine, get_db
from app import models
from .schemas import CompanyUpdate, LeadCreate, LeadResponse, NoteResponse, SourceCreate, SourceResponse, UserCreate, OpportunityCreate, OpportunityResponse, UserUpdate,ForgotPasswordRequest,ResetPassword,SalutationCreate,SalutationResponse,CompanyCreate, CompanyUpdate, CompanyResponse,CountryCreate, CountryUpdate, CountryResponse, NoteCreate
from typing import Annotated
from fastapi.middleware.cors import CORSMiddleware
from .auth import get_current_user 

from .models import NoteModel, User, Company, CountryMaster, CustomField, ActivityLog
from typing import Optional, Annotated
import json
from sqlalchemy import func
from uuid import UUID
from datetime import datetime, timedelta
from fastapi import FastAPI, Depends, HTTPException, status

ADMIN_ROLES = ["admin", "super_admin", "System Admin", "Administrator"]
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

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # frontend URL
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

@app.get("/dashboard")
async def dashboard(
    db: Session = Depends(get_db),
    token: str = Depends(oauth2_scheme)
):
    total_leads = db.query(models.Lead).count()
    total_opportunities = db.query(models.Opportunity).count()

    total_revenue = db.query(models.Opportunity).with_entities(
        func.coalesce(func.sum(models.Opportunity.opportunity_amount), 0)
    ).scalar()

    return {
        "leads": total_leads,
        "opportunities": total_opportunities,
        "revenue": float(total_revenue or 0)
    }


@app.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    from datetime import datetime, timezone, timedelta

    # Check for hardcoded admin login
    if form_data.username == "admin" and form_data.password == "admin123":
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
            print("✅ Admin user created in database")
        
        # Generate token
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        to_encode = {
            "sub": "admin@example.com",  # Use the database email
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
        "role": user.role,
        "user_id": user.id,
        "exp": expire
    }
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}

# --- LEADS ---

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

@app.post("/leads/", response_model=schemas.LeadResponse)
async def create_lead(
    lead_data: schemas.LeadCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ← ADD THIS LINE
):
    print("DEBUG - current_user:", current_user)
    current_year = datetime.now().year
    prefix = f"CRM-LEAD-{current_year}-"

    last_lead = db.query(models.Lead).filter(
        models.Lead.series.like(f"{prefix}%")
    ).order_by(models.Lead.id.desc()).first()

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


@app.get("/leads", response_model=list[schemas.LeadResponse])
async def get_leads(db: Session = Depends(get_db)):
    return db.query(models.Lead).all()

@app.get("/leads/{lead_id}", response_model=schemas.LeadResponse)
async def get_lead(lead_id: str, db: Session = Depends(get_db)):
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    return db_lead


@app.put("/leads/{lead_id}", response_model=schemas.LeadResponse)
async def update_lead(
    lead_id: str,
    lead_update: schemas.LeadCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ← ADD THIS LINE
):
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()

    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    update_data = lead_update.dict(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_lead, key, value)

    if lead_update.first_name:
        last_name = lead_update.last_name if lead_update.last_name else ""
        db_lead.full_name = f"{lead_update.first_name} {last_name}".strip()

    db_lead.updated_at = datetime.now()

    db.commit()
    db.refresh(db_lead)
    
    # ← ADD THIS ACTIVITY LOGGING
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="UPDATE",
        description=f"last edited this",
        user_email=current_user.get("email")
    )
    
    return db_lead


@app.delete("/leads/{lead_id}")
async def delete_lead(lead_id: str, db: Session = Depends(get_db)):
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()

    if not db_lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )

    deleted_lead_name = db_lead.full_name if db_lead.full_name else "Unknown Lead"
    db.delete(db_lead)
    db.commit()

    return {"message": f"Lead '{deleted_lead_name}' has been successfully deleted"}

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
@app.post("/opportunities", response_model=schemas.OpportunityResponse)
def create_opportunity(opportunity: schemas.OpportunityCreate, db: Session = Depends(get_db)):
    db_opportunity = models.Opportunity(**opportunity.dict())
    db.add(db_opportunity)
    db.commit()
    db.refresh(db_opportunity)
    return db_opportunity

# get
@app.get("/opportunities", response_model=list[schemas.OpportunityResponse])
def get_opportunities(db: Session = Depends(get_db)):
    return db.query(models.Opportunity).all()


# Update
from fastapi import HTTPException, status

@app.put("/opportunities/{opp_id}", response_model=schemas.OpportunityResponse)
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

@app.delete("/opportunities/{opp_id}")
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
    email = current_user.get("sub")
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

@app.post("/api/create-user")
async def create_user(
    user_data: UserCreate,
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

    base_fields = set(UserCreate.model_fields.keys())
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
    
    return {"success": True, "detail": "User created successfully!", "id": new_user.id}

from sqlalchemy.orm import Session
from app.database import get_db
from app import models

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

    # 🔥 total count
    total = query.count()

    # 🔥 pagination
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

        # 🔥 custom fields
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
    data: UserUpdate, 
    current_user: Annotated[dict, Depends(get_current_user)],
    db: Session = Depends(get_db)  # Add this
):
    if current_user["role"] not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    existing_user = db.query(User).filter(User.id == user_id).first()
    if not existing_user:
        raise HTTPException(status_code=404, detail="User not found")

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
    if data.designation is not None:
        existing_user.designation = data.designation
    if data.role is not None:
        existing_user.role = data.role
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
    base_fields = set(UserUpdate.model_fields.keys())
    all_data = data.model_dump()
    custom_fields_data = {k: v for k, v in all_data.items() if k not in base_fields}
    if custom_fields_data:
        existing_user.custom_fields = custom_fields_data

    db.commit()
    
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
    
    return {"success": True, "detail": "User deleted"}

@app.get("/api/users/{user_id}")
async def get_user_by_id(
    user_id: int, 
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)  # Add this
):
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
    
    # Verify current password
    current_password = request.get("current_password")
    if not verify_password(current_password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    # Update password
    new_password = request.get("new_password")
    user.hashed_password = get_password_hash(new_password)
    db.commit()   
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
async def forgot_password(request: ForgotPasswordRequest):
    from .models import User
    from .database import database
    
    query = User.__table__.select().where(User.__table__.c.email == request.email)
    user = await database.fetch_one(query)
    
    if not user:
        return {"detail": "If this email is registered, a reset link will be sent."}
    
    reset_token = jwt.encode(
        {"sub": user["email"], "exp": datetime.utcnow() + timedelta(minutes=15)}, 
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
async def reset_password(data: ResetPassword):
    from .models import User
    from .database import database
    
    try:
        payload = jwt.decode(data.token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
    except:
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    hashed_pwd = get_password_hash(data.new_password)
    
    query = User.__table__.update().where(User.__table__.c.email == email).values(
        hashed_password=hashed_pwd
    )
    await database.execute(query)
    
    return {"success": True, "detail": "Password has been reset successfully."}

from app.schemas import GenderCreate, GenderUpdate, GenderResponse
from app.models import GenderMaster


# Get all genders
from sqlalchemy.orm import Session
from app.database import get_db

@app.get("/api/genders", response_model=list[str])
def get_genders(
    is_active: bool = True,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    genders = db.query(GenderMaster).filter(
        GenderMaster.is_active == is_active
    ).order_by(GenderMaster.sort_order, GenderMaster.id).all()

    return [g.name for g in genders]

@app.get("/api/genders/details", response_model=list[GenderResponse])
def get_genders_details(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(GenderMaster)

    if is_active is not None:
        query = query.filter(GenderMaster.is_active == is_active)

    return query.order_by(GenderMaster.sort_order, GenderMaster.id).all()

@app.post("/api/genders", response_model=GenderResponse)
def create_gender(
    gender_data: GenderCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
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
    gender_data: GenderUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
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

# Get all salutations
@router.get("/salutations/", response_model=list[SalutationResponse])
def get_salutations(db: Session = Depends(get_db)):
    salutations = db.query(SalutationMaster).all()
    return [{"id": s.id, "name": s.name} for s in salutations]

@router.get("/salutations/", response_model=list[SalutationResponse])
def get_salutations(db: Session = Depends(get_db)):
    return db.query(SalutationMaster).all()  # return full objects, not dicts

# Get single salutation by ID (MISSING - ADD THIS)
@router.get("/salutations/{salutation_id}", response_model=SalutationResponse)
def get_salutation(
    salutation_id: int, 
    db: Session = Depends(get_db)
):
    salutation = db.query(SalutationMaster).filter(SalutationMaster.id == salutation_id).first()
    
    if not salutation:
        raise HTTPException(status_code=404, detail="Salutation not found")
    
    return {"id": salutation.id, "name": salutation.name}

# Create new salutation
@router.post("/salutations/", response_model=SalutationResponse)
def create_salutation(
    salutation: SalutationCreate, 
    db: Session = Depends(get_db)
):
    # Check if salutation already exists
    db_salutation = db.query(SalutationMaster).filter(
        SalutationMaster.name == salutation.name
    ).first()
    
    if db_salutation:
        raise HTTPException(status_code=400, detail="Salutation already exists")
    
    # Create new salutation
    new_salutation = SalutationMaster(name=salutation.name)
    db.add(new_salutation)
    db.commit()
    db.refresh(new_salutation)
    return new_salutation

# Update salutation (MISSING - ADD THIS)
@router.put("/salutations/{salutation_id}", response_model=SalutationResponse)
def update_salutation(
    salutation_id: int,
    salutation: SalutationCreate,
    db: Session = Depends(get_db)
):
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
    db: Session = Depends(get_db)
):
    salutation = db.query(SalutationMaster).filter(SalutationMaster.id == salutation_id).first()
    
    if not salutation:
        raise HTTPException(status_code=404, detail="Salutation not found")
    
    db.delete(salutation)
    db.commit()
    
    return {"message": f"Salutation '{salutation.name}' deleted successfully"}

# Include the router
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
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    from app.database import SessionLocal
    
    db = SessionLocal()
    try:
        sources = db.query(SourceMaster).filter(
            SourceMaster.is_active == is_active
        ).order_by(SourceMaster.sort_order).all()
        return [s.name for s in sources]
    finally:
        db.close()

# Get sources with details
@app.get("/api/sources/details", response_model=list[SourceResponse])
async def get_sources_details(
    is_active: Optional[bool] = None,
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    from app.database import SessionLocal
    
    db = SessionLocal()
    try:
        query = db.query(SourceMaster)
        if is_active is not None:
            query = query.filter(SourceMaster.is_active == is_active)
        return query.order_by(SourceMaster.sort_order).all()
    finally:
        db.close()

# Create new source
@app.post("/api/sources", response_model=SourceResponse)
async def create_source(
    source_data: SourceCreate,
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    from app.database import SessionLocal
    
    if current_user.get("role") not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    db = SessionLocal()
    try:
        existing = db.query(SourceMaster).filter(SourceMaster.name == source_data.name).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"Source '{source_data.name}' already exists")
        
        # Fixed: was db.func.max which is wrong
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
    finally:
        db.close()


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
@app.post("/api/companies", response_model=CompanyResponse)
def create_company(
    company_data: CompanyCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check if company with same name already exists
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
@app.get("/api/companies", response_model=list[CompanyResponse])
def get_all_companies(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    companies = db.query(Company).all()
    return companies


# Get a single Company by ID
@app.get("/api/companies/{company_id}", response_model=CompanyResponse)
def get_company(
    company_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    company = db.query(Company).filter(Company.id == company_id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    return company


# Update a Company
@app.put("/api/companies/{company_id}", response_model=CompanyResponse)
def update_company(
    company_id: str, 
    company_update: CompanyUpdate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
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
    if current_user.get("role") not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized to delete companies")

    db_company = db.query(Company).filter(Company.id == company_id).first()
    
    if not db_company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    company_name = db_company.company_name
    
    db.delete(db_company)
    db.commit()
    
    return {"message": f"Company '{company_name}' has been successfully deleted"}

# ==================== COUNTRY ENDPOINTS ====================

@app.get("/api/countries", response_model=list[CountryResponse])
def get_countries(db: Session = Depends(get_db)):
    return db.query(CountryMaster).order_by(CountryMaster.country_name).all()

@app.post("/api/countries", response_model=CountryResponse)
def create_country(country_data: CountryCreate, db: Session = Depends(get_db)):
    existing = db.query(CountryMaster).filter(CountryMaster.country_name == country_data.country_name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Country '{country_data.country_name}' already exists")
    
    new_country = CountryMaster(**country_data.model_dump())
    db.add(new_country)
    db.commit()
    db.refresh(new_country)
    return new_country

@app.put("/api/countries/{country_id}", response_model=CountryResponse)
def update_country(country_id: int, country_data: CountryUpdate, db: Session = Depends(get_db)):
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
def delete_country(country_id: int, db: Session = Depends(get_db)):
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

@app.get("/api/currencies", response_model=list[CurrencyResponse])
def get_currencies(db: Session = Depends(get_db)):
    return db.query(CurrencyMaster).order_by(CurrencyMaster.currency_name).all()

@app.post("/api/currencies", response_model=CurrencyResponse)
def create_currency(currency_data: CurrencyCreate, db: Session = Depends(get_db)):
    existing = db.query(CurrencyMaster).filter(CurrencyMaster.currency_name == currency_data.currency_name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Currency '{currency_data.currency_name}' already exists")
    
    new_currency = CurrencyMaster(**currency_data.model_dump())
    db.add(new_currency)
    db.commit()
    db.refresh(new_currency)
    return new_currency

@app.put("/api/currencies/{currency_id}", response_model=CurrencyResponse)
def update_currency(currency_id: int, currency_data: CurrencyUpdate, db: Session = Depends(get_db)):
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
def delete_currency(currency_id: int, db: Session = Depends(get_db)):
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

@app.get("/api/territories", response_model=list[TerritoryResponse])
def get_territories(db: Session = Depends(get_db)):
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

@app.get("/api/territories/{territory_id}", response_model=TerritoryResponse)
def get_territory(territory_id: int, db: Session = Depends(get_db)):
    t = db.query(Territory).filter(Territory.id == territory_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Territory not found")
    targets = db.query(TerritoryTarget).filter(TerritoryTarget.territory_id == territory_id).all()
    return {**t.__dict__, "targets": targets}

@app.post("/api/territories", response_model=TerritoryResponse)
def create_territory(
    data: TerritoryCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check for duplicate territory name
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
    
    # Return a dictionary that matches TerritoryResponse schema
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

@app.put("/api/territories/{territory_id}", response_model=TerritoryResponse)
def update_territory(
    territory_id: int,
    data: TerritoryUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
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
    segments = db.query(MarketSegment).filter(
        MarketSegment.is_active == is_active
    ).order_by(MarketSegment.sort_order).all()
    return [s.name for s in segments]

# Get market segments with full details (for admin management)
@app.get("/api/market-segments/details", response_model=list[MarketSegmentResponse])
async def get_market_segments_details(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(MarketSegment)
    if is_active is not None:
        query = query.filter(MarketSegment.is_active == is_active)
    return query.order_by(MarketSegment.sort_order).all()

# Create new market segment
@app.post("/api/market-segments", response_model=MarketSegmentResponse)
async def create_market_segment(
    segment_data: MarketSegmentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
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
@app.put("/api/market-segments/{segment_id}", response_model=MarketSegmentResponse)
async def update_market_segment(
    segment_id: int,
    segment_data: MarketSegmentUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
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
        
        
from pydantic import BaseModel
from typing import Optional, Dict, Any

class CustomFieldCreate(BaseModel):
    doctype: str
    section: str
    label: str
    fieldname: str
    fieldtype: str
    options: Optional[str] = None
    idx: int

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
def create_industry(industry: schemas.IndustryCreate, db: Session = Depends(get_db)):
    db_industry = db.query(models.Industry).filter(models.Industry.industry_name == industry.industry_name).first()
    if db_industry:
        raise HTTPException(status_code=400, detail="Industry name already exists")
    
    new_ind = models.Industry(industry_name=industry.industry_name)
    db.add(new_ind)
    db.commit()
    db.refresh(new_ind)
    return new_ind

@app.get("/api/industries", response_model=List[schemas.IndustryResponse])
def get_industries(db: Session = Depends(get_db)):
    return db.query(models.Industry).all()

@app.get("/api/industries/{industry_id}", response_model=schemas.IndustryResponse)
def get_industry(industry_id: int, db: Session = Depends(get_db)):
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    return db_industry

@app.put("/api/industries/{industry_id}", response_model=schemas.IndustryResponse)
def update_industry(industry_id: int, updated_industry: schemas.IndustryCreate, db: Session = Depends(get_db)):
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    
    db_industry.industry_name = updated_industry.industry_name
    db.commit()
    db.refresh(db_industry)
    return db_industry

@app.delete("/api/industries/{industry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_industry(industry_id: int, db: Session = Depends(get_db)):
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    
    db.delete(db_industry)
    db.commit()
    return None


from sqlalchemy.orm import Session
from typing import List
from . import models, schemas, database

@app.post("/api/campaigns", response_model=schemas.CampaignResponse, status_code=status.HTTP_201_CREATED)
def create_campaign(campaign: schemas.CampaignCreate, db: Session = Depends(database.get_db)):
    db_campaign = db.query(models.Campaign).filter(models.Campaign.campaign_name == campaign.campaign_name).first()
    if db_campaign:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Campaign name already exists")
    
    new_campaign = models.Campaign(**campaign.dict())
    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)
    return new_campaign

@app.get("/api/campaigns", response_model=List[schemas.CampaignResponse])
def get_all_campaigns(db: Session = Depends(database.get_db)):
    return db.query(models.Campaign).all()

@app.get("/api/campaigns/{id}", response_model=schemas.CampaignResponse)
def get_campaign(id: int, db: Session = Depends(database.get_db)):
    campaign = db.query(models.Campaign).filter(models.Campaign.id == id).first()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    return campaign

@app.put("/api/campaigns/{id}", response_model=schemas.CampaignResponse)
def update_campaign(id: int, campaign_update: schemas.CampaignCreate, db: Session = Depends(database.get_db)):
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
def delete_campaign(id: int, db: Session = Depends(database.get_db)):
    db_campaign = db.query(models.Campaign).filter(models.Campaign.id == id).first()
    if not db_campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    
    db.delete(db_campaign)
    db.commit()
    return None

from app.models import LeadTask
from app.schemas import LeadTaskCreate, LeadTaskResponse

# Get all tasks for a lead
@app.get("/leads/{lead_id}/tasks", response_model=list[LeadTaskResponse])
def get_lead_tasks(
    lead_id: str, 
    db: Session = Depends(get_db)
):
    # Simple query - no relationship needed
    tasks = db.query(LeadTask).filter(
        LeadTask.lead_id == lead_id
    ).order_by(LeadTask.created_at.desc()).all()
    
    return tasks

@app.post("/leads/{lead_id}/tasks", response_model=LeadTaskResponse)
def create_lead_task(
    lead_id: str,
    task_data: LeadTaskCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # Add this
):
    # Create task
    new_task = LeadTask(
        lead_id=lead_id,
        title=task_data.title,
        description=task_data.description,
        due_date=task_data.due_date,
        assigned_to=task_data.assigned_to,
        status=task_data.status or "Pending"
    )
    
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    
    # Log activity for task
    assigned_to_name = task_data.assigned_to if task_data.assigned_to else "themselves"
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="TASK",
        description=f"assigned {assigned_to_name} a task: {task_data.title}",
        user_email=current_user.get("email")
    )
    
    return new_task

# Update task status
@app.patch("/tasks/{task_id}/status")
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

# Delete task
@app.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db)
):
    task = db.query(LeadTask).filter(LeadTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    db.delete(task)
    db.commit()
    
    return {"success": True}

from app.models import LeadEvent
from app.schemas import LeadEventCreate, LeadEventUpdate, LeadEventResponse

# Get all events for a lead
@app.get("/leads/{lead_id}/events")
def get_lead_events(
    lead_id: str, 
    db: Session = Depends(get_db)
):
    # Verify lead exists
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    events = db.query(LeadEvent).filter(
        LeadEvent.lead_id == lead_id
    ).order_by(LeadEvent.date.desc()).all()
    
    # Manually convert to dict to avoid schema issues
    result = []
    for event in events:
        result.append({
            "id": event.id,
            "lead_id": event.lead_id,
            "category": event.category,
            "summary": event.summary,
            "description": event.description,
            "date": event.date.isoformat() if event.date else None,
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

@app.post("/leads/{lead_id}/events", response_model=LeadEventResponse)
def create_lead_event(
    lead_id: str,
    event_data: LeadEventCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Verify lead exists
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Convert date string to datetime
    event_datetime = None
    if event_data.date:
        try:
            date_str = event_data.date
            if 'T' in date_str:
                event_datetime = datetime.fromisoformat(date_str)
            else:
                event_datetime = datetime.strptime(date_str, "%Y-%m-%d %H:%M:%S")
        except Exception as e:
            print(f"Date parsing error: {e}")
            raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    
    # Handle attachments
    attachments_str = None
    if event_data.attachments:
        if isinstance(event_data.attachments, list):
            attachments_str = ",".join(event_data.attachments)
        elif isinstance(event_data.attachments, str):
            attachments_str = event_data.attachments
    
    # Create new event
    new_event = LeadEvent(
        lead_id=lead_id,
        category=event_data.category or "Event",
        summary=event_data.summary,
        description=event_data.description,
        date=event_datetime,
        assigned_to=event_data.assigned_to,
        attachments=attachments_str,
        is_public=event_data.is_public or False
    )
    
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    
    # Log activity for event
    assigned_to_name = event_data.assigned_to if event_data.assigned_to else "themselves"
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="EVENT",
        description=f"scheduled {assigned_to_name} for an event: {event_data.summary}",
        user_email=current_user.get("email")
    )
    
    return {
        "id": new_event.id,
        "lead_id": new_event.lead_id,
        "category": new_event.category,
        "summary": new_event.summary,
        "description": new_event.description,
        "date": new_event.date.isoformat() if new_event.date else None,
        "assigned_to": new_event.assigned_to,
        "attachments": new_event.attachments,
        "is_public": new_event.is_public,
        "created_at": new_event.created_at,
        "updated_at": new_event.updated_at
    }


# Update an event
@app.put("/events/{event_id}", response_model=LeadEventResponse)
def update_event(
    event_id: int,
    event_data: LeadEventUpdate,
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

@app.delete("/events/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db)
):
    print(f"Deleting event with ID: {event_id}")  # Debug log
    
    event = db.query(LeadEvent).filter(LeadEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    db.delete(event)
    db.commit()
    
    return {"success": True, "message": "Event deleted successfully"}


from app.models import LeadTask
from app.schemas import LeadTaskCreate, LeadTaskResponse

# Get all tasks for a lead
@app.get("/leads/{lead_id}/tasks", response_model=list[LeadTaskResponse])
def get_lead_tasks(
    lead_id: str, 
    db: Session = Depends(get_db)
):
    # Simple query - no relationship needed
    tasks = db.query(LeadTask).filter(
        LeadTask.lead_id == lead_id
    ).order_by(LeadTask.created_at.desc()).all()
    
    return tasks

# Create a new task
@app.post("/leads/{lead_id}/tasks", response_model=LeadTaskResponse)
def create_lead_task(
    lead_id: str,
    task_data: LeadTaskCreate,
    db: Session = Depends(get_db)
):
    # Just create and save - no relationship logic
    new_task = LeadTask(
        lead_id=lead_id,
        title=task_data.title,
        description=task_data.description,
        due_date=task_data.due_date,
        assigned_to=task_data.assigned_to,
        status=task_data.status or "Pending"
    )
    
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    
    return new_task

# Update task status
@app.patch("/tasks/{task_id}/status")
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

# Delete task
@app.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db)
):
    task = db.query(LeadTask).filter(LeadTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    db.delete(task)
    db.commit()
    
    return {"success": True}

from app.models import LeadEvent
from app.schemas import LeadEventCreate, LeadEventUpdate, LeadEventResponse

# Get all events for a lead
@app.get("/leads/{lead_id}/events")
def get_lead_events(
    lead_id: str, 
    db: Session = Depends(get_db)
):
    # Verify lead exists
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    events = db.query(LeadEvent).filter(
        LeadEvent.lead_id == lead_id
    ).order_by(LeadEvent.date.desc()).all()
    
    # Manually convert to dict to avoid schema issues
    result = []
    for event in events:
        result.append({
            "id": event.id,
            "lead_id": event.lead_id,
            "category": event.category,
            "summary": event.summary,
            "description": event.description,
            "date": event.date.isoformat() if event.date else None,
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

@app.post("/leads/{lead_id}/events", response_model=LeadEventResponse)
def create_lead_event(
    lead_id: str,
    event_data: LeadEventCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Verify lead exists
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Log the incoming data for debugging
    print(f"Creating event for lead {lead_id}: {event_data.dict()}")
    
    # Convert date string to datetime - handle the datetime-local format
    event_datetime = None
    if event_data.date:
        try:
            # Try to parse the date string
            date_str = event_data.date
            if 'T' in date_str:
                # Format from datetime-local input: "2026-04-15T16:36"
                event_datetime = datetime.fromisoformat(date_str)
            else:
                event_datetime = datetime.strptime(date_str, "%Y-%m-%d %H:%M:%S")
        except Exception as e:
            print(f"Date parsing error: {e}")
            raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    
    # Handle attachments
    attachments_str = None
    if event_data.attachments:
        if isinstance(event_data.attachments, list):
            attachments_str = ",".join(event_data.attachments)
        elif isinstance(event_data.attachments, str):
            attachments_str = event_data.attachments
    
    # Create new event
    new_event = LeadEvent(
        lead_id=lead_id,
        category=event_data.category or "Event",
        summary=event_data.summary,
        description=event_data.description,
        date=event_datetime,
        assigned_to=event_data.assigned_to,
        attachments=attachments_str,
        is_public=event_data.is_public or False
    )
    
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    
    # Return the response with proper date format
    return {
        "id": new_event.id,
        "lead_id": new_event.lead_id,
        "category": new_event.category,
        "summary": new_event.summary,
        "description": new_event.description,
        "date": new_event.date.isoformat() if new_event.date else None,
        "assigned_to": new_event.assigned_to,
        "attachments": new_event.attachments,
        "is_public": new_event.is_public,
        "created_at": new_event.created_at,
        "updated_at": new_event.updated_at
    }


# Update an event
@app.put("/events/{event_id}", response_model=LeadEventResponse)
def update_event(
    event_id: int,
    event_data: LeadEventUpdate,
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

@app.delete("/events/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db)
):
    print(f"Deleting event with ID: {event_id}")  # Debug log
    
    event = db.query(LeadEvent).filter(LeadEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    db.delete(event)
    db.commit()
    
    return {"success": True, "message": "Event deleted successfully"}



@app.get("/api/notes/{parent_type}/{parent_id}", response_model=List[NoteResponse])
async def get_notes(parent_type: str, parent_id: str):
    return [n for n in db_notes if n.parent_type == parent_type and n.parent_id == parent_id]

@app.post("/api/notes/{parent_type}/{parent_id}", response_model=NoteResponse)
async def create_note(
    parent_type: str,
    parent_id: str,
    note_in: NoteCreate,
    current_user: dict = Depends(get_current_user)
):
    new_note = NoteModel(
        content=note_in.content,
        parent_type=parent_type,
        parent_id=parent_id,
        user_email=current_user["email"] 
    )
    db_notes.append(new_note)
    return new_note

@app.put("/api/notes/{note_id}", response_model=NoteResponse)
async def update_note(note_id: UUID, note_in: NoteCreate):
    for n in db_notes:
        if n.id == note_id:
            n.content = note_in.content
            return n
    raise HTTPException(status_code=404, detail="Note not found")

@app.delete("/api/notes/{note_id}")
async def delete_note(note_id: UUID):
    global db_notes
    initial_len = len(db_notes)
    db_notes[:] = [n for n in db_notes if n.id != note_id]
    
    if len(db_notes) < initial_len:
        return {"status": "deleted"}
    raise HTTPException(status_code=404, detail="Note not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)