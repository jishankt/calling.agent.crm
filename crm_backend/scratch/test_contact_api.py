import urllib.request
import json
import uuid

def test_create_contact():
    url = "http://localhost:8000/api/contacts"
    
    unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
    
    payload = {
        "first_name": "Test",
        "middle_name": "API",
        "last_name": "User",
        "email_address": unique_email,
        "designation": "Software Engineer",
        "gender": "Prefer not to say",
        "status": "Open",
        "company_name": "Acme Corp",
        "address_id": None,
        "supplier_id": 42,
        "phone_numbers": [
            {"phone_type": "Mobile", "phone_number": "1234567890"},
            {"phone_type": "Work", "phone_number": "0987654321"}
        ],
        "social_links": [
            {"platform": "LinkedIn", "profile_url": "https://linkedin.com/in/testuser"},
            {"platform": "GitHub", "profile_url": "https://github.com/testuser"}
        ]
    }
    
    print(f"Sending POST request to {url} with email {unique_email}...")
    try:
        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(
            url, 
            data=data, 
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req) as response:
            res_body = response.read().decode('utf-8')
            print(f"Status Code: {response.status}")
            print("Response JSON:")
            print(json.dumps(json.loads(res_body), indent=2))
            
            if response.status == 201:
                print("\n✅ Contact created successfully via API!")
            else:
                print("\n❌ Failed to create contact via API.")
                
        # Try listing contacts
        list_url = "http://localhost:8000/api/contacts"
        print(f"\nSending GET request to {list_url}...")
        with urllib.request.urlopen(list_url) as list_response:
            list_res = list_response.read().decode('utf-8')
            print(f"List Status Code: {list_response.status}")
            if list_response.status == 200:
                contacts_data = json.loads(list_res)
                print(f"Total contacts in database: {contacts_data.get('total_records')}")
            
    except Exception as e:
        print("Error during test:", e)

if __name__ == "__main__":
    test_create_contact()
