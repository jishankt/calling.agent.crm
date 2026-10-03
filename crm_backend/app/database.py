from contextvars import ContextVar
from sqlalchemy import create_engine, text, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from databases import Database
from fastapi import Request
from jose import jwt
import re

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

@event.listens_for(SessionLocal, "after_begin")
def set_search_path(session, transaction, connection):
    schema = getattr(session, "active_schema", "public")
    connection.execute(text(f'SET search_path TO "{schema}", public'))

Base = declarative_base()

def create_all_tables_in_all_schemas():
    from app import models
    with engine.begin() as conn:
        res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"))
        schema_names = [row[0] for row in res.fetchall()]
        for schema in schema_names:
            # SET search_path is not enough for SQLAlchemy's create_all to know the schema
            conn.execute(text(f"SET search_path TO {schema}"))
            
            # We must use schema_translate_map so MetaData knows to create tables in 'schema'
            # (Assuming Base models have no explicit schema defined, so they map to None)
            connection_with_schema = conn.execution_options(schema_translate_map={None: schema})
            models.Base.metadata.create_all(bind=connection_with_schema)
            
            # Ensure Google OAuth columns exist in users table safely
            alter_queries = [
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub VARCHAR",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS gcal_email VARCHAR",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_refresh_token TEXT",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_access_token TEXT",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_token_expiry TIMESTAMP WITH TIME ZONE"
            ]
            for query in alter_queries:
                try:
                    conn.execute(text(query))
                except Exception as ex:
                    print(f"[Database Schema Migration Warning] {query}: {ex}")
            
def get_db(request: Request = None):
    db = SessionLocal()
    db.active_schema = "public"
    try:
        db.execute(text("SET search_path TO public"))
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
                    
                    if not schema_name and company_name:
                        db.execute(text("SET search_path TO public"))
                        creator = db.execute(
                            text("SELECT owner_id FROM companies WHERE company_name = :company_name ORDER BY created_at ASC LIMIT 1"),
                            {"company_name": company_name}
                        ).first()
                        
                        if creator and creator[0]:
                            schema_name = f"comp_{creator[0]}"
                        elif user_id:
                            schema_name = f"comp_{user_id}"
                    
                    # 3. Fallback to f"comp_{user_id}" if still not resolved
                    if not schema_name and user_id:
                        schema_name = f"comp_{user_id}"
                        
                    # 4. Entity-based schema scanning (UUID check)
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
                                    # Check in leads, opportunities, companies
                                    if db.execute(text("SELECT 1 FROM leads WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar():
                                        schema_name = sch; break
                                    if db.execute(text("SELECT 1 FROM opportunities WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar():
                                        schema_name = sch; break
                                    if db.execute(text("SELECT 1 FROM companies WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar():
                                        schema_name = sch; break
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
                            schema_name = f"comp_{user_id}" if user_id else "public"
                            
                    # 5. Fallback to user's own schema or public (Never pick an arbitrary tenant schema)
                    if not schema_name:
                        schema_name = f"comp_{user_id}" if user_id else "public"
                        
                    # Final validation that fallback schema exists
                    db.execute(text("SET search_path TO public"))
                    exists = db.execute(
                        text("SELECT 1 FROM information_schema.schemata WHERE schema_name = :schema"),
                        {"schema": schema_name}
                    ).scalar()
                    if not exists:
                        schema_name = "public"
                            
                    if schema_name:
                        db.active_schema = schema_name
                        db.execute(text(f"SET search_path TO {schema_name}, public"))
                    else:
                        db.active_schema = "public"
                        db.execute(text("SET search_path TO public"))
                        
                except Exception as e:
                    try:
                        db.active_schema = "public"
                        db.execute(text("SET search_path TO public"))
                    except:
                        pass
        yield db
        
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()