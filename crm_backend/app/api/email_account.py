from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.api.custom_dashboard import set_tenant_schema # Reusing the helper to set schema if applicable

router = APIRouter(tags=["Email Accounts"])

@router.post("/email-accounts/", response_model=schemas.EmailAccountResponse)
def create_email_account(
    account: schemas.EmailAccountCreate, 
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    
    existing = db.query(models.EmailAccount).filter(models.EmailAccount.email_address == account.email_address).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email Account with this address already exists")
        
    db_account = models.EmailAccount(**account.model_dump())
    db.add(db_account)
    db.commit()
    db.refresh(db_account)
    return db_account

@router.get("/email-accounts/", response_model=List[schemas.EmailAccountResponse])
def get_email_accounts(
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    return db.query(models.EmailAccount).all()

@router.get("/email-accounts/{account_id}", response_model=schemas.EmailAccountResponse)
def get_email_account(
    account_id: int, 
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_account = db.query(models.EmailAccount).filter(models.EmailAccount.id == account_id).first()
    if not db_account:
        raise HTTPException(status_code=404, detail="Email Account not found")
    return db_account

@router.put("/email-accounts/{account_id}", response_model=schemas.EmailAccountResponse)
def update_email_account(
    account_id: int, 
    account: schemas.EmailAccountUpdate, 
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_account = db.query(models.EmailAccount).filter(models.EmailAccount.id == account_id).first()
    if not db_account:
        raise HTTPException(status_code=404, detail="Email Account not found")
        
    for key, value in account.model_dump(exclude_unset=True).items():
        setattr(db_account, key, value)
        
    db.commit()
    db.refresh(db_account)
    return db_account

@router.delete("/email-accounts/{account_id}")
def delete_email_account(
    account_id: int, 
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_account = db.query(models.EmailAccount).filter(models.EmailAccount.id == account_id).first()
    if not db_account:
        raise HTTPException(status_code=404, detail="Email Account not found")
        
    db.delete(db_account)
    db.commit()
    return {"message": "Email Account deleted successfully"}
