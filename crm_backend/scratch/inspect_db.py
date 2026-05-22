import sys
import os
from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(DATABASE_URL)

def inspect():
    with engine.connect() as conn:
        schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata")).all()
        schemas = [s[0] for s in schemas if s[0] == "public" or s[0].startswith("comp_")]
        print(f"Found schemas: {schemas}")
        
        for schema in schemas:
            print(f"\nSchema: {schema}")
            # check if users table exists
            table_exists = conn.execute(text(f"""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = :schema AND table_name = 'users'
                )
            """), {"schema": schema}).scalar()
            print(f"  users table exists: {table_exists}")
            if table_exists:
                cols = conn.execute(text(f"""
                    SELECT column_name, data_type 
                    FROM information_schema.columns 
                    WHERE table_schema = :schema AND table_name = 'users'
                    ORDER BY column_name
                """), {"schema": schema}).all()
                print("  Columns:")
                for col in cols:
                    print(f"    - {col[0]}: {col[1]}")

if __name__ == "__main__":
    inspect()
