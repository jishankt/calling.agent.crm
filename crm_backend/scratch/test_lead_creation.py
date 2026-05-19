import sys
import os

# Add parent directory to path so we can import app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models, schemas
from app.api.leads import create_lead
import asyncio

async def test():
    db = SessionLocal()
    user = db.query(models.User).filter(models.User.email == "jlkshmikv@gmail.com").first()
    if not user:
        user = db.query(models.User).first()
        
    if not user:
        print("No user found in the DB!")
        return

    print(f"Testing with User: {user.email}, Role: {user.role}, ID: {user.id}")
    
    from sqlalchemy import text
    schema_name = f"comp_{user.id}"
    db.execute(text(f"SET search_path TO {schema_name}, public"))
    
    # Passing empty string for email
    lead_data = schemas.LeadCreate(
        first_name="Jane",
        last_name="Doe",
        organization_name="Test Org Ltd",
        email="",
        status="Lead",
        country="India",
        mobile_no="9876543210"
    )
    
    mock_user = {
        "email": user.email,
        "role": user.role,
        "user_id": user.id
    }
    
    try:
        new_lead = await create_lead(lead_data=lead_data, db=db, current_user=mock_user)
        print("Success! Created Lead ID:", new_lead.id)
    except Exception as e:
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test())
