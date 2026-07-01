from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models, schemas
from app.database import get_db



router = APIRouter()


# POST SO

@router.post("/api/sales-orders/", response_model=dict, status_code=201)
def create_sales_order(order: schemas.SalesOrderCreate, request: Request, db: Session = Depends(get_db)):
    try:
        
        db_order = models.SalesOrder(
            customer=order.customer,
            delivery_date=order.delivery_date,
            order_type=order.order_type,
            current_date=order.current_date,
            series=order.series,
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
            coupon_code=order.coupon_code
        )
        db.add(db_order)
        db.flush() 
        for item in order.items:
            db_item = models.SalesOrderItem(
                sales_order_id=db_order.id, 
                item_code=item.item_code,
                item_name=item.item_name,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                tax=item.tax,
                discount=item.discount,
                total=item.total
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
        

        db.commit()

        tenant_schema = getattr(request.state, "schema_name", None)
        if tenant_schema:
            db.execute(text(f"SET search_path TO {tenant_schema}, public"))

        db.refresh(db_order)
        
        return {"message": "Sales order created successfully", "order_id": db_order.id}

    except Exception as e:
        db.rollback() 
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


@router.get("/api/sales-orders/")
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

        for key, value in order.dict(exclude={"items", "sales_taxes"}).items():
            setattr(db_order, key, value)

        db.query(models.SalesOrderItem).filter(models.SalesOrderItem.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTax).filter(models.SalesOrderTax.sales_order_id == order_id).delete()
        db.flush()

        for item in order.items:
            db_item = models.SalesOrderItem(
                sales_order_id=order_id, 
                item_code=item.item_code, item_name=item.item_name,
                qty=item.qty, rate=item.rate, amount=item.amount,
                tax=item.tax, discount=item.discount, total=item.total
            )
            db.add(db_item)

        for tax in order.sales_taxes:
            db_tax = models.SalesOrderTax(
                sales_order_id=order_id, 
                tax_type=tax.type, account_head=tax.account_head,
                tax_rate=tax.tax_rate, amount=tax.amount, total=tax.total
            )
            db.add(db_tax)

        db.commit()
        return {"message": "Sales order updated successfully", "order_id": order_id}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error updating sales order: {str(e)}")




@router.delete("/api/sales-orders/{order_id}", response_model=dict)
def delete_sales_order(order_id: int, db: Session = Depends(get_db)):
    db_order = db.query(models.SalesOrder).filter(models.SalesOrder.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Sales Order not found")

    try:
        db.query(models.SalesOrderItem).filter(models.SalesOrderItem.sales_order_id == order_id).delete()
        db.query(models.SalesOrderTax).filter(models.SalesOrderTax.sales_order_id == order_id).delete()
        
        db.delete(db_order)
        
        db.commit()
        return {"message": "Sales order and its related items deleted successfully"}
    
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error deleting sales order: {str(e)}")