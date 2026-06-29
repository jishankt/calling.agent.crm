import sys
import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import SQLALCHEMY_DATABASE_URL
from app.models import Base

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def clear_db():
    db = SessionLocal()
    try:
        # Get all comp_ schemas
        schemas = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
        for schema in schemas:
            print(f"Dropping schema {schema[0]} cascade...")
            db.execute(text(f"DROP SCHEMA IF EXISTS {schema[0]} CASCADE"))
        
        # Drop public schema cascade and recreate
        print("Dropping public schema cascade...")
        db.execute(text("DROP SCHEMA IF EXISTS public CASCADE"))
        print("Recreating public schema...")
        db.execute(text("CREATE SCHEMA public"))
        db.execute(text("GRANT ALL ON SCHEMA public TO postgres"))
        db.execute(text("GRANT ALL ON SCHEMA public TO public"))
        db.commit()
        
        # Recreate all tables
        print("Recreating all tables in public schema...")
        Base.metadata.create_all(bind=engine)
        
        print("Database cleared and recreated successfully!")
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    clear_db()
