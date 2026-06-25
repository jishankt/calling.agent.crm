from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    try:
        conn.execute(text(f"ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS assigned_to VARCHAR(100)"))
        conn.commit()
        print(f"Added assigned_to to public.leads")
    except Exception as e:
        conn.rollback()
        print(f"Error: {e}")
