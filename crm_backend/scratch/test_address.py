import traceback
from app.database import SessionLocal
from app.models import Address, AddressLink

def test_create_address():
    db = SessionLocal()
    try:
        address = Address(
            address_title="Test Title",
            address_type="Billing",
            address_line1="Test Line 1",
            city="Test City",
            country="India",
            is_primary_address=True
        )
        db.add(address)
        print("Flushing address...")
        db.flush()
        print(f"Flushed address. ID: {address.id}")
        
        link = AddressLink(
            address_id=address.id,
            link_doctype="Customer",
            link_name="CUST-0001",
            link_title="Test Link"
        )
        db.add(link)
        print("Flushing link...")
        db.flush()
        
        print("Committing transaction...")
        db.commit()
        print("Address successfully created in database!")
    except Exception as e:
        db.rollback()
        print("Error encountered:")
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_create_address()
