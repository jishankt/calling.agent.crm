import sys
import os
sys.path.append(os.getcwd())

from app.database import SessionLocal, engine
from app.models import Customer
from sqlalchemy import text

db = SessionLocal()
db.execute(text("SET search_path TO public"))
customer = db.query(Customer).first()
if customer:
    print(f"Customer ID: {customer.id}, Name: {customer.customer_name}")
else:
    print("No customer found")
