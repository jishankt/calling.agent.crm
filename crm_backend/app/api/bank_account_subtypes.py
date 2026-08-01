from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import BankAccountSubtype
from app.schemas import BankAccountSubtypeCreate, BankAccountSubtypeUpdate, BankAccountSubtypeResponse

router = APIRouter(
    prefix="/api/bank-account-subtypes",
    tags=["Bank Account Subtypes"]
)

@router.post("/", response_model=BankAccountSubtypeResponse)
def create_bank_account_subtype(
    subtype: BankAccountSubtypeCreate, 
    db: Session = Depends(get_db)
):
    new_subtype = BankAccountSubtype(account_subtype=subtype.account_subtype)
    db.add(new_subtype)
    db.commit()
    db.refresh(new_subtype)
    return new_subtype

@router.get("/", response_model=List[BankAccountSubtypeResponse])
def get_bank_account_subtypes(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db)
):
    subtypes = db.query(BankAccountSubtype).offset(skip).limit(limit).all()
    return subtypes

@router.get("/{subtype_id}", response_model=BankAccountSubtypeResponse)
def get_bank_account_subtype(
    subtype_id: int, 
    db: Session = Depends(get_db)
):
    subtype = db.query(BankAccountSubtype).filter(BankAccountSubtype.id == subtype_id).first()
    if not subtype:
        raise HTTPException(status_code=404, detail="Bank Account Subtype not found")
    return subtype

@router.put("/{subtype_id}", response_model=BankAccountSubtypeResponse)
def update_bank_account_subtype(
    subtype_id: int, 
    subtype_update: BankAccountSubtypeUpdate, 
    db: Session = Depends(get_db)
):
    subtype = db.query(BankAccountSubtype).filter(BankAccountSubtype.id == subtype_id).first()
    if not subtype:
        raise HTTPException(status_code=404, detail="Bank Account Subtype not found")
    
    if subtype_update.account_subtype is not None:
        subtype.account_subtype = subtype_update.account_subtype

    db.commit()
    db.refresh(subtype)
    return subtype

@router.delete("/{subtype_id}")
def delete_bank_account_subtype(
    subtype_id: int, 
    db: Session = Depends(get_db)
):
    subtype = db.query(BankAccountSubtype).filter(BankAccountSubtype.id == subtype_id).first()
    if not subtype:
        raise HTTPException(status_code=404, detail="Bank Account Subtype not found")
    
    db.delete(subtype)
    db.commit()
    return {"message": "Bank Account Subtype deleted successfully"}