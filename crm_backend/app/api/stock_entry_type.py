from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid
from typing import List

from app.database import get_db
from app.models import StockEntryType, User
from app.schemas import StockEntryTypeCreate, StockEntryTypeUpdate, StockEntryTypeResponse
from app.auth import get_current_user
from app.permissions import check_doc_permission

router = APIRouter()

@router.post("/", response_model=StockEntryTypeResponse, status_code=status.HTTP_201_CREATED)
def create_stock_entry_type(
    entry_type: StockEntryTypeCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "StockEntryType", "create")
    existing = db.query(StockEntryType).filter(StockEntryType.name == entry_type.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Stock Entry Type with this name already exists")
        
    db_entry_type = StockEntryType(
        id=str(uuid.uuid4()),
        name=entry_type.name,
        purpose=entry_type.purpose
    )
    db.add(db_entry_type)
    db.commit()
    db.refresh(db_entry_type)
    return db_entry_type

@router.get("/lookup")
def lookup_stock_entry_types(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    allowed = (
        check_doc_permission(db, current_user, "StockEntryType", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "StockEntry", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "StockEntry", "create", raise_exception=False)
        or check_doc_permission(db, current_user, "StockEntry", "write", raise_exception=False)
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="Not authorized to look up Stock Entry Types")
    rows = db.query(StockEntryType).order_by(StockEntryType.name.asc()).all()
    return [{"id": r.id, "name": r.name, "purpose": r.purpose} for r in rows]

@router.get("/", response_model=List[StockEntryTypeResponse])
def list_stock_entry_types(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "StockEntryType", "read")
    return db.query(StockEntryType).offset(skip).limit(limit).all()

@router.get("/{id}", response_model=StockEntryTypeResponse)
def get_stock_entry_type(
    id: str, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    entry_type = db.query(StockEntryType).filter(StockEntryType.id == id).first()
    if not entry_type:
        raise HTTPException(status_code=404, detail="Stock Entry Type not found")
    check_doc_permission(db, current_user, "StockEntryType", "read", record=entry_type)
    return entry_type

@router.put("/{id}", response_model=StockEntryTypeResponse)
def update_stock_entry_type(
    id: str, 
    entry_update: StockEntryTypeUpdate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    db_entry = db.query(StockEntryType).filter(StockEntryType.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Entry Type not found")
    check_doc_permission(db, current_user, "StockEntryType", "write", record=db_entry)
        
    for key, value in entry_update.dict(exclude_unset=True).items():
        setattr(db_entry, key, value)
        
    db.commit()
    db.refresh(db_entry)
    return db_entry

@router.delete("/{id}")
def delete_stock_entry_type(
    id: str, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    db_entry = db.query(StockEntryType).filter(StockEntryType.id == id).first()
    if not db_entry:
        raise HTTPException(status_code=404, detail="Stock Entry Type not found")
    check_doc_permission(db, current_user, "StockEntryType", "delete", record=db_entry)
        
    db.delete(db_entry)
    db.commit()
    return {"message": "Stock Entry Type deleted successfully"}
