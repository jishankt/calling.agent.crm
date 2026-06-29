import sys
import os
from sqlalchemy import create_engine, text
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
    schema_name = schemas[0][0]
    opps = conn.execute(text(f"SELECT * FROM {schema_name}.opportunities")).fetchall()
    
    if opps:
        opp = opps[0]
        print(f"Opp found: {opp.id}")
        print(f"Company: {opp.company}")
        print(f"Currency: {opp.currency}")
        print(f"Territory: {opp.territory}")
        print(f"Lead Name: {opp.lead_name}")
    else:
        print("No opps")
