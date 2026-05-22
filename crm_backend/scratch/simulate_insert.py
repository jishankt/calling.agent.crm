from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.models import CustomField

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, expire_on_commit=False, bind=engine)

# Simulating get_db logic for company "Kyle" (creator ID 42, schema comp_42)
db = SessionLocal()
schema_name = "comp_42"
db.info["schema_name"] = schema_name

# Setup search path on session begin
from sqlalchemy import event
from sqlalchemy.orm import Session
@event.listens_for(Session, "after_begin")
def set_search_path_on_begin(session, transaction, connection):
    schema_name = session.info.get("schema_name", "public")
    connection.execute(text(f"SET search_path TO {schema_name}, public"))

try:
    # Let's perform an insert
    print("Inserting custom field into simulated session...")
    new_field = CustomField(
        doctype="Lead",
        section="Additional Information",
        label="Simulated Field",
        fieldname="simulated_field",
        fieldtype="Data",
        options=None,
        idx=99
    )
    db.add(new_field)
    db.commit()
    print("Commit successful!")
    
    # Query to see where it is
    with engine.connect() as conn:
        print("\nChecking public.custom_fields:")
        public_res = conn.execute(text("SELECT COUNT(*) FROM public.custom_fields WHERE fieldname='simulated_field'")).scalar()
        print(f"Found in public: {public_res}")
        
        print("Checking comp_42.custom_fields:")
        comp_res = conn.execute(text("SELECT COUNT(*) FROM comp_42.custom_fields WHERE fieldname='simulated_field'")).scalar()
        print(f"Found in comp_42: {comp_res}")
        
        # Clean up
        conn.execute(text("DELETE FROM public.custom_fields WHERE fieldname='simulated_field'"))
        conn.execute(text("DELETE FROM comp_42.custom_fields WHERE fieldname='simulated_field'"))
        conn.commit()
        print("Cleanup completed.")
        
except Exception as e:
    print(f"Error occurred: {e}")
    db.rollback()
finally:
    db.close()
