from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import TaxTemplate
from app.schemas import TaxTemplateCreate, TaxTemplateUpdate, TaxTemplateResponse
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/tax-templates", tags=["Tax Templates"])


def get_sales_tax_template_or_404(tax_template_id: str, db: Session) -> TaxTemplate:
    template = db.query(TaxTemplate).filter(TaxTemplate.id == tax_template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail=f"Sales Tax Template '{tax_template_id}' not found")
    return template


@router.post("", response_model=TaxTemplateResponse, status_code=201, include_in_schema=False)
@router.post("/", response_model=TaxTemplateResponse, status_code=201)
def create_sales_tax_template(
    payload: TaxTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SalesTaxesTemplate", "create")
    existing = db.query(TaxTemplate).filter(TaxTemplate.name == payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Sales Tax Template '{payload.name}' already exists")

    template = TaxTemplate(**payload.model_dump())
    db.add(template)
    db.commit()
    db.refresh(template)
    return template


@router.get("", response_model=List[TaxTemplateResponse], include_in_schema=False)
@router.get("/", response_model=List[TaxTemplateResponse])
def list_sales_tax_templates(
    search: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(200, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SalesTaxesTemplate", "read")
    q = db.query(TaxTemplate)
    if is_active is not None:
        q = q.filter(TaxTemplate.is_active == is_active)
    if search:
        q = q.filter(TaxTemplate.name.ilike(f"%{search}%"))
    q = filter_query_by_owner(q, TaxTemplate, db, current_user, "SalesTaxesTemplate", "read")
    return q.order_by(TaxTemplate.name).offset(skip).limit(limit).all()


@router.get("/{tax_template_id}", response_model=TaxTemplateResponse)
def get_sales_tax_template(
    tax_template_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    template = get_sales_tax_template_or_404(tax_template_id, db)
    check_doc_permission(db, current_user, "SalesTaxesTemplate", "read", record=template)
    return template


@router.put("/{tax_template_id}", response_model=TaxTemplateResponse)
def update_sales_tax_template(
    tax_template_id: str,
    payload: TaxTemplateUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    template = get_sales_tax_template_or_404(tax_template_id, db)
    check_doc_permission(db, current_user, "SalesTaxesTemplate", "write", record=template)

    if payload.name and payload.name != template.name:
        existing = db.query(TaxTemplate).filter(TaxTemplate.name == payload.name).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"Sales Tax Template '{payload.name}' already exists")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(template, field, value)

    db.commit()
    db.refresh(template)
    return template


@router.delete("/{tax_template_id}", status_code=204)
def delete_sales_tax_template(
    tax_template_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    template = get_sales_tax_template_or_404(tax_template_id, db)
    check_doc_permission(db, current_user, "SalesTaxesTemplate", "delete", record=template)
    db.delete(template)
    db.commit()