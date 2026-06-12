from app.database import SessionLocal
from app.api.quotations import create_quotation
from app.schemas import QuotationCreate, TotalsSchema, TermsDataSchema, MoreInfoDataSchema
from sqlalchemy import text
from datetime import date
import traceback

db = SessionLocal()
db.execute(text("SET search_path TO comp_1, public"))
current_user = {"role": "super_admin", "email": "admin@example.com"}

def test():
    data = QuotationCreate(
        series="SAL-QTN-.YYYY.-.#####",
        date=date.today(),
        order_type="Sales",
        quotation_to="Customer",
        customer="Test Customer",
        valid_till="",
        totals=TotalsSchema(total_qty=1, net_total=100, total_taxes=0, grand_total=100, in_words="One Hundred Only"),
        termsData=TermsDataSchema(),
        moreInfoData=MoreInfoDataSchema(),
        items=[],
        taxes=[],
        paymentSchedules=[]
    )
    
    try:
        res = create_quotation(data=data, db=db, current_user=current_user)
        print("Success:", res)
    except Exception as e:
        print("ERROR:", e)
        traceback.print_exc()

test()
