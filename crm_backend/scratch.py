from app.database import SessionLocal
from app.models import PurchaseInvoice
db=SessionLocal()
invoices=db.query(PurchaseInvoice).filter(PurchaseInvoice.series.in_(['PI-2026-00007', 'PI-2026-00002'])).all()
print(len(invoices))
for i in invoices: db.delete(i)
db.commit()
