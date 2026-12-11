from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(
    prefix="/api/bank-accounts",
    tags=["Bank Accounts"]
)

@router.post("", response_model=schemas.BankAccountResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=schemas.BankAccountResponse, status_code=status.HTTP_201_CREATED)
def create_bank_account(account: schemas.BankAccountCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "BankAccount", "create")
    db_account = models.BankAccount(**account.model_dump(exclude_unset=True))
    db.add(db_account)
    try:
        db.commit()
        db.refresh(db_account)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return db_account

@router.get("", response_model=List[schemas.BankAccountResponse])
@router.get("/", response_model=List[schemas.BankAccountResponse])
def get_bank_accounts(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "BankAccount", "read")
    query = db.query(models.BankAccount)
    query = filter_query_by_owner(db, current_user, "BankAccount", query, models.BankAccount)
    return query.offset(skip).limit(limit).all()

@router.get("/{account_id}", response_model=schemas.BankAccountResponse)
def get_bank_account(account_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_account = db.query(models.BankAccount).filter(models.BankAccount.id == account_id).first()
    if db_account is None:
        raise HTTPException(status_code=404, detail="Bank Account not found")
    check_doc_permission(db, current_user, "BankAccount", "read", record=db_account)
    return db_account

@router.put("/{account_id}", response_model=schemas.BankAccountResponse)
def update_bank_account(account_id: int, account_update: schemas.BankAccountUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_account = db.query(models.BankAccount).filter(models.BankAccount.id == account_id).first()
    if db_account is None:
        raise HTTPException(status_code=404, detail="Bank Account not found")
    check_doc_permission(db, current_user, "BankAccount", "write", record=db_account)
    
    update_data = account_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_account, key, value)
        
    try:
        db.commit()
        db.refresh(db_account)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return db_account

@router.delete("/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bank_account(account_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_account = db.query(models.BankAccount).filter(models.BankAccount.id == account_id).first()
    if db_account is None:
        raise HTTPException(status_code=404, detail="Bank Account not found")
    check_doc_permission(db, current_user, "BankAccount", "delete", record=db_account)
    
    db.delete(db_account)
    try:
        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))