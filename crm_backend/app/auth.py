from fastapi import HTTPException, Security
from fastapi.security import APIKeyHeader

api_key_header = APIKeyHeader(name="Authorization")

async def get_current_user(api_key: str = Security(api_key_header)):
    return {
        "user_id": 1, 
        "email": "admin@example.com", 
        "role": "super_admin"
    }