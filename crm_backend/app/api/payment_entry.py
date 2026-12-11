from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List
from app import models, schemas
from app.database import engine, get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

router = APIRouter(prefix="/api/payment-entries", tags=["Payment Entries"])


def _sync_payment_references(db: Session, db_pe: models.PaymentEntry, references: list):
    """Validate and replace PaymentEntryReference rows transactionally."""
    seen = set()
    total_alloc = 0.0
    db.query(models.PaymentEntryReference).filter(
        models.PaymentEntryReference.payment_entry_id == db_pe.id
    ).delete(synchronize_session=False)

    for ref in references:
        if ref.reference_doctype not in ("Sales Invoice", "Purchase Invoice"):
            raise HTTPException(status_code=400, detail=f"Invalid reference_doctype: {ref.reference_doctype}")
        if (ref.allocated_amount or 0) <= 0:
            raise HTTPException(status_code=400, detail="allocated_amount must be greater than 0")
        key = (ref.reference_doctype, str(ref.reference_name))
        if key in seen:
            raise HTTPException(status_code=400, detail=f"Duplicate reference: {ref.reference_doctype} {ref.reference_name}")
        seen.add(key)

        if ref.reference_doctype == "Sales Invoice":
            inv = db.query(models.SalesInvoice).filter(
                (models.SalesInvoice.series == ref.reference_name) | (models.SalesInvoice.id == (int(ref.reference_name) if str(ref.reference_name).isdigit() else -1))
            ).first()
            if not inv or inv.doc_status in ("Draft", "Cancelled"):
                raise HTTPException(status_code=400, detail=f"Sales Invoice {ref.reference_name} not found or not submitted")
        else:
            inv = db.query(models.PurchaseInvoice).filter(
                (models.PurchaseInvoice.series == ref.reference_name) | (models.PurchaseInvoice.id == (int(ref.reference_name) if str(ref.reference_name).isdigit() else -1))
            ).first()
            if not inv:
                raise HTTPException(status_code=400, detail=f"Purchase Invoice {ref.reference_name} not found")

        total_alloc += float(ref.allocated_amount)
        ex_rate = float(ref.exchange_rate or db_pe.exchange_rate or 1.0)
        db.add(models.PaymentEntryReference(
            payment_entry_id=db_pe.id,
            reference_doctype=ref.reference_doctype,
            reference_name=str(ref.reference_name),
            allocated_amount=ref.allocated_amount,
            allocated_amount_in_company_currency=ref.allocated_amount_in_company_currency or (float(ref.allocated_amount) * ex_rate),
            exchange_rate=ex_rate,
        ))

    pe_paid = float(db_pe.paid_amount or 0)
    if pe_paid > 0 and total_alloc > pe_paid + 0.01:
        raise HTTPException(status_code=400, detail="Total allocated amount exceeds Payment Entry paid_amount")


@router.get("/count-by-sales-invoice/{sales_invoice_id}")
def count_payment_entries_by_sales_invoice(sales_invoice_id: str, request: Request, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "PaymentEntry", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(DISTINCT id) FROM {schema}.payment_entries 
        WHERE docstatus IN ('Submitted', '1')
          AND (
              sales_invoice_id = :si_id 
              OR sales_invoice_id IN (SELECT id::text FROM {schema}.sales_invoices WHERE series = :si_id)
              OR sales_invoice_id IN (SELECT series FROM {schema}.sales_invoices WHERE id::text = :si_id)
          )
    """
    result = db.execute(text(query_str), {"si_id": sales_invoice_id}).scalar()
    return {"count": result or 0}

@router.get("/count-by-purchase-invoice/{purchase_invoice_id}")
def count_payment_entries_by_purchase_invoice(purchase_invoice_id: str, request: Request, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "PaymentEntry", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(DISTINCT id) FROM {schema}.payment_entries 
        WHERE purchase_invoice_id = :pi_id 
           OR purchase_invoice_id IN (SELECT id::text FROM {schema}.purchase_invoices WHERE series = :pi_id)
           OR purchase_invoice_id IN (SELECT series FROM {schema}.purchase_invoices WHERE id::text = :pi_id)
    """
    result = db.execute(text(query_str), {"pi_id": purchase_invoice_id}).scalar()
    return {"count": result or 0}

@router.post("/", response_model=schemas.PaymentEntry)
def create_payment_entry(payload: schemas.PaymentEntryCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "PaymentEntry", "create")
    if payload.docstatus in ["Submitted", 1, "1"]:
        check_doc_permission(db, current_user, "PaymentEntry", "submit")
    # Auto-generate series if it contains '#' characters
    if payload.series and '#' in payload.series:
        payload.series = make_autoname(payload.series, db)
        
    db_payment_entry = models.PaymentEntry(
        series=payload.series,
        posting_date=payload.posting_date,
        payment_type=payload.payment_type,
        mode_of_payment=payload.mode_of_payment,
        party_type=payload.party_type,
        party=payload.party,
        party_name=payload.party_name,
        account_paid_from=payload.account_paid_from,
        account_paid_to=payload.account_paid_to,
        sales_taxes_template=payload.sales_taxes_template,
        purchase_taxes_template=payload.purchase_taxes_template,
        apply_tax_withholding=payload.apply_tax_withholding,
        project=payload.project,
        cost_center=payload.cost_center,
        docstatus=payload.docstatus,
        amended_from=payload.amended_from,
        company_bank_account=payload.company_bank_account,
        party_bank_account=payload.party_bank_account,
        contact=payload.contact,
        party_balance=payload.party_balance,
        account_currency_from=payload.account_currency_from,
        account_balance_from=payload.account_balance_from,
        sales_invoice_id=payload.sales_invoice_id,
        purchase_invoice_id=payload.purchase_invoice_id,
        paid_amount=payload.paid_amount or 0,
        received_amount=payload.received_amount or 0,
        exchange_rate=payload.exchange_rate or 1,
        paid_amount_in_company_currency=payload.paid_amount_in_company_currency or ((payload.paid_amount or 0) * (payload.exchange_rate or 1)),
        custom_fields=payload.custom_fields or {},
    )
    db.add(db_payment_entry)
    db.flush()

    if payload.references:
        _sync_payment_references(db, db_payment_entry, payload.references)

    for tax in payload.taxes:
        db_tax = models.PaymentEntryTax(**tax.model_dump())
        db_payment_entry.taxes.append(db_tax)

    try:
        db.add(db_payment_entry)
        from app.services.outstanding_reconciliation_service import reconcile_payment_entry
        reconcile_payment_entry(db, db_payment_entry)
        db.commit()
        from app.services.gl_service import make_gl_entries
        vno = getattr(db_payment_entry, "naming_series", None) or str(db_payment_entry.id)
        if db_payment_entry.docstatus in ["Submitted", 1, "1"]:
            amt = float(getattr(db_payment_entry, "paid_amount", None) or getattr(db_payment_entry, "received_amount", None) or 0.0)
            if amt > 0:
                p_date = str(getattr(db_payment_entry, "posting_date", "") or "")
                paid_from = getattr(db_payment_entry, "paid_from", None) or "Accounts Receivable"
                paid_to = getattr(db_payment_entry, "paid_to", None) or "Cash"
                ptype = (getattr(db_payment_entry, "payment_type", None) or "Receive").lower()
                debit_acc = paid_to if ptype == "receive" else paid_to
                credit_acc = paid_from
                make_gl_entries([
                    {
                        "posting_date": p_date,
                        "account": debit_acc,
                        "party_type": db_payment_entry.party_type if ptype != "receive" else None,
                        "party": db_payment_entry.party if ptype != "receive" else None,
                        "debit": amt,
                        "credit": 0.0,
                        "against": credit_acc,
                        "voucher_type": "Payment Entry",
                        "voucher_no": vno,
                        "company": getattr(db_payment_entry, "company", None),
                    },
                    {
                        "posting_date": p_date,
                        "account": credit_acc,
                        "party_type": db_payment_entry.party_type if ptype == "receive" else None,
                        "party": db_payment_entry.party if ptype == "receive" else None,
                        "debit": 0.0,
                        "credit": amt,
                        "against": debit_acc,
                        "voucher_type": "Payment Entry",
                        "voucher_no": vno,
                        "company": getattr(db_payment_entry, "company", None),
                    },
                ], db)
        elif db_payment_entry.docstatus in ["Cancelled", 2, "2"]:
            make_gl_entries([{"voucher_type": "Payment Entry", "voucher_no": vno}], db, cancel=True)
        db.refresh(db_payment_entry)
        return db_payment_entry
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Failed to create Payment Entry: {str(e)}")


@router.get("/{payment_entry_id}", response_model=schemas.PaymentEntry)
def read_payment_entry(payment_entry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    payment_entry = db.query(models.PaymentEntry).filter(models.PaymentEntry.id == payment_entry_id).first()
    if not payment_entry:
        raise HTTPException(status_code=404, detail="Payment Entry not found")
    check_doc_permission(db, current_user, "PaymentEntry", "read", record=payment_entry)
    return payment_entry


@router.get("/", response_model=List[schemas.PaymentEntry])
def list_payment_entries(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "PaymentEntry", "read")
    q = db.query(models.PaymentEntry)
    q = filter_query_by_owner(db, current_user, "PaymentEntry", q, models.PaymentEntry)
    return q.offset(skip).limit(limit).all()


@router.put("/{payment_entry_id}", response_model=schemas.PaymentEntry)
def update_payment_entry(payment_entry_id: int, payload: schemas.PaymentEntryCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_payment_entry = db.query(models.PaymentEntry).filter(models.PaymentEntry.id == payment_entry_id).first()
    if not db_payment_entry:
        raise HTTPException(status_code=404, detail="Payment Entry not found")

    if payload.docstatus in ["Submitted", 1, "1"] and db_payment_entry.docstatus not in ["Submitted", 1, "1"]:
        check_doc_permission(db, current_user, "PaymentEntry", "submit", record=db_payment_entry)
    elif payload.docstatus in ["Cancelled", 2, "2"] and db_payment_entry.docstatus not in ["Cancelled", 2, "2"]:
        check_doc_permission(db, current_user, "PaymentEntry", "cancel", record=db_payment_entry)
    else:
        check_doc_permission(db, current_user, "PaymentEntry", "write", record=db_payment_entry)

    if db_payment_entry.docstatus == "Cancelled":
        raise HTTPException(status_code=400, detail="Cannot edit a Cancelled document.")
        
    if db_payment_entry.docstatus == "Submitted" and payload.docstatus != "Cancelled":
        raise HTTPException(status_code=400, detail="Cannot edit a Submitted document.")

    # Auto-generate series if it contains '#' characters
    if payload.series and '#' in payload.series:
        payload.series = make_autoname(payload.series, db)

    db_payment_entry.series = payload.series
    db_payment_entry.posting_date = payload.posting_date
    db_payment_entry.payment_type = payload.payment_type
    db_payment_entry.mode_of_payment = payload.mode_of_payment
    db_payment_entry.party_type = payload.party_type
    db_payment_entry.party = payload.party
    db_payment_entry.party_name = payload.party_name
    db_payment_entry.account_paid_from = payload.account_paid_from
    db_payment_entry.account_paid_to = payload.account_paid_to
    db_payment_entry.paid_amount = payload.paid_amount if payload.paid_amount is not None else db_payment_entry.paid_amount
    db_payment_entry.received_amount = payload.received_amount if payload.received_amount is not None else db_payment_entry.received_amount
    db_payment_entry.exchange_rate = payload.exchange_rate if payload.exchange_rate is not None else db_payment_entry.exchange_rate
    db_payment_entry.paid_amount_in_company_currency = (
        payload.paid_amount_in_company_currency
        if payload.paid_amount_in_company_currency is not None
        else (float(db_payment_entry.paid_amount or 0) * float(db_payment_entry.exchange_rate or 1))
    )
    if payload.references is not None:
        _sync_payment_references(db, db_payment_entry, payload.references)
    db_payment_entry.sales_taxes_template = payload.sales_taxes_template
    db_payment_entry.purchase_taxes_template = payload.purchase_taxes_template
    db_payment_entry.apply_tax_withholding = payload.apply_tax_withholding
    db_payment_entry.project = payload.project
    db_payment_entry.cost_center = payload.cost_center
    db_payment_entry.docstatus = payload.docstatus
    db_payment_entry.company_bank_account = payload.company_bank_account
    db_payment_entry.party_bank_account = payload.party_bank_account
    db_payment_entry.contact = payload.contact
    db_payment_entry.party_balance = payload.party_balance
    db_payment_entry.account_currency_from = payload.account_currency_from
    db_payment_entry.account_balance_from = payload.account_balance_from
    db_payment_entry.sales_invoice_id = payload.sales_invoice_id
    db_payment_entry.purchase_invoice_id = payload.purchase_invoice_id
    db_payment_entry.custom_fields = payload.custom_fields or {}

    db.query(models.PaymentEntryTax).filter(models.PaymentEntryTax.payment_entry_id == payment_entry_id).delete()
    from app.services.outstanding_reconciliation_service import reconcile_payment_entry, reverse_payment_entry_allocations
    if db_payment_entry.docstatus in ["Cancelled", 2, "2"]:
        reverse_payment_entry_allocations(db, db_payment_entry)
    else:
        reconcile_payment_entry(db, db_payment_entry)
    db.commit()

    for tax in payload.taxes:
        db_tax = models.PaymentEntryTax(**tax.model_dump(), payment_entry_id=payment_entry_id)
        db.add(db_tax)

    try:
        from app.services.outstanding_reconciliation_service import reconcile_payment_entry
        reconcile_payment_entry(db, db_payment_entry)
        db.commit()
        from app.services.gl_service import make_gl_entries
        vno = getattr(db_payment_entry, "naming_series", None) or str(db_payment_entry.id)
        if db_payment_entry.docstatus in ["Submitted", 1, "1"]:
            amt = float(getattr(db_payment_entry, "paid_amount", None) or getattr(db_payment_entry, "received_amount", None) or 0.0)
            if amt > 0:
                p_date = str(getattr(db_payment_entry, "posting_date", "") or "")
                paid_from = getattr(db_payment_entry, "paid_from", None) or "Accounts Receivable"
                paid_to = getattr(db_payment_entry, "paid_to", None) or "Cash"
                ptype = (getattr(db_payment_entry, "payment_type", None) or "Receive").lower()
                debit_acc = paid_to if ptype == "receive" else paid_to
                credit_acc = paid_from
                make_gl_entries([
                    {
                        "posting_date": p_date,
                        "account": debit_acc,
                        "party_type": db_payment_entry.party_type if ptype != "receive" else None,
                        "party": db_payment_entry.party if ptype != "receive" else None,
                        "debit": amt,
                        "credit": 0.0,
                        "against": credit_acc,
                        "voucher_type": "Payment Entry",
                        "voucher_no": vno,
                        "company": getattr(db_payment_entry, "company", None),
                    },
                    {
                        "posting_date": p_date,
                        "account": credit_acc,
                        "party_type": db_payment_entry.party_type if ptype == "receive" else None,
                        "party": db_payment_entry.party if ptype == "receive" else None,
                        "debit": 0.0,
                        "credit": amt,
                        "against": debit_acc,
                        "voucher_type": "Payment Entry",
                        "voucher_no": vno,
                        "company": getattr(db_payment_entry, "company", None),
                    },
                ], db)
        elif db_payment_entry.docstatus in ["Cancelled", 2, "2"]:
            make_gl_entries([{"voucher_type": "Payment Entry", "voucher_no": vno}], db, cancel=True)
        db.refresh(db_payment_entry)
        return db_payment_entry
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Failed to update Payment Entry: {str(e)}")


@router.delete("/{payment_entry_id}", status_code=204)
def delete_payment_entry(payment_entry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_payment_entry = db.query(models.PaymentEntry).filter(models.PaymentEntry.id == payment_entry_id).first()
    if not db_payment_entry:
        raise HTTPException(status_code=404, detail="Payment Entry not found")
    check_doc_permission(db, current_user, "PaymentEntry", "delete", record=db_payment_entry)
    if str(db_payment_entry.docstatus) in ["Submitted", "1"]:
        raise HTTPException(status_code=400, detail="Cannot delete a Submitted payment entry. Cancel it first.")
        
    db.query(models.PaymentEntryTax).filter(models.PaymentEntryTax.payment_entry_id == payment_entry_id).delete()
    
    try:
        db.delete(db_payment_entry)
        from app.services.outstanding_reconciliation_service import reconcile_payment_entry
        reconcile_payment_entry(db, db_payment_entry)
        db.commit()
        return None
    except HTTPException:
        db.rollback()
        raise
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Cannot delete Payment Entry because it is referenced by other records.")

@router.post("/{payment_entry_id}/amend")
def amend_payment_entry(payment_entry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_payment_entry = db.query(models.PaymentEntry).filter(models.PaymentEntry.id == payment_entry_id).first()
    if not db_payment_entry:
        raise HTTPException(status_code=404, detail="Payment Entry not found")
    check_doc_permission(db, current_user, "PaymentEntry", "write", record=db_payment_entry)
        
    if db_payment_entry.docstatus != "Cancelled" and db_payment_entry.docstatus != "2" and db_payment_entry.docstatus != 2:
        raise HTTPException(status_code=400, detail="Only Cancelled payment entries can be amended")
    
    db_payment_entry.docstatus = "Draft"
    db_payment_entry.amended_from = str(db_payment_entry.id)
    from app.services.outstanding_reconciliation_service import reconcile_payment_entry, reverse_payment_entry_allocations
    if db_payment_entry.docstatus in ["Cancelled", 2, "2"]:
        reverse_payment_entry_allocations(db, db_payment_entry)
    else:
        reconcile_payment_entry(db, db_payment_entry)
    db.commit()
    return {"message": "Payment entry amended successfully"}