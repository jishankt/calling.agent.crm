from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

router = APIRouter()

@router.post("/api/supplier-quotations/", response_model=dict, status_code=201)
def create_supplier_quotation(
    quotation: schemas.SupplierQuotationCreate, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SupplierQuotation", "create")
    if getattr(quotation, "status", None) == "Submitted":
        check_doc_permission(db, current_user, "SupplierQuotation", "submit")

    try:
        generated_series = make_autoname(quotation.series, db) if quotation.series and '#' in quotation.series else quotation.series
        
        quotation_data = quotation.dict(exclude={'items', 'taxes', 'series'})
        db_quotation = models.SupplierQuotation(
            series=generated_series,
            **quotation_data
        )
        
        db.add(db_quotation)
        db.commit()
        db.refresh(db_quotation)

        # Items
        for item in quotation.items:
            db_item = models.SupplierQuotationItem(
                supplier_quotation_id=db_quotation.id,
                item_code=item.item_code,
                qty=item.qty,
                uom=item.uom,
                rate=item.rate,
                amount=item.amount
            )
            db.add(db_item)

        # Taxes
        for tax in quotation.taxes:
            db_tax = models.SupplierQuotationTax(
                supplier_quotation_id=db_quotation.id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)

        db.commit()

        return {"message": "Supplier Quotation created successfully", "quotation_id": db_quotation.id}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/api/supplier-quotations/", response_model=list[schemas.SupplierQuotationResponse])
def get_supplier_quotations(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = filter_query_by_owner(db.query(models.SupplierQuotation), models.SupplierQuotation, db, current_user, "SupplierQuotation", "read")
    quotations = query.order_by(models.SupplierQuotation.id.desc()).offset(skip).limit(limit).all()
    return quotations


@router.get("/api/supplier-quotations/{id}", response_model=schemas.SupplierQuotationResponse)
def get_supplier_quotation(
    id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    quotation = db.query(models.SupplierQuotation).filter(models.SupplierQuotation.id == id).first()
    if not quotation:
        raise HTTPException(status_code=404, detail="Supplier Quotation not found")
    check_doc_permission(db, current_user, "SupplierQuotation", "read", record=quotation)
    return quotation


@router.put("/api/supplier-quotations/{id}", response_model=dict)
def update_supplier_quotation(
    id: int, 
    quotation: schemas.SupplierQuotationCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_quotation = db.query(models.SupplierQuotation).filter(models.SupplierQuotation.id == id).first()
    if not db_quotation:
        raise HTTPException(status_code=404, detail="Supplier Quotation not found")

    check_doc_permission(db, current_user, "SupplierQuotation", "write", record=db_quotation)

    is_submitting = quotation.status == "Submitted" and db_quotation.status != "Submitted"
    is_cancelling = quotation.status == "Cancelled" and db_quotation.status == "Submitted"

    if is_submitting:
        check_doc_permission(db, current_user, "SupplierQuotation", "submit", record=db_quotation)
    if is_cancelling:
        check_doc_permission(db, current_user, "SupplierQuotation", "cancel", record=db_quotation)
        from app.utils import check_no_linked_docs
        check_no_linked_docs(
            db,
            "Supplier Quotation",
            str(db_quotation.series or db_quotation.id),
            [
                (models.PurchaseOrder, models.PurchaseOrder.tags.ilike(f"%Supplier Quotation:{db_quotation.id}%"), "Purchase Order", "series"),
            ],
            action="cancel",
        )

    try:
        update_data = quotation.dict(exclude_unset=True)
        for key, value in update_data.items():
            if key not in ['items', 'taxes']:
                setattr(db_quotation, key, value)

        # Update items
        db.query(models.SupplierQuotationItem).filter(models.SupplierQuotationItem.supplier_quotation_id == id).delete()
        for item in quotation.items:
            db_item = models.SupplierQuotationItem(
                supplier_quotation_id=db_quotation.id,
                **item.dict()
            )
            db.add(db_item)

        # Update taxes
        db.query(models.SupplierQuotationTax).filter(models.SupplierQuotationTax.supplier_quotation_id == id).delete()
        for tax in quotation.taxes:
            db_tax = models.SupplierQuotationTax(
                supplier_quotation_id=db_quotation.id,
                **tax.dict()
            )
            db.add(db_tax)

        db.commit()
        return {"message": "Supplier Quotation updated successfully"}

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/api/supplier-quotations/{id}")
def delete_supplier_quotation(
    id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_quotation = db.query(models.SupplierQuotation).filter(models.SupplierQuotation.id == id).first()
    if not db_quotation:
        raise HTTPException(status_code=404, detail="Supplier Quotation not found")
    
    check_doc_permission(db, current_user, "SupplierQuotation", "delete", record=db_quotation)
    from app.utils import check_no_linked_docs
    check_no_linked_docs(
        db,
        "Supplier Quotation",
        str(db_quotation.series or db_quotation.id),
        [
            (models.PurchaseOrder, models.PurchaseOrder.tags.ilike(f"%Supplier Quotation:{db_quotation.id}%"), "Purchase Order", "series"),
        ],
        action="delete",
    )

    try:
        db.delete(db_quotation)
        db.commit()
        return {"message": "Supplier Quotation deleted successfully"}
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/api/supplier-quotations/{id}/amend")
def amend_supplier_quotation(
    id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_quotation = db.query(models.SupplierQuotation).filter(models.SupplierQuotation.id == id).first()
    if not db_quotation:
        raise HTTPException(status_code=404, detail="Supplier Quotation not found")
        
    check_doc_permission(db, current_user, "SupplierQuotation", "write", record=db_quotation)

    if db_quotation.status != "Cancelled":
        raise HTTPException(status_code=400, detail="Only Cancelled supplier quotations can be amended")
    
    db_quotation.status = "Draft"
    db_quotation.amended_from = str(db_quotation.id)
    db.commit()
    return {"message": "Supplier quotation amended successfully"}