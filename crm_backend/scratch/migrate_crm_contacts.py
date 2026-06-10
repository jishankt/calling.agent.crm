import sys
import os
from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"

def run_migration():
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    with engine.connect() as conn:
        # Get all schemas starting with 'comp_'
        res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"))
        schemas = [row[0] for row in res]
        schemas.append("public") # Also check public schema
        
        print("Found schemas to migrate:", schemas)
        
        for sch in schemas:
            print(f"\nMigrating schema: {sch}")
            # Check if crm_contacts table exists in this schema
            table_exists = conn.execute(text(
                f"SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = '{sch}' AND table_name = 'crm_contacts')"
            )).scalar()
            
            if not table_exists:
                print(f"Table crm_contacts does not exist in schema {sch}. Skipping.")
                continue
                
            # Add address_id column if not exists
            try:
                conn.execute(text(f"ALTER TABLE {sch}.crm_contacts ADD COLUMN IF NOT EXISTS address_id VARCHAR"))
                print(f"Added address_id to {sch}.crm_contacts")
            except Exception as e:
                print(f"Error adding address_id to {sch}.crm_contacts: {e}")
                
            # Add supplier_id column if not exists
            try:
                conn.execute(text(f"ALTER TABLE {sch}.crm_contacts ADD COLUMN IF NOT EXISTS supplier_id INTEGER"))
                print(f"Added supplier_id to {sch}.crm_contacts")
            except Exception as e:
                print(f"Error adding supplier_id to {sch}.crm_contacts: {e}")
                
            # Let's commit/flush changes
            conn.execute(text("COMMIT"))
            
    print("\nMigration complete!")

if __name__ == "__main__":
    run_migration()
