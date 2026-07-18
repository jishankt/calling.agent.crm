from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models, schemas
from app.database import get_db
from app.api.naming_series import make_autoname



router = APIRouter()


# POST SO

@router.post("/api/sales-orders/", response_model=dict, status_code=201)
def create_sales_order(order: schemas.SalesOrderCreate, request: Request, db: Session = Depends(get_db)):
    try:
        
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
            amended_from=order.amended_from,
            sales_partner=order.sales_partner,
            commission_rate=order.commission_rate,
            total_commission=order.total_commission,
            letter_head=order.letter_head,
            group_same_items=order.group_same_items,
            doc_status=order.doc_status
        )
        db.add(db_order)
        db.flush() 
        for item in order.items:
            item_tax = getattr(item, 'tax', 0.0)
            item_discount = getattr(item, 'discount', 0.0)
            item_total = getattr(item, 'total', getattr(item, 'amount', 0.0))
            db_item = models.ItemTableDetails(
                sales_order_id=db_order.id, 
                item_code=item.item_code,
                item_name=item.item_name or "",
                delivery_date=order.delivery_date or order.current_date,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                tax=item_tax,
                discount=item_discount,
                total=item_total,
                uom=getattr(item, 'uom', None) or "Nos"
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
        

        db.commit()
        return {"message": "Sales order created successfully", "order_id": db_order.id}

    except Exception as e:
        db.rollback() 
        with open("error_log.txt", "w") as f:
            f.write(str(e))
        raise HTTPException(status_code=400, detail=f"Error creating sales order: {str(e)}")


# POST OR UPLOAD

from typing import List
from fastapi import APIRouter, UploadFile, File

@router.post("/api/sales-orders/{order_id}/upload")
async def upload_attachments(order_id: int, files: List[UploadFile] = File(...)):
    for file in files:
        file_location = f"storage/uploads/{order_id}_{file.filename}"
        with open(file_location, "wb+") as file_object:
            file_object.write(file.file.read())
        # Add logic here to save file metadata to the database (e.g., an Attachments table)
    return {"info": f"files uploaded for order {order_id}"}


# GET SO

@router.get("/api/sales-orders/", response_model=list[schemas.SalesOrder])
def get_sales_orders(db: Session = Depends(get_db)):
    try:
        orders = db.query(models.SalesOrder).order_by(models.SalesOrder.id.desc()).all()
        return orders
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching sales orders: {str(e)}")


# GET A SPECIFIC ORDER

@router.get("/api/sales-orders/{order_id}", response_model=schemas.SalesOrder)
def get_sales_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Sales Order not found")
    return order


@router.put("/api/sales-orders/{order_id}", response_model=dict)
def update_sales_order(order_id: int, order: schemas.SalesOrderCreate, db: Session = Depends(get_db)):
    try:
        db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
        if not db_order:
            raise HTTPException(status_code=404, detail="Sales Order not found")

        is_submitting = order.doc_status == "Submitted" and db_order.doc_status == "Draft"

        for key, value in order.dict(exclude={"items", "sales_taxes", "payment_schedule", "sales_team"}).items():
            if key == "series" and value and "#" in value:
                value = make_autoname(value, db)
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

        db.query(models.ItemTableDetails).filter(models.ItemTableDetails.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTax).filter(models.SalesOrderTax.sales_order_id == order_id).delete()
        db.query(models.SalesOrderPaymentSchedule).filter(models.SalesOrderPaymentSchedule.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTeam).filter(models.SalesOrderTeam.sales_order_id == order_id).delete()
        db.flush()

        for item in order.items:
            item_tax = getattr(item, 'tax', 0.0)
            item_discount = getattr(item, 'discount', 0.0)
            item_total = getattr(item, 'total', getattr(item, 'amount', 0.0))
            db_item = models.ItemTableDetails(
                sales_order_id=order_id, 
                item_code=item.item_code,
                item_name=item.item_name or "",
                delivery_date=order.delivery_date or order.current_date,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                tax=item_tax,
                discount=item_discount,
                total=item_total,
                uom=getattr(item, 'uom', None) or "Nos"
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
        db.commit()
        return {"message": "Sales order updated successfully", "order_id": order_id}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error updating sales order: {str(e)}")




@router.post("/api/sales-orders/{order_id}/amend")
def amend_sales_order(order_id: int, db: Session = Depends(get_db)):
    """Amend a Cancelled sales order - makes the existing document editable again (reverts to Draft)"""
    db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Sales Order not found")
        
    if db_order.doc_status != "Cancelled" and db_order.doc_status != "2" and db_order.doc_status != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled sales orders can be amended")
    
    db_order.doc_status = "Draft"
    # amended_from tracking is removed since we edit in-place
    db_order.amended_from = str(db_order.id)
    db.commit()
    return {"message": "Sales order amended successfully"}

@router.delete("/api/sales-orders/{order_id}", response_model=dict)
def delete_sales_order(order_id: int, db: Session = Depends(get_db)):
    db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Sales Order not found")

    try:
        db.query(models.ItemTableDetails).filter(models.ItemTableDetails.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTax).filter(models.SalesOrderTax.sales_order_id == order_id).delete()
        db.query(models.SalesOrderPaymentSchedule).filter(models.SalesOrderPaymentSchedule.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTeam).filter(models.SalesOrderTeam.sales_order_id == order_id).delete()
        
        db.delete(db_order)
        
        db.commit()
        return {"message": "Sales order and its related items deleted successfully"}
    
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error deleting sales order: {str(e)}")