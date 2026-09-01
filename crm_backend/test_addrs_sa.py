from sqlalchemy.orm import Session
from app.database import engine, SessionLocal
from app.models import Customer, CustomerAddress, AddressLink, Address

db = SessionLocal()

customers = db.query(Customer).filter(Customer.customer_name.ilike('%google%') | Customer.customer_name.ilike('%wipro%')).all()

for cust in customers:
    print(f"\n--- Customer: {cust.customer_name} ({cust.id}) ---")
    
    # Check CustomerAddresses
    c_addrs = db.query(CustomerAddress).filter(CustomerAddress.customer_id == cust.id).all()
    print("CustomerAddresses:")
    for ca in c_addrs:
        print(f"  [{ca.id}] Title: {ca.address_title}, Type: {ca.address_type}, Building: {ca.building_name}, Street: {ca.street}")
        
    # Check Addresses (via AddressLink)
    links = db.query(AddressLink).filter(AddressLink.link_doctype == 'Customer', AddressLink.link_name == cust.id).all()
    print("Addresses (via links):")
    for link in links:
        addr = db.query(Address).filter(Address.id == link.address_id).first()
        if addr:
            print(f"  [{addr.id}] Title: {addr.address_title}, Type: {addr.address_type}, Line1: {addr.address_line1}, City: {addr.city}")

db.close()
