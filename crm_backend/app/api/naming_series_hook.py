from sqlalchemy import event
from sqlalchemy.orm import Session
from app.models import Supplier, SalesOrder, Quotation, Customer, Item, DeliveryTrip, PaymentEntry
from app.api.naming_series import make_autoname

def before_insert_listener(mapper, connection, target):
    """
    Automated pre-insert database interceptor event hook.
    """
    db_session = Session(bind=connection)
    try:
        if isinstance(target, Supplier) and not target.supplier_code:
            target.supplier_code = make_autoname(target.naming_series, db_session)
            
        if isinstance(target, SalesOrder) and target.series and '#' in target.series:
            target.series = make_autoname(target.series, db_session)
            
        if isinstance(target, Quotation) and target.series and '#' in target.series:
            target.series = make_autoname(target.series, db_session)

        if isinstance(target, DeliveryTrip) and target.series and '#' in target.series:
            target.series = make_autoname(target.series, db_session)
            
        if isinstance(target, PaymentEntry) and target.series and '#' in target.series:
            target.series = make_autoname(target.series, db_session)

        db_session.commit()
    except Exception:
        db_session.rollback()
        raise
    finally:
        db_session.close()

# Enforce background listening routines
event.listen(Supplier, 'before_insert', before_insert_listener)
event.listen(SalesOrder, 'before_insert', before_insert_listener)
event.listen(Quotation, 'before_insert', before_insert_listener)
event.listen(DeliveryTrip, 'before_insert', before_insert_listener)
event.listen(PaymentEntry, 'before_insert', before_insert_listener)