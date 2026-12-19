from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname
from app.services.stock_service import make_stock_ledger_entry, cancel_stock_ledger_entries
from app.services.tracking_service import TrackingValidationError

router = APIRouter()

# POST PR
@router.post("/api/purchase-receipts", response_model=dict, status_code=201)
@router.post("/api/purchase-receipts/", response_model=dict, status_code=201)
def create_purchase_receipt(
    order: schemas.PurchaseReceiptCreate, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PurchaseReceipt", "create")
    if order.status == "Submitted":
        check_doc_permission(db, current_user, "PurchaseReceipt", "submit")

    try:
        print("DEBUG: PR Payload received -> purchase_order:", order.purchase_order)
        generated_series = make_autoname(order.series, db) if order.series and '#' in order.series else order.series
                    
        db_order = models.PurchaseReceipt(
            series=generated_series,
            date=order.date,
            posting_time=order.posting_time,
            supplier=order.supplier,
            purchase_order=order.purchase_order,
            currency=order.currency,
            price_list=order.price_list,
            required_by=order.required_by,
            apply_tax_withholding_amount=order.apply_tax_withholding_amount,
            is_subcontracted=order.is_subcontracted,
            cost_center=order.cost_center,
            project=order.project,
            scan_barcode=order.scan_barcode,
            supplier_delivery_note=order.supplier_delivery_note,
            edit_posting_date_and_time=order.edit_posting_date_and_time,
            set_target_warehouse=order.set_target_warehouse or order.accepted_warehouse,
            rejected_warehouse=order.rejected_warehouse,
            total_quantity=order.total_quantity,
            total=order.total,
            tax_category=order.tax_category,
            shipping_rule=order.shipping_rule,
            incoterm=order.incoterm,
            purchase_taxes_and_charges_template=order.purchase_taxes_and_charges_template,
            total_taxes_and_charges=order.total_taxes_and_charges,
            taxes_and_charges_added=order.taxes_and_charges_added,
            taxes_and_charges_deducted=order.taxes_and_charges_deducted,
            grand_total=order.grand_total,
            disable_rounded_total=order.disable_rounded_total,
            apply_additional_discount_on=order.apply_additional_discount_on,
            additional_discount_percentage=order.additional_discount_percentage,
            additional_discount_amount=order.additional_discount_amount,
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
            transporter_name=order.transporter_name,
            vehicle_number=order.vehicle_number,
            vehicle_date=order.vehicle_date,
            instructions=order.instructions,
            remarks=order.remarks,
            consumed_items=order.consumed_items or [],
            custom_fields=order.custom_fields or {},
            from_date=order.from_date,
            to_date=order.to_date,
            is_internal_supplier=order.is_internal_supplier,
            status=order.status
        )
        
        db.add(db_order)
        db.commit()
        db.refresh(db_order)

        wh_company = None
        target_wh = order.set_target_warehouse or order.accepted_warehouse
        if target_wh:
            wh_obj = db.query(models.Warehouse).filter(
                (models.Warehouse.id == target_wh) | (models.Warehouse.warehouse_name == target_wh)
            ).first()
            if wh_obj:
                wh_company = wh_obj.company

        # Items
        for item in order.items:
            resolved_serials = item.serial_no
            if getattr(item, "auto_generate_serials", False) and not resolved_serials:
                from app.services.tracking_service import generate_auto_serials
                cnt = int(abs(float(item.qty or 0)))
                if cnt > 0:
                    resolved_serials = "\n".join(generate_auto_serials(db, item.item_code, cnt, company=wh_company))

            item_wh = item.warehouse or item.delivery_warehouse or target_wh
            db_item = models.PurchaseReceiptItem(
                purchase_receipt_id=db_order.id,
                item_code=item.item_code,
                qty=item.qty,
                uom=item.uom,
                rate=item.rate,
                amount=item.amount,
                batch_no=item.batch_no,
                serial_no=resolved_serials,
                expiry_date=item.expiry_date,
                manufacturing_date=item.manufacturing_date,
                warehouse=item_wh
            )
            db.add(db_item)

            if order.status == "Submitted" and (item_wh or target_wh):
                make_stock_ledger_entry(
                    db=db,
                    item_code=item.item_code,
                    warehouse=item_wh or target_wh,
                    posting_date=order.date,
                    posting_time=order.posting_time,
                    voucher_type="Purchase Receipt",
                    voucher_no=db_order.series,
                    actual_qty=float(item.qty or 0),
                    incoming_rate=float(item.rate or 0),
                    company=wh_company,
                    batch_no=item.batch_no,
                    serial_no=resolved_serials,
                    manufacturing_date=item.manufacturing_date,
                    expiry_date=item.expiry_date
                )

        # Taxes
        for tax in order.taxes:
            db_tax = models.PurchaseReceiptTax(
                purchase_receipt_id=db_order.id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)

        # Payment Schedule
        for ps in order.payment_schedule:
            db_ps = models.PurchaseReceiptPaymentSchedule(
                purchase_receipt_id=db_order.id,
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
                        address_title=addr_payload.get('address_title', 'Purchase Receipt Address'),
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
                    link_doctype="Purchase Receipt",
                    link_name=str(db_order.id),
                    link_title=str(db_order.id)
                )
                db.add(db_link)

        db.commit()
        db.refresh(db_order)
        
        return {"message": "Purchase Receipt created successfully", "purchase_receipt_id": db_order.id}
    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# GET LIST
@router.get("/api/purchase-receipts", response_model=list[schemas.PurchaseReceipt])
@router.get("/api/purchase-receipts/", response_model=list[schemas.PurchaseReceipt])
def get_purchase_receipts(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return filter_query_by_owner(db.query(models.PurchaseReceipt), models.PurchaseReceipt, db, current_user, "PurchaseReceipt", "read").order_by(models.PurchaseReceipt.id.desc()).all()

# GENERATE SERIALS (Must precede /{order_id} to avoid path collision)
@router.get("/api/purchase-receipts/generate-serials")
def get_auto_serials(
    item_code: str, 
    qty: int, 
    company: Optional[str] = None, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PurchaseReceipt", "read")
    if qty <= 0:
        raise HTTPException(status_code=400, detail="Qty must be greater than 0")
    if qty > 1000:
        raise HTTPException(status_code=400, detail="Cannot generate more than 1000 serial numbers at once")
    from app.services.tracking_service import generate_auto_serials
    serials = generate_auto_serials(db, item_code, qty, company=company)
    return {"serial_nos": serials, "formatted": "\n".join(serials)}

# GET SINGLE
@router.get("/api/purchase-receipts/{order_id}", response_model=schemas.PurchaseReceipt)
def get_purchase_receipt(
    order_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_order = db.query(models.PurchaseReceipt).filter(models.PurchaseReceipt.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Purchase Receipt not found")
    check_doc_permission(db, current_user, "PurchaseReceipt", "read", record=db_order)
    return db_order

# PUT
@router.put("/api/purchase-receipts/{order_id}")
def update_purchase_receipt(
    order_id: int, 
    order: schemas.PurchaseReceiptCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_order = db.query(models.PurchaseReceipt).filter(models.PurchaseReceipt.id == order_id).first()
        if not db_order:
            raise HTTPException(status_code=404, detail="Purchase Receipt not found")

        check_doc_permission(db, current_user, "PurchaseReceipt", "write", record=db_order)

        is_submitting = order.status == "Submitted" and db_order.status != "Submitted"
        is_cancelling = (order.status == "Cancelled" or order.status == "2") and db_order.status == "Submitted"

        if is_submitting:
            check_doc_permission(db, current_user, "PurchaseReceipt", "submit", record=db_order)
        if is_cancelling:
            check_doc_permission(db, current_user, "PurchaseReceipt", "cancel", record=db_order)
            from app.utils import check_no_linked_docs
            check_no_linked_docs(
                db,
                "Purchase Receipt",
                str(db_order.series or db_order.id),
                [
                    (models.PurchaseInvoice, models.PurchaseInvoice.tags.ilike(f"%Purchase Receipt:{db_order.id}%"), "Purchase Invoice", "series"),
                    (models.PurchaseReceipt, (models.PurchaseReceipt.id != db_order.id) & models.PurchaseReceipt.tags.ilike(f"%Purchase Receipt:{db_order.id}%"), "Purchase Return", "series"),
                ],
                action="cancel",
            )

        # Update main fields
        for field, value in order.dict(exclude={"items", "taxes", "payment_schedule", "series", "amended_from", "addresses"}).items():
            setattr(db_order, field, value)

        if is_submitting and db_order.amended_from:
            import re
            original_order = db.query(models.PurchaseReceipt).filter(models.PurchaseReceipt.id == int(db_order.amended_from)).first()
            if original_order:
                base_series = original_order.series
                match = re.search(r'-([1-9]\d*)$', base_series)
                if match:
                    base_series = base_series[:match.start()]
                
                max_suffix = 0
                all_series = db.query(models.PurchaseReceipt.series).filter(models.PurchaseReceipt.series.like(f"{base_series}-%")).all()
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

        wh_company = None
        target_wh = order.set_target_warehouse or order.accepted_warehouse
        if target_wh:
            db_order.set_target_warehouse = target_wh
            wh_obj = db.query(models.Warehouse).filter(
                (models.Warehouse.id == target_wh) | (models.Warehouse.warehouse_name == target_wh)
            ).first()
            if wh_obj:
                wh_company = wh_obj.company

        # Clear and recreate nested items
        db.query(models.PurchaseReceiptItem).filter(models.PurchaseReceiptItem.purchase_receipt_id == order_id).delete()
        for item in order.items:
            resolved_serials = item.serial_no
            if getattr(item, "auto_generate_serials", False) and not resolved_serials:
                from app.services.tracking_service import generate_auto_serials
                cnt = int(abs(float(item.qty or 0)))
                if cnt > 0:
                    resolved_serials = "\n".join(generate_auto_serials(db, item.item_code, cnt, company=wh_company))

            item_wh = item.warehouse or item.delivery_warehouse or target_wh
            item_dict = item.dict(exclude={"auto_generate_serials", "delivery_warehouse"})
            item_dict["serial_no"] = resolved_serials
            item_dict["warehouse"] = item_wh
            db.add(models.PurchaseReceiptItem(purchase_receipt_id=order_id, **item_dict))
            if is_submitting and (item_wh or target_wh):
                make_stock_ledger_entry(
                    db=db,
                    item_code=item.item_code,
                    warehouse=item_wh or target_wh,
                    posting_date=order.date,
                    posting_time=order.posting_time,
                    voucher_type="Purchase Receipt",
                    voucher_no=db_order.series,
                    actual_qty=float(item.qty or 0),
                    incoming_rate=float(item.rate or 0),
                    company=wh_company,
                    batch_no=item.batch_no,
                    serial_no=resolved_serials,
                    manufacturing_date=item.manufacturing_date,
                    expiry_date=item.expiry_date
                )

        if is_cancelling:
            cancel_stock_ledger_entries(db, "Purchase Receipt", db_order.series)

        db.query(models.PurchaseReceiptTax).filter(models.PurchaseReceiptTax.purchase_receipt_id == order_id).delete()
        for tax in order.taxes:
            db.add(models.PurchaseReceiptTax(purchase_receipt_id=order_id, **tax.dict()))

        db.query(models.PurchaseReceiptPaymentSchedule).filter(models.PurchaseReceiptPaymentSchedule.purchase_receipt_id == order_id).delete()
        for ps in order.payment_schedule:
            db.add(models.PurchaseReceiptPaymentSchedule(purchase_receipt_id=order_id, **ps.dict()))

        if order.addresses is not None:
            # Delete old links
            db.query(models.AddressLink).filter(
                models.AddressLink.link_doctype == "Purchase Receipt",
                models.AddressLink.link_name == str(order_id)
            ).delete()
            
            for addr_payload in order.addresses:
                addr_id = addr_payload.get('address_id')
                
                if not addr_id:
                    db_address = models.Address(
                        address_title=addr_payload.get('address_title', 'Purchase Receipt Address'),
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
                    link_doctype="Purchase Receipt",
                    link_name=str(order_id),
                    link_title=str(order_id)
                )
                db.add(db_link)

        db.commit()
        return {"message": "Purchase Receipt updated successfully"}
    except HTTPException:
        db.rollback()
        raise
    except (ValueError, TrackingValidationError) as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# DELETE
@router.delete("/api/purchase-receipts/{order_id}", status_code=204)
def delete_purchase_receipt(
    order_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_order = db.query(models.PurchaseReceipt).filter(models.PurchaseReceipt.id == order_id).first()
        if not db_order:
            raise HTTPException(status_code=404, detail="Purchase Receipt not found")
        check_doc_permission(db, current_user, "PurchaseReceipt", "delete", record=db_order)
        from app.utils import check_no_linked_docs
        check_no_linked_docs(
            db,
            "Purchase Receipt",
            str(db_order.series or db_order.id),
            [
                (models.PurchaseInvoice, models.PurchaseInvoice.tags.ilike(f"%Purchase Receipt:{db_order.id}%"), "Purchase Invoice", "series"),
                (models.PurchaseReceipt, (models.PurchaseReceipt.id != db_order.id) & models.PurchaseReceipt.tags.ilike(f"%Purchase Receipt:{db_order.id}%"), "Purchase Return", "series"),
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

@router.post("/api/purchase-receipts/{order_id}/amend")
def amend_purchase_receipt(
    order_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Amend a Cancelled purchase receipt - makes the existing document editable again (reverts to Draft)"""
    db_order = db.query(models.PurchaseReceipt).filter(models.PurchaseReceipt.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Purchase Receipt not found")
        
    check_doc_permission(db, current_user, "PurchaseReceipt", "write", record=db_order)

    if db_order.status != "Cancelled" and db_order.status != "2" and db_order.status != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled purchase receipts can be amended")
    
    db_order.status = "Draft"
    db_order.amended_from = str(db_order.id)
    db.commit()
    return {"message": "Purchase receipt amended successfully"}

@router.get("/api/purchase-receipts/count-by-purchase-order/{purchase_order_id}")
def count_receipts_by_purchase_order(
    purchase_order_id: str, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PurchaseReceipt", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(*) FROM {schema}.purchase_receipts 
        WHERE purchase_order = :po_id 
           OR purchase_order IN (SELECT id::text FROM {schema}.purchase_orders WHERE series = :po_id)
           OR purchase_order IN (SELECT series FROM {schema}.purchase_orders WHERE id::text = :po_id)
    """
    result = db.execute(text(query_str), {"po_id": purchase_order_id}).scalar()
    return {"count": result or 0}
