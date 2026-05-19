import sys
import os
import json
import urllib.request
import urllib.error
from datetime import timedelta

# Add parent directory to path so we can import app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app import models
from app.auth import create_access_token
from sqlalchemy import text

def find_lead_and_test():
    db = SessionLocal()
    
    target_schema = "comp_30"
    lead_id = "1e197753-d056-46f0-aa94-6d1df459fdbb"
    
    # Find a user for this company
    db.execute(text("SET search_path TO public"))
    user = db.query(models.User).filter(models.User.email == "admin@example.com").first()
    
    print(f"Using user: {user.email} (role={user.role})")
    
    # Generate access token
    access_token_expires = timedelta(minutes=60)
    token = create_access_token(
        data={"sub": user.email, "role": user.role, "user_id": user.id},
        expires_delta=access_token_expires
    )
    db.close()
    
    headers = {
        "Authorization": f"Bearer {token}"
    }
    
    # 2. Test GET /api/leads/{lead_id}/tasks (NO query param!)
    url_tasks = f"http://127.0.0.1:8000/api/leads/{lead_id}/tasks"
    print(f"\n--- Fetching GET {url_tasks} ---")
    req_tasks = urllib.request.Request(url_tasks, headers=headers)
    
    try:
        with urllib.request.urlopen(req_tasks) as response:
            print("Tasks Status:", response.status)
            print("Tasks Body:", response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        print("HTTP Error Status Code:", e.code)
        print("HTTP Error Reason:", e.reason)
        print("HTTP Error Body:", e.read().decode('utf-8'))
    except Exception as e:
        print("HTTP request failed:", e)

    # 3. Test GET /api/leads/{lead_id}/events (NO query param!)
    url_events = f"http://127.0.0.1:8000/api/leads/{lead_id}/events"
    print(f"\n--- Fetching GET {url_events} ---")
    req_events = urllib.request.Request(url_events, headers=headers)
    
    try:
        with urllib.request.urlopen(req_events) as response:
            print("Events Status:", response.status)
            print("Events Body:", response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        print("HTTP Error Status Code:", e.code)
        print("HTTP Error Reason:", e.reason)
        print("HTTP Error Body:", e.read().decode('utf-8'))
    except Exception as e:
        print("HTTP request failed:", e)

if __name__ == "__main__":
    find_lead_and_test()
