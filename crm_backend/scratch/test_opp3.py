import sys
import os
from sqlalchemy import create_engine, text
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
    schema_name = schemas[0][0]
    cols = conn.execute(text(f"SELECT column_name FROM information_schema.columns WHERE table_schema = '{schema_name}' AND table_name = 'opportunities'")).fetchall()
    print([c[0] for c in cols])
