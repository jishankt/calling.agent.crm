"""
Delivery Note API — CRUD endpoints
  POST   /api/delivery-notes/           create
  GET    /api/delivery-notes/           list all
  GET    /api/delivery-notes/{id}       get single
  PUT    /api/delivery-notes/{id}       update
  DELETE /api/delivery-notes/{id}       delete
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Request, Query
from sqlalchemy.orm import Session, selectinload

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname
from app.services.stock_service import make_stock_ledger_entry, cancel_stock_ledger_entries
from app.services.tracking_service import TrackingValidationError

router = APIRouter()


# ──────────────────────────────────────────────────────────────
# Helpers
# ──────────────────────────────────────────────────────────────

def _resolve_company(db: Session, note_company: Optional[str], warehouse_id: Optional[str]) -> Optional[str]:
    wh_company = None
    if warehouse_id:
        wh_obj = db.query(models.Warehouse).filter(models.Warehouse.id == warehouse_id).first()
        if not wh_obj:
            wh_obj = db.query(models.Warehouse).filter(models.Warehouse.warehouse_name == warehouse_id).first()
        if wh_obj and wh_obj.company:
            wh_company = wh_obj.company
    if not wh_company and note_company:
        wh_company = note_company
    return wh_company

def _build_note(data: schemas.DeliveryNoteCreate) -> models.DeliveryNote:
    """Create a DeliveryNote ORM instance from schema data (no children)."""
    return models.DeliveryNote(
        series=data.series,
        date=data.date,
        posting_time=data.posting_time,
        is_return=data.is_return,
        customer=data.customer,
        sales_order=data.sales_order,
        cost_center=data.cost_center,
        project=data.project,
        currency=data.currency,
        price_list=data.price_list,
        tax_category=data.tax_category,
        sales_taxes_template=data.sales_taxes_template,
        total_quantity=data.total_quantity,
        subtotal=data.subtotal,
        total_taxes=data.total_taxes,
        net_total=data.net_total,
        grand_total=data.grand_total,
        additional_discount_amount=data.additional_discount_amount,
        additional_discount_percent=data.additional_discount_percent,
        additional_discount_on=data.additional_discount_on,
        coupon_code=data.coupon_code,
        coupon_discount_amount=data.coupon_discount_amount,
        customer_address=data.customer_address,
        contact_person=data.contact_person,
        territory=data.territory,
        shipping_address_name=data.shipping_address_name,
        dispatch_address_name=data.dispatch_address_name,
        customer_gstin=data.customer_gstin,
        company_address_name=data.company_address_name,
        company_contact_person=data.company_contact_person,
        company_trn=data.company_trn,
        company_address_display=data.company_address_display,
        tc_name=data.tc_name,
        tc_details=data.tc_details,
        source=data.source,
        campaign=data.campaign,
        inter_company_order_reference=data.inter_company_order_reference,
        company=data.company,
        amended_from=data.amended_from,
        letter_head=data.letter_head,
        assigned_to=data.assigned_to,
        set_source_warehouse=data.set_source_warehouse,
        tags=data.tags,
        ignore_pricing_rule=data.ignore_pricing_rule,
        group_same_items=data.group_same_items,
        attachments=data.attachments,
        doc_status=data.doc_status,
        custom_fields=data.custom_fields or {},
    )


def _add_children(db: Session, note_id: int, data: schemas.DeliveryNoteCreate):
    """Insert child rows (items + taxes) for a delivery note."""
    for it in data.items:
        db.add(models.DeliveryNoteItem(
            delivery_note_id=note_id,
            item_code=it.item_code,
            item_name=it.item_name or "",
            description=it.description or "",
            qty=it.qty,
            rate=it.rate,
            amount=it.amount,
            total=it.total,
            uom=it.uom or "Nos",
            batch_no=it.batch_no,
            serial_no=it.serial_no,
            manufacturing_date=it.manufacturing_date,
            expiry_date=it.expiry_date,
        ))

    for tx in data.sales_taxes:
        db.add(models.DeliveryNoteTax(
            delivery_note_id=note_id,
            tax_type=tx.type,
            account_head=tx.account_head,
            tax_rate=tx.tax_rate,
            amount=tx.amount,
            total=tx.total,
        ))

    if hasattr(data, "sales_team") and data.sales_team:
        for team in data.sales_team:
            db.add(models.DeliveryNoteSalesTeam(
                delivery_note_id=note_id,
                sales_person=team.sales_person,
                contribution=team.contribution,
                contribution_net_total=team.contribution_net_total,
                commission_rate=team.commission_rate,
                incentives=team.incentives,
            ))



def _delete_children(db: Session, note_id: int):
    """Remove all child rows for a delivery note (before re-inserting)."""
    db.query(models.DeliveryNoteItem).filter(
        models.DeliveryNoteItem.delivery_note_id == note_id
    ).delete()
    db.query(models.DeliveryNoteTax).filter(
        models.DeliveryNoteTax.delivery_note_id == note_id
    ).delete()
    db.query(models.DeliveryNoteSalesTeam).filter(
        models.DeliveryNoteSalesTeam.delivery_note_id == note_id
    ).delete()



# ──────────────────────────────────────────────────────────────
# CREATE
# ──────────────────────────────────────────────────────────────

@router.post("/api/delivery-notes/", response_model=dict, status_code=201)
def create_delivery_note(
    note: schemas.DeliveryNoteCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "DeliveryNote", "create")
    if note.doc_status == "Submitted":
        check_doc_permission(db, current_user, "DeliveryNote", "submit")

    user_email = current_user.get("email") or current_user.get("sub")
    if not getattr(note, "assigned_to", None) and user_email:
        note.assigned_to = user_email

    try:
        from app.utils import validate_transaction_territory
        validate_transaction_territory(db, territory_name=note.territory)
        from app.models import Customer
        from sqlalchemy import or_
        cust_filters = [
            Customer.customer_name == note.customer,
            Customer.customer_code == note.customer
        ]
        if note.customer is not None and str(note.customer).isdigit():
            cust_filters.append(Customer.id == int(note.customer))
        customer_record = db.query(Customer).filter(or_(*cust_filters)).first()

        if customer_record:
            if customer_record.disabled or str(customer_record.status).lower() == "disabled":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Delivery Note. Customer '{customer_record.customer_name}' is disabled."
                )

        if note.series and '#' in note.series:
            note.series = make_autoname(note.series, db)
            
        db_note = _build_note(note)
        db.add(db_note)
        db.flush()  # get db_note.id before commit

        _add_children(db, db_note.id, note)

        if note.doc_status == "Submitted" and note.set_source_warehouse:
            company = _resolve_company(db, note.company, note.set_source_warehouse)
            voucher_type = "Delivery Note Return" if note.is_return else "Delivery Note"
            qty_mult = 1 if note.is_return else -1
            for item in note.items:
                make_stock_ledger_entry(
                    db=db,
                    item_code=item.item_code,
                    warehouse=note.set_source_warehouse,
                    posting_date=note.date,
                    posting_time=note.posting_time,
                    voucher_type=voucher_type,
                    voucher_no=db_note.series,
                    actual_qty=float(item.qty) * qty_mult,
                    incoming_rate=float(item.rate or 0),
                    company=company,
                    batch_no=item.batch_no,
                    serial_no=item.serial_no,
                    manufacturing_date=item.manufacturing_date,
                    expiry_date=item.expiry_date,
                )

        db.commit()
        # Removed db.refresh(db_note) to prevent ObjectDeletedError on pooled connections

        return {"message": "Delivery note created successfully", "id": db_note.id}

    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error creating delivery note: {str(e)}")


# ──────────────────────────────────────────────────────────────
# LIST
# ──────────────────────────────────────────────────────────────

@router.get("/api/delivery-notes/", response_model=List[schemas.DeliveryNote])
def list_delivery_notes(
    sales_order_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        query = filter_query_by_owner(db.query(models.DeliveryNote), models.DeliveryNote, db, current_user, "DeliveryNote", "read")
        query = query.options(
            selectinload(models.DeliveryNote.items),
            selectinload(models.DeliveryNote.sales_taxes),
            selectinload(models.DeliveryNote.sales_team)
        )
        if sales_order_id:
            query = query.filter(models.DeliveryNote.sales_order == sales_order_id)
        return query.order_by(models.DeliveryNote.id.desc()).all()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching delivery notes: {str(e)}")

@router.get("/api/delivery-notes/count-by-sales-order/{sales_order_id}")
def count_delivery_notes_by_sales_order(
    sales_order_id: str, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "DeliveryNote", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(*) FROM {schema}.delivery_notes 
        WHERE doc_status = 'Submitted'
          AND COALESCE(is_return, false) = false
          AND (
              sales_order = :so_id 
              OR sales_order IN (SELECT id::text FROM {schema}.sales_orders WHERE series = :so_id)
              OR sales_order IN (SELECT series FROM {schema}.sales_orders WHERE id::text = :so_id)
          )
    """
    result = db.execute(text(query_str), {"so_id": sales_order_id}).scalar()
    return {"count": result or 0}

@router.get("/api/delivery-notes/count-by-sales-invoice/{sales_invoice_id}")
def count_delivery_notes_by_sales_invoice(
    sales_invoice_id: str, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "DeliveryNote", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(*) FROM {schema}.delivery_notes
        WHERE doc_status = 'Submitted'
          AND COALESCE(is_return, false) = false
          AND (
              (custom_fields->>'sales_invoice_id') = :si_id
              OR (custom_fields->>'sales_invoice_pk') = :si_id
              OR (custom_fields->>'sales_invoice_series') = :si_id
              OR (custom_fields->>'sales_invoice_id') IN (SELECT id::text FROM {schema}.sales_invoices WHERE series = :si_id)
              OR (custom_fields->>'sales_invoice_id') IN (SELECT series FROM {schema}.sales_invoices WHERE id::text = :si_id)
              OR (custom_fields->>'sales_invoice_pk') IN (SELECT id::text FROM {schema}.sales_invoices WHERE series = :si_id)
              OR (custom_fields->>'sales_invoice_series') IN (SELECT series FROM {schema}.sales_invoices WHERE id::text = :si_id)
          )
    """
    result = db.execute(text(query_str), {"si_id": sales_invoice_id}).scalar()
    return {"count": result or 0}


@router.get("/api/delivery-notes/count-returns/{note_id}")
def count_returns_by_delivery_note(
    note_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "DeliveryNote", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(*) FROM {schema}.delivery_notes
        WHERE is_return = true
          AND doc_status = 'Submitted'
          AND (
              (custom_fields->>'return_against') = :dn_id
              OR (custom_fields->>'return_against_series') = :dn_id
              OR (custom_fields->>'return_against') IN (SELECT id::text FROM {schema}.delivery_notes WHERE series = :dn_id)
              OR (custom_fields->>'return_against') IN (SELECT series FROM {schema}.delivery_notes WHERE id::text = :dn_id)
              OR (custom_fields->>'return_against_series') IN (SELECT series FROM {schema}.delivery_notes WHERE id::text = :dn_id)
          )
    """
    result = db.execute(text(query_str), {"dn_id": note_id}).scalar()
    return {"count": result or 0}


# ──────────────────────────────────────────────────────────────
# GET SINGLE
# ──────────────────────────────────────────────────────────────

@router.get("/api/delivery-notes/{note_id}", response_model=schemas.DeliveryNote)
def get_delivery_note(
    note_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if str(note_id).isdigit():
        note = db.query(models.DeliveryNote).filter(models.DeliveryNote.id == int(note_id)).first()
    else:
        note = db.query(models.DeliveryNote).filter(models.DeliveryNote.series == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Delivery Note not found")
    check_doc_permission(db, current_user, "DeliveryNote", "read", record=note)
    return note


# ──────────────────────────────────────────────────────────────
# UPDATE
# ──────────────────────────────────────────────────────────────

@router.put("/api/delivery-notes/{note_id}", response_model=dict)
def update_delivery_note(
    note_id: int, 
    note: schemas.DeliveryNoteCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_note = db.query(models.DeliveryNote).filter(models.DeliveryNote.id == note_id).first()
        if not db_note:
            raise HTTPException(status_code=404, detail="Delivery Note not found")

        check_doc_permission(db, current_user, "DeliveryNote", "write", record=db_note)

        from app.models import Customer
        from sqlalchemy import or_
        cust_filters = [
            Customer.customer_name == note.customer,
            Customer.customer_code == note.customer
        ]
        if note.customer is not None and str(note.customer).isdigit():
            cust_filters.append(Customer.id == int(note.customer))
        customer_record = db.query(Customer).filter(or_(*cust_filters)).first()

        if customer_record:
            if customer_record.disabled or str(customer_record.status).lower() == "disabled":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Delivery Note. Customer '{customer_record.customer_name}' is disabled."
                )

        is_submitting = note.doc_status == "Submitted" and db_note.doc_status != "Submitted"
        is_cancelling = note.doc_status == "Cancelled" and db_note.doc_status == "Submitted"

        if is_submitting:
            check_doc_permission(db, current_user, "DeliveryNote", "submit", record=db_note)
        if is_cancelling:
            check_doc_permission(db, current_user, "DeliveryNote", "cancel", record=db_note)
            from app.utils import check_no_linked_docs
            dn_keys = [str(db_note.id)] + ([db_note.series] if db_note.series else [])
            check_no_linked_docs(
                db,
                "Delivery Note",
                str(db_note.series or db_note.id),
                [
                    (models.SalesInvoice, models.SalesInvoice.delivery_note.in_(dn_keys), "Sales Invoice", "series"),
                    (
                        models.DeliveryTrip,
                        models.DeliveryTrip.stops.any(
                            models.DeliveryTripStop.delivery_note.in_(dn_keys)
                        ),
                        "Delivery Trip",
                        "series",
                    ),
                ],
                action="cancel",
            )

        # Update scalar fields
        update_data = note.model_dump(exclude={"items", "sales_taxes", "sales_team"})
        if "territory" in update_data:
            from app.utils import validate_transaction_territory
            validate_transaction_territory(
                db,
                territory_name=update_data.get("territory"),
                existing_name=db_note.territory,
                is_update=True,
            )
        if 'series' in update_data:
            del update_data['series']
        if 'amended_from' in update_data:
            del update_data['amended_from']
            
        for key, value in update_data.items():
            setattr(db_note, key, value)

        # Replace children
        _delete_children(db, note_id)
        db.flush()
        _add_children(db, note_id, note)

        if is_submitting and getattr(db_note, "amended_from", None):
            import re
            original_note = db.query(models.DeliveryNote).filter(models.DeliveryNote.id == int(str(db_note.amended_from))).first()
            if original_note:
                base_series = str(original_note.series or "")
                if base_series:
                    match = re.search(r'-([1-9]\d*)$', base_series)
                    if match:
                        base_series = base_series[:match.start()]
                    
                    max_suffix = 0
                    all_series = db.query(models.DeliveryNote.series).filter(models.DeliveryNote.series.like(f"{base_series}-%")).all()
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
                        new_series = f"{base_series}-{next_suffix}"
                        
                    db_note.series = new_series
                    db_note.amended_from = None

        if is_submitting and note.set_source_warehouse:
            company = _resolve_company(db, note.company or db_note.company, note.set_source_warehouse)
            voucher_type = "Delivery Note Return" if (note.is_return or db_note.is_return) else "Delivery Note"
            qty_mult = 1 if (note.is_return or db_note.is_return) else -1
            for item in note.items:
                make_stock_ledger_entry(
                    db=db,
                    item_code=item.item_code,
                    warehouse=note.set_source_warehouse,
                    posting_date=note.date,
                    posting_time=note.posting_time,
                    voucher_type=voucher_type,
                    voucher_no=db_note.series,
                    actual_qty=float(item.qty) * qty_mult,
                    incoming_rate=float(item.rate or 0),
                    company=company,
                    batch_no=item.batch_no,
                    serial_no=item.serial_no,
                    manufacturing_date=item.manufacturing_date,
                    expiry_date=item.expiry_date,
                )

        if is_cancelling:
            cancel_voucher_type = "Delivery Note Return" if db_note.is_return else "Delivery Note"
            cancel_stock_ledger_entries(db, cancel_voucher_type, db_note.series)

        db.commit()
        return {"message": "Delivery note updated successfully", "id": note_id}

    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error updating delivery note: {str(e)}")


# ──────────────────────────────────────────────────────────────
# DELETE
# ──────────────────────────────────────────────────────────────

@router.delete("/api/delivery-notes/{note_id}", response_model=dict)
def delete_delivery_note(
    note_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_note = db.query(models.DeliveryNote).filter(models.DeliveryNote.id == note_id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Delivery Note not found")

    check_doc_permission(db, current_user, "DeliveryNote", "delete", record=db_note)

    if db_note.doc_status == "Submitted":
        raise HTTPException(status_code=400, detail="Cannot delete a Submitted delivery note. Cancel it first.")

    from app.utils import check_no_linked_docs
    dn_keys = [str(db_note.id)] + ([db_note.series] if db_note.series else [])
    check_no_linked_docs(
        db,
        "Delivery Note",
        str(db_note.series or db_note.id),
        [
            (models.SalesInvoice, models.SalesInvoice.delivery_note.in_(dn_keys), "Sales Invoice", "series"),
            (
                models.DeliveryTrip,
                models.DeliveryTrip.stops.any(
                    models.DeliveryTripStop.delivery_note.in_(dn_keys)
                ),
                "Delivery Trip",
                "series",
            ),
        ],
        action="delete",
    )

    try:
        _delete_children(db, note_id)
        db.delete(db_note)
        db.commit()
        return {"message": "Delivery note deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error deleting delivery note: {str(e)}")


# ──────────────────────────────────────────────────────────────
# AMEND
# ──────────────────────────────────────────────────────────────

@router.post("/api/delivery-notes/{note_id}/amend")
def amend_delivery_note(
    note_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Amend a Cancelled delivery note - makes the existing document editable again (reverts to Draft)"""
    db_note = db.query(models.DeliveryNote).filter(models.DeliveryNote.id == note_id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Delivery Note not found")
        
    check_doc_permission(db, current_user, "DeliveryNote", "write", record=db_note)

    if db_note.doc_status != "Cancelled":
        raise HTTPException(status_code=400, detail="Only Cancelled delivery notes can be amended")
        
    db_note.doc_status = "Draft"
    db_note.amended_from = str(db_note.id)
    db.commit()
    return {"message": "Delivery note amended successfully"}