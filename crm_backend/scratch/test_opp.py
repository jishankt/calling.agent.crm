import sys
import os
from sqlalchemy import create_engine, text
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
    if not schemas:
        print("No tenant schemas found.")
    else:
        for schema in schemas:
            schema_name = schema[0]
            print(f"--- Schema: {schema_name} ---")
            try:
                opps = conn.execute(text(f"SELECT id, opportunity_title, company FROM {schema_name}.opportunities")).fetchall()
                for opp in opps:
                    print(f"Opp: {opp.id}, {opp.opportunity_title}, {opp.company}")
                    
                items = conn.execute(text(f"SELECT * FROM {schema_name}.opportunity_items")).fetchall()
                print(f"Items found: {len(items)}")
                for item in items:
                    print(item)
            except Exception as e:
                print(f"Error querying {schema_name}: {e}")
