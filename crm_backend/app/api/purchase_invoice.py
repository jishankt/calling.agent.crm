from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

router = APIRouter()

@router.post("/api/purchase-invoices/", response_model=dict, status_code=201)
def create_purchase_invoice(
    invoice: schemas.PurchaseInvoiceCreate, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PurchaseInvoice", "create")
    if getattr(invoice, "status", None) == "Submitted":
        check_doc_permission(db, current_user, "PurchaseInvoice", "submit")

    user_email = current_user.get("email") or current_user.get("sub")
    if not getattr(invoice, "assigned_to", None) and user_email:
        invoice.assigned_to = user_email

    try:
        generated_series = make_autoname(invoice.series, db) if invoice.series and '#' in invoice.series else invoice.series
                    
        invoice_data = {
            k: v for k, v in invoice.dict(exclude={"items", "taxes", "payment_schedule", "addresses", "series"}).items()
            if hasattr(models.PurchaseInvoice, k)
        }
        db_invoice = models.PurchaseInvoice(
            series=generated_series,
            **invoice_data
        )
        
        db.add(db_invoice)
        db.commit()
        db.refresh(db_invoice)

        for item in invoice.items:
            db_item = models.PurchaseInvoiceItem(
                purchase_invoice_id=db_invoice.id,
                item_code=item.item_code,
                qty=item.qty,
                uom=item.uom,
                rate=item.rate,
                amount=item.amount
            )
            db.add(db_item)

        for tax in invoice.taxes:
            db_tax = models.PurchaseInvoiceTax(
                purchase_invoice_id=db_invoice.id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)

        for ps in invoice.payment_schedule:
            db_ps = models.PurchaseInvoicePaymentSchedule(
                purchase_invoice_id=db_invoice.id,
                payment_term=ps.payment_term,
                description=ps.description,
                due_date=ps.due_date,
                invoice_portion=ps.invoice_portion,
                payment_amount=ps.payment_amount
            )
            db.add(db_ps)

        if invoice.addresses is not None:
            for addr_payload in invoice.addresses:
                addr_id = addr_payload.get('address_id')
                
                if not addr_id:
                    db_address = models.Address(
                        address_title=addr_payload.get('address_title', 'Purchase Invoice Address'),
                        address_type=addr_payload.get('address_type', 'Office'),
                        address_line1=addr_payload.get('address_line1', ''),
                        address_line2=addr_payload.get('address_line2', None),
                        city=addr_payload.get('city', ''),
                        state=addr_payload.get('state', ''),
                        country=addr_payload.get('country', 'India'),
                        postal_code=addr_payload.get('postal_code', None),
                        is_primary_address=addr_payload.get('is_primary_address', False),
                        is_shipping_address=addr_payload.get('is_shipping_address', False)
                    )
                    db.add(db_address)
                    db.commit()
                    db.refresh(db_address)
                    addr_id = db_address.id

                db_link = models.AddressLink(
                    address_id=addr_id,
                    link_doctype="Purchase Invoice",
                    link_name=str(db_invoice.id)
                )
                db.add(db_link)

        db.commit()
        db.refresh(db_invoice)
        
        return {"message": "Purchase invoice created successfully", "id": db_invoice.id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/purchase-invoices/", response_model=list[schemas.PurchaseInvoice])
def get_purchase_invoices(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return filter_query_by_owner(db.query(models.PurchaseInvoice), models.PurchaseInvoice, db, current_user, "PurchaseInvoice", "read").all()

@router.get("/api/purchase-invoices/{id}", response_model=schemas.PurchaseInvoice)
def get_purchase_invoice(
    id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if id.isdigit():
        db_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.id == int(id)).first()
    else:
        db_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.series == id).first()
    if not db_invoice:
        raise HTTPException(status_code=404, detail="Purchase invoice not found")
        
    check_doc_permission(db, current_user, "PurchaseInvoice", "read", record=db_invoice)

    # Fetch addresses explicitly
    address_links = db.query(models.AddressLink).filter(
        models.AddressLink.link_doctype == "Purchase Invoice",
        models.AddressLink.link_name == str(db_invoice.id)
    ).all()
    
    addresses_data = []
    for link in address_links:
        address = db.query(models.Address).filter(models.Address.id == link.address_id).first()
        if address:
            addresses_data.append(address)
            
    setattr(db_invoice, "addresses", addresses_data)
    
    return db_invoice

@router.put("/api/purchase-invoices/{id}")
def update_purchase_invoice(
    id: str, 
    invoice: schemas.PurchaseInvoiceCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        if id.isdigit():
            db_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.id == int(id)).first()
        else:
            db_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.series == id).first()

        if not db_invoice:
            raise HTTPException(status_code=404, detail="Purchase invoice not found")

        check_doc_permission(db, current_user, "PurchaseInvoice", "write", record=db_invoice)

        is_submitting = invoice.status == "Submitted" and db_invoice.status != "Submitted"
        is_cancelling = (invoice.status == "Cancelled" or invoice.status == "2") and db_invoice.status == "Submitted"

        if is_submitting:
            check_doc_permission(db, current_user, "PurchaseInvoice", "submit", record=db_invoice)
        if is_cancelling:
            check_doc_permission(db, current_user, "PurchaseInvoice", "cancel", record=db_invoice)
            from app.utils import check_no_linked_docs
            pi_keys = [str(db_invoice.id)] + ([db_invoice.series] if db_invoice.series else [])
            check_no_linked_docs(
                db,
                "Purchase Invoice",
                str(db_invoice.series or db_invoice.id),
                [
                    (
                        models.PaymentEntry,
                        (models.PaymentEntry.purchase_invoice_id.in_(pi_keys))
                        | models.PaymentEntry.references.any(
                            (models.PaymentEntryReference.reference_doctype == "Purchase Invoice")
                            & (models.PaymentEntryReference.reference_name.in_(pi_keys))
                        ),
                        "Payment Entry",
                        "series",
                    ),
                    (
                        models.PurchaseInvoice,
                        (models.PurchaseInvoice.id != db_invoice.id)
                        & models.PurchaseInvoice.tags.ilike(f"%Purchase Invoice:{db_invoice.id}%"),
                        "Debit Note",
                        "series",
                    ),
                ],
                action="cancel",
            )

        # Update main fields
        for field, value in invoice.dict(exclude={"items", "taxes", "payment_schedule", "addresses", "series", "amended_from"}).items():
            setattr(db_invoice, field, value)

        if is_submitting and hasattr(db_invoice, "amended_from") and db_invoice.amended_from:
            import re
            original_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.id == int(db_invoice.amended_from)).first()
            if original_invoice:
                base_series = original_invoice.series
                match = re.search(r'-([1-9]\d*)$', base_series)
                if match:
                    base_series = base_series[:match.start()]
                
                max_suffix = 0
                all_series = db.query(models.PurchaseInvoice.series).filter(models.PurchaseInvoice.series.like(f"{base_series}-%")).all()
                for doc in all_series:
                    series_val = doc[0]
                    if series_val:
                        s_match = re.search(r'-([1-9]\d*)$', series_val)
                        if s_match:
                            val = int(s_match.group(1))
                            if val > max_suffix:
                                max_suffix = val
                                
                next_suffix = max_suffix + 1
                db_invoice.series = f"{base_series}-{next_suffix}"
        elif invoice.series is not None and db_invoice.series != invoice.series and not (db_invoice.status != "Draft" and is_submitting):
            db_invoice.series = invoice.series

        # Clear and recreate nested items
        db.query(models.PurchaseInvoiceItem).filter(models.PurchaseInvoiceItem.purchase_invoice_id == db_invoice.id).delete()
        for item in invoice.items:
            db.add(models.PurchaseInvoiceItem(purchase_invoice_id=db_invoice.id, **item.dict()))

        db.query(models.PurchaseInvoiceTax).filter(models.PurchaseInvoiceTax.purchase_invoice_id == db_invoice.id).delete()
        for tax in invoice.taxes:
            db.add(models.PurchaseInvoiceTax(purchase_invoice_id=db_invoice.id, **tax.dict()))

        db.query(models.PurchaseInvoicePaymentSchedule).filter(models.PurchaseInvoicePaymentSchedule.purchase_invoice_id == db_invoice.id).delete()
        for ps in invoice.payment_schedule:
            db.add(models.PurchaseInvoicePaymentSchedule(purchase_invoice_id=db_invoice.id, **ps.dict()))

        if invoice.addresses is not None:
            # Delete old links
            db.query(models.AddressLink).filter(
                models.AddressLink.link_doctype == "Purchase Invoice",
                models.AddressLink.link_name == str(db_invoice.id)
            ).delete()
            
            for addr_data in invoice.addresses:
                addr_id = addr_data.get("id") or addr_data.get("address_id")
                if addr_id:
                    # check if exists
                    existing = db.query(models.AddressLink).filter(
                        models.AddressLink.address_id == addr_id,
                        models.AddressLink.link_doctype == "Purchase Invoice",
                        models.AddressLink.link_name == str(db_invoice.id)
                    ).first()
                    if not existing:
                        new_link = models.AddressLink(
                            address_id=addr_id,
                            link_doctype="Purchase Invoice",
                            link_name=str(db_invoice.id)
                        )
                        db.add(new_link)

        db.commit()
        from app.services.gl_service import make_gl_entries
        vno = db_invoice.series or str(db_invoice.id)
        if is_submitting:
            grand_total = float(getattr(db_invoice, "grand_total", None) or getattr(db_invoice, "total", None) or 0.0)
            if grand_total > 0:
                p_date = str(getattr(db_invoice, "date", "") or "")
                exp_acc = getattr(db_invoice, "expense_account", None) or "Expenses"
                pay_acc = getattr(db_invoice, "credit_to", None) or "Accounts Payable"
                make_gl_entries([
                    {
                        "posting_date": p_date,
                        "account": exp_acc,
                        "debit": grand_total,
                        "credit": 0.0,
                        "against": getattr(db_invoice, "supplier", None) or pay_acc,
                        "voucher_type": "Purchase Invoice",
                        "voucher_no": vno,
                        "cost_center": getattr(db_invoice, "cost_center", None),
                        "project": getattr(db_invoice, "project", None),
                        "company": getattr(db_invoice, "company", None),
                    },
                    {
                        "posting_date": p_date,
                        "account": pay_acc,
                        "party_type": "Supplier",
                        "party": getattr(db_invoice, "supplier", None),
                        "debit": 0.0,
                        "credit": grand_total,
                        "against": exp_acc,
                        "voucher_type": "Purchase Invoice",
                        "voucher_no": vno,
                        "cost_center": getattr(db_invoice, "cost_center", None),
                        "project": getattr(db_invoice, "project", None),
                        "company": getattr(db_invoice, "company", None),
                    },
                ], db)
        elif is_cancelling:
            make_gl_entries([{"voucher_type": "Purchase Invoice", "voucher_no": vno}], db, cancel=True)
        return {"message": "Purchase invoice updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/purchase-invoices/{id}/amend")
def amend_purchase_invoice(
    id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Amend a Cancelled purchase invoice - makes the existing document editable again (reverts to Draft)"""
    if id.isdigit():
        db_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.id == int(id)).first()
    else:
        db_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.series == id).first()

    if not db_invoice:
        raise HTTPException(status_code=404, detail="Purchase Invoice not found")
        
    check_doc_permission(db, current_user, "PurchaseInvoice", "write", record=db_invoice)

    if db_invoice.status != "Cancelled" and db_invoice.status != "2" and db_invoice.status != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled purchase invoices can be amended")
    
    db_invoice.status = "Draft"
    db_invoice.amended_from = str(db_invoice.id)
    db.commit()
    return {"message": "Purchase invoice amended successfully"}

@router.delete("/api/purchase-invoices/{id}")
def delete_purchase_invoice(
    id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if id.isdigit():
        db_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.id == int(id)).first()
    else:
        db_invoice = db.query(models.PurchaseInvoice).filter(models.PurchaseInvoice.series == id).first()
    if not db_invoice:
        raise HTTPException(status_code=404, detail="Purchase invoice not found")
    
    check_doc_permission(db, current_user, "PurchaseInvoice", "delete", record=db_invoice)
    from app.utils import check_no_linked_docs
    pi_keys = [str(db_invoice.id)] + ([db_invoice.series] if db_invoice.series else [])
    check_no_linked_docs(
        db,
        "Purchase Invoice",
        str(db_invoice.series or db_invoice.id),
        [
            (
                models.PaymentEntry,
                (models.PaymentEntry.purchase_invoice_id.in_(pi_keys))
                | models.PaymentEntry.references.any(
                    (models.PaymentEntryReference.reference_doctype == "Purchase Invoice")
                    & (models.PaymentEntryReference.reference_name.in_(pi_keys))
                ),
                "Payment Entry",
                "series",
            ),
            (
                models.PurchaseInvoice,
                (models.PurchaseInvoice.id != db_invoice.id)
                & models.PurchaseInvoice.tags.ilike(f"%Purchase Invoice:{db_invoice.id}%"),
                "Debit Note",
                "series",
            ),
        ],
        action="delete",
    )

    db.delete(db_invoice)
    db.commit()
    return {"message": "Purchase invoice deleted successfully"}

@router.get("/api/purchase-invoices/count-by-purchase-order/{purchase_order_id}")
def count_invoices_by_purchase_order(
    purchase_order_id: str, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PurchaseInvoice", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(*) FROM {schema}.purchase_invoices 
        WHERE purchase_order = :po_id 
           OR purchase_order IN (SELECT id::text FROM {schema}.purchase_orders WHERE series = :po_id)
           OR purchase_order IN (SELECT series FROM {schema}.purchase_orders WHERE id::text = :po_id)
    """
    result = db.execute(text(query_str), {"po_id": purchase_order_id}).scalar()
    return {"count": result or 0}

@router.get("/api/purchase-invoices/count-returns/{invoice_id}")
def count_returns_by_purchase_invoice(
    invoice_id: str, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PurchaseInvoice", "read")
    # Placeholder for avoiding 404
    return {"count": 0}
