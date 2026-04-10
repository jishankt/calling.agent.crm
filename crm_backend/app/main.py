from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from datetime import datetime, timedelta
from jose import jwt
from passlib.context import CryptContext

# Configuration
SECRET_KEY = "your-secret-key-keep-it-hidden"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Password Hashing Logic
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

app = FastAPI()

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