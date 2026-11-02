from app.database import engine
from sqlalchemy import text

def clean():
    with engine.connect() as conn:
        res = conn.execute(text("DELETE FROM comp_14.custom_fields WHERE doctype='Quotation' AND fieldname NOT IN ('frgfgb', 'hgnhn')"))
        conn.commit()
        print(f"Deleted {res.rowcount} stale custom fields from comp_14.")

        # Let's verify remaining
        remaining = conn.execute(text("SELECT id, fieldname, label, section FROM comp_14.custom_fields WHERE doctype='Quotation'")).fetchall()
        print("Remaining custom fields:", [dict(r._mapping) for r in remaining])

if __name__ == '__main__':
    clean()
