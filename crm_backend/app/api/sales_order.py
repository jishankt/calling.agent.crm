from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Optional
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname



router = APIRouter()


def validate_order_submission(db: Session, order_data: dict, customer_record):
    if not customer_record:
        return

from sqlalchemy import func
from app.models import SalesInvoice as SalesInvoiceModel
import datetime
from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Optional
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname



router = APIRouter()


def validate_order_submission(db: Session, order_data: dict, customer_record):
    if not customer_record:
        return

    from sqlalchemy import func
    from app.models import SalesInvoice as SalesInvoiceModel
    import datetime

    # 1. Credit Limit Check
    if customer_record.credit_limit and customer_record.credit_limit > 0:
        outstanding = db.query(func.sum(SalesInvoiceModel.grand_total)).filter(
            (SalesInvoiceModel.customer == customer_record.customer_name) | 
            (SalesInvoiceModel.customer == customer_record.id),
            SalesInvoiceModel.doc_status == "Submitted"
        ).scalar() or 0
        
        new_amount = order_data.get('grand_total', 0) or 0
        
        if float(outstanding) + float(new_amount) > float(customer_record.credit_limit):
            raise HTTPException(
                status_code=400, 
                detail=f"Credit Limit Exceeded! Limit: {customer_record.credit_limit}, Outstanding: {outstanding}, New Order: {new_amount}."
            )

    # 2. Overdue Invoice Block
    new_order_date = order_data.get('current_date')
    if isinstance(new_order_date, str):
        try:
            new_order_date = datetime.datetime.strptime(new_order_date, "%Y-%m-%d").date()
        except ValueError:
            new_order_date = datetime.date.today()
    if not new_order_date:
        new_order_date = datetime.date.today()

    overdue_invoice = db.query(SalesInvoiceModel).filter(
        (SalesInvoiceModel.customer == customer_record.customer_name) |
        (SalesInvoiceModel.customer == customer_record.id),
        SalesInvoiceModel.doc_status == "Submitted",
        SalesInvoiceModel.payment_due_date != None,
        SalesInvoiceModel.payment_due_date < new_order_date
    ).first()

    if overdue_invoice:
        raise HTTPException(
            status_code=400,
            detail=f"Order blocked! Customer '{customer_record.customer_name}' has an overdue invoice: "
                   f"{overdue_invoice.series or 'N/A'} (Due: {overdue_invoice.payment_due_date}). "
                   f"Please clear outstanding dues before creating a new order."
        )

# POST SO
@router.post("/api/sales-orders/", response_model=dict, status_code=201)
def create_sales_order(
    order: schemas.SalesOrderCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SalesOrder", "create")
    if getattr(order, 'doc_status', None) == "Submitted":
        check_doc_permission(db, current_user, "SalesOrder", "submit")
    try:
        order_data = order.dict()
        
        if not order_data.get('sales_taxes_template') or not str(order_data.get('sales_taxes_template')).strip():
            raise HTTPException(status_code=400, detail="Sales Taxes Template is required.")
        
        from app.models import Customer
        customer_record = db.query(Customer).filter(
            (Customer.customer_name == order_data.get('customer')) | 
            (Customer.id == order_data.get('customer')) |
            (Customer.customer_code == order_data.get('customer'))
        ).first()

        if customer_record:
            if customer_record.disabled or str(customer_record.status).lower() == "disabled":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Order. Customer '{customer_record.customer_name}' is disabled."
                )
            if getattr(customer_record, "is_frozen", False):
                reason = customer_record.freeze_reason or "Account is frozen"
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Order. Customer '{customer_record.customer_name}' is frozen ({reason})."
                )

        if order_data.get('doc_status') == "Submitted":
            validate_order_submission(db, order_data, customer_record)

        generated_series = make_autoname(order.series, db) if order.series and '#' in order.series else order.series
                    
        db_order = models.SalesOrder(
            customer=order.customer,
            delivery_date=order.delivery_date,
            order_type=order.order_type,
            current_date=order.current_date,
            series=generated_series,
            cost_center=order.cost_center,
            project=order.project,
            currency=order.currency,
            price_list=order.price_list,
            mode_of_payment=order.mode_of_payment,
            tax_category=order.tax_category,
            sales_taxes_template=order.sales_taxes_template,
            total_quantity=order.total_quantity,
            subtotal=order.subtotal,
            total_taxes=order.total_taxes,
            net_total=order.net_total,
            grand_total=order.grand_total,
            advance_paid=order.advance_paid,
            additional_discount_amount=order.additional_discount_amount,
            additional_discount_percent=order.additional_discount_percent,
            additional_discount_on=order.additional_discount_on,
            coupon_code=order.coupon_code,
            payment_terms=order.payment_terms,
            delivery_terms=order.delivery_terms,
            tc_name=order.tc_name,
            tc_details=order.tc_details,
            source=order.source,
            campaign=order.campaign,
            inter_company_order_reference=order.inter_company_order_reference,
            company=order.company,
            assigned_to=order.assigned_to,
            tags=order.tags,
            amended_from=order.amended_from,
            lead_id=order.lead_id,
            sales_partner=order.sales_partner,
            commission_rate=order.commission_rate,
            total_commission=order.total_commission,
            customer_address=order.customer_address,
            shipping_address_name=order.shipping_address_name,
            dispatch_address_name=order.dispatch_address_name,
            customer_gstin=order.customer_gstin,
            letter_head=order.letter_head,
            group_same_items=order.group_same_items,
            doc_status=order.doc_status,
            custom_fields={
                **(order_data.get('custom_fields') or {}),
                **({'quotation_id': str(order.quotation_id)} if order.quotation_id else {})
            }
        )
        db.add(db_order)
        db.flush() 
        
        if order.quotation_id:
            from app.models import Quotation, Lead, Opportunity
            quotation = db.query(Quotation).filter(Quotation.id == order.quotation_id).first()
            if quotation:
                if quotation.series:
                    db_order.custom_fields = {**(db_order.custom_fields or {}), 'quotation_series': str(quotation.series)}
                quotation.status = "Ordered"
                db.add(quotation)
                
                # Update Lead status to Ordered if the quotation was created for a Lead
                if quotation.quotation_to == "Lead" and quotation.customer:
                    lead = db.query(Lead).filter(Lead.id == quotation.customer).first()
                    if lead:
                        lead.status = "Ordered"
                        db.add(lead)
                        
                # Update Opportunity (and its underlying Lead) if it was from an Opportunity
                if quotation.opportunity:
                    opp = db.query(Opportunity).filter(Opportunity.id == quotation.opportunity).first()
                    if opp:
                        opp.status = "Ordered"
                        db.add(opp)
                        if getattr(opp, 'lead_id', None):
                            lead = db.query(Lead).filter(Lead.id == opp.lead_id).first()
                            if lead:
                                lead.status = "Ordered"
                                db.add(lead)
                
        for item in order.items:
            item_tax = getattr(item, 'tax', 0.0)
            item_discount = getattr(item, 'discount', 0.0)
            item_total = getattr(item, 'total', getattr(item, 'amount', 0.0))
            db_item = models.SalesOrderItem(
                sales_order_id=db_order.id, 
                item_code=item.item_code,
                item_name=item.item_name or "",
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                tax=item_tax,
                discount=item_discount,
                total=item_total
            )
            db.add(db_item)

        for tax in order.sales_taxes:
            db_tax = models.SalesOrderTax(
                sales_order_id=db_order.id, 
                tax_type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)
            
        for ps in order.payment_schedule:
            db_ps = models.SalesOrderPaymentSchedule(
                sales_order_id=db_order.id,
                payment_term=ps.payment_term,
                description=ps.description,
                due_date=ps.due_date,
                invoice_portion=ps.invoice_portion,
                payment_amount=ps.payment_amount
            )
            db.add(db_ps)

        for st in order.sales_team:
            db_st = models.SalesOrderTeam(
                sales_order_id=db_order.id,
                sales_person=st.sales_person,
                contribution=st.contribution,
                contribution_net_total=st.contribution_net_total,
                commission_rate=st.commission_rate,
                incentives=st.incentives
            )
            db.add(db_st)
        

        from app.api.activity_log import log_doc_activity
        user_label = current_user.get("email") or current_user.get("sub") or "User"
        log_doc_activity(
            db=db,
            doctype="Sales Order",
            doc_id=str(db_order.id),
            action="Created",
            details=f"Created Sales Order {db_order.series or db_order.id}",
            created_by=user_label,
        )
        db.commit()
        return {"message": "Sales order created successfully", "order_id": db_order.id}

    except HTTPException as he:
        db.rollback()
        raise he
    except Exception as e:
        db.rollback() 
        with open("error_log.txt", "w") as f:
            f.write(str(e))
        raise HTTPException(status_code=400, detail=f"Error creating sales order: {str(e)}")


# POST OR UPLOAD

from typing import List, Optional
from fastapi import APIRouter, UploadFile, File

@router.post("/api/sales-orders/{order_id}/upload")
async def upload_attachments(
    order_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Sales Order not found")
    check_doc_permission(db, current_user, "SalesOrder", "write", record=order)

    for file in files:
        file_location = f"storage/uploads/{order_id}_{file.filename}"
        with open(file_location, "wb+") as file_object:
            file_object.write(file.file.read())
        # Add logic here to save file metadata to the database (e.g., an Attachments table)
    return {"info": f"files uploaded for order {order_id}"}


# GET SO

@router.get("/api/sales-orders/", response_model=list[schemas.SalesOrder])
def get_sales_orders(
    lead_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        query = filter_query_by_owner(db.query(models.SalesOrder), models.SalesOrder, db, current_user, "SalesOrder", "read")
        if lead_id:
            query = query.filter(models.SalesOrder.lead_id == lead_id)
        orders = query.order_by(models.SalesOrder.id.desc()).all()
        
        # Batch check linked Delivery Notes and Sales Invoices
        all_order_ids = [str(o.id) for o in orders]
        all_order_series = [o.series for o in orders if o.series]
        target_keys = set(all_order_ids + all_order_series)

        dn_linked_keys = set()
        if target_keys:
            dn_records = db.query(models.DeliveryNote.sales_order).filter(models.DeliveryNote.sales_order.in_(target_keys)).all()
            dn_linked_keys = {r[0] for r in dn_records if r[0]}

        si_linked_keys = set()
        if target_keys:
            si_records = db.query(models.SalesInvoice.sales_order).filter(models.SalesInvoice.sales_order.in_(target_keys)).all()
            si_linked_keys = {r[0] for r in si_records if r[0]}

        for o in orders:
            o.has_delivery_note = bool(
                str(o.id) in dn_linked_keys or (o.series and o.series in dn_linked_keys)
            )
            o.has_sales_invoice = bool(
                str(o.id) in si_linked_keys or (o.series and o.series in si_linked_keys)
            )

        return orders
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching sales orders: {str(e)}")


@router.get("/api/sales-orders/count-by-sales-invoice/{sales_invoice_id}")
def count_sales_orders_by_sales_invoice(
    sales_invoice_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SalesOrder", "read")
    inv = None
    if str(sales_invoice_id).isdigit():
        inv = db.query(models.SalesInvoice).filter(models.SalesInvoice.id == int(sales_invoice_id)).first()
    if not inv:
        inv = db.query(models.SalesInvoice).filter(models.SalesInvoice.series == sales_invoice_id).first()
    if inv and inv.sales_order:
        so_ref = str(inv.sales_order)
        so = db.query(models.SalesOrder).filter(
            (models.SalesOrder.series == so_ref) | (models.SalesOrder.id == (int(so_ref) if so_ref.isdigit() else -1))
        ).first()
        if so and so.doc_status == "Submitted":
            return {"count": 1}
    return {"count": 0}


# GET A SPECIFIC ORDER

@router.get("/api/sales-orders/{order_id}", response_model=schemas.SalesOrder)
def get_sales_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if str(order_id).isdigit():
        order = db.query(models.SalesOrder).filter(models.SalesOrder.id == int(order_id)).first()
    else:
        order = db.query(models.SalesOrder).filter(models.SalesOrder.series == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Sales Order not found")
    check_doc_permission(db, current_user, "SalesOrder", "read", record=order)

    target_keys = [str(order.id)]
    if order.series:
        target_keys.append(order.series)

    has_dn = db.query(models.DeliveryNote.id).filter(models.DeliveryNote.sales_order.in_(target_keys)).first() is not None
    has_si = db.query(models.SalesInvoice.id).filter(models.SalesInvoice.sales_order.in_(target_keys)).first() is not None

    order.has_delivery_note = has_dn
    order.has_sales_invoice = has_si
    return order


@router.put("/api/sales-orders/{order_id}", response_model=dict)
def update_sales_order(
    order_id: int,
    order: schemas.SalesOrderCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
        if not db_order:
            raise HTTPException(status_code=404, detail="Sales Order not found")

        check_doc_permission(db, current_user, "SalesOrder", "write", record=db_order)

        if not order.sales_taxes_template or not str(order.sales_taxes_template).strip():
            raise HTTPException(status_code=400, detail="Sales Taxes Template is required.")

        is_submitting = order.doc_status == "Submitted" and db_order.doc_status != "Submitted"
        is_cancelling = order.doc_status == "Cancelled" and db_order.doc_status == "Submitted"
        if is_submitting:
            check_doc_permission(db, current_user, "SalesOrder", "submit", record=db_order)
        if is_cancelling:
            check_doc_permission(db, current_user, "SalesOrder", "cancel", record=db_order)
            from app.utils.linked_doc_guard import check_no_linked_docs
            so_keys = [str(db_order.id)] + ([db_order.series] if db_order.series else [])
            check_no_linked_docs(
                db,
                "Sales Order",
                db_order.series or str(db_order.id),
                [
                    (models.DeliveryNote, models.DeliveryNote.sales_order.in_(so_keys), "Delivery Note", "series"),
                    (models.SalesInvoice, models.SalesInvoice.sales_order.in_(so_keys), "Sales Invoice", "series"),
                ],
                action="cancel",
            )
        
        from app.models import Customer
        customer_record = db.query(Customer).filter(
            (Customer.customer_name == order.customer) | 
            (Customer.id == order.customer) |
            (Customer.customer_code == order.customer)
        ).first()

        if customer_record:
            if customer_record.disabled or str(customer_record.status).lower() == "disabled":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Order. Customer '{customer_record.customer_name}' is disabled."
                )
            if getattr(customer_record, "is_frozen", False):
                reason = customer_record.freeze_reason or "Account is frozen"
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Order. Customer '{customer_record.customer_name}' is frozen ({reason})."
                )

        if is_submitting:
            # The validation expects a dictionary for order_data
            order_data_dict = order.dict()
            order_data_dict['grand_total'] = order.grand_total if order.grand_total is not None else db_order.grand_total
            order_data_dict['current_date'] = order.current_date if order.current_date is not None else db_order.current_date
            
            validate_order_submission(db, order_data_dict, customer_record)

        for key, value in order.dict(exclude={"items", "sales_taxes", "payment_schedule", "sales_team", "series"}).items():
            setattr(db_order, key, value)

        if is_submitting and db_order.amended_from:
            import re
            
            original_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == int(db_order.amended_from)).first()
            if original_order:
                base_series = original_order.series
                match = re.search(r'-([1-9]\d*)$', base_series)
                if match:
                    base_series = base_series[:match.start()]
                
                max_suffix = 0
                all_series = db.query(models.SalesOrder.series).filter(models.SalesOrder.series.like(f"{base_series}-%")).all()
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
                    db_order.series = f"{original_order.series}-{next_suffix}"

            db_order.amended_from = None

        db.query(models.SalesOrderItem).filter(models.SalesOrderItem.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTax).filter(models.SalesOrderTax.sales_order_id == order_id).delete()
        db.query(models.SalesOrderPaymentSchedule).filter(models.SalesOrderPaymentSchedule.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTeam).filter(models.SalesOrderTeam.sales_order_id == order_id).delete()
        db.flush()

        for item in order.items:
            item_tax = getattr(item, 'tax', 0.0)
            item_discount = getattr(item, 'discount', 0.0)
            item_total = getattr(item, 'total', getattr(item, 'amount', 0.0))
            db_item = models.SalesOrderItem(
                sales_order_id=order_id, 
                item_code=item.item_code,
                item_name=item.item_name or "",
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                tax=item_tax,
                discount=item_discount,
                total=item_total
            )
            db.add(db_item)

        for tax in order.sales_taxes:
            db_tax = models.SalesOrderTax(
                sales_order_id=order_id, 
                tax_type=tax.type, account_head=tax.account_head,
                tax_rate=tax.tax_rate, amount=tax.amount, total=tax.total
            )
            db.add(db_tax)

        for ps in order.payment_schedule:
            db_ps = models.SalesOrderPaymentSchedule(
                sales_order_id=order_id,
                payment_term=ps.payment_term,
                description=ps.description,
                due_date=ps.due_date,
                invoice_portion=ps.invoice_portion,
                payment_amount=ps.payment_amount
            )
            db.add(db_ps)

        for st in order.sales_team:
            db_st = models.SalesOrderTeam(
                sales_order_id=order_id,
                sales_person=st.sales_person,
                contribution=st.contribution,
                contribution_net_total=st.contribution_net_total,
                commission_rate=st.commission_rate,
                incentives=st.incentives
            )
            db.add(db_st)
        from app.api.activity_log import log_doc_activity
        user_label = current_user.get("email") or current_user.get("sub") or "User"
        log_doc_activity(
            db=db,
            doctype="Sales Order",
            doc_id=str(order_id),
            action="Updated",
            details=f"Updated Sales Order (status: {getattr(db_order, 'status', getattr(db_order, 'docstatus', 'Draft'))})",
            created_by=user_label,
        )
        db.commit()
        return {"message": "Sales order updated successfully", "order_id": order_id}

    except HTTPException as he:
        db.rollback()
        raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error updating sales order: {str(e)}")




@router.post("/api/sales-orders/{order_id}/amend")
def amend_sales_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Amend a Cancelled sales order - makes the existing document editable again (reverts to Draft)"""
    db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Sales Order not found")
        
    check_doc_permission(db, current_user, "SalesOrder", "write", record=db_order)

    if db_order.doc_status != "Cancelled" and db_order.doc_status != "2" and db_order.doc_status != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled sales orders can be amended")
    
    db_order.doc_status = "Draft"
    # amended_from tracking is removed since we edit in-place
    db_order.amended_from = str(db_order.id)
    db.commit()
    return {"message": "Sales order amended successfully"}

@router.delete("/api/sales-orders/{order_id}", response_model=dict)
def delete_sales_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Sales Order not found")

    check_doc_permission(db, current_user, "SalesOrder", "delete", record=db_order)

    from app.utils.linked_doc_guard import check_no_linked_docs
    so_keys = [str(db_order.id)] + ([db_order.series] if db_order.series else [])
    check_no_linked_docs(
        db,
        "Sales Order",
        db_order.series or str(db_order.id),
        [
            (models.DeliveryNote, models.DeliveryNote.sales_order.in_(so_keys), "Delivery Note", "series"),
            (models.SalesInvoice, models.SalesInvoice.sales_order.in_(so_keys), "Sales Invoice", "series"),
        ],
        action="delete",
    )

    try:
        db.query(models.SalesOrderItem).filter(models.SalesOrderItem.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTax).filter(models.SalesOrderTax.sales_order_id == order_id).delete()
        db.query(models.SalesOrderPaymentSchedule).filter(models.SalesOrderPaymentSchedule.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTeam).filter(models.SalesOrderTeam.sales_order_id == order_id).delete()
        
        db.delete(db_order)
        
        db.commit()
        return {"message": "Sales order and its related items deleted successfully"}
    
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error deleting sales order: {str(e)}")

    # 1. Credit Limit Check
    if customer_record.credit_limit and customer_record.credit_limit > 0:
        outstanding = db.query(func.sum(SalesInvoiceModel.grand_total)).filter(
            (SalesInvoiceModel.customer == customer_record.customer_name) | 
            (SalesInvoiceModel.customer == customer_record.id),
            SalesInvoiceModel.doc_status == "Submitted"
        ).scalar() or 0
        
        new_amount = order_data.get('grand_total', 0) or 0
        
        if float(outstanding) + float(new_amount) > float(customer_record.credit_limit):
            raise HTTPException(
                status_code=400, 
                detail=f"Credit Limit Exceeded! Limit: {customer_record.credit_limit}, Outstanding: {outstanding}, New Order: {new_amount}."
            )

    # 2. Overdue Invoice Block
    new_order_date = order_data.get('current_date')
    if isinstance(new_order_date, str):
        try:
            new_order_date = datetime.datetime.strptime(new_order_date, "%Y-%m-%d").date()
        except ValueError:
            new_order_date = datetime.date.today()
    if not new_order_date:
        new_order_date = datetime.date.today()

    overdue_invoice = db.query(SalesInvoiceModel).filter(
        (SalesInvoiceModel.customer == customer_record.customer_name) |
        (SalesInvoiceModel.customer == customer_record.id),
        SalesInvoiceModel.doc_status == "Submitted",
        SalesInvoiceModel.payment_due_date != None,
        SalesInvoiceModel.payment_due_date < new_order_date
    ).first()

    if overdue_invoice:
        raise HTTPException(
            status_code=400,
            detail=f"Order blocked! Customer '{customer_record.customer_name}' has an overdue invoice: "
                   f"{overdue_invoice.series or 'N/A'} (Due: {overdue_invoice.payment_due_date}). "
                   f"Please clear outstanding dues before creating a new order."
        )

# POST SO
@router.post("/api/sales-orders/", response_model=dict, status_code=201)
def create_sales_order(
    order: schemas.SalesOrderCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SalesOrder", "create")
    if getattr(order, 'doc_status', None) == "Submitted":
        check_doc_permission(db, current_user, "SalesOrder", "submit")
    try:
        order_data = order.dict()
        
        if not order_data.get('sales_taxes_template') or not str(order_data.get('sales_taxes_template')).strip():
            raise HTTPException(status_code=400, detail="Sales Taxes Template is required.")
        
        from app.models import Customer
        customer_record = db.query(Customer).filter(
            (Customer.customer_name == order_data.get('customer')) | 
            (Customer.id == order_data.get('customer')) |
            (Customer.customer_code == order_data.get('customer'))
        ).first()

        if customer_record:
            if customer_record.disabled or str(customer_record.status).lower() == "disabled":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Order. Customer '{customer_record.customer_name}' is disabled."
                )
            if getattr(customer_record, "is_frozen", False):
                reason = customer_record.freeze_reason or "Account is frozen"
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Order. Customer '{customer_record.customer_name}' is frozen ({reason})."
                )

        if order_data.get('doc_status') == "Submitted":
            validate_order_submission(db, order_data, customer_record)

        generated_series = make_autoname(order.series, db) if order.series and '#' in order.series else order.series
                    
        db_order = models.SalesOrder(
            customer=order.customer,
            delivery_date=order.delivery_date,
            order_type=order.order_type,
            current_date=order.current_date,
            series=generated_series,
            cost_center=order.cost_center,
            project=order.project,
            currency=order.currency,
            price_list=order.price_list,
            mode_of_payment=order.mode_of_payment,
            tax_category=order.tax_category,
            sales_taxes_template=order.sales_taxes_template,
            total_quantity=order.total_quantity,
            subtotal=order.subtotal,
            total_taxes=order.total_taxes,
            net_total=order.net_total,
            grand_total=order.grand_total,
            advance_paid=order.advance_paid,
            additional_discount_amount=order.additional_discount_amount,
            additional_discount_percent=order.additional_discount_percent,
            additional_discount_on=order.additional_discount_on,
            coupon_code=order.coupon_code,
            payment_terms=order.payment_terms,
            delivery_terms=order.delivery_terms,
            tc_name=order.tc_name,
            tc_details=order.tc_details,
            source=order.source,
            campaign=order.campaign,
            inter_company_order_reference=order.inter_company_order_reference,
            company=order.company,
            assigned_to=order.assigned_to,
            tags=order.tags,
            amended_from=order.amended_from,
            lead_id=order.lead_id,
            sales_partner=order.sales_partner,
            commission_rate=order.commission_rate,
            total_commission=order.total_commission,
            customer_address=order.customer_address,
            shipping_address_name=order.shipping_address_name,
            dispatch_address_name=order.dispatch_address_name,
            customer_gstin=order.customer_gstin,
            letter_head=order.letter_head,
            group_same_items=order.group_same_items,
            doc_status=order.doc_status,
            custom_fields={
                **(order_data.get('custom_fields') or {}),
                **({'quotation_id': str(order.quotation_id)} if order.quotation_id else {})
            }
        )
        db.add(db_order)
        db.flush() 
        
        if order.quotation_id:
            from app.models import Quotation, Lead, Opportunity
            quotation = db.query(Quotation).filter(Quotation.id == order.quotation_id).first()
            if quotation:
                if quotation.series:
                    db_order.custom_fields = {**(db_order.custom_fields or {}), 'quotation_series': str(quotation.series)}
                quotation.status = "Ordered"
                db.add(quotation)
                
                # Update Lead status to Ordered if the quotation was created for a Lead
                if quotation.quotation_to == "Lead" and quotation.customer:
                    lead = db.query(Lead).filter(Lead.id == quotation.customer).first()
                    if lead:
                        lead.status = "Ordered"
                        db.add(lead)
                        
                # Update Opportunity (and its underlying Lead) if it was from an Opportunity
                if quotation.opportunity:
                    opp = db.query(Opportunity).filter(Opportunity.id == quotation.opportunity).first()
                    if opp:
                        opp.status = "Ordered"
                        db.add(opp)
                        if getattr(opp, 'lead_id', None):
                            lead = db.query(Lead).filter(Lead.id == opp.lead_id).first()
                            if lead:
                                lead.status = "Ordered"
                                db.add(lead)
                
        for item in order.items:
            item_tax = getattr(item, 'tax', 0.0)
            item_discount = getattr(item, 'discount', 0.0)
            item_total = getattr(item, 'total', getattr(item, 'amount', 0.0))
            db_item = models.SalesOrderItem(
                sales_order_id=db_order.id, 
                item_code=item.item_code,
                item_name=item.item_name or "",
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                tax=item_tax,
                discount=item_discount,
                total=item_total
            )
            db.add(db_item)

        for tax in order.sales_taxes:
            db_tax = models.SalesOrderTax(
                sales_order_id=db_order.id, 
                tax_type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)
            
        for ps in order.payment_schedule:
            db_ps = models.SalesOrderPaymentSchedule(
                sales_order_id=db_order.id,
                payment_term=ps.payment_term,
                description=ps.description,
                due_date=ps.due_date,
                invoice_portion=ps.invoice_portion,
                payment_amount=ps.payment_amount
            )
            db.add(db_ps)

        for st in order.sales_team:
            db_st = models.SalesOrderTeam(
                sales_order_id=db_order.id,
                sales_person=st.sales_person,
                contribution=st.contribution,
                contribution_net_total=st.contribution_net_total,
                commission_rate=st.commission_rate,
                incentives=st.incentives
            )
            db.add(db_st)
        

        from app.api.activity_log import log_doc_activity
        user_label = current_user.get("email") or current_user.get("sub") or "User"
        log_doc_activity(
            db=db,
            doctype="Sales Order",
            doc_id=str(db_order.id),
            action="Created",
            details=f"Created Sales Order {db_order.series or db_order.id}",
            created_by=user_label,
        )
        db.commit()
        return {"message": "Sales order created successfully", "order_id": db_order.id}

    except HTTPException as he:
        db.rollback()
        raise he
    except Exception as e:
        db.rollback() 
        with open("error_log.txt", "w") as f:
            f.write(str(e))
        raise HTTPException(status_code=400, detail=f"Error creating sales order: {str(e)}")


# POST OR UPLOAD

from typing import List, Optional
from fastapi import APIRouter, UploadFile, File

@router.post("/api/sales-orders/{order_id}/upload")
async def upload_attachments(
    order_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Sales Order not found")
    check_doc_permission(db, current_user, "SalesOrder", "write", record=order)

    for file in files:
        file_location = f"storage/uploads/{order_id}_{file.filename}"
        with open(file_location, "wb+") as file_object:
            file_object.write(file.file.read())
        # Add logic here to save file metadata to the database (e.g., an Attachments table)
    return {"info": f"files uploaded for order {order_id}"}


# GET SO

@router.get("/api/sales-orders/", response_model=list[schemas.SalesOrder])
def get_sales_orders(
    lead_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        query = filter_query_by_owner(db.query(models.SalesOrder), models.SalesOrder, db, current_user, "SalesOrder", "read")
        if lead_id:
            query = query.filter(models.SalesOrder.lead_id == lead_id)
        orders = query.order_by(models.SalesOrder.id.desc()).all()
        
        # Batch check linked Delivery Notes and Sales Invoices
        all_order_ids = [str(o.id) for o in orders]
        all_order_series = [o.series for o in orders if o.series]
        target_keys = set(all_order_ids + all_order_series)

        dn_linked_keys = set()
        if target_keys:
            dn_records = db.query(models.DeliveryNote.sales_order).filter(models.DeliveryNote.sales_order.in_(target_keys)).all()
            dn_linked_keys = {r[0] for r in dn_records if r[0]}

        si_linked_keys = set()
        if target_keys:
            si_records = db.query(models.SalesInvoice.sales_order).filter(models.SalesInvoice.sales_order.in_(target_keys)).all()
            si_linked_keys = {r[0] for r in si_records if r[0]}

        for o in orders:
            o.has_delivery_note = bool(
                str(o.id) in dn_linked_keys or (o.series and o.series in dn_linked_keys)
            )
            o.has_sales_invoice = bool(
                str(o.id) in si_linked_keys or (o.series and o.series in si_linked_keys)
            )

        return orders
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching sales orders: {str(e)}")


@router.get("/api/sales-orders/count-by-sales-invoice/{sales_invoice_id}")
def count_sales_orders_by_sales_invoice(
    sales_invoice_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SalesOrder", "read")
    inv = None
    if str(sales_invoice_id).isdigit():
        inv = db.query(models.SalesInvoice).filter(models.SalesInvoice.id == int(sales_invoice_id)).first()
    if not inv:
        inv = db.query(models.SalesInvoice).filter(models.SalesInvoice.series == sales_invoice_id).first()
    if inv and inv.sales_order:
        so_ref = str(inv.sales_order)
        so = db.query(models.SalesOrder).filter(
            (models.SalesOrder.series == so_ref) | (models.SalesOrder.id == (int(so_ref) if so_ref.isdigit() else -1))
        ).first()
        if so and so.doc_status == "Submitted":
            return {"count": 1}
    return {"count": 0}


# GET A SPECIFIC ORDER

@router.get("/api/sales-orders/{order_id}", response_model=schemas.SalesOrder)
def get_sales_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if str(order_id).isdigit():
        order = db.query(models.SalesOrder).filter(models.SalesOrder.id == int(order_id)).first()
    else:
        order = db.query(models.SalesOrder).filter(models.SalesOrder.series == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Sales Order not found")
    check_doc_permission(db, current_user, "SalesOrder", "read", record=order)

    target_keys = [str(order.id)]
    if order.series:
        target_keys.append(order.series)

    has_dn = db.query(models.DeliveryNote.id).filter(models.DeliveryNote.sales_order.in_(target_keys)).first() is not None
    has_si = db.query(models.SalesInvoice.id).filter(models.SalesInvoice.sales_order.in_(target_keys)).first() is not None

    order.has_delivery_note = has_dn
    order.has_sales_invoice = has_si
    return order


@router.put("/api/sales-orders/{order_id}", response_model=dict)
def update_sales_order(
    order_id: int,
    order: schemas.SalesOrderCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
        if not db_order:
            raise HTTPException(status_code=404, detail="Sales Order not found")

        check_doc_permission(db, current_user, "SalesOrder", "write", record=db_order)

        if not order.sales_taxes_template or not str(order.sales_taxes_template).strip():
            raise HTTPException(status_code=400, detail="Sales Taxes Template is required.")

        is_submitting = order.doc_status == "Submitted" and db_order.doc_status != "Submitted"
        is_cancelling = order.doc_status == "Cancelled" and db_order.doc_status == "Submitted"
        if is_submitting:
            check_doc_permission(db, current_user, "SalesOrder", "submit", record=db_order)
        if is_cancelling:
            check_doc_permission(db, current_user, "SalesOrder", "cancel", record=db_order)
            from app.utils.linked_doc_guard import check_no_linked_docs
            so_keys = [str(db_order.id)] + ([db_order.series] if db_order.series else [])
            check_no_linked_docs(
                db,
                "Sales Order",
                db_order.series or str(db_order.id),
                [
                    (models.DeliveryNote, models.DeliveryNote.sales_order.in_(so_keys), "Delivery Note", "series"),
                    (models.SalesInvoice, models.SalesInvoice.sales_order.in_(so_keys), "Sales Invoice", "series"),
                ],
                action="cancel",
            )
        
        from app.models import Customer
        customer_record = db.query(Customer).filter(
            (Customer.customer_name == order.customer) | 
            (Customer.id == order.customer) |
            (Customer.customer_code == order.customer)
        ).first()

        if customer_record:
            if customer_record.disabled or str(customer_record.status).lower() == "disabled":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Order. Customer '{customer_record.customer_name}' is disabled."
                )
            if getattr(customer_record, "is_frozen", False):
                reason = customer_record.freeze_reason or "Account is frozen"
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot save Sales Order. Customer '{customer_record.customer_name}' is frozen ({reason})."
                )

        if is_submitting:
            # The validation expects a dictionary for order_data
            order_data_dict = order.dict()
            order_data_dict['grand_total'] = order.grand_total if order.grand_total is not None else db_order.grand_total
            order_data_dict['current_date'] = order.current_date if order.current_date is not None else db_order.current_date
            
            validate_order_submission(db, order_data_dict, customer_record)

        for key, value in order.dict(exclude={"items", "sales_taxes", "payment_schedule", "sales_team", "series"}).items():
            setattr(db_order, key, value)

        if is_submitting and db_order.amended_from:
            import re
            
            original_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == int(db_order.amended_from)).first()
            if original_order:
                base_series = original_order.series
                match = re.search(r'-([1-9]\d*)$', base_series)
                if match:
                    base_series = base_series[:match.start()]
                
                max_suffix = 0
                all_series = db.query(models.SalesOrder.series).filter(models.SalesOrder.series.like(f"{base_series}-%")).all()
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
                    db_order.series = f"{original_order.series}-{next_suffix}"

            db_order.amended_from = None

        db.query(models.SalesOrderItem).filter(models.SalesOrderItem.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTax).filter(models.SalesOrderTax.sales_order_id == order_id).delete()
        db.query(models.SalesOrderPaymentSchedule).filter(models.SalesOrderPaymentSchedule.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTeam).filter(models.SalesOrderTeam.sales_order_id == order_id).delete()
        db.flush()

        for item in order.items:
            item_tax = getattr(item, 'tax', 0.0)
            item_discount = getattr(item, 'discount', 0.0)
            item_total = getattr(item, 'total', getattr(item, 'amount', 0.0))
            db_item = models.SalesOrderItem(
                sales_order_id=order_id, 
                item_code=item.item_code,
                item_name=item.item_name or "",
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                tax=item_tax,
                discount=item_discount,
                total=item_total
            )
            db.add(db_item)

        for tax in order.sales_taxes:
            db_tax = models.SalesOrderTax(
                sales_order_id=order_id, 
                tax_type=tax.type, account_head=tax.account_head,
                tax_rate=tax.tax_rate, amount=tax.amount, total=tax.total
            )
            db.add(db_tax)

        for ps in order.payment_schedule:
            db_ps = models.SalesOrderPaymentSchedule(
                sales_order_id=order_id,
                payment_term=ps.payment_term,
                description=ps.description,
                due_date=ps.due_date,
                invoice_portion=ps.invoice_portion,
                payment_amount=ps.payment_amount
            )
            db.add(db_ps)

        for st in order.sales_team:
            db_st = models.SalesOrderTeam(
                sales_order_id=order_id,
                sales_person=st.sales_person,
                contribution=st.contribution,
                contribution_net_total=st.contribution_net_total,
                commission_rate=st.commission_rate,
                incentives=st.incentives
            )
            db.add(db_st)
        from app.api.activity_log import log_doc_activity
        user_label = current_user.get("email") or current_user.get("sub") or "User"
        log_doc_activity(
            db=db,
            doctype="Sales Order",
            doc_id=str(order_id),
            action="Updated",
            details=f"Updated Sales Order (status: {db_order.status})",
            created_by=user_label,
        )
        db.commit()
        return {"message": "Sales order updated successfully", "order_id": order_id}

    except HTTPException as he:
        db.rollback()
        raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error updating sales order: {str(e)}")




@router.post("/api/sales-orders/{order_id}/amend")
def amend_sales_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Amend a Cancelled sales order - makes the existing document editable again (reverts to Draft)"""
    db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Sales Order not found")
        
    check_doc_permission(db, current_user, "SalesOrder", "write", record=db_order)

    if db_order.doc_status != "Cancelled" and db_order.doc_status != "2" and db_order.doc_status != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled sales orders can be amended")
    
    db_order.doc_status = "Draft"
    # amended_from tracking is removed since we edit in-place
    db_order.amended_from = str(db_order.id)
    db.commit()
    return {"message": "Sales order amended successfully"}

@router.delete("/api/sales-orders/{order_id}", response_model=dict)
def delete_sales_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Sales Order not found")

    check_doc_permission(db, current_user, "SalesOrder", "delete", record=db_order)

    from app.utils.linked_doc_guard import check_no_linked_docs
    so_keys = [str(db_order.id)] + ([db_order.series] if db_order.series else [])
    check_no_linked_docs(
        db,
        "Sales Order",
        db_order.series or str(db_order.id),
        [
            (models.DeliveryNote, models.DeliveryNote.sales_order.in_(so_keys), "Delivery Note", "series"),
            (models.SalesInvoice, models.SalesInvoice.sales_order.in_(so_keys), "Sales Invoice", "series"),
        ],
        action="delete",
    )

    try:
        db.query(models.SalesOrderItem).filter(models.SalesOrderItem.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTax).filter(models.SalesOrderTax.sales_order_id == order_id).delete()
        db.query(models.SalesOrderPaymentSchedule).filter(models.SalesOrderPaymentSchedule.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTeam).filter(models.SalesOrderTeam.sales_order_id == order_id).delete()
        
        db.delete(db_order)
        
        db.commit()
        return {"message": "Sales order and its related items deleted successfully"}
    
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error deleting sales order: {str(e)}")