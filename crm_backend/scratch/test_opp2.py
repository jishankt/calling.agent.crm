import sys
import os
from sqlalchemy import create_engine, text
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
    for schema in schemas:
        schema_name = schema[0]
        print(f"--- Schema: {schema_name} ---")
        try:
            opps = conn.execute(text(f"SELECT id FROM {schema_name}.opportunities")).fetchall()
            for opp in opps:
                print(f"Opp: {opp.id}")
            items = conn.execute(text(f"SELECT * FROM {schema_name}.opportunity_items")).fetchall()
            print(f"Items found: {len(items)}")
        except Exception as e:
            print(e)
