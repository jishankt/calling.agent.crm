import sys, os
sys.path.insert(0, os.path.abspath("."))
from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    schemas = [r[0] for r in conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'")).fetchall()]
    for s in schemas:
        try:
            perms = conn.execute(text(f'SELECT id, role_name, doctype, can_read, can_write, can_create, can_delete FROM "{s}".role_permissions WHERE doctype ILIKE \'Customer\'')).fetchall()
            print(f"[{s}] Customer perms: {perms}")
        except Exception as e:
            print(f"[{s}] Error: {e}")
