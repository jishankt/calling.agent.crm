from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import engine, get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

# models.Base.metadata.create_all handled during startup
# models.Base.metadata.create_all(bind=engine)

router = APIRouter()

# SALES TAXES TEMPLATE

@router.post("/api/sales-taxes-templates")
def create_tax_template(
    data: schemas.SalesTaxesTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "SalesTaxesTemplate", "create")
        # 1. Save Header
        db_template = models.SalesTaxesTemplate(
            title=data.title,
            company=data.company,
            is_default=data.is_default,
            disabled=data.disabled,
            is_inter_state=data.is_inter_state,
            tax_category=data.tax_category
        )
        db.add(db_template)
        db.commit()
        db.refresh(db_template)

        # 2. Save Child Taxes
        for tax in data.taxes:
            db_tax = models.SalesTaxesTemplateDetail(
                template_id=db_template.id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)
        
        db.commit()
        return {"message": "Template saved successfully", "template_id": db_template.id}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/api/sales-taxes-templates")
def get_all_tax_templates(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "SalesTaxesTemplate", "read")
        query = db.query(models.SalesTaxesTemplate)
        query = filter_query_by_owner(db, current_user, "SalesTaxesTemplate", query, models.SalesTaxesTemplate)
        templates = query.order_by(models.SalesTaxesTemplate.id.desc()).all()
        return templates
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/sales-taxes-templates/{id}")
def get_tax_template_details(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from sqlalchemy.orm import joinedload
    template = db.query(models.SalesTaxesTemplate).options(joinedload(models.SalesTaxesTemplate.taxes)).filter(models.SalesTaxesTemplate.id == id).first()
    
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    check_doc_permission(db, current_user, "SalesTaxesTemplate", "read", record=template)
        
    return {
        "id": template.id,
        "title": template.title,
        "company": template.company,
        "is_default": template.is_default,
        "disabled": template.disabled,
        "is_inter_state": template.is_inter_state,
        "tax_category": template.tax_category,
        "created_at": template.created_at,
        "taxes": [
            {
                "id": t.id,
                "type": t.type,
                "account_head": t.account_head,
                "tax_rate": t.tax_rate,
                "amount": t.amount,
                "total": t.total
            } for t in template.taxes
        ]
    }


@router.put("/api/sales-taxes-templates/{id}")
def update_tax_template(
    id: int,
    data: schemas.SalesTaxesTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_template = db.query(models.SalesTaxesTemplate).filter(models.SalesTaxesTemplate.id == id).first()
        if not db_template:
            raise HTTPException(status_code=404, detail="Template not found")
        check_doc_permission(db, current_user, "SalesTaxesTemplate", "write", record=db_template)
            
        db_template.title = data.title
        db_template.company = data.company
        db_template.is_default = data.is_default
        db_template.disabled = data.disabled
        db_template.is_inter_state = data.is_inter_state
        db_template.tax_category = data.tax_category
        
        # Delete old taxes and insert new ones
        db.query(models.SalesTaxesTemplateDetail).filter(models.SalesTaxesTemplateDetail.template_id == id).delete()
        
        for tax in data.taxes:
            db_tax = models.SalesTaxesTemplateDetail(
                template_id=id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)
            
        db.commit()
        db.refresh(db_template)
        return db_template
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/api/sales-taxes-templates/{id}", status_code=204)
def delete_tax_template(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_template = db.query(models.SalesTaxesTemplate).filter(models.SalesTaxesTemplate.id == id).first()
        if not db_template:
            raise HTTPException(status_code=404, detail="Template not found")
        check_doc_permission(db, current_user, "SalesTaxesTemplate", "delete", record=db_template)
        db.delete(db_template)
        db.commit()
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))



# PURCHASE TAXES TEMPLATE

@router.post("/api/purchase-taxes-templates")
def create_purchase_tax_template(
    data: schemas.PurchaseTaxesTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "PurchaseTaxesTemplate", "create")
        db_template = models.PurchaseTaxesTemplate(
            title=data.title,
            company=data.company,
            is_default=data.is_default,
            disabled=data.disabled,
            is_inter_state=data.is_inter_state,
            tax_category=data.tax_category
        )
        db.add(db_template)
        db.commit()
        db.refresh(db_template)

        for tax in data.taxes:
            db_tax = models.PurchaseTaxesTemplateDetail(
                template_id=db_template.id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)
        
        db.commit()
        return {"message": "Template saved successfully", "template_id": db_template.id}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/api/purchase-taxes-templates")
def get_all_purchase_tax_templates(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "PurchaseTaxesTemplate", "read")
        query = db.query(models.PurchaseTaxesTemplate)
        query = filter_query_by_owner(db, current_user, "PurchaseTaxesTemplate", query, models.PurchaseTaxesTemplate)
        templates = query.order_by(models.PurchaseTaxesTemplate.id.desc()).all()
        return templates
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/purchase-taxes-templates/{id}")
def get_purchase_tax_template_details(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from sqlalchemy.orm import joinedload
    template = db.query(models.PurchaseTaxesTemplate).options(joinedload(models.PurchaseTaxesTemplate.taxes)).filter(models.PurchaseTaxesTemplate.id == id).first()
    
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    check_doc_permission(db, current_user, "PurchaseTaxesTemplate", "read", record=template)
        
    return {
        "id": template.id,
        "title": template.title,
        "company": template.company,
        "is_default": template.is_default,
        "disabled": template.disabled,
        "is_inter_state": template.is_inter_state,
        "tax_category": template.tax_category,
        "created_at": template.created_at,
        "taxes": [
            {
                "id": t.id,
                "type": t.type,
                "account_head": t.account_head,
                "tax_rate": t.tax_rate,
                "amount": t.amount,
                "total": t.total
            } for t in template.taxes
        ]
    }


@router.put("/api/purchase-taxes-templates/{id}")
def update_purchase_tax_template(
    id: int,
    data: schemas.PurchaseTaxesTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_template = db.query(models.PurchaseTaxesTemplate).filter(models.PurchaseTaxesTemplate.id == id).first()
        if not db_template:
            raise HTTPException(status_code=404, detail="Template not found")
        check_doc_permission(db, current_user, "PurchaseTaxesTemplate", "write", record=db_template)
            
        db_template.title = data.title
        db_template.company = data.company
        db_template.is_default = data.is_default
        db_template.disabled = data.disabled
        db_template.is_inter_state = data.is_inter_state
        db_template.tax_category = data.tax_category
        
        db.query(models.PurchaseTaxesTemplateDetail).filter(models.PurchaseTaxesTemplateDetail.template_id == id).delete()
        
        for tax in data.taxes:
            db_tax = models.PurchaseTaxesTemplateDetail(
                template_id=id,
                type=tax.type,
                account_head=tax.account_head,
                tax_rate=tax.tax_rate,
                amount=tax.amount,
                total=tax.total
            )
            db.add(db_tax)
            
        db.commit()
        db.refresh(db_template)
        return db_template
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/api/purchase-taxes-templates/{id}", status_code=204)
def delete_purchase_tax_template(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_template = db.query(models.PurchaseTaxesTemplate).filter(models.PurchaseTaxesTemplate.id == id).first()
        if not db_template:
            raise HTTPException(status_code=404, detail="Template not found")
        check_doc_permission(db, current_user, "PurchaseTaxesTemplate", "delete", record=db_template)
        db.delete(db_template)
        db.commit()
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
