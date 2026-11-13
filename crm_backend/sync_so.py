import sys, os
sys.path.insert(0, os.path.abspath("crm-test/crm_backend"))
from app.database import engine
from sqlalchemy import text
with engine.begin() as conn:
    conn.execute(text("UPDATE comp_4.role_permissions SET can_cancel = true WHERE role_name = 'Test Sales User' AND doctype IN ('Sales Order', 'SalesOrder')"))
    r = conn.execute(text("SELECT doctype, can_cancel FROM comp_4.role_permissions WHERE role_name = 'Test Sales User' AND doctype ILIKE '%sales%'")).fetchall()
    print("Updated comp_4:", r)

