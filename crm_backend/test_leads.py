from app.database import SessionLocal
from app.api.leads import get_leads
from app import schemas
from sqlalchemy import text
import asyncio

db = SessionLocal()
db.execute(text("SET search_path TO comp_1, public"))
current_user = {"role": "super_admin", "email": "superadmin@kylecrm.com"}

async def main():
    try:
        leads = await get_leads(db=db, current_user=current_user)
        print("Success:", len(leads))
        # Now try to serialize
        for lead in leads:
            schemas.LeadResponse.model_validate(lead)
        print("Serialization success")
    except Exception as e:
        import traceback
        traceback.print_exc()

asyncio.run(main())
