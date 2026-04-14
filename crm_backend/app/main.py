from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from datetime import datetime, timedelta
from jose import jwt
from passlib.context import CryptContext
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