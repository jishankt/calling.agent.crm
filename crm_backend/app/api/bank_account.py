from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(
    prefix="/api/banks",
    tags=["Banks"]
)

@router.post("/", response_model=schemas.BankResponse, status_code=status.HTTP_201_CREATED)
def create_bank(bank: schemas.BankCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Bank", "create")
    clean_name = (bank.bank_name or "").strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Bank Name is required.")
    existing = db.query(models.Bank).filter(func.lower(models.Bank.bank_name) == clean_name.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Bank '{clean_name}' already exists.")
    db_bank = models.Bank(
        bank_name=clean_name,
        website=bank.website,
        swift_number=bank.swift_number
    )
    db.add(db_bank)
    try:
        db.commit()
        db.refresh(db_bank)
        
        # Add transaction mappings
        for mapping in bank.transaction_mapping:
            db_mapping = models.BankTransactionMapping(
                bank_id=db_bank.id,
                field_in_bank_transaction=mapping.field_in_bank_transaction,
                column_in_bank_file=mapping.column_in_bank_file
            )
            db.add(db_mapping)
        db.commit()
        db.refresh(db_bank)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return db_bank

@router.get("/", response_model=List[schemas.BankResponse])
def get_banks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Bank", "read")
    query = db.query(models.Bank)
    query = filter_query_by_owner(db, current_user, "Bank", query, models.Bank)
    return query.offset(skip).limit(limit).all()

@router.get("/{bank_id}", response_model=schemas.BankResponse)
def get_bank(bank_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_bank = db.query(models.Bank).filter(models.Bank.id == bank_id).first()
    if db_bank is None:
        raise HTTPException(status_code=404, detail="Bank not found")
    check_doc_permission(db, current_user, "Bank", "read", record=db_bank)
    return db_bank

@router.put("/{bank_id}", response_model=schemas.BankResponse)
def update_bank(bank_id: int, bank_update: schemas.BankUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_bank = db.query(models.Bank).filter(models.Bank.id == bank_id).first()
    if db_bank is None:
        raise HTTPException(status_code=404, detail="Bank not found")
    check_doc_permission(db, current_user, "Bank", "write", record=db_bank)
    
    # Update main bank fields
    if bank_update.bank_name is not None:
        db_bank.bank_name = bank_update.bank_name
    if bank_update.website is not None:
        db_bank.website = bank_update.website
    if bank_update.swift_number is not None:
        db_bank.swift_number = bank_update.swift_number
        
    try:
        # Update transaction mappings if provided
        if bank_update.transaction_mapping is not None:
            db.query(models.BankTransactionMapping).filter(models.BankTransactionMapping.bank_id == bank_id).delete()
            for mapping in bank_update.transaction_mapping:
                db_mapping = models.BankTransactionMapping(
                    bank_id=bank_id,
                    field_in_bank_transaction=mapping.field_in_bank_transaction,
                    column_in_bank_file=mapping.column_in_bank_file
                )
                db.add(db_mapping)

        db.commit()
        db.refresh(db_bank)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return db_bank

@router.delete("/{bank_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bank(bank_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_bank = db.query(models.Bank).filter(models.Bank.id == bank_id).first()
    if db_bank is None:
        raise HTTPException(status_code=404, detail="Bank not found")
    check_doc_permission(db, current_user, "Bank", "delete", record=db_bank)
    try:
        db.delete(db_bank)
        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    return None