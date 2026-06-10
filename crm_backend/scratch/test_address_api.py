import sys
import os
import traceback

# Add current directory to path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__) + "/.."))

from app.database import SessionLocal
from app.api.address import create_address
from app.schemas import AddressCreate

def test_api_handler():
    db = SessionLocal()
    
    payload_dict = {
        "address_title": "Test Customer Address",
        "address_type": "Billing",
        "address_line1": "123 Main St",
        "address_line2": "Suite 100",
        "city": "Mumbai",
        "county": None,
        "state": "Maharashtra",
        "emirate": None,
        "country": "India",
        "postal_code": "400001",
        "email_id": "",
        "phone": "",
        "fax": None,
        "tax_category": None,
        "is_primary_address": False,
        "is_shipping_address": False,
        "is_company_address": False,
        "disabled": False,
        "links": [
            {
                "link_doctype": "Customer",
                "link_name": "CUST-0001",
                "link_title": ""
            }
        ]
    }
    
    try:
        # Validate using pydantic first
        payload = AddressCreate(**payload_dict)
        print("Pydantic validation passed successfully!")
        
        # Call the endpoint function directly
        res = create_address(payload=payload, db=db)
        print("Function returned successfully! Result ID:", res.id)
        
        # Let's verify serialization of the response
        from fastapi.encoders import jsonable_encoder
        serialized = jsonable_encoder(res)
        print("Serialization passed successfully!")
        
    except Exception as e:
        db.rollback()
        print("Error encountered:")
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_api_handler()
