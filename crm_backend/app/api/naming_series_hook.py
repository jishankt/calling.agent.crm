
from sqlalchemy import event
from sqlalchemy.orm import Session
from app.models import Supplier
from app.api.naming_series import make_autoname

def before_insert_listener(mapper, connection, target):
    """
    Automated pre-insert database interceptor event hook.
    """
    db_session = Session(bind=connection)
    try:
        # Check if the row being saved is a Supplier and doesn't have a code generated yet
        if isinstance(target, Supplier) and not target.supplier_code:
            # Generate the ERPNext-style serial and inject it into your field
            target.supplier_code = make_autoname(target.naming_series, db_session)
            
        db_session.commit()
    except Exception:
        db_session.rollback()
        raise
    finally:
        db_session.close()

# Enforce background listening routines on your Supplier database model
event.listen(Supplier, 'before_insert', before_insert_listener)