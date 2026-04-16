from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from datetime import datetime, timedelta
from jose import jwt
from passlib.context import CryptContext
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.database import engine, get_db
from app import models
from .schemas import LeadCreate, LeadResponse
from fastapi.middleware.cors import CORSMiddleware


models.Base.metadata.create_all(bind=engine)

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
    # In a real app, you'd fetch this user from a database
    admin_user = {"username": "admin", "password_hash": get_password_hash("admin123")}
    
    if form_data.username != admin_user["username"] or not verify_password(form_data.password, admin_user["password_hash"]):
        raise HTTPException(status_code=400, detail="Incorrect username or password")

    # Create JWT Token
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {"sub": admin_user["username"], "exp": expire}
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}

@app.get("/admin-dashboard")
async def admin_only_route(token: str = Depends(oauth2_scheme)):
    # This route is protected. It only works if a valid token is provided.
    return {"message": "Welcome to the Superuser Dashboard!"}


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
    db.delete(db_opp)
    db.commit()
    
    return {"message": f"Opportunity '{opp_title}' has been successfully deleted"}