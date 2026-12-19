from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

router = APIRouter()

# POST PO
@router.post("/api/purchase-orders/", response_model=dict, status_code=201)
def create_purchase_order(
    order: schemas.PurchaseOrderCreate, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PurchaseOrder", "create")
    if order.status == "Submitted":
        check_doc_permission(db, current_user, "PurchaseOrder", "submit")

    try:
        generated_series = make_autoname(order.series, db) if order.series and '#' in order.series else order.series
                    
        db_order = models.PurchaseOrder(
            series=generated_series,
            date=order.date,
            posting_time=order.posting_time,
            supplier=order.supplier,
            currency=order.currency,
            exchange_rate=order.exchange_rate,
            base_currency=order.base_currency,
            base_amount=order.base_amount,
            price_list=order.price_list,
            required_by=order.required_by,
            apply_tax_withholding_amount=order.apply_tax_withholding_amount,
            is_subcontracted=order.is_subcontracted,
            cost_center=order.cost_center,
            project=order.project,
            scan_barcode=order.scan_barcode,
            set_target_warehouse=order.set_target_warehouse,
            total_quantity=order.total_quantity,
            total=order.total,
            tax_category=order.tax_category,
            shipping_rule=order.shipping_rule,
            incoterm=order.incoterm,
            purchase_taxes_and_charges_template=order.purchase_taxes_and_charges_template,
            total_taxes_and_charges=order.total_taxes_and_charges,
            grand_total=order.grand_total,
            disable_rounded_total=order.disable_rounded_total,
            advance_paid=order.advance_paid,
            payment_terms=order.payment_terms,
            tc_name=order.tc_name,
            tc_details=order.tc_details,
            permit_number=order.permit_number,
            reverse_charge_applicable=order.reverse_charge_applicable,
            reverse_charge_applicable_vat2=order.reverse_charge_applicable_vat2,
            recoverable_standard_rated_expenses=order.recoverable_standard_rated_expenses,
            print_heading=order.print_heading,
            print_language=order.print_language,
            net_total=order.net_total,
            custom_fields=order.custom_fields or {},
            from_date=order.from_date,
            to_date=order.to_date,
            is_internal_supplier=order.is_internal_supplier,
            tags=order.tags,
            status=order.status
        )
        
        db.add(db_order)
        db.commit()
        db.refresh(db_order)

        # Items
        for item in (order.items or []):
            db_item = models.PurchaseOrderItem(
                purchase_order_id=db_order.id,
                item_code=item.item_code,
                qty=item.qty,
                uom=item.uom,
                rate=item.rate,
                amount=item.amount
            )
            db.add(db_item)

        # Taxes
        for tax in (order.taxes or []):
            db_tax = models.PurchaseOrderTax(
                purchase_order_id=db_order.id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)

        # Payment Schedule
        for ps in (order.payment_schedule or []):
            db_ps = models.PurchaseOrderPaymentSchedule(
                purchase_order_id=db_order.id,
                payment_term=ps.payment_term,
                description=ps.description,
                due_date=ps.due_date,
                invoice_portion=ps.invoice_portion,
                payment_amount=ps.payment_amount
            )
            db.add(db_ps)

        # Addresses
        if order.addresses is not None:
            for addr_payload in order.addresses:
                addr_id = addr_payload.get('address_id')
                
                if not addr_id:
                    db_address = models.Address(
                        address_title=addr_payload.get('address_title', 'Purchase Order Address'),
                        address_type=addr_payload.get('address_type', 'Office'),
                        address_line1=addr_payload.get('address_line1', ''),
                        address_line2=addr_payload.get('address_line2', None),
                        city=addr_payload.get('city', ''),
                        state=addr_payload.get('state', ''),
                        country=addr_payload.get('country', 'India'),
                        is_primary_address=addr_payload.get('is_primary_address', False),
                        is_shipping_address=addr_payload.get('is_shipping_address', False)
                    )
                    db.add(db_address)
                    db.flush()
                    addr_id = db_address.id

                db_link = models.AddressLink(
                    address_id=addr_id,
                    link_doctype="Purchase Order",
                    link_name=str(db_order.id),
                    link_title=str(db_order.id)
                )
                db.add(db_link)

        db.commit()
        db.refresh(db_order)
        
        return {"message": "Purchase Order created successfully", "purchase_order_id": db_order.id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# GET LIST
@router.get("/api/purchase-orders/", response_model=list[schemas.PurchaseOrder])
def get_purchase_orders(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return filter_query_by_owner(db.query(models.PurchaseOrder), models.PurchaseOrder, db, current_user, "PurchaseOrder", "read").order_by(models.PurchaseOrder.id.desc()).all()

# GET SINGLE
@router.get("/api/purchase-orders/{order_id}", response_model=schemas.PurchaseOrder)
def get_purchase_order(
    order_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_order = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Purchase Order not found")
    check_doc_permission(db, current_user, "PurchaseOrder", "read", record=db_order)
    return db_order

# PUT
@router.put("/api/purchase-orders/{order_id}")
def update_purchase_order(
    order_id: int, 
    order: schemas.PurchaseOrderCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_order = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == order_id).first()
        if not db_order:
            raise HTTPException(status_code=404, detail="Purchase Order not found")

        check_doc_permission(db, current_user, "PurchaseOrder", "write", record=db_order)

        is_submitting = order.status == "Submitted" and db_order.status != "Submitted"
        is_cancelling = (order.status == "Cancelled" or order.status == "2") and db_order.status == "Submitted"

        if is_submitting:
            check_doc_permission(db, current_user, "PurchaseOrder", "submit", record=db_order)
        if is_cancelling:
            check_doc_permission(db, current_user, "PurchaseOrder", "cancel", record=db_order)
            from app.utils import check_no_linked_docs
            po_keys = [str(db_order.id)] + ([db_order.series] if db_order.series else [])
            check_no_linked_docs(
                db,
                "Purchase Order",
                str(db_order.series or db_order.id),
                [
                    (models.PurchaseReceipt, models.PurchaseReceipt.purchase_order.in_(po_keys), "Purchase Receipt", "series"),
                    (models.PurchaseInvoice, models.PurchaseInvoice.purchase_order.in_(po_keys), "Purchase Invoice", "series"),
                    (
                        models.PaymentEntry,
                        models.PaymentEntry.references.any(
                            (models.PaymentEntryReference.reference_doctype == "Purchase Order")
                            & (models.PaymentEntryReference.reference_name.in_(po_keys))
                        ),
                        "Payment Entry",
                        "series",
                    ),
                ],
                action="cancel",
            )

        # Update main fields
        for field, value in order.dict(exclude={"items", "taxes", "payment_schedule", "series", "amended_from", "addresses"}).items():
            setattr(db_order, field, value)

        if is_submitting and db_order.amended_from:
            import re
            original_order = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == int(db_order.amended_from)).first()
            if original_order:
                base_series = original_order.series
                match = re.search(r'-([1-9]\d*)$', base_series)
                if match:
                    base_series = base_series[:match.start()]
                
                max_suffix = 0
                all_series = db.query(models.PurchaseOrder.series).filter(models.PurchaseOrder.series.like(f"{base_series}-%")).all()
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
                    db_order.series = f"{base_series}-{next_suffix}"
                else:
                    db_order.series = f"{base_series}-{next_suffix}"
        elif order.series is not None and db_order.series != order.series and not (db_order.status != "Draft" and is_submitting):
            db_order.series = order.series

        # Clear and recreate nested items
        db.query(models.PurchaseOrderItem).filter(models.PurchaseOrderItem.purchase_order_id == order_id).delete()
        for item in (order.items or []):
            db.add(models.PurchaseOrderItem(purchase_order_id=order_id, **item.dict()))

        db.query(models.PurchaseOrderTax).filter(models.PurchaseOrderTax.purchase_order_id == order_id).delete()
        for tax in (order.taxes or []):
            db.add(models.PurchaseOrderTax(purchase_order_id=order_id, **tax.dict()))

        db.query(models.PurchaseOrderPaymentSchedule).filter(models.PurchaseOrderPaymentSchedule.purchase_order_id == order_id).delete()
        for ps in (order.payment_schedule or []):
            db.add(models.PurchaseOrderPaymentSchedule(purchase_order_id=order_id, **ps.dict()))

        if order.addresses is not None:
            # Delete old links
            db.query(models.AddressLink).filter(
                models.AddressLink.link_doctype == "Purchase Order",
                models.AddressLink.link_name == str(order_id)
            ).delete()
            
            for addr_payload in order.addresses:
                addr_id = addr_payload.get('address_id')
                
                if not addr_id:
                    db_address = models.Address(
                        address_title=addr_payload.get('address_title', 'Purchase Order Address'),
                        address_type=addr_payload.get('address_type', 'Office'),
                        address_line1=addr_payload.get('address_line1', ''),
                        address_line2=addr_payload.get('address_line2', None),
                        city=addr_payload.get('city', ''),
                        state=addr_payload.get('state', ''),
                        country=addr_payload.get('country', 'India'),
                        is_primary_address=addr_payload.get('is_primary_address', False),
                        is_shipping_address=addr_payload.get('is_shipping_address', False)
                    )
                    db.add(db_address)
                    db.flush()
                    addr_id = db_address.id

                db_link = models.AddressLink(
                    address_id=addr_id,
                    link_doctype="Purchase Order",
                    link_name=str(order_id),
                    link_title=str(order_id)
                )
                db.add(db_link)

        db.commit()
        return {"message": "Purchase Order updated successfully"}
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# DELETE
@router.delete("/api/purchase-orders/{order_id}", status_code=204)
def delete_purchase_order(
    order_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_order = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == order_id).first()
        if not db_order:
            raise HTTPException(status_code=404, detail="Purchase Order not found")
        check_doc_permission(db, current_user, "PurchaseOrder", "delete", record=db_order)
        from app.utils import check_no_linked_docs
        po_keys = [str(db_order.id)] + ([db_order.series] if db_order.series else [])
        check_no_linked_docs(
            db,
            "Purchase Order",
            str(db_order.series or db_order.id),
            [
                (models.PurchaseReceipt, models.PurchaseReceipt.purchase_order.in_(po_keys), "Purchase Receipt", "series"),
                (models.PurchaseInvoice, models.PurchaseInvoice.purchase_order.in_(po_keys), "Purchase Invoice", "series"),
                (
                    models.PaymentEntry,
                    models.PaymentEntry.references.any(
                        (models.PaymentEntryReference.reference_doctype == "Purchase Order")
                        & (models.PaymentEntryReference.reference_name.in_(po_keys))
                    ),
                    "Payment Entry",
                    "series",
                ),
            ],
            action="delete",
        )
        db.delete(db_order)
        db.commit()
        return {"message": "Deleted successfully"}
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/purchase-orders/{order_id}/amend")
def amend_purchase_order(
    order_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Amend a Cancelled purchase order - makes the existing document editable again (reverts to Draft)"""
    db_order = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Purchase Order not found")
        
    check_doc_permission(db, current_user, "PurchaseOrder", "write", record=db_order)

    if db_order.status != "Cancelled" and db_order.status != "2" and db_order.status != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled purchase orders can be amended")
    
    db_order.status = "Draft"
    db_order.amended_from = str(db_order.id)
    db.commit()
    return {"message": "Purchase order amended successfully"}
