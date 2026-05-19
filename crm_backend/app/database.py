import re
from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from databases import Database
from fastapi import Request
from jose import jwt

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
database = Database(SQLALCHEMY_DATABASE_URL)

SECRET_KEY = "your-secret-key-keep-it-hidden"
ALGORITHM = "HS256"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    pool_size=10, 
    max_overflow=20
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, expire_on_commit=False, bind=engine)

Base = declarative_base()

def get_db(request: Request = None):
    db = SessionLocal()
    try:
        if request:
            schema_override = request.query_params.get("company_schema") 
            
            auth_header = request.headers.get("Authorization")
            if auth_header and auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
                try:
                    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], options={"verify_signature": False})
                    user_id = payload.get("user_id")
                    role = payload.get("role")
                    company_name = payload.get("company_name")
                    
                    schema_name = None
                    
                    # 1. If role is super_admin and company_schema override is provided
                    if role == "super_admin" and schema_override:
                        schema_name = schema_override
                    
                    # 2. Try to find schema by company_name if present in the token
                    if not schema_name and company_name:
                        db.execute(text("SET search_path TO public"))
                        creator = db.execute(
                            text("SELECT id FROM users WHERE company_name = :company_name ORDER BY id ASC LIMIT 1"),
                            {"company_name": company_name}
                        ).first()
                        if creator:
                            schema_name = f"comp_{creator[0]}"
                    
                    # 3. Fallback to f"comp_{user_id}" if still not resolved
                    if not schema_name and user_id:
                        schema_name = f"comp_{user_id}"
                        
                    # 4. If we have a UUID in the path and we are super_admin or schema not resolved yet,
                    # scan schemas to locate the entity (Lead, Opportunity, Company, etc.)
                    if not schema_name or role == "super_admin":
                        uuid_match = re.search(r"[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}", request.url.path)
                        if uuid_match:
                            entity_id = uuid_match.group(0)
                            db.execute(text("SET search_path TO public"))
                            schemas_res = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).all()
                            for row in schemas_res:
                                sch = row[0]
                                try:
                                    db.execute(text(f"SET search_path TO {sch}, public"))
                                    # Check in leads
                                    lead_exists = db.execute(text("SELECT 1 FROM leads WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar()
                                    if lead_exists:
                                        schema_name = sch
                                        break
                                    # Check in opportunities
                                    opp_exists = db.execute(text("SELECT 1 FROM opportunities WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar()
                                    if opp_exists:
                                        schema_name = sch
                                        break
                                    # Check in companies
                                    comp_exists = db.execute(text("SELECT 1 FROM companies WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar()
                                    if comp_exists:
                                        schema_name = sch
                                        break
                                except Exception:
                                    db.rollback()
                    
                    # Validate that schema_name actually exists in the database
                    if schema_name:
                        db.execute(text("SET search_path TO public"))
                        exists = db.execute(
                            text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :schema"),
                            {"schema": schema_name}
                        ).scalar()
                        if not exists:
                            schema_name = None
                            
                    # 5. Ultimate fallback if schema_name is still not resolved or invalid:
                    # use the first comp_% schema that exists to prevent relation does not exist errors
                    if not schema_name:
                        db.execute(text("SET search_path TO public"))
                        first_schema = db.execute(
                            text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' LIMIT 1")
                        ).scalar()
                        if first_schema:
                            schema_name = first_schema
                            
                    if schema_name:
                        db.execute(text(f"SET search_path TO {schema_name}, public"))
                    else:
                        db.execute(text("SET search_path TO public"))
                        
                except Exception as e:
                    try:
                        db.execute(text("SET search_path TO public"))
                    except:
                        pass
        yield db
    finally:
        db.close()