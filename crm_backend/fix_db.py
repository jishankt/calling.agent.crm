from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
import os

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def main():
    db = SessionLocal()
    try:
        result = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' OR schema_name = 'public'"))
        schemas = [row[0] for row in result.fetchall()]
        
        columns_to_add = [
            "rate FLOAT DEFAULT 0.0"
        ]
        
        for schema in schemas:
            print(f"Checking schema: {schema}")
            try:
                for col in columns_to_add:
                    query = text(f"ALTER TABLE {schema}.estimation_quotation_details ADD COLUMN IF NOT EXISTS {col};")
                    db.execute(query)
                print(f"Added missing columns to {schema}.estimation_quotation_details")
            except Exception as e:
                print(f"Error on {schema}: {e}")
                db.rollback()
                continue
        
        db.commit()
        print("Done.")
    finally:
        db.close()

if __name__ == "__main__":
    main()
