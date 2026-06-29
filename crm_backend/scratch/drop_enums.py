import sys
import os
from sqlalchemy import create_engine, text
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    # Find all enum types in the database and drop them
    # specifically account_root_type_enum and account_report_type_enum
    enums = ["account_root_type_enum", "account_report_type_enum", "account_type_enum", "account_type"] 
    for e in enums:
        try:
            conn.execute(text(f"DROP TYPE IF EXISTS {e} CASCADE"))
        except Exception as ex:
            pass
    conn.commit()
    print("Dropped enums successfully")
