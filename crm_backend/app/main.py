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
from .schemas import ForgotPasswordRequest, LeadCreate, LeadResponse, ResetPassword, UserCreate, OpportunityCreate, OpportunityResponse, UserUpdate
from typing import Annotated
from fastapi.middleware.cors import CORSMiddleware
from .auth import get_current_user 
import databases
from .models import User
from typing import Optional, Annotated
import json
from sqlalchemy import func

ADMIN_ROLES = ["admin", "super_admin", "System Admin", "Administrator"]
DATABASE_URL = "sqlite:///./sql_app.db"

database = databases.Database(DATABASE_URL)

import hashlib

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
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    from .models import User
    from .database import database
    from datetime import datetime, timezone, timedelta
    import jwt

    if form_data.username == "admin" and form_data.password == "admin123":
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        to_encode = {
            "sub": "admin", 
            "role": "super_admin", 
            "user_id": 0,  
            "exp": expire
        }
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        return {"access_token": encoded_jwt, "token_type": "bearer"}

    query = User.__table__.select().where(User.__table__.c.email == form_data.username)
    user = await database.fetch_one(query)

    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {
        "sub": user["email"], 
        "role": user["role"],
        "user_id": user["id"],
        "exp": expire
    }
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}


# --- LEADS ---

from app import schemas 

@app.post("/leads/", response_model=schemas.LeadResponse)
async def create_lead(
    lead_data: schemas.LeadCreate, 
    db: Session = Depends(get_db)
):
    new_lead = models.Lead(**lead_data.dict())

    if lead_data.first_name:
        last_name = lead_data.last_name if lead_data.last_name else ""
        new_lead.full_name = f"{lead_data.first_name} {last_name}".strip()

    db.add(new_lead)
    db.commit()
    db.refresh(new_lead)
    return new_lead


@app.get("/leads", response_model=list[schemas.LeadResponse])
async def get_leads(db: Session = Depends(get_db)):
    return db.query(models.Lead).all()

from datetime import datetime

@app.put("/leads/{lead_id}/contacted")
async def update_contacted_time(lead_id: str, db: Session = Depends(get_db)):
    
    db_lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    
    if not db_lead:
        return {"error": "Lead not found"}

    db_lead.last_contacted_at = datetime.now()
    
    db.commit()
    db.refresh(db_lead)
    
    return {"message": "Contact time updated", "last_contacted_at": db_lead.last_contacted_at}

# PUT

@app.put("/leads/{lead_id}", response_model=schemas.LeadResponse)
async def update_lead(
    lead_id: str, 
    lead_update: schemas.LeadCreate, 
    db: Session = Depends(get_db)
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
    return db_lead


# DELETE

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
    from .database import database
    
    # The token already contains user info, return it directly
    return {
        "success": True, 
        "user": {
            "id": current_user.get("user_id"),
            "email": current_user.get("sub"),
            "role": current_user.get("role"),
            "first_name": current_user.get("first_name", ""),
            "last_name": current_user.get("last_name", ""),
        }
    }

@app.post("/api/create-user")
async def create_user(
    user_data: UserCreate,
    current_user: Annotated[dict, Depends(get_current_user)]
):
    current_role = current_user.get("role")

    if current_role not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized")

    if user_data.role == "admin" and current_role != "super_admin":
        raise HTTPException(status_code=403, detail="Only Super Admin can create Admin accounts")

    query = User.__table__.select().where(User.__table__.c.email == user_data.email)
    existing_user = await database.fetch_one(query)
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = get_password_hash(user_data.password)

    base_fields = set(UserCreate.model_fields.keys())
    all_data = user_data.model_dump()
    custom_fields_data = {k: v for k, v in all_data.items() if k not in base_fields}

    insert_query = User.__table__.insert().values(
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
    uid = await database.execute(insert_query)
    try:
        from utils.audit import log_activity
        await log_activity(
            module="Users",
            record_id=uid,
            action="CREATE",
            user_id=current_user["user_id"],
            details={"email": user_data.email, "role": user_data.role}
        )
    except Exception:
        pass 
    return {"success": True, "detail": "User created successfully!", "id": uid}

@app.get("/api/users/")
async def get_all_users(
    skip: int = 0,
    limit: int = 20,
    search: str = "",
    period: str = "all",
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    exclude_admins: bool = False,
    current_user: dict = Depends(get_current_user)
):
    query = """
        SELECT 
            u.id, u.email, u.first_name, u.middle_name, u.last_name, 
            u.role, u.designation, u.is_recording, u.language, 
            u.timezone, u.gender, u.phone, u.mobile, u.birth_date, 
            u.location, u.employee_type, u.custom_fields
        FROM users u
        WHERE 1=1
    """
    params = {}
    
    if exclude_admins:
        query += " AND u.role NOT IN ('admin', 'super_admin', 'System Admin', 'Administrator')"
    
    if search:
        query += " AND (u.email LIKE :search OR u.first_name LIKE :search OR u.last_name LIKE :search)"
        params["search"] = f"%{search}%"

    # Pagination logic
    count_query = f"SELECT COUNT(*) FROM users u WHERE 1=1"
    if search:
        count_query += " AND (u.email LIKE :search OR u.first_name LIKE :search OR u.last_name LIKE :search)"
    
    total = await database.fetch_val(count_query, params) or 0

    query += " ORDER BY u.id DESC LIMIT :limit OFFSET :offset"
    params["limit"] = limit
    params["offset"] = skip

    rows = await database.fetch_all(query, params)
    
    users_list = []
    for row in rows:
        fn = (row["first_name"] or "").strip()
        ln = (row["last_name"] or "").strip()
        full_name = f"{fn} {ln}".strip().title()
        
        user_dict = {
            "id": row["id"],
            "email": row["email"],
            "first_name": row["first_name"],
            "middle_name": row["middle_name"],
            "last_name": row["last_name"],
            "full_name": full_name,
            "role": row["role"],
            "designation": row["designation"],
            "mobile": row["mobile"],
            "phone": row["phone"],
            "gender": row["gender"],
            "birth_date": str(row["birth_date"]) if row["birth_date"] else None,
            "location": row["location"],
            "language": row["language"],
            "timezone": row["timezone"],
            "employee_type": row["employee_type"],
            "is_recording": row["is_recording"],
        }

        custom_data = row["custom_fields"]
        
        if custom_data:
            try:
                if isinstance(custom_data, str):
                    custom_dict = json.loads(custom_data)
                else:
                    custom_dict = custom_data
                
                if isinstance(custom_dict, dict):
                    user_dict.update(custom_dict)
            except Exception as e:
                print(f"Error parsing custom_fields: {e}")

        users_list.append(user_dict)

    return {"success": True, "users": users_list, "total": total}




@app.put("/api/users/{user_id}")
async def update_user_details(
    user_id: int, 
    data: UserUpdate, 
    current_user: Annotated[dict, Depends(get_current_user)]
):
    if current_user["role"] not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    existing_user = await database.fetch_one(User.__table__.select().where(User.__table__.c.id == user_id))
    if not existing_user:
        raise HTTPException(status_code=404, detail="User not found")

    update_data = {}
    if data.firstName is not None: update_data["first_name"] = data.firstName
    if data.lastName is not None: update_data["last_name"] = data.lastName
    if data.middleName is not None: update_data["middle_name"] = data.middleName  # ADD THIS
    if data.email is not None:
        dup_query = User.__table__.select().where(
            (User.__table__.c.email == data.email) & (User.__table__.c.id != user_id)
        )
        dup = await database.fetch_one(dup_query)
        if dup:
            raise HTTPException(status_code=400, detail="Email already registered")
        update_data["email"] = data.email
    
    if data.mobile is not None: update_data["mobile"] = data.mobile
    if data.location is not None: update_data["location"] = data.location
    if data.designation is not None: update_data["designation"] = data.designation
    if data.role is not None: update_data["role"] = data.role
    if data.employee_type is not None: update_data["employee_type"] = data.employee_type
    if data.gender is not None: update_data["gender"] = data.gender
    if data.language is not None: update_data["language"] = data.language      # ADD THIS
    if data.timezone is not None: update_data["timezone"] = data.timezone      # ADD THIS
    
    # Date handling
    if data.birth_date is not None:
        try:
            from datetime import datetime
            update_data["birth_date"] = datetime.strptime(data.birth_date, "%Y-%m-%d").date()
        except:
            pass

    # Extra fields collection
    base_fields = set(UserUpdate.model_fields.keys())
    all_data = data.model_dump()
    custom_fields_data = {k: v for k, v in all_data.items() if k not in base_fields}
    if custom_fields_data:
        update_data["custom_fields"] = custom_fields_data

    if not update_data:
        return {"success": True, "detail": "No changes"}

    # Final Update Execution
    await database.execute(User.__table__.update().where(User.__table__.c.id == user_id).values(**update_data))
    
    # Log activity
    try:
        from utils.audit import log_activity
        await log_activity(
            module="Users",
            record_id=user_id,
            action="UPDATE",
            user_id=current_user["user_id"],
            details=update_data
        )
    except:
        pass

    return {"success": True, "detail": "User updated successfully"}


@app.delete("/api/users/{user_id}")
async def delete_user(user_id: int, current_user: dict = Depends(get_current_user)):
    from .models import role_permissions, User
    from .database import database

    
    perm_query = role_permissions.select().where(
        (role_permissions.c.user_id == current_user["user_id"]) & 
        (role_permissions.c.module_name == "Users")
    )
    perm = await database.fetch_one(perm_query)

    if not (perm and perm.can_delete) and current_user["role"] not in ADMIN_ROLES:
        raise HTTPException(status_code=403, detail="Not authorized to delete users")

    user_to_delete = await database.fetch_one(User.__table__.select().where(User.__table__.c.id == user_id))
    if not user_to_delete:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user_to_delete["role"] == "super_admin":
        raise HTTPException(status_code=400, detail="Cannot delete super admin")
    
    if user_to_delete["email"] == current_user["email"]:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")

    try:
        from .models import Profile
        await database.execute(Profile.__table__.delete().where(Profile.__table__.c.user_id == user_id))
    except:
        pass 

    await database.execute(User.__table__.delete().where(User.__table__.c.id == user_id))
    
    try:
        from utils.audit import log_activity
        await log_activity(
            module="Users",
            record_id=user_id,
            action="DELETE",
            user_id=current_user["user_id"],
            details={"email": user_to_delete["email"]}
        )
    except:
        pass

    return {"success": True, "detail": "User deleted"}

@app.get("/api/users/{user_id}")
async def get_user_by_id(
    user_id: int, 
    current_user: dict = Depends(get_current_user)
):
    from .database import database
    
    query = """
        SELECT 
            u.*
        FROM users u
        WHERE u.id = :user_id
    """
    
    row = await database.fetch_one(query, {"user_id": user_id})
    
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    
    fn = (row["first_name"] or "").strip()
    ln = (row["last_name"] or "").strip()
    full_name = f"{fn} {ln}".strip().title()
    
    user_dict = {
        "id": row["id"],
        "email": row["email"],
        "first_name": row["first_name"],
        "middle_name": row["middle_name"],
        "last_name": row["last_name"],
        "full_name": full_name,
        "role": row["role"],
        "designation": row["designation"],
        "mobile": row["mobile"],
        "phone": row["phone"],
        "gender": row["gender"],
        "birth_date": str(row["birth_date"]) if row["birth_date"] else None,
        "location": row["location"],
        "language": row["language"],
        "timezone": row["timezone"],
        "employee_type": row["employee_type"],
        "is_recording": row["is_recording"],
    }

    custom_data = row["custom_fields"]
    if custom_data:
        try:
            if isinstance(custom_data, str):
                custom_dict = json.loads(custom_data)
            else:
                custom_dict = custom_data
            
            if isinstance(custom_dict, dict):
                user_dict.update(custom_dict)
        except Exception:
            pass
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

