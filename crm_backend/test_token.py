from app.database import SessionLocal
from app.api.leads import get_leads
from app import schemas
from sqlalchemy import text
from fastapi.encoders import jsonable_encoder
import asyncio

db = SessionLocal()
db.execute(text("SET search_path TO comp_1, public"))
current_user = {"role": "super_admin", "email": "admin@example.com"}

async def main():
    try:
        leads = await get_leads(db=db, current_user=current_user)
        for lead in leads:
            model = schemas.LeadResponse.model_validate(lead)
            print(jsonable_encoder(model))
        print("Encode success")
    except Exception as e:
        import traceback
        traceback.print_exc()

asyncio.run(main())
