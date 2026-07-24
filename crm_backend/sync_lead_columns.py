import sys
import os

# Add the crm_backend directory to the python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import engine
from sqlalchemy import text

def sync_leads():
    with engine.begin() as conn:
        res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"))
        schemas = [row[0] for row in res.fetchall()]
        
        for schema in schemas:
            print(f"Checking schema {schema}...")
            
            columns_to_check = [
                ("lead_category", "VARCHAR(50)"),
                ("disposition", "VARCHAR(50)"),
                ("date", "DATE"),
                ("next_follow_up", "DATE"),
                ("estimated_value", "FLOAT"),
                ("country_code", "VARCHAR(10) DEFAULT '+91'"),
                ("whatsapp_code", "VARCHAR(10) DEFAULT '+91'"),
                ("primary_contact_code", "VARCHAR(10) DEFAULT '+91'"),
                ("primary_contact_number", "VARCHAR(20)")
            ]
            
            for col_name, col_type in columns_to_check:
                col_exists = conn.execute(text(f"""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = '{schema}' AND table_name = 'leads' AND column_name = '{col_name}'
                    )
                """)).scalar()
                
                if not col_exists:
                    try:
                        conn.execute(text(f"ALTER TABLE {schema}.leads ADD COLUMN {col_name} {col_type}"))
                        print(f"  [OK] Added {col_name} to {schema}.leads")
                    except Exception as e:
                        print(f"  [ERROR] Could not add {col_name} to {schema}.leads: {e}")
                else:
                    print(f"  [SKIP] {col_name} already exists in {schema}.leads")

if __name__ == "__main__":
    sync_leads()
    print("Done!")