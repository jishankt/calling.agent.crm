from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission

router = APIRouter(
    prefix="/email-domains",
    tags=["Email Domains"]
)

@router.get("/", response_model=List[schemas.EmailDomainResponse])
def get_email_domains(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "EmailDomain", "read")
    domains = db.query(models.EmailDomain).all()
    return domains

@router.get("/{domain_id}", response_model=schemas.EmailDomainResponse)
def get_email_domain(
    domain_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    domain = db.query(models.EmailDomain).filter(models.EmailDomain.id == domain_id).first()
    if not domain:
        raise HTTPException(status_code=404, detail="Email domain not found")
    check_doc_permission(db, current_user, "EmailDomain", "read", record=domain)
    return domain

@router.post("/", response_model=schemas.EmailDomainResponse)
def create_email_domain(
    domain_in: schemas.EmailDomainCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "EmailDomain", "create")
    # Check if domain exists
    existing = db.query(models.EmailDomain).filter(models.EmailDomain.domain_name == domain_in.domain_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email domain already exists")
    
    db_domain = models.EmailDomain(
        **domain_in.dict(),
        id=domain_in.domain_name
    )
    db.add(db_domain)
    db.commit()
    db.refresh(db_domain)
    return db_domain

@router.put("/{domain_id}", response_model=schemas.EmailDomainResponse)
def update_email_domain(
    domain_id: str,
    domain_in: schemas.EmailDomainUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_domain = db.query(models.EmailDomain).filter(models.EmailDomain.id == domain_id).first()
    if not db_domain:
        raise HTTPException(status_code=404, detail="Email domain not found")
    check_doc_permission(db, current_user, "EmailDomain", "write", record=db_domain)
    
    update_data = domain_in.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_domain, key, value)
    
    db.commit()
    db.refresh(db_domain)
    return db_domain

@router.delete("/{domain_id}")
def delete_email_domain(
    domain_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_domain = db.query(models.EmailDomain).filter(models.EmailDomain.id == domain_id).first()
    if not db_domain:
        raise HTTPException(status_code=404, detail="Email domain not found")
    check_doc_permission(db, current_user, "EmailDomain", "delete", record=db_domain)
    
    db.delete(db_domain)
    db.commit()
    return {"message": "Email domain deleted successfully"}
