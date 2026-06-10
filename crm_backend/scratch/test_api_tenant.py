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
        if schema_name.startswith("comp_"):
            print(f"Checking schema {schema_name}")
            try:
                customers = conn.execute(text(f"SELECT id, customer_name FROM {schema_name}.customers")).fetchall()
                for c in customers:
                    print(f"  Customer: {c}")
            except Exception as e:
                pass
