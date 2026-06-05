from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app import models, schemas
from app.database import engine, get_db

models.Base.metadata.create_all(bind=engine)

router = APIRouter()


@router.post("/api/quotations/")
def create_quotation(data: schemas.QuotationCreate, db: Session = Depends(get_db)):
    try:
        valid_till_date = datetime.strptime(data.valid_till, "%Y-%m-%d").date() if data.valid_till else None

        db_quotation = models.Quotation(
            series=data.series,
            date=data.date,
            order_type=data.order_type,
            quotation_to=data.quotation_to,
            valid_till=valid_till_date,
            customer=data.customer,
            scan_barcode=data.scan_barcode,
            tax_category=data.tax_category,
            shipping_rule=data.shipping_rule,
            incoterm=data.incoterm,
            tax_template=data.tax_template,
            disable_rounded_total=data.disable_rounded_total,
            
            # 👇 --- NEWLY ADDED FIELDS --- 👇
            currency=data.currency,
            price_list=data.price_list,
            exchange_rate=data.exchange_rate,
            ignore_pricing_rule=data.ignore_pricing_rule,
            # 👆 -------------------------- 👆
            
            # Totals
            total_qty=data.totals.total_qty,
            net_total=data.totals.net_total,
            total_taxes=data.totals.total_taxes,
            grand_total=data.totals.grand_total,
            in_words=data.totals.in_words,
            
            # Terms
            payment_terms_template=data.termsData.payment_terms_template,
            terms=data.termsData.terms,
            term_details=data.termsData.term_details,
            
            # More Info
            auto_repeat=data.moreInfoData.auto_repeat,
            letter_head=data.moreInfoData.letter_head,
            print_heading=data.moreInfoData.print_heading,
            group_same_items=data.moreInfoData.group_same_items,
            print_language=data.moreInfoData.print_language,
            lost_reasons=data.moreInfoData.lost_reasons,
            competitors=data.moreInfoData.competitors,
            source=data.moreInfoData.source,
            campaign=data.moreInfoData.campaign,
            medium=data.moreInfoData.medium,
            content=data.moreInfoData.content,
            status=data.moreInfoData.status,
            opportunity=data.moreInfoData.opportunity,
            territory=data.moreInfoData.territory,
            supplier_quotation=data.moreInfoData.supplier_quotation
        )
        
        db.add(db_quotation)
        db.commit()
        db.refresh(db_quotation) 

        for item in data.items:
            db_item = models.QuotationItem(
                quotation_id=db_quotation.id,
                item_code=item.item_code,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount
            )
            db.add(db_item)

        for tax in data.taxes:
            db_tax = models.QuotationTax(
                quotation_id=db_quotation.id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                net_amount=tax.net_amount,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)

        for schedule in data.paymentSchedules:
            due_date_val = datetime.strptime(schedule.due_date, "%Y-%m-%d").date() if schedule.due_date else None
            db_schedule = models.QuotationPaymentSchedule(
                quotation_id=db_quotation.id,
                payment_term=schedule.payment_term,
                description=schedule.description,
                due_date=due_date_val,
                invoice_portion=schedule.invoice_portion,
                payment_amount=schedule.payment_amount
            )
            db.add(db_schedule)

        db.commit()

        return {"message": "Quotation saved successfully", "quotation_id": db_quotation.id}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))






@router.get("/api/quotations/")
def get_all_quotations(db: Session = Depends(get_db)):
    try:
        quotations = db.query(models.Quotation).order_by(models.Quotation.id.desc()).all()
        return quotations
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/quotations/{quotation_id}", response_model=schemas.QuotationResponse)
def get_quotation_by_id(quotation_id: int, db: Session = Depends(get_db)):
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
    
    # Pydantic's "from_attributes=True" will automatically map the flattened 
    # DB columns to the flattened schema fields without any extra mapping code.
    return quotation



@router.put("/api/quotations/{quotation_id}")
def update_quotation(quotation_id: int, data: schemas.QuotationCreate, db: Session = Depends(get_db)):
    # Check if quotation exists
    db_quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    
    if not db_quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")

    try:
        valid_till_date = datetime.strptime(data.valid_till, "%Y-%m-%d").date() if data.valid_till else None

        # 1. Update Header Fields
        db_quotation.series = data.series
        db_quotation.date = data.date
        db_quotation.order_type = data.order_type
        db_quotation.quotation_to = data.quotation_to
        db_quotation.valid_till = valid_till_date
        db_quotation.customer = data.customer
        db_quotation.scan_barcode = data.scan_barcode
        db_quotation.tax_category = data.tax_category
        db_quotation.shipping_rule = data.shipping_rule
        db_quotation.incoterm = data.incoterm
        db_quotation.tax_template = data.tax_template
        db_quotation.disable_rounded_total = data.disable_rounded_total
        
        # Update Totals
        db_quotation.total_qty = data.totals.total_qty
        db_quotation.net_total = data.totals.net_total
        db_quotation.total_taxes = data.totals.total_taxes
        db_quotation.grand_total = data.totals.grand_total
        db_quotation.in_words = data.totals.in_words
        
        # Update Terms
        db_quotation.payment_terms_template = data.termsData.payment_terms_template
        db_quotation.terms = data.termsData.terms
        db_quotation.term_details = data.termsData.term_details
        
        # Update More Info
        db_quotation.auto_repeat = data.moreInfoData.auto_repeat
        db_quotation.letter_head = data.moreInfoData.letter_head
        db_quotation.print_heading = data.moreInfoData.print_heading
        db_quotation.group_same_items = data.moreInfoData.group_same_items
        db_quotation.print_language = data.moreInfoData.print_language
        db_quotation.lost_reasons = data.moreInfoData.lost_reasons
        db_quotation.competitors = data.moreInfoData.competitors
        db_quotation.source = data.moreInfoData.source
        db_quotation.campaign = data.moreInfoData.campaign
        db_quotation.medium = data.moreInfoData.medium
        db_quotation.content = data.moreInfoData.content
        db_quotation.status = data.moreInfoData.status
        db_quotation.opportunity = data.moreInfoData.opportunity
        db_quotation.territory = data.moreInfoData.territory
        db_quotation.supplier_quotation = data.moreInfoData.supplier_quotation

        # 2. Clear Existing Child Tables (Safest way to update arrays)
        db.query(models.QuotationItem).filter(models.QuotationItem.quotation_id == quotation_id).delete()
        db.query(models.QuotationTax).filter(models.QuotationTax.quotation_id == quotation_id).delete()
        db.query(models.QuotationPaymentSchedule).filter(models.QuotationPaymentSchedule.quotation_id == quotation_id).delete()

        # 3. Insert New Child Arrays
        for item in data.items:
            db.add(models.QuotationItem(
                quotation_id=quotation_id,
                item_code=item.item_code,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount
            ))

        for tax in data.taxes:
            db.add(models.QuotationTax(
                quotation_id=quotation_id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                net_amount=tax.net_amount,
                amount=tax.amount,
                total=tax.total
            ))

        for schedule in data.paymentSchedules:
            due_date_val = datetime.strptime(schedule.due_date, "%Y-%m-%d").date() if schedule.due_date else None
            db.add(models.QuotationPaymentSchedule(
                quotation_id=quotation_id,
                payment_term=schedule.payment_term,
                description=schedule.description,
                due_date=due_date_val,
                invoice_portion=schedule.invoice_portion,
                payment_amount=schedule.payment_amount
            ))

        db.commit()
        return {"message": "Quotation updated successfully", "quotation_id": db_quotation.id}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))



@router.delete("/api/quotations/{quotation_id}")
def delete_quotation(quotation_id: int, db: Session = Depends(get_db)):
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")

    try:
        db.delete(quotation)
        db.commit()
        return {"message": f"Quotation {quotation_id} deleted successfully"}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="An error occurred while deleting the quotation")