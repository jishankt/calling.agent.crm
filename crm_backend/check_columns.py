from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    result = conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name='suppliers' ORDER BY ordinal_position"))
    cols = [r[0] for r in result]
    print("Existing columns in suppliers table:")
    for c in cols:
        print(f"  - {c}")
    
    # Check if supplier_code exists
    if 'supplier_code' in cols:
        print("\nsupplier_code EXISTS")
    else:
        print("\nsupplier_code MISSING - adding it now...")
        conn.execute(text("ALTER TABLE suppliers ADD COLUMN supplier_code VARCHAR(255) UNIQUE"))
        conn.commit()
        print("supplier_code added successfully!")
