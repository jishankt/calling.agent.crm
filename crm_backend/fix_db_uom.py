from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def main():
    db = SessionLocal()
    try:
        # Get all tenant schemas
        result = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' OR schema_name = 'public'"))
        schemas = [row[0] for row in result.fetchall()]
        
        for schema in schemas:
            print(f"Checking schema: {schema}")
            
            # item_master
            try:
                db.execute(text(f"ALTER TABLE {schema}.item_master ADD COLUMN IF NOT EXISTS is_liquid BOOLEAN DEFAULT FALSE;"))
                db.execute(text(f"ALTER TABLE {schema}.item_master ADD COLUMN IF NOT EXISTS density NUMERIC(15, 6) DEFAULT 1.0;"))
                db.commit()
            except Exception as e:
                print(f"  - item_master not updated: {e}")
                db.rollback()
                
            # uom_conversions
            try:
                db.execute(text(f"ALTER TABLE {schema}.uom_conversions ADD COLUMN IF NOT EXISTS is_density_dependent BOOLEAN DEFAULT FALSE;"))
                db.commit()
            except Exception as e:
                print(f"  - uom_conversions not updated: {e}")
                db.rollback()

        print("Done.")
    finally:
        db.close()

if __name__ == "__main__":
    main()
