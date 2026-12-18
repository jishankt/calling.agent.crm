from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app import models, schemas
from app.database import engine, get_db
from app.api.naming_series import make_autoname
from app.auth import get_current_user
from app.permissions import has_permission, check_doc_permission, filter_query_by_owner
from app.utils import ADMIN_ROLES

# models.Base.metadata.create_all handled during startup
# models.Base.metadata.create_all(bind=engine)

router = APIRouter()


@router.post("/api/quotations/")
def create_quotation(data: schemas.QuotationCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Quotation", "create")
    user_email = current_user.get("email") or current_user.get("sub")

    try:
        if not data.valid_till or (isinstance(data.valid_till, str) and not data.valid_till.strip()):
            raise HTTPException(status_code=400, detail="Valid Till is mandatory")

        from app.utils import validate_transaction_territory
        validate_transaction_territory(db, territory_name=data.moreInfoData.territory)

        # Validate customer/lead active status
        if data.customer:
            if data.quotation_to == "Customer":
                cust = db.query(models.Customer).filter(
                    (models.Customer.id == data.customer) | 
                    (models.Customer.customer_name == data.customer) |
                    (models.Customer.customer_code == data.customer)
                ).first()
                if cust and (cust.disabled or str(cust.status).lower() in ["disabled", "blacklisted"]):
                    raise HTTPException(status_code=400, detail=f"Cannot save quotation. Customer '{cust.customer_name}' is disabled.")
            elif data.quotation_to == "Lead":
                lead_obj = db.query(models.Lead).filter(
                    (models.Lead.id == data.customer) |
                    (models.Lead.first_name == data.customer) |
                    (models.Lead.series == data.customer)
                ).first()
                if lead_obj and lead_obj.disabled:
                    raise HTTPException(status_code=400, detail=f"Cannot save quotation. Lead '{lead_obj.first_name}' is disabled.")

        if isinstance(data.valid_till, str):
            valid_till_date = datetime.strptime(data.valid_till, "%Y-%m-%d").date()
        else:
            valid_till_date = data.valid_till

        generated_series = make_autoname(data.series, db)

        db_quotation = models.Quotation(
            quotation_owner=user_email,
            series=generated_series,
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
            amended_from=data.amended_from,
            assigned_to=data.assigned_to,
            tags=data.tags,
            
            currency=data.currency,
            price_list=data.price_list,
            exchange_rate=data.exchange_rate,
            ignore_pricing_rule=data.ignore_pricing_rule,
            
            # Additional Discount
            apply_additional_discount_on=data.apply_additional_discount_on,
            additional_discount_percentage=data.additional_discount_percentage,
            additional_discount_amount=data.additional_discount_amount,
            coupon_code=data.coupon_code,
            referral_sales_partner=data.referral_sales_partner,
            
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
            status="Draft",
            docstatus=0,
            opportunity=data.moreInfoData.opportunity,
            territory=data.moreInfoData.territory,
            market_segment=data.moreInfoData.market_segment,
            supplier_quotation=data.moreInfoData.supplier_quotation,
            custom_fields=data.custom_fields or {}
        )
        
        db.add(db_quotation)
        db.flush() 

        for item in (data.items or []):
            db_item = models.QuotationItem(
                quotation_id=db_quotation.id,
                item_code=item.item_code,
                item_name=item.item_name,
                uom=item.uom,
                stock_uom=item.stock_uom,
                conversion_factor=item.conversion_factor,
                warehouse=item.warehouse,
                valuation_rate=item.valuation_rate,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount
            )
            db.add(db_item)

        for tax in (data.taxes or []):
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

        for schedule in (data.paymentSchedules or []):
            due_date_val = datetime.strptime(schedule.due_date, "%Y-%m-%d").date() if isinstance(schedule.due_date, str) else schedule.due_date
            db_schedule = models.QuotationPaymentSchedule(
                quotation_id=db_quotation.id,
                payment_term=schedule.payment_term,
                description=schedule.description,
                due_date=due_date_val,
                invoice_portion=schedule.invoice_portion,
                payment_amount=schedule.payment_amount
            )
            db.add(db_schedule)

        if data.addresses:
            for addr_payload in (data.addresses or []):
                addr_id = addr_payload.get('address_id') or addr_payload.get('id')
                
                if addr_id:
                    if str(addr_id).startswith("lead_addr_") or str(addr_id).startswith("temp_"):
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
                        address_title=addr_payload.get('address_title') or f"Address for {db_quotation.series}",
                        address_type=addr_payload.get('address_type'),
                        address_line1=addr_payload.get('address_line1', ''),
                        address_line2=addr_payload.get('address_line2'),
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
                    link_doctype="Quotation",
                    link_name=str(db_quotation.id),
                    link_title=db_quotation.series
                )
                db.add(db_link)

        # Update Lead Status to Quotation
        if db_quotation.quotation_to == "Lead" and db_quotation.customer:
            lead = db.query(models.Lead).filter(models.Lead.id == db_quotation.customer).first()
            if lead:
                lead.status = "Quotation"
        elif db_quotation.opportunity:
            opp = db.query(models.Opportunity).filter(models.Opportunity.id == db_quotation.opportunity).first()
            if opp and opp.lead_id:
                lead = db.query(models.Lead).filter(models.Lead.id == opp.lead_id).first()
                if lead:
                    lead.status = "Quotation"

        db.commit()

        return {"message": "Quotation saved successfully", "quotation_id": db_quotation.id}

    except Exception as e:
        import traceback
        with open("error_log.txt", "a") as f:
            f.write("ERROR IN QUOTATION CREATE:\n")
            traceback.print_exc(file=f)
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))




@router.get("/api/quotations", include_in_schema=False)
@router.get("/api/quotations/")
def get_all_quotations(
    lead_id: Optional[str] = None,
    project: Optional[str] = None,
    project_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    query = filter_query_by_owner(db.query(models.Quotation), models.Quotation, db, current_user, "Quotation", "read")
        
    if lead_id:
        query = query.filter(models.Quotation.quotation_to == 'Lead', models.Quotation.customer == lead_id)

    if project or project_id:
        pname = (project or "").strip()
        pid_str = (project_id or pname).strip()
        seg_names = [
            row[0]
            for row in db.query(models.MarketSegment.name)
            .filter(
                (models.MarketSegment.project == pname)
                | (models.MarketSegment.project == pid_str)
            )
            .all()
            if row[0]
        ]
        if seg_names:
            query = query.filter(models.Quotation.market_segment.in_(seg_names))
        else:
            return []

    try:
        quotations = query.order_by(models.Quotation.id.desc()).all()
        return quotations
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/quotations/{quotation_id}", response_model=schemas.QuotationResponse)
def get_quotation_by_id(quotation_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
        
    check_doc_permission(db, current_user, "Quotation", "read", record=quotation)
    return quotation



@router.put("/api/quotations/{quotation_id}")
def update_quotation(quotation_id: int, data: schemas.QuotationCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    
    if not db_quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
        
    check_doc_permission(db, current_user, "Quotation", "write", record=db_quotation)
    
    # Only allow editing Draft quotations
    if db_quotation.docstatus != 0:
        raise HTTPException(status_code=400, detail="Cannot edit a submitted or cancelled quotation. Use Amend to create a new version.")

    try:
        if not data.valid_till or (isinstance(data.valid_till, str) and not data.valid_till.strip()):
            raise HTTPException(status_code=400, detail="Valid Till is mandatory")

        from app.utils import validate_transaction_territory
        validate_transaction_territory(db, territory_name=data.moreInfoData.territory)

        # Validate customer/lead active status
        if data.customer:
            if data.quotation_to == "Customer":
                cust = db.query(models.Customer).filter(
                    (models.Customer.id == data.customer) | 
                    (models.Customer.customer_name == data.customer) |
                    (models.Customer.customer_code == data.customer)
                ).first()
                if cust and (cust.disabled or str(cust.status).lower() in ["disabled", "blacklisted"]):
                    raise HTTPException(status_code=400, detail=f"Cannot save quotation. Customer '{cust.customer_name}' is disabled.")
            elif data.quotation_to == "Lead":
                lead_obj = db.query(models.Lead).filter(
                    (models.Lead.id == data.customer) |
                    (models.Lead.first_name == data.customer) |
                    (models.Lead.series == data.customer)
                ).first()
                if lead_obj and lead_obj.disabled:
                    raise HTTPException(status_code=400, detail=f"Cannot save quotation. Lead '{lead_obj.first_name}' is disabled.")

        valid_till_date = datetime.strptime(data.valid_till, "%Y-%m-%d").date() if isinstance(data.valid_till, str) else data.valid_till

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
        
        db_quotation.currency = data.currency
        db_quotation.price_list = data.price_list
        db_quotation.exchange_rate = data.exchange_rate
        db_quotation.ignore_pricing_rule = data.ignore_pricing_rule
        db_quotation.amended_from = data.amended_from
        db_quotation.assigned_to = data.assigned_to
        db_quotation.tags = data.tags
        
        # Additional Discount
        db_quotation.apply_additional_discount_on = data.apply_additional_discount_on
        db_quotation.additional_discount_percentage = data.additional_discount_percentage
        db_quotation.additional_discount_amount = data.additional_discount_amount
        db_quotation.coupon_code = data.coupon_code
        db_quotation.referral_sales_partner = data.referral_sales_partner
        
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
        db_quotation.opportunity = data.moreInfoData.opportunity
        from app.utils import validate_transaction_territory
        validate_transaction_territory(
            db,
            territory_name=data.moreInfoData.territory,
            existing_name=db_quotation.territory,
            is_update=True,
        )
        db_quotation.territory = data.moreInfoData.territory
        db_quotation.market_segment = data.moreInfoData.market_segment
        db_quotation.supplier_quotation = data.moreInfoData.supplier_quotation
        db_quotation.custom_fields = data.custom_fields or {}

        # Clear and reinsert child tables
        db.query(models.QuotationItem).filter(models.QuotationItem.quotation_id == quotation_id).delete()
        db.query(models.QuotationTax).filter(models.QuotationTax.quotation_id == quotation_id).delete()
        db.query(models.QuotationPaymentSchedule).filter(models.QuotationPaymentSchedule.quotation_id == quotation_id).delete()

        for item in (data.items or []):
            db.add(models.QuotationItem(
                quotation_id=quotation_id,
                item_code=item.item_code, item_name=item.item_name, uom=item.uom,
                stock_uom=item.stock_uom, conversion_factor=item.conversion_factor,
                warehouse=item.warehouse, valuation_rate=item.valuation_rate,
                qty=item.qty, rate=item.rate, amount=item.amount
            ))

        for tax in (data.taxes or []):
            db.add(models.QuotationTax(
                quotation_id=quotation_id,
                type=tax.type, account_head=tax.account_head, tax_rate=tax.tax_rate,
                net_amount=tax.net_amount, amount=tax.amount, total=tax.total
            ))

        for schedule in (data.paymentSchedules or []):
            due_date_val = datetime.strptime(schedule.due_date, "%Y-%m-%d").date() if isinstance(schedule.due_date, str) else schedule.due_date
            db.add(models.QuotationPaymentSchedule(
                quotation_id=quotation_id,
                payment_term=schedule.payment_term, description=schedule.description,
                due_date=due_date_val, invoice_portion=schedule.invoice_portion,
                payment_amount=schedule.payment_amount
            ))

        db.query(models.AddressLink).filter(
            models.AddressLink.link_doctype == "Quotation",
            models.AddressLink.link_name == str(quotation_id)
        ).delete()

        if data.addresses:
            for addr_payload in (data.addresses or []):
                addr_id = addr_payload.get('address_id') or addr_payload.get('id')
                
                if addr_id:
                    if str(addr_id).startswith("lead_addr_") or str(addr_id).startswith("temp_"):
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
                        address_title=addr_payload.get('address_title') or f"Address for {db_quotation.series}",
                        address_type=addr_payload.get('address_type'),
                        address_line1=addr_payload.get('address_line1', ''),
                        address_line2=addr_payload.get('address_line2'),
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
                    link_doctype="Quotation",
                    link_name=str(db_quotation.id),
                    link_title=db_quotation.series
                )
                db.add(db_link)

        db.commit()
        return {"message": "Quotation updated successfully", "quotation_id": db_quotation.id}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))



def _find_linked_quotation_docs(db: Session, quotation: models.Quotation, include_cancelled: bool = True):
    """Return human-readable references for Estimations and Sales Orders linked to a Quotation."""
    quot_keys = [str(k) for k in [quotation.id, quotation.series] if k]
    linked_refs = []

    est_query = db.query(models.Estimation).filter(models.Estimation.quotation_id.in_(quot_keys))
    if not include_cancelled:
        est_query = est_query.filter(
            (models.Estimation.status != "Cancelled") | (models.Estimation.status.is_(None))
        )
    linked_estimation = est_query.first()
    if linked_estimation:
        linked_refs.append(f"Estimation ({linked_estimation.estimation_id or linked_estimation.id})")

    so_rows = db.query(
        models.SalesOrder.id,
        models.SalesOrder.series,
        models.SalesOrder.doc_status,
        models.SalesOrder.custom_fields
    ).filter(models.SalesOrder.custom_fields.isnot(None)).all()
    for so in so_rows:
        if not include_cancelled and so.doc_status == "Cancelled":
            continue
        cf = so.custom_fields if isinstance(so.custom_fields, dict) else {}
        if str(cf.get("quotation_id") or "") in quot_keys or str(cf.get("quotation_series") or "") in quot_keys:
            linked_refs.append(f"Sales Order ({so.series or so.id})")
            break

    return linked_refs


@router.delete("/api/quotations/{quotation_id}")
def delete_quotation(quotation_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
        
    check_doc_permission(db, current_user, "Quotation", "delete", record=quotation)

    try:
        linked_refs = _find_linked_quotation_docs(db, quotation, include_cancelled=True)
        if linked_refs:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot delete Quotation '{quotation.series or quotation_id}' because it is linked with: {', '.join(linked_refs)}. Please delete the linked document(s) first."
            )

        lead_ref = quotation.customer if quotation.quotation_to == "Lead" else None
        opp_ref = quotation.opportunity or (quotation.customer if quotation.quotation_to == "Opportunity" else None)
        if not lead_ref and opp_ref:
            opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_ref).first()
            if opp:
                lead_ref = opp.lead_id or (opp.lead_name if opp.opportunity_from == "Lead" else None)

        db.delete(quotation)
        db.flush()
        if lead_ref:
            from app.api.leads import sync_lead_status
            sync_lead_status(db, str(lead_ref))
        if opp_ref:
            from app.api.opportunities import sync_opportunity_status
            sync_opportunity_status(db, str(opp_ref))
        db.commit()
        return {"message": f"Quotation {quotation_id} deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="An error occurred while deleting the quotation")


# ==================== DOCUMENT WORKFLOW ENDPOINTS ====================

@router.post("/api/quotations/{quotation_id}/submit")
def submit_quotation(quotation_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Submit a Draft quotation (docstatus 0 → 1)"""
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
        
    check_doc_permission(db, current_user, "Quotation", "submit", record=quotation)

    if quotation.docstatus != 0:
        raise HTTPException(status_code=400, detail="Only Draft quotations can be submitted")
    
    quotation.docstatus = 1
    quotation.status = "Submitted"
    
    if quotation.amended_from == quotation.id:
        import re
        
        base_series = str(quotation.series or "")
        match = re.search(r'-([1-9]\d*)$', base_series)
        if match:
            base_series = base_series[:match.start()]
            
        max_suffix = 0
        all_series = db.query(models.Quotation.series).filter(models.Quotation.series.like(f"{base_series}-%")).all()
        for doc in all_series:
            series_val = doc[0]
            if series_val:
                s_match = re.search(r'-([1-9]\d*)$', str(series_val))
                if s_match:
                    val = int(s_match.group(1))
                    if val > max_suffix:
                        max_suffix = val
                        
        next_suffix = max_suffix + 1
        
        if match:
            quotation.series = f"{base_series}-{next_suffix}"
        else:
            quotation.series = f"{quotation.series}-{next_suffix}"
            
        quotation.amended_from = None

    opp_ref = quotation.opportunity or (quotation.customer if quotation.quotation_to == "Opportunity" else None)
    if opp_ref:
        db.flush()
        from app.api.opportunities import sync_opportunity_status
        sync_opportunity_status(db, str(opp_ref))

    db.commit()
    return {"message": "Quotation submitted successfully", "quotation_id": quotation.id, "status": "Submitted", "docstatus": 1}


@router.post("/api/quotations/{quotation_id}/cancel")
def cancel_quotation(quotation_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Cancel a Submitted quotation (docstatus 1 → 2)"""
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
        
    check_doc_permission(db, current_user, "Quotation", "cancel", record=quotation)

    if quotation.docstatus != 1:
        raise HTTPException(status_code=400, detail="Only Submitted quotations can be cancelled")

    linked_refs = _find_linked_quotation_docs(db, quotation, include_cancelled=False)
    if linked_refs:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot cancel Quotation '{quotation.series or quotation_id}' because it is linked with active document(s): {', '.join(linked_refs)}. Please cancel or delete the linked document(s) first."
        )

    quotation.docstatus = 2
    quotation.status = "Cancelled"
    db.flush()
    lead_ref = quotation.customer if quotation.quotation_to == "Lead" else None
    if not lead_ref and quotation.opportunity:
        opp = db.query(models.Opportunity).filter(models.Opportunity.id == quotation.opportunity).first()
        if opp:
            lead_ref = opp.lead_id or (opp.lead_name if opp.opportunity_from == "Lead" else None)
    if lead_ref:
        from app.api.leads import sync_lead_status
        sync_lead_status(db, str(lead_ref))
    opp_ref = quotation.opportunity or (quotation.customer if quotation.quotation_to == "Opportunity" else None)
    if opp_ref:
        from app.api.opportunities import sync_opportunity_status
        sync_opportunity_status(db, str(opp_ref))
    db.commit()
    return {"message": "Quotation cancelled successfully", "quotation_id": quotation.id, "status": "Cancelled", "docstatus": 2}


@router.post("/api/quotations/{quotation_id}/amend")
def amend_quotation(quotation_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Amend a Cancelled quotation — makes the existing document editable again (reverts to Draft)"""
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
        
    check_doc_permission(db, current_user, "Quotation", "write", record=quotation)

    if quotation.docstatus != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled quotations can be amended")
    
    quotation.docstatus = 0
    quotation.status = "Draft"
    db.flush()
    lead_ref = quotation.customer if quotation.quotation_to == "Lead" else None
    if not lead_ref and quotation.opportunity:
        opp = db.query(models.Opportunity).filter(models.Opportunity.id == quotation.opportunity).first()
        if opp:
            lead_ref = opp.lead_id or (opp.lead_name if opp.opportunity_from == "Lead" else None)
    if lead_ref:
        from app.api.leads import sync_lead_status
        sync_lead_status(db, str(lead_ref))
    opp_ref = quotation.opportunity or (quotation.customer if quotation.quotation_to == "Opportunity" else None)
    if opp_ref:
        from app.api.opportunities import sync_opportunity_status
        sync_opportunity_status(db, str(opp_ref))
    quotation.amended_from = quotation.id
        
    # Note: amended_from tracking is removed since we edit in-place
    db.commit()

    return {"message": "Quotation amended successfully, now editable", "quotation_id": quotation.id}


from pydantic import BaseModel as PydanticBaseModel
from typing import Optional as OptType, List as ListType

class LostReasonPayload(PydanticBaseModel):
    lost_reasons: str
    competitors: OptType[str] = None
    detailed_reason: OptType[str] = None

@router.post("/api/quotations/{quotation_id}/lost")
def mark_quotation_lost(quotation_id: int, payload: LostReasonPayload, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Mark a Submitted quotation as Lost"""
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
        
    check_doc_permission(db, current_user, "Quotation", "write", record=quotation)

    if quotation.docstatus != 1:
        raise HTTPException(status_code=400, detail="Only Submitted quotations can be marked as Lost")
    
    quotation.status = "Lost"
    quotation.lost_reasons = payload.lost_reasons
    if payload.competitors:
        quotation.competitors = payload.competitors
    if payload.detailed_reason:
        quotation.content = payload.detailed_reason
        
    # Sync status back to Lead if applicable
    if quotation.quotation_to == "Lead" and quotation.customer:
        lead = db.query(models.Lead).filter(models.Lead.id == quotation.customer).first()
        if lead:
            lead.status = "Lost Quotation"

    # Sync status back to Opportunity if applicable
    opp_id = quotation.opportunity or (quotation.customer if quotation.quotation_to == "Opportunity" else None)
    if opp_id:
        opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
        if opp:
            opp.status = "Lost"
            opp.sales_stage = "Closed Lost"
            
    db.commit()
    return {"message": "Quotation marked as Lost", "quotation_id": quotation.id, "status": "Lost"}

@router.get("/api/admin/all-quotations")
def get_all_quotations_admin(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Quotation", "read")
    quotations = db.query(models.Quotation).order_by(models.Quotation.id.desc()).all()
    return quotations

@router.post("/api/quotations/{quotation_id}/reopen")
def reopen_quotation(quotation_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Reopen a Lost quotation (docstatus 1 and status 'Lost')"""
    quotation = db.query(models.Quotation).filter(models.Quotation.id == quotation_id).first()
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")
        
    check_doc_permission(db, current_user, "Quotation", "write", record=quotation)

    if quotation.docstatus != 1 or quotation.status != "Lost":
        raise HTTPException(status_code=400, detail="Only Lost quotations can be reopened")
    
    quotation.status = "Submitted"
    quotation.lost_reasons = None
    quotation.competitors = None
    
    # Sync status back to Lead if applicable
    if quotation.quotation_to == "Lead" and quotation.customer:
        lead = db.query(models.Lead).filter(models.Lead.id == quotation.customer).first()
        if lead:
            lead.status = "Quotation"

    # Sync status back to Opportunity if applicable
    opp_id = quotation.opportunity or (quotation.customer if quotation.quotation_to == "Opportunity" else None)
    if opp_id:
        opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
        if opp:
            opp.status = "Quotation"
            if opp.sales_stage == "Closed Lost":
                opp.sales_stage = "Qualification"
            
    db.commit()
    return {"message": "Quotation reopened successfully", "quotation_id": quotation.id, "status": "Submitted"}