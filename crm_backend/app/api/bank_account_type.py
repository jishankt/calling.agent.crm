from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(
    prefix="/api/bank-account-types",
    tags=["Bank Account Types"]
)

@router.post("/", response_model=schemas.BankAccountTypeResponse, status_code=status.HTTP_201_CREATED)
def create_bank_account_type(account_type: schemas.BankAccountTypeCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "BankAccountType", "create")
    db_type = models.BankAccountType(
        account_type=account_type.account_type
    )
    db.add(db_type)
    try:
        db.commit()
        db.refresh(db_type)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return db_type

@router.get("/", response_model=List[schemas.BankAccountTypeResponse])
def get_bank_account_types(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "BankAccountType", "read")
    query = db.query(models.BankAccountType)
    query = filter_query_by_owner(db, current_user, "BankAccountType", query, models.BankAccountType)
    return query.offset(skip).limit(limit).all()

@router.get("/{type_id}", response_model=schemas.BankAccountTypeResponse)
def get_bank_account_type(type_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_type = db.query(models.BankAccountType).filter(models.BankAccountType.id == type_id).first()
    if db_type is None:
        raise HTTPException(status_code=404, detail="Bank Account Type not found")
    check_doc_permission(db, current_user, "BankAccountType", "read", record=db_type)
    return db_type

@router.put("/{type_id}", response_model=schemas.BankAccountTypeResponse)
def update_bank_account_type(type_id: int, type_update: schemas.BankAccountTypeUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_type = db.query(models.BankAccountType).filter(models.BankAccountType.id == type_id).first()
    if db_type is None:
        raise HTTPException(status_code=404, detail="Bank Account Type not found")
    check_doc_permission(db, current_user, "BankAccountType", "write", record=db_type)
    
    if type_update.account_type is not None:
        db_type.account_type = type_update.account_type
        
    try:
        db.commit()
        db.refresh(db_type)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return db_type

@router.delete("/{type_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bank_account_type(type_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_type = db.query(models.BankAccountType).filter(models.BankAccountType.id == type_id).first()
    if db_type is None:
        raise HTTPException(status_code=404, detail="Bank Account Type not found")
    check_doc_permission(db, current_user, "BankAccountType", "delete", record=db_type)
    try:
        db.delete(db_type)
        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return None