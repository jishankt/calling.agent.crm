from app.database import engine
from sqlalchemy import text
import json

def inspect():
    with engine.connect() as conn:
        print("=== CUSTOM FIELDS IN comp_14 (Quotation) ===")
        rows = conn.execute(text("SELECT * FROM comp_14.custom_fields WHERE doctype='Quotation'")).fetchall()
        for r in rows:
            print(dict(r._mapping))

        print("\n=== FORM LAYOUT IN comp_14 (Quotation) ===")
        l = conn.execute(text("SELECT * FROM comp_14.form_layouts WHERE doctype='Quotation'")).fetchall()
        for row in l:
            print(dict(row._mapping))
        if l and l[0][0]:
            layout_data = l[0][0]
            if isinstance(layout_data, str):
                layout_data = json.loads(layout_data)
            print(json.dumps(layout_data, indent=2))
        else:
            print("No layout found.")

if __name__ == '__main__':
    inspect()
