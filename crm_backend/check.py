
from app.database import engine
from sqlalchemy import text

with engine.begin() as conn:
    res = conn.execute(text('SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE ''comp_%'''))
    schemas = [row[0] for row in res.fetchall()]
    for s in schemas:
        conn.execute(text(f'SET search_path TO {s}'))
        res = conn.execute(text('SELECT id, quotation_to, customer, status FROM quotations'))
        for row in res:
            print(f'Schema: {s} | Quotation: {row[0]} | To: {row[1]} | Customer: {row[2]} | Status: {row[3]}')

