import sys
import os
sys.path.append(os.getcwd())

from app.database import engine
from sqlalchemy import text

with engine.begin() as conn:
    # Get all schemas
    schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata")).fetchall()
    for sch in schemas:
        schema_name = sch[0]
        # check if quotations table exists in this schema
        exists = conn.execute(
            text("SELECT 1 FROM information_schema.tables WHERE table_schema = :schema AND table_name = 'quotations'"),
            {"schema": schema_name}
        ).scalar()
        if exists:
            print(f"Adding columns to {schema_name}.quotations")
            try:
                conn.execute(text(f"ALTER TABLE {schema_name}.quotations ADD COLUMN docstatus INTEGER DEFAULT 0"))
            except Exception as e:
                print("docstatus add error:", e)
            try:
                conn.execute(text(f"ALTER TABLE {schema_name}.quotations ADD COLUMN amended_from INTEGER NULL"))
            except Exception as e:
                print("amended_from add error:", e)
