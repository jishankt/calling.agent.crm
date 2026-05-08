from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from databases import Database
from fastapi import Request
from jose import jwt
import re

# PostgreSQL database URL
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
database = Database(SQLALCHEMY_DATABASE_URL)

SECRET_KEY = "your-secret-key-keep-it-hidden"
ALGORITHM = "HS256"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Cache for tenant database engines to optimize performance
tenant_engines = {}

def get_tenant_db_url(db_name: str) -> str:
    # Use same postgres credentials but point to the tenant database
    return f"postgresql://postgres:1234@localhost:5432/{db_name}"

# Dependency to get DB session (routes dynamically to tenant database if company is present in JWT)
def get_db(request: Request = None):
    db_name = "KyleCrm" # default master database
    
    if request:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            try:
                # Decode token without verification to extract company_name
                payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], options={"verify_signature": False})
                company_name = payload.get("company_name")
                user_role = payload.get("role")
                
                # If the user is a super_admin, they can view any company by passing X-Company-Name header
                if user_role == "super_admin":
                    override_company = request.headers.get("X-Company-Name")
                    if override_company:
                        company_name = override_company
                
                if company_name:
                    # Slugify company name safely for postgres database names
                    cleaned = re.sub(r'[^a-zA-Z0-9_]', '_', company_name.lower())
                    cleaned = re.sub(r'_+', '_', cleaned).strip('_')
                    if cleaned:
                        db_name = f"kylecrm_{cleaned}"
            except Exception as e:
                print(f"Error parsing token in get_db: {e}")
                
    # Route dynamically
    if db_name == "KyleCrm":
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()
    else:
        if db_name not in tenant_engines:
            tenant_url = get_tenant_db_url(db_name)
            tenant_engines[db_name] = create_engine(tenant_url)
        
        TenantSession = sessionmaker(autocommit=False, autoflush=False, bind=tenant_engines[db_name])
        db = TenantSession()
        try:
            yield db
        finally:
            db.close()
                          