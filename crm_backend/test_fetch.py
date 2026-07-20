import os
import sys
sys.path.append(os.getcwd())
from app.database import SessionLocal
from app.models import Customer, Address, CustomerAddress, AddressLink
from sqlalchemy import text

db = SessionLocal()
# We don't need a token, we can just query the DB directly in Python!
schemas = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")).fetchall()
for (schema_name,) in schemas:
    db.execute(text(f"SET search_path TO {schema_name}, public"))
    
    # 1. Find the customer
    customers = db.query(Customer).filter(Customer.customer_name.ilike('%Nived%')).all()
    for c in customers:
        print(f"Schema: {schema_name}, Customer: {c.customer_name} ({c.id})")
        
        # 2. Check CustomerAddress
        caddrs = db.query(CustomerAddress).filter(CustomerAddress.customer_id == c.id).all()
        print(f"  CustomerAddresses: {len(caddrs)}")
        for ca in caddrs:
            print(f"    - {ca.address_title}, {ca.city}")
            
        # 3. Check AddressLink for Customer
        links = db.query(AddressLink).filter(AddressLink.link_name == c.id).all()
        print(f"  AddressLinks (ID): {len(links)}")
        for l in links:
            print(f"    - doctype={l.link_doctype}, name={l.link_name}")
            
        # 4. Check AddressLink for Customer Name
        links2 = db.query(AddressLink).filter(AddressLink.link_name == c.customer_name).all()
        print(f"  AddressLinks (Name): {len(links2)}")
        for l in links2:
            print(f"    - doctype={l.link_doctype}, name={l.link_name}")

        # 5. Check if Nived has AddressLink but under a different doctype entirely
        links3 = db.query(AddressLink).filter(AddressLink.link_name.ilike(f"%Nived%")).all()
        print(f"  AddressLinks (Like Nived): {len(links3)}")
        for l in links3:
            print(f"    - doctype={l.link_doctype}, name={l.link_name}")

