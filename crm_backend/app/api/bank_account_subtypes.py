from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.models import BankAccountSubtype
from app.schemas import BankAccountSubtypeCreate, BankAccountSubtypeUpdate, BankAccountSubtypeResponse

router = APIRouter(
    prefix="/api/bank-account-subtypes",
    tags=["Bank Account Subtypes"]
)

@router.post("/", response_model=BankAccountSubtypeResponse)
def create_bank_account_subtype(
    subtype: BankAccountSubtypeCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "BankAccountSubtype", "create")
    new_subtype = BankAccountSubtype(account_subtype=subtype.account_subtype)
    db.add(new_subtype)
    db.commit()
    db.refresh(new_subtype)
    return new_subtype

@router.get("/", response_model=List[BankAccountSubtypeResponse])
def get_bank_account_subtypes(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "BankAccountSubtype", "read")
    query = db.query(BankAccountSubtype)
    query = filter_query_by_owner(db, current_user, "BankAccountSubtype", query, BankAccountSubtype)
    return query.offset(skip).limit(limit).all()

@router.get("/{subtype_id}", response_model=BankAccountSubtypeResponse)
def get_bank_account_subtype(
    subtype_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    subtype = db.query(BankAccountSubtype).filter(BankAccountSubtype.id == subtype_id).first()
    if not subtype:
        raise HTTPException(status_code=404, detail="Bank Account Subtype not found")
    check_doc_permission(db, current_user, "BankAccountSubtype", "read", record=subtype)
    return subtype

@router.put("/{subtype_id}", response_model=BankAccountSubtypeResponse)
def update_bank_account_subtype(
    subtype_id: int, 
    subtype_update: BankAccountSubtypeUpdate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    subtype = db.query(BankAccountSubtype).filter(BankAccountSubtype.id == subtype_id).first()
    if not subtype:
        raise HTTPException(status_code=404, detail="Bank Account Subtype not found")
    check_doc_permission(db, current_user, "BankAccountSubtype", "write", record=subtype)
    
    if subtype_update.account_subtype is not None:
        subtype.account_subtype = subtype_update.account_subtype

    db.commit()
    db.refresh(subtype)
    return subtype

@router.delete("/{subtype_id}")
def delete_bank_account_subtype(
    subtype_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    subtype = db.query(BankAccountSubtype).filter(BankAccountSubtype.id == subtype_id).first()
    if not subtype:
        raise HTTPException(status_code=404, detail="Bank Account Subtype not found")
    check_doc_permission(db, current_user, "BankAccountSubtype", "delete", record=subtype)
    
    db.delete(subtype)
    db.commit()
    return {"message": "Bank Account Subtype deleted successfully"}