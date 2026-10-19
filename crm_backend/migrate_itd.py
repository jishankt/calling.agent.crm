import sys
sys.path.insert(0, ".")
from app.database import SessionLocal, engine
from sqlalchemy import text

def migrate_itd():
    schemas = ['public', 'comp_1', 'comp_2', 'comp_3', 'comp_4']
    with engine.connect() as conn:
        for sc in schemas:
            print(f"Migrating item_table_details in {sc}...")
            conn.execute(text(f"""
                ALTER TABLE {sc}.item_table_details 
                ADD COLUMN IF NOT EXISTS batch_no VARCHAR(140),
                ADD COLUMN IF NOT EXISTS serial_no TEXT,
                ADD COLUMN IF NOT EXISTS serial_and_batch_bundle VARCHAR(140),
                ADD COLUMN IF NOT EXISTS manufacturing_date DATE,
                ADD COLUMN IF NOT EXISTS expiry_date DATE;
            """))
            conn.commit()
    print("Migration complete!")

if __name__ == "__main__":
    migrate_itd()
