import asyncio
from app.database import SessionLocal
from app.models import Opportunity
from sqlalchemy import text
import json

db = SessionLocal()
db.execute(text("SET search_path TO comp_1"))
opp = db.query(Opportunity).order_by(Opportunity.created_at.desc()).first()

if opp:
    print(f"Opp ID: {opp.id}")
    print(f"Company: {getattr(opp, 'company', 'N/A')}")
    print(f"Lead ID: {getattr(opp, 'lead_id', 'N/A')}")
    print(f"Lead Name: {getattr(opp, 'lead_name', 'N/A')}")
    print(f"Items: {[(i.item_code, i.qty) for i in getattr(opp, 'items', [])]}")
else:
    print("No opp found in comp_1")
