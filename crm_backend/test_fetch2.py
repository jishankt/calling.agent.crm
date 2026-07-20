import os
import sys
sys.path.append(os.getcwd())
from app.database import SessionLocal
from app.models import Address, AddressLink
from sqlalchemy import text

db = SessionLocal()
schemas = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
for (schema_name,) in schemas:
    db.execute(text(f"SET search_path TO {schema_name}, public"))
    
    addrs = db.query(Address).filter(Address.address_title.ilike('%Nived%')).all()
    for a in addrs:
        print(f"Schema: {schema_name}, Address: {a.address_title} ({a.id})")
        links = db.query(AddressLink).filter(AddressLink.address_id == a.id).all()
        for l in links:
            print(f"  - Link: doctype={l.link_doctype}, name={l.link_name}")
