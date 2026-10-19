import sys
sys.path.insert(0, ".")
from app.database import SessionLocal
from sqlalchemy import text

s = SessionLocal()
schemas = ['public', 'comp_1', 'comp_2', 'comp_3', 'comp_4']
for sc in schemas:
    try:
        q = text("SELECT column_name FROM information_schema.columns WHERE table_schema=:sc AND table_name='item_table_details'")
        cols = [r[0] for r in s.execute(q, {"sc": sc}).fetchall()]
        print(f"{sc}: exists={len(cols)>0}, batch_no in cols={'batch_no' in cols}, serial_no in cols={'serial_no' in cols}")
    except Exception as e:
        print(sc, e)
s.close()
