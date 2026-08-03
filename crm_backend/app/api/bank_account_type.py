from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..database import get_db

router = APIRouter(
    prefix="/api/bank-account-types",
    tags=["Bank Account Types"]
)

@router.post("/", response_model=schemas.BankAccountTypeResponse, status_code=status.HTTP_201_CREATED)
def create_bank_account_type(account_type: schemas.BankAccountTypeCreate, db: Session = Depends(get_db)):
    db_type = models.BankAccountType(
        account_type=account_type.account_type
    )
    db.add(db_type)
    try:
        db.commit()
        db.refresh(db_type)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return db_type

@router.get("/", response_model=List[schemas.BankAccountTypeResponse])
def get_bank_account_types(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.BankAccountType).offset(skip).limit(limit).all()

@router.get("/{type_id}", response_model=schemas.BankAccountTypeResponse)
def get_bank_account_type(type_id: int, db: Session = Depends(get_db)):
    db_type = db.query(models.BankAccountType).filter(models.BankAccountType.id == type_id).first()
    if db_type is None:
        raise HTTPException(status_code=404, detail="Bank Account Type not found")
    return db_type

@router.put("/{type_id}", response_model=schemas.BankAccountTypeResponse)
def update_bank_account_type(type_id: int, type_update: schemas.BankAccountTypeUpdate, db: Session = Depends(get_db)):
    db_type = db.query(models.BankAccountType).filter(models.BankAccountType.id == type_id).first()
    if db_type is None:
        raise HTTPException(status_code=404, detail="Bank Account Type not found")
    
    if type_update.account_type is not None:
        db_type.account_type = type_update.account_type
        
    try:
        db.commit()
        db.refresh(db_type)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return db_type

@router.delete("/{type_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bank_account_type(type_id: int, db: Session = Depends(get_db)):
    db_type = db.query(models.BankAccountType).filter(models.BankAccountType.id == type_id).first()
    if db_type is None:
        raise HTTPException(status_code=404, detail="Bank Account Type not found")
    try:
        db.delete(db_type)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return None