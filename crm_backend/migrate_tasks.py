from app.database import engine
from sqlalchemy import text

print("Adding attachments column to lead_tasks...")
try:
    with engine.connect() as conn:
        conn.execute(text('ALTER TABLE lead_tasks ADD COLUMN IF NOT EXISTS attachments TEXT'))
        conn.commit()
    print("Success.")
except Exception as e:
    print(f"Error or already exists: {e}")
