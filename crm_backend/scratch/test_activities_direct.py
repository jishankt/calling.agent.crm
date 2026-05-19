import sys
import os
import asyncio

# Add parent directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal
from app.api.activities import get_lead_tasks, get_lead_events
from sqlalchemy import text

async def test_direct():
    db = SessionLocal()
    try:
        # Set search path to comp_30
        db.execute(text("SET search_path TO comp_30, public"))
        
        # Lead ID from comp_30: 1e197753-d056-46f0-aa94-6d1df459fdbb
        lead_id = "1e197753-d056-46f0-aa94-6d1df459fdbb"
        
        # 1. Test get_lead_tasks directly
        print("\n--- Running get_lead_tasks directly ---")
        try:
            res = get_lead_tasks(lead_id=lead_id, db=db)
            print("get_lead_tasks success:", res)
        except Exception as e:
            print("get_lead_tasks failed!")
            import traceback
            traceback.print_exc()
            
        # 2. Test get_lead_events directly
        print("\n--- Running get_lead_events directly ---")
        try:
            # get_lead_events might be async
            import inspect
            if inspect.iscoroutinefunction(get_lead_events):
                res = await get_lead_events(lead_id=lead_id, db=db)
            else:
                res = get_lead_events(lead_id=lead_id, db=db)
            print("get_lead_events success:", res)
        except Exception as e:
            print("get_lead_events failed!")
            import traceback
            traceback.print_exc()
            
    finally:
        db.close()

if __name__ == "__main__":
    asyncio.run(test_direct())
