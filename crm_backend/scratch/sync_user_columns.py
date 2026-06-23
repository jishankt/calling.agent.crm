import sys
import os

# Add the crm_backend directory to the python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine
from sqlalchemy import text

def sync_users():
    with engine.begin() as conn:
        res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"))
        schemas = [row[0] for row in res.fetchall()]
        
        for schema in schemas:
            print(f"Checking schema {schema}...")
            
            columns_to_check = [
                ("trial_ends_at", "TIMESTAMP WITH TIME ZONE")
            ]
            
            for col_name, col_type in columns_to_check:
                col_exists = conn.execute(text(f"""
                    SELECT EXISTS (
                        SELECT FROM information_schema.columns 
                        WHERE table_schema = '{schema}' AND table_name = 'users' AND column_name = '{col_name}'
                    )
                """)).scalar()
                
                if not col_exists:
                    try:
                        conn.execute(text(f"ALTER TABLE {schema}.users ADD COLUMN {col_name} {col_type}"))
                        print(f"  [OK] Added {col_name} to {schema}.users")
                    except Exception as e:
                        print(f"  [ERROR] Could not add {col_name} to {schema}.users: {e}")
                else:
                    print(f"  [SKIP] {col_name} already exists in {schema}.users")

if __name__ == "__main__":
    sync_users()
    print("Done!")
