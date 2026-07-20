import sys
import os
sys.path.append(os.getcwd())
from app.database import SessionLocal
from app.models import Customer, Lead, AddressLink, CustomerAddress, Address
from sqlalchemy import text

db = SessionLocal()
db.execute(text("SET search_path TO comp_d8b43fe9_df56_4d58_af1c_459ed1c1c91b, public"))

c = db.query(Customer).filter(Customer.customer_name.ilike('%Nived%')).first()
if c:
    print(f"Customer: {c.customer_name} ({c.id})")
    
    # Check CustomerAddress
    caddrs = db.query(CustomerAddress).filter(CustomerAddress.customer_id == c.id).all()
    print(f"CustomerAddresses: {len(caddrs)}")
    
    # Check AddressLink
    links = db.query(AddressLink).filter(
        AddressLink.link_name.in_([c.id, c.customer_name]) | 
        AddressLink.link_name.ilike('%Nived%')
    ).all()
    print(f"AddressLinks for Customer: {len(links)}")
    for l in links:
        print(f"  - doctype: {l.link_doctype}, name: {l.link_name}, address_id: {l.address_id}")
