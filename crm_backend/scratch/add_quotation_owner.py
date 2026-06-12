from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
import sys

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def upgrade_database():
    db = SessionLocal()
    try:
        # Get all tenant schemas + public
        schemas_res = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' OR schema_name = 'public'")).all()
        
        for row in schemas_res:
            schema_name = row[0]
            print(f"Checking schema: {schema_name}")
            
            # Check if quotations table exists
            table_exists = db.execute(
                text("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = :schema AND table_name = 'quotations')"),
                {"schema": schema_name}
            ).scalar()
            
            if table_exists:
                # Check if quotation_owner column exists
                column_exists = db.execute(
                    text("SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_schema = :schema AND table_name = 'quotations' AND column_name = 'quotation_owner')"),
                    {"schema": schema_name}
                ).scalar()
                
                if not column_exists:
                    print(f"  -> Adding quotation_owner to {schema_name}.quotations")
                    db.execute(text(f"ALTER TABLE {schema_name}.quotations ADD COLUMN quotation_owner VARCHAR"))
                    db.execute(text(f"CREATE INDEX ix_{schema_name}_quotations_quotation_owner ON {schema_name}.quotations (quotation_owner)"))
                    db.commit()
                else:
                    print(f"  -> quotation_owner already exists in {schema_name}.quotations")
            else:
                print(f"  -> quotations table does not exist in {schema_name}")
                
        print("Database migration complete.")
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    upgrade_database()
