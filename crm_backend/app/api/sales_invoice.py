from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import exc, func, or_
from typing import List, Optional, Any
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.utils import log_activity
from app.api.naming_series import make_autoname
from app.services.stock_service import make_stock_ledger_entry, cancel_stock_ledger_entries
from app.services.tracking_service import TrackingValidationError, get_item_tracking_info
import logging
import datetime

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/sales-invoices", tags=["Sales Invoices"])


def _get_user_email(current_user: Optional[Any]) -> Optional[str]:
    if not current_user:
        return None
    if isinstance(current_user, dict):
        return current_user.get("email")
    return getattr(current_user, "email", None)


def _resolve_company(db: Session, company: Optional[str], warehouse_id: Optional[str]) -> Optional[str]:
    if warehouse_id:
        wh = db.query(models.Warehouse).filter(models.Warehouse.id == warehouse_id).first()
        if not wh:
            wh = db.query(models.Warehouse).filter(models.Warehouse.warehouse_name == warehouse_id).first()
        if wh and wh.company:
            if company and str(company) != str(wh.company):
                raise TrackingValidationError(
                    f"Warehouse '{warehouse_id}' belongs to company '{wh.company}', not '{company}'."
                )
            return wh.company
    return company


def _process_stock_for_invoice(
    db: Session,
    db_invoice: models.SalesInvoice,
    items_list: list,
    user_email: Optional[str] = None
):
    """
    Mutates inventory for Sales Invoice when update_stock is True and not linked to a Delivery Note.
    Reuses make_stock_ledger_entry which validates serial/batch tracking.
    """
    if not getattr(db_invoice, "update_stock", False):
        return
    if getattr(db_invoice, "delivery_note", None):
        # Stock was already moved by the linked Delivery Note; avoid double-posting
        return

    voucher_type = "Sales Invoice Return" if getattr(db_invoice, "is_return", False) else "Sales Invoice"
    voucher_no = db_invoice.series or str(db_invoice.id)
    qty_mult = 1.0 if getattr(db_invoice, "is_return", False) else -1.0
    invoice_date = getattr(db_invoice, "date", None) or datetime.date.today()
    if isinstance(invoice_date, str):
        invoice_date = datetime.date.fromisoformat(invoice_date.split("T")[0].split(" ")[0])

    for item in items_list:
        item_code = getattr(item, "item_code", None) or (item.get("item_code") if isinstance(item, dict) else None)
        if not item_code:
            continue

        raw_qty = getattr(item, "quantity", None) or getattr(item, "qty", None) or (item.get("quantity") or item.get("qty") if isinstance(item, dict) else 0.0)
        item_qty = float(raw_qty or 0.0)
        if item_qty == 0.0:
            continue

        warehouse = (
            getattr(item, "delivery_warehouse", None) or
            getattr(item, "warehouse", None) or
            (item.get("delivery_warehouse") or item.get("warehouse") if isinstance(item, dict) else None) or
            getattr(db_invoice, "warehouse", None) or
            getattr(db_invoice, "set_warehouse", None)
        )

        tracking_info = get_item_tracking_info(db, item_code)
        if (tracking_info["is_stock_item"] or tracking_info["has_serial_no"] or tracking_info["has_batch_no"]) and not warehouse:
            raise TrackingValidationError(f"Delivery warehouse is required for item '{item_code}' when Update Stock is enabled.")

        company = _resolve_company(db, getattr(db_invoice, "company", None), warehouse)

        rate = getattr(item, "rate", None) or (item.get("rate") if isinstance(item, dict) else 0.0)
        batch_no = getattr(item, "batch_no", None) or (item.get("batch_no") if isinstance(item, dict) else None)
        serial_no = getattr(item, "serial_no", None) or (item.get("serial_no") if isinstance(item, dict) else None)
        mfg_date = getattr(item, "manufacturing_date", None) or (item.get("manufacturing_date") if isinstance(item, dict) else None)
        exp_date = getattr(item, "expiry_date", None) or (item.get("expiry_date") if isinstance(item, dict) else None)

        make_stock_ledger_entry(
            db=db,
            item_code=item_code,
            warehouse=warehouse,
            posting_date=invoice_date,
            posting_time=getattr(db_invoice, "posting_time", None) or "00:00:00",
            voucher_type=voucher_type,
            voucher_no=voucher_no,
            actual_qty=item_qty * qty_mult,
            incoming_rate=float(rate or 0.0),
            company=company,
            batch_no=batch_no,
            serial_no=serial_no,
            manufacturing_date=mfg_date,
            expiry_date=exp_date,
            created_by=user_email
        )


def _cancel_stock_for_invoice(
    db: Session,
    db_invoice: models.SalesInvoice,
    user_email: Optional[str] = None
):
    if not getattr(db_invoice, "update_stock", False):
        return
    if getattr(db_invoice, "delivery_note", None):
        return

    cancel_voucher_type = "Sales Invoice Return" if getattr(db_invoice, "is_return", False) else "Sales Invoice"
    voucher_no = db_invoice.series or str(db_invoice.id)
    cancel_stock_ledger_entries(db, cancel_voucher_type, voucher_no, created_by=user_email)


def validate_invoice_submission(db: Session, invoice_data: dict, customer_record):
    if not customer_record:
        return

    from app.models import SalesInvoice as SalesInvoiceModel

    # 1. Credit Limit Check
    if customer_record.credit_limit and customer_record.credit_limit > 0:
        outstanding = db.query(func.sum(SalesInvoiceModel.grand_total)).filter(
            (SalesInvoiceModel.customer == customer_record.customer_name) | 
            (SalesInvoiceModel.customer == customer_record.id),
            SalesInvoiceModel.doc_status == "Submitted"
        ).scalar() or 0
        
        new_amount = invoice_data.get('grand_total', 0) or 0
        
        if float(outstanding) + float(new_amount) > float(customer_record.credit_limit):
            raise HTTPException(
                status_code=400, 
                detail=f"Credit Limit Exceeded! Limit: {customer_record.credit_limit}, Outstanding: {outstanding}, New Invoice: {new_amount}."
            )

    # 2. Overdue Invoice Block (Credit Days Check)
    new_invoice_date = invoice_data.get('date')
    if isinstance(new_invoice_date, str):
        try:
            new_invoice_date = datetime.datetime.strptime(new_invoice_date, "%Y-%m-%d").date()
        except ValueError:
            new_invoice_date = datetime.date.today()
    if not new_invoice_date:
        new_invoice_date = datetime.date.today()


def _sync_invoice_addresses(db: Session, db_invoice: models.SalesInvoice, addresses_payload):
    """Sync AddressLink records for a Sales Invoice without duplicating links."""
    if addresses_payload is None:
        return

    db.query(models.AddressLink).filter(
        models.AddressLink.link_doctype == "Sales Invoice",
        models.AddressLink.link_name == str(db_invoice.id)
    ).delete(synchronize_session=False)

    seen_addr_ids = set()
    for addr_payload in addresses_payload:
        addr_id = addr_payload.get('address_id') or addr_payload.get('id')
        if addr_id:
            if str(addr_id).startswith("temp_") or str(addr_id).startswith("lead_addr_"):
                addr_id = None
            else:
                existing_addr = db.query(models.Address).filter(models.Address.id == addr_id).first()
                if not existing_addr:
                    addr_id = None
                else:
                    if 'address_type' in addr_payload:
                        existing_addr.address_type = addr_payload['address_type']
                    if 'is_primary_address' in addr_payload:
                        existing_addr.is_primary_address = addr_payload['is_primary_address']
                    if 'is_shipping_address' in addr_payload:
                        existing_addr.is_shipping_address = addr_payload['is_shipping_address']
        if not addr_id:
            db_address = models.Address(
                address_title=addr_payload.get('address_title') or f"Address for {db_invoice.series}",
                address_type=addr_payload.get('address_type'),
                address_line1=addr_payload.get('address_line1', ''),
                address_line2=addr_payload.get('address_line2'),
                city=addr_payload.get('city', ''),
                state=addr_payload.get('state', ''),
                country=addr_payload.get('country', 'India'),
                postal_code=addr_payload.get('postal_code', ''),
                is_primary_address=addr_payload.get('is_primary_address', False),
                is_shipping_address=addr_payload.get('is_shipping_address', False)
            )
            db.add(db_address)
            db.flush()
            addr_id = db_address.id

        if addr_id in seen_addr_ids:
            continue
        seen_addr_ids.add(addr_id)

        db_link = models.AddressLink(
            address_id=addr_id,
            link_doctype="Sales Invoice",
            link_name=str(db_invoice.id),
            link_title=db_invoice.series
        )
        db.add(db_link)


@router.post("/", response_model=schemas.SalesInvoice)
def create_sales_invoice(sales_invoice: schemas.SalesInvoiceCreate, db: Session = Depends(get_db), current_user: Optional[Any] = Depends(get_current_user)):
    check_doc_permission(db, current_user, "SalesInvoice", "create")
    if getattr(sales_invoice, 'doc_status', None) == "Submitted":
        check_doc_permission(db, current_user, "SalesInvoice", "submit")
    user_email = _get_user_email(current_user)
    try:
        # Separate related fields from main invoice data
        invoice_data = sales_invoice.model_dump(exclude={'items', 'sales_taxes', 'payment_schedule', 'sales_team', 'advances', 'addresses'})
        
        invoice_data['owner'] = user_email

        # Calculate outstanding amount
        grand_total = float(invoice_data.get('grand_total') or 0.0)
        total_advance = float(invoice_data.get('total_advance') or 0.0)
        invoice_data['outstanding_amount'] = grand_total - total_advance

        # Handle empty strings that should be null for Date/Float fields if necessary
        if invoice_data.get('date') == '': invoice_data['date'] = None
        if invoice_data.get('payment_due_date') == '': invoice_data['payment_due_date'] = None
        
        from app.models import Customer
        customer_record = db.query(Customer).filter(
            (Customer.customer_name == invoice_data.get('customer')) | 
            (Customer.id == invoice_data.get('customer')) |
            (Customer.customer_code == invoice_data.get('customer'))
        ).first()

        if customer_record:
            if customer_record.disabled or str(customer_record.status).lower() == "disabled":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Invoice. Customer '{customer_record.customer_name}' is disabled."
                )
            if getattr(customer_record, "is_frozen", False):
                reason = customer_record.freeze_reason or "Account is frozen"
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Invoice. Customer '{customer_record.customer_name}' is frozen ({reason})."
                )

        # Only run validations if the invoice is being submitted directly
        if invoice_data.get('doc_status') == "Submitted":
            validate_invoice_submission(db, invoice_data, customer_record)

        # Due Date Engine
        if not invoice_data.get('payment_due_date'):
            from datetime import timedelta
            import calendar
            invoice_date = invoice_data.get('date') or datetime.date.today()
            
            if isinstance(invoice_date, str):
                try:
                    invoice_date = datetime.datetime.strptime(invoice_date, "%Y-%m-%d").date()
                except ValueError:
                    invoice_date = datetime.date.today()
            
            credit_days = 30
            due_date_based_on = "Days after invoice date"
            
            if customer_record and customer_record.payment_terms:
                from app.models import PaymentTerm
                pt = db.query(PaymentTerm).filter(
                    PaymentTerm.term_name == customer_record.payment_terms
                ).first()
                if pt:
                    credit_days = pt.credit_days or 0
                    due_date_based_on = pt.due_date_based_on or "Days after invoice date"
            
            if "end of" in due_date_based_on.lower() or "end of month" in due_date_based_on.lower():
                last_day = calendar.monthrange(invoice_date.year, invoice_date.month)[1]
                end_of_month = invoice_date.replace(day=last_day)
                invoice_data['payment_due_date'] = end_of_month + timedelta(days=credit_days)
            else:
                invoice_data['payment_due_date'] = invoice_date + timedelta(days=credit_days)

        if invoice_data.get('series') and '#' in invoice_data['series']:
            invoice_data['series'] = make_autoname(invoice_data['series'], db)
        
        db_invoice = models.SalesInvoice(**invoice_data)
        db.add(db_invoice)
        db.flush() # To get db_invoice.id

        # Items
        for item in sales_invoice.items:
            item_data = item.model_dump()
            if 'conversion_factor' in item_data:
                item_data['uom_conversion_factor'] = item_data.pop('conversion_factor')
            if 'warehouse' in item_data:
                item_data['delivery_warehouse'] = item_data.pop('warehouse')
            if 'delivery_date' not in item_data or item_data['delivery_date'] is None:
                item_data['delivery_date'] = invoice_data.get('date') or datetime.date.today()
            if 'item_name' not in item_data or item_data['item_name'] is None:
                item_data['item_name'] = ""
            if 'uom' not in item_data or item_data['uom'] is None:
                item_data['uom'] = ""
            if not item_data.get('quantity') and item_data.get('qty'):
                item_data['quantity'] = item_data['qty']
            if not item_data.get('qty') and item_data.get('quantity'):
                item_data['qty'] = item_data['quantity']
                
            db_item = models.ItemTableDetails(**item_data, sales_invoice_id=db_invoice.id)
            db.add(db_item)

        # Taxes
        for tax in sales_invoice.sales_taxes:
            tax_data = tax.model_dump(exclude={'net_amount'})
            if 'type' in tax_data:
                tax_data['tax_type'] = tax_data.pop('type')
            db_tax = models.SalesInvoiceTax(**tax_data, sales_invoice_id=db_invoice.id)
            db.add(db_tax)

        # Payment Schedule
        for schedule in sales_invoice.payment_schedule:
            schedule_data = schedule.model_dump()
            db_schedule = models.SalesInvoicePaymentSchedule(**schedule_data, sales_invoice_id=db_invoice.id)
            db.add(db_schedule)

        # Sales Team
        for team in sales_invoice.sales_team:
            team_data = team.model_dump()
            db_team = models.SalesInvoiceTeam(**team_data, sales_invoice_id=db_invoice.id)
            db.add(db_team)

        # Advances
        for advance in sales_invoice.advances:
            advance_data = advance.model_dump()
            db_advance = models.SalesInvoiceAdvance(**advance_data, sales_invoice_id=db_invoice.id)
            db.add(db_advance)

        # Addresses
        _sync_invoice_addresses(db, db_invoice, sales_invoice.addresses)

        # Stock processing on direct submission
        if db_invoice.doc_status == "Submitted":
            _process_stock_for_invoice(db, db_invoice, sales_invoice.items, user_email)

        db.commit()
        
        # Log creation activity
        log_activity(
            db=db,
            entity_type="SalesInvoice",
            entity_id=str(db_invoice.id),
            action="Created",
            description="You created this",
            user_email="Administrator"
        )
        
        return db_invoice
    
    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except exc.SQLAlchemyError as e:
        db.rollback()
        logger.error(f"Database error while creating SalesInvoice: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        logger.error(f"Unexpected error while creating SalesInvoice: {e}")
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {str(e)}")


@router.get("/", response_model=List[schemas.SalesInvoice])
def read_sales_invoices(
    skip: int = 0, 
    limit: int = 100, 
    sales_order_id: Optional[str] = Query(None),
    delivery_note_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = filter_query_by_owner(
        db.query(models.SalesInvoice).options(
            selectinload(models.SalesInvoice.items),
            selectinload(models.SalesInvoice.sales_taxes),
            selectinload(models.SalesInvoice.payment_schedule),
            selectinload(models.SalesInvoice.sales_team),
            selectinload(models.SalesInvoice.advances)
        ), 
        models.SalesInvoice, 
        db, 
        current_user, 
        "SalesInvoice", 
        "read"
    )
    if sales_order_id:
        query = query.filter(models.SalesInvoice.sales_order == sales_order_id)
    if delivery_note_id:
        query = query.filter(models.SalesInvoice.delivery_note == delivery_note_id)
    return query.order_by(models.SalesInvoice.id.desc()).offset(skip).limit(limit).all()


@router.get("/count-by-sales-order/{sales_order_id}")
def count_invoices_by_sales_order(sales_order_id: str, request: Request, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "SalesInvoice", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(*) FROM {schema}.sales_invoices 
        WHERE doc_status = 'Submitted'
          AND (
              sales_order = :so_id 
              OR sales_order IN (SELECT id::text FROM {schema}.sales_orders WHERE series = :so_id)
              OR sales_order IN (SELECT series FROM {schema}.sales_orders WHERE id::text = :so_id)
          )
    """
    result = db.execute(text(query_str), {"so_id": sales_order_id}).scalar()
    return {"count": result or 0}


@router.get("/count-by-delivery-note/{delivery_note_id}")
def count_invoices_by_delivery_note(delivery_note_id: str, request: Request, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "SalesInvoice", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(*) FROM {schema}.sales_invoices 
        WHERE doc_status = 'Submitted'
          AND COALESCE(is_return, false) = false
          AND (
              delivery_note = :dn_id 
              OR delivery_note IN (SELECT id::text FROM {schema}.delivery_notes WHERE series = :dn_id)
              OR delivery_note IN (SELECT series FROM {schema}.delivery_notes WHERE id::text = :dn_id)
          )
    """
    result = db.execute(text(query_str), {"dn_id": delivery_note_id}).scalar()
    return {"count": result or 0}


@router.get("/count-returns/{invoice_id}")
def count_returns_by_sales_invoice(invoice_id: str, request: Request, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "SalesInvoice", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(*) FROM {schema}.sales_invoices
        WHERE is_return = true
          AND doc_status = 'Submitted'
          AND (
              COALESCE(custom_fields->>'return_against', custom_fields->'custom_fields'->>'return_against') = :inv_id
              OR COALESCE(custom_fields->>'return_against_series', custom_fields->'custom_fields'->>'return_against_series') = :inv_id
              OR COALESCE(custom_fields->>'return_against', custom_fields->'custom_fields'->>'return_against') IN (SELECT id::text FROM {schema}.sales_invoices WHERE series = :inv_id)
              OR COALESCE(custom_fields->>'return_against', custom_fields->'custom_fields'->>'return_against') IN (SELECT series FROM {schema}.sales_invoices WHERE id::text = :inv_id)
              OR COALESCE(custom_fields->>'return_against_series', custom_fields->'custom_fields'->>'return_against_series') IN (SELECT series FROM {schema}.sales_invoices WHERE id::text = :inv_id)
          )
    """
    result = db.execute(text(query_str), {"inv_id": invoice_id}).scalar()
    return {"count": result or 0}


@router.get("/{invoice_id}", response_model=schemas.SalesInvoice)
def read_sales_invoice(invoice_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    invoice = db.query(models.SalesInvoice).options(
        selectinload(models.SalesInvoice.items),
        selectinload(models.SalesInvoice.sales_taxes),
        selectinload(models.SalesInvoice.payment_schedule),
        selectinload(models.SalesInvoice.sales_team),
        selectinload(models.SalesInvoice.advances)
    ).filter(models.SalesInvoice.id == invoice_id).first()
    if invoice is None:
        raise HTTPException(status_code=404, detail="Sales Invoice not found")
    check_doc_permission(db, current_user, "SalesInvoice", "read", record=invoice)
    return invoice


def _check_linked_payment_entries(db: Session, invoice: models.SalesInvoice, action: str):
    """Ensure no active (or any, on delete) Payment Entry references this Sales Invoice."""
    from app.utils import check_no_linked_docs
    si_keys = [str(invoice.id)] + ([invoice.series] if invoice.series else [])
    check_no_linked_docs(
        db,
        "Sales Invoice",
        str(invoice.series or invoice.id),
        [
            (
                models.PaymentEntry,
                or_(
                    models.PaymentEntry.sales_invoice_id.in_(si_keys),
                    models.PaymentEntry.references.any(
                        (models.PaymentEntryReference.reference_doctype == "Sales Invoice")
                        & (models.PaymentEntryReference.reference_name.in_(si_keys))
                    ),
                ),
                "Payment Entry",
                "series",
            ),
        ],
        action=action,
    )


@router.delete("/{invoice_id}")
def delete_sales_invoice(invoice_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    invoice = db.query(models.SalesInvoice).filter(models.SalesInvoice.id == invoice_id).first()
    if invoice is None:
        raise HTTPException(status_code=404, detail="Sales Invoice not found")
    check_doc_permission(db, current_user, "SalesInvoice", "delete", record=invoice)
    if invoice.doc_status == "Submitted":
        raise HTTPException(status_code=400, detail="Cannot delete a Submitted sales invoice. Cancel it first.")

    _check_linked_payment_entries(db, invoice, action="delete")

    db.delete(invoice)
    db.commit()
    return {"message": "Sales Invoice deleted successfully"}


@router.put("/{invoice_id}", response_model=schemas.SalesInvoice)
def update_sales_invoice(
    invoice_id: int,
    payload: schemas.SalesInvoiceCreate,
    db: Session = Depends(get_db),
    current_user: Optional[Any] = Depends(get_current_user)
):
    user_email = _get_user_email(current_user)
    try:
        db_invoice = db.query(models.SalesInvoice).filter(models.SalesInvoice.id == invoice_id).first()
        if not db_invoice:
            raise HTTPException(status_code=404, detail="Sales Invoice not found")

        check_doc_permission(db, current_user, "SalesInvoice", "write", record=db_invoice)

        # Track changes and update main fields
        invoice_data = payload.model_dump(exclude={'items', 'sales_taxes', 'payment_schedule', 'sales_team', 'advances', 'addresses'})
        if invoice_data.get('date') == '': invoice_data['date'] = None
        if invoice_data.get('payment_due_date') == '': invoice_data['payment_due_date'] = None
        
        # Calculate outstanding amount
        grand_total = float(invoice_data.get('grand_total') or getattr(db_invoice, 'grand_total', 0.0))
        total_advance = float(invoice_data.get('total_advance') or getattr(db_invoice, 'total_advance', 0.0))
        invoice_data['outstanding_amount'] = grand_total - total_advance
        
        if 'series' in invoice_data:
            del invoice_data['series']
        if 'amended_from' in invoice_data:
            del invoice_data['amended_from']
            
        is_submitting = payload.doc_status == "Submitted" and db_invoice.doc_status != "Submitted"
        is_cancelling = payload.doc_status == "Cancelled" and db_invoice.doc_status == "Submitted"
        if is_submitting:
            check_doc_permission(db, current_user, "SalesInvoice", "submit", record=db_invoice)
        if is_cancelling:
            check_doc_permission(db, current_user, "SalesInvoice", "cancel", record=db_invoice)
            _check_linked_payment_entries(db, db_invoice, action="cancel")

        changes = []
        for key, value in invoice_data.items():
            old_value = getattr(db_invoice, key, None)
            old_str = str(old_value) if old_value is not None else ""
            new_str = str(value) if value is not None else ""
            if old_str != new_str:
                changes.append(f"{key.replace('_', ' ').title()} from '{old_str}' to '{new_str}'")
            setattr(db_invoice, key, value)
            
        from app.models import Customer
        customer_record = db.query(Customer).filter(
            (Customer.customer_name == db_invoice.customer) | 
            (Customer.id == db_invoice.customer) |
            (Customer.customer_code == db_invoice.customer)
        ).first()

        if customer_record:
            if customer_record.disabled or str(customer_record.status).lower() == "disabled":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Invoice. Customer '{customer_record.customer_name}' is disabled."
                )
            if getattr(customer_record, "is_frozen", False):
                reason = customer_record.freeze_reason or "Account is frozen"
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Invoice. Customer '{customer_record.customer_name}' is frozen ({reason})."
                )

        if is_submitting:
            validate_invoice_submission(db, {**invoice_data, "grand_total": db_invoice.grand_total, "date": db_invoice.date}, customer_record)
            
        if is_submitting and getattr(db_invoice, "amended_from", None):
            import re
            
            original_invoice = db.query(models.SalesInvoice).filter(models.SalesInvoice.id == int(str(db_invoice.amended_from))).first()
            if original_invoice:
                base_series = str(original_invoice.series or "")
                if base_series:
                    match = re.search(r'-([1-9]\d*)$', base_series)
                    if match:
                        base_series = base_series[:match.start()]
                    
                    max_suffix = 0
                    all_series = db.query(models.SalesInvoice.series).filter(models.SalesInvoice.series.like(f"{base_series}-%")).all()
                    for doc in all_series:
                        series_val = doc[0]
                        if series_val:
                            s_match = re.search(r'-([1-9]\d*)$', series_val)
                            if s_match:
                                val = int(s_match.group(1))
                                if val > max_suffix:
                                    max_suffix = val
                                    
                    next_suffix = max_suffix + 1
                    
                    if match:
                        new_series = f"{base_series}-{next_suffix}"
                    else:
                        new_series = f"{original_invoice.series}-{next_suffix}"
                        
                    db_invoice.series = new_series
                    db_invoice.amended_from = None
                    changes.append(f"Series updated to '{new_series}'")
                
        if is_submitting:
            from app.services.gl_service import make_gl_entries
            grand_total = float(db_invoice.grand_total or 0.0)
            if grand_total > 0:
                debit_acc = getattr(db_invoice, "debit_to", None) or "Accounts Receivable"
                income_acc = getattr(db_invoice, "income_account", None) or "Sales"
                p_date = str(db_invoice.date or "")
                make_gl_entries([
                    {
                        "posting_date": p_date,
                        "account": debit_acc,
                        "party_type": "Customer",
                        "party": db_invoice.customer,
                        "debit": grand_total,
                        "credit": 0.0,
                        "against": income_acc,
                        "voucher_type": "Sales Invoice",
                        "voucher_no": db_invoice.series or str(db_invoice.id),
                        "cost_center": getattr(db_invoice, "cost_center", None),
                        "project": getattr(db_invoice, "project", None),
                        "company": getattr(db_invoice, "company", None),
                    },
                    {
                        "posting_date": p_date,
                        "account": income_acc,
                        "debit": 0.0,
                        "credit": grand_total,
                        "against": db_invoice.customer or debit_acc,
                        "voucher_type": "Sales Invoice",
                        "voucher_no": db_invoice.series or str(db_invoice.id),
                        "cost_center": getattr(db_invoice, "cost_center", None),
                        "project": getattr(db_invoice, "project", None),
                        "company": getattr(db_invoice, "company", None),
                    },
                ], db)
        elif is_cancelling:
            from app.services.gl_service import make_gl_entries
            make_gl_entries([{
                "voucher_type": "Sales Invoice",
                "voucher_no": db_invoice.series or str(db_invoice.id),
            }], db, cancel=True)

        desc = ""
        if changes:
            desc = "You changed the value of " + ", ".join(changes)

        # Delete existing children
        db.query(models.ItemTableDetails).filter(models.ItemTableDetails.sales_invoice_id == invoice_id).delete()
        db.query(models.SalesInvoiceTax).filter(models.SalesInvoiceTax.sales_invoice_id == invoice_id).delete()
        db.query(models.SalesInvoicePaymentSchedule).filter(models.SalesInvoicePaymentSchedule.sales_invoice_id == invoice_id).delete()
        db.query(models.SalesInvoiceTeam).filter(models.SalesInvoiceTeam.sales_invoice_id == invoice_id).delete()
        db.query(models.SalesInvoiceAdvance).filter(models.SalesInvoiceAdvance.sales_invoice_id == invoice_id).delete()
        
        # Insert new children
        for item in payload.items:
            item_data = item.model_dump()
            if 'conversion_factor' in item_data:
                item_data['uom_conversion_factor'] = item_data.pop('conversion_factor')
            if 'warehouse' in item_data:
                item_data['delivery_warehouse'] = item_data.pop('warehouse')
            if 'delivery_date' not in item_data or item_data['delivery_date'] is None:
                item_data['delivery_date'] = invoice_data.get('date') or datetime.date.today()
            if 'item_name' not in item_data or item_data['item_name'] is None:
                item_data['item_name'] = ""
            if 'uom' not in item_data or item_data['uom'] is None:
                item_data['uom'] = ""
            if not item_data.get('quantity') and item_data.get('qty'):
                item_data['quantity'] = item_data['qty']
            if not item_data.get('qty') and item_data.get('quantity'):
                item_data['qty'] = item_data['quantity']

            db.add(models.ItemTableDetails(**item_data, sales_invoice_id=db_invoice.id))
            
        for tax in payload.sales_taxes:
            tax_data = tax.model_dump(exclude={'net_amount'})
            if 'type' in tax_data:
                tax_data['tax_type'] = tax_data.pop('type')
            db.add(models.SalesInvoiceTax(**tax_data, sales_invoice_id=db_invoice.id))
            
        for schedule in payload.payment_schedule:
            db.add(models.SalesInvoicePaymentSchedule(**schedule.model_dump(), sales_invoice_id=db_invoice.id))
            
        for team in payload.sales_team:
            db.add(models.SalesInvoiceTeam(**team.model_dump(), sales_invoice_id=db_invoice.id))
            
        for advance in payload.advances:
            db.add(models.SalesInvoiceAdvance(**advance.model_dump(), sales_invoice_id=db_invoice.id))
            
        _sync_invoice_addresses(db, db_invoice, payload.addresses)

        # Process stock updates on submission
        if is_submitting:
            _process_stock_for_invoice(db, db_invoice, payload.items, user_email)

        # Process stock rollback on cancellation
        if is_cancelling:
            _cancel_stock_for_invoice(db, db_invoice, user_email)

        db.commit()
        
        if desc:
            log_activity(db, "SalesInvoice", str(invoice_id), "Updated", desc, "Administrator")
            
        return db_invoice
        
    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except exc.SQLAlchemyError as e:
        db.rollback()
        logger.error(f"Database error while updating SalesInvoice: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        logger.error(f"Unexpected error while updating SalesInvoice: {e}")
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {str(e)}")


@router.post("/{invoice_id}/cancel")
def cancel_sales_invoice(
    invoice_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[Any] = Depends(get_current_user)
):
    user_email = _get_user_email(current_user)
    db_invoice = db.query(models.SalesInvoice).filter(models.SalesInvoice.id == invoice_id).first()
    if not db_invoice:
        raise HTTPException(status_code=404, detail="Sales Invoice not found")
    check_doc_permission(db, current_user, "SalesInvoice", "cancel", record=db_invoice)
    if db_invoice.doc_status != "Submitted":
        raise HTTPException(status_code=400, detail="Only Submitted sales invoices can be cancelled")

    _check_linked_payment_entries(db, db_invoice, action="cancel")

    try:
        db_invoice.doc_status = "Cancelled"
        _cancel_stock_for_invoice(db, db_invoice, user_email)
        db.commit()
        return {"message": "Sales invoice cancelled successfully", "id": invoice_id}
    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error cancelling sales invoice: {str(e)}")


@router.post("/{invoice_id}/amend")
def amend_sales_invoice(
    invoice_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Amend a Cancelled sales invoice - makes the existing document editable again (reverts to Draft)"""
    db_invoice = db.query(models.SalesInvoice).filter(models.SalesInvoice.id == invoice_id).first()
    if not db_invoice:
        raise HTTPException(status_code=404, detail="Sales Invoice not found")
    check_doc_permission(db, current_user, "SalesInvoice", "write", record=db_invoice)
        
    if db_invoice.doc_status != "Cancelled" and db_invoice.doc_status != "2" and db_invoice.doc_status != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled sales invoices can be amended")
    
    db_invoice.doc_status = "Draft"
    db_invoice.amended_from = str(db_invoice.id)
    db.commit()
    return {"message": "Sales invoice amended successfully"}