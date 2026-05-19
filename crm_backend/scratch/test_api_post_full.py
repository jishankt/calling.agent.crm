import sys
import os
import json
import urllib.request
import urllib.error

# Add parent directory to path so we can import app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models
from app.auth import create_access_token
from datetime import timedelta

def get_token_and_test():
    db = SessionLocal()
    user = db.query(models.User).filter(models.User.email == "jlkshmikv@gmail.com").first()
    if not user:
        print("User not found!")
        return
    
    # Generate access token
    access_token_expires = timedelta(minutes=60)
    token = create_access_token(
        data={"sub": user.email, "role": user.role, "user_id": user.id},
        expires_delta=access_token_expires
    )
    db.close()
    
    # Full payload matching UI INITIAL_FORM
    payload = {
        "series": "CRM-LEAD-.YYYY.-",
        "salutation": "Mr",
        "status": "Lead",
        "first_name": "Jane",
        "last_name": "Doe",
        "organization_name": "Jane's Org",
        "no_of_employees": "1-10",
        "print_language": "English",
        "country": "India",
        "address_type": "Office",
        "qualification_status": "Unqualified",
        "disabled": False,
        "unsubscribed": False,
        "blog_subscriber": False,
        "email": "jane.doe.test@example.com"
    }
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    url = "http://127.0.0.1:8000/api/leads"
    
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers=headers,
        method="POST"
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            print("Status Code:", response.status)
            print("Response Text:", response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        print("HTTP Error Status Code:", e.code)
        print("HTTP Error Reason:", e.reason)
        print("HTTP Error Response Text:", e.read().decode('utf-8'))
    except Exception as e:
        print("HTTP request failed:", e)

if __name__ == "__main__":
    get_token_and_test()
