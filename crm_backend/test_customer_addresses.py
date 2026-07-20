from app.database import SessionLocal
from app.models import CustomerAddress, Customer
db = SessionLocal()
c = db.query(Customer).first()
if c:
    print(f"Customer: {c.customer_name} ({c.id})")
    addrs = db.query(CustomerAddress).filter(CustomerAddress.customer_id == c.id).all()
    print(f"Addresses: {len(addrs)}")
    for a in addrs:
        print(a.address_title, a.city)
