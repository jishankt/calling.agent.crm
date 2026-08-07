from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.database import get_db
from app.meta_models.docfield import DocField
from app.meta_models.doctype import DocType
from app.meta_schemas.docfield import DocFieldCreate, DocFieldUpdate, DocFieldOut

router = APIRouter(prefix="/api/docfields", tags=["DocFields"])

@router.get("/by_doctype/{doctype_id}", response_model=List[DocFieldOut])
def get_fields_by_doctype_id(doctype_id: uuid.UUID, db: Session = Depends(get_db)):
    """Get all fields for a specific DocType (ordered by sequence)."""
    fields = db.query(DocField).filter(DocField.doctype_id == doctype_id).order_by(DocField.sequence).all()
    return fields

@router.get("/by_doctype_name/{doctype_name}", response_model=List[DocFieldOut])
def get_fields_by_doctype_name(doctype_name: str, db: Session = Depends(get_db)):
    """Get all fields for a specific DocType by its name."""
    # Find the doctype first
    doctype = db.query(DocType).filter(DocType.name.ilike(doctype_name)).first()
    if not doctype:
        raise HTTPException(status_code=404, detail="DocType not found")
    
    # Get its fields
    fields = db.query(DocField).filter(DocField.doctype_id == doctype.id).order_by(DocField.sequence).all()
    return fields

@router.get("/", response_model=List[DocFieldOut])
def get_all_docfields(db: Session = Depends(get_db)):
    """List all docfields."""
    return db.query(DocField).all()

@router.post("/", response_model=DocFieldOut)
def create_docfield(docfield: DocFieldCreate, db: Session = Depends(get_db)):
    """Create a new DocField."""
    # Ensure the doctype exists
    doctype = db.query(DocType).filter(DocType.id == docfield.doctype_id).first()
    if not doctype:
        raise HTTPException(status_code=404, detail="DocType not found")
        
    db_field = DocField(**docfield.model_dump())
    db.add(db_field)
    db.commit()
    db.refresh(db_field)
    return db_field

@router.put("/{field_id}", response_model=DocFieldOut)
def update_docfield(field_id: uuid.UUID, docfield: DocFieldUpdate, db: Session = Depends(get_db)):
    """Update an existing DocField."""
    db_field = db.query(DocField).filter(DocField.id == field_id).first()
    if not db_field:
        raise HTTPException(status_code=404, detail="DocField not found")
    
    update_data = docfield.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_field, key, value)
        
    db.commit()
    db.refresh(db_field)
    return db_field

@router.delete("/{field_id}")
def delete_docfield(field_id: uuid.UUID, db: Session = Depends(get_db)):
    """Delete a DocField."""
    db_field = db.query(DocField).filter(DocField.id == field_id).first()
    if not db_field:
        raise HTTPException(status_code=404, detail="DocField not found")
    
    db.delete(db_field)
    db.commit()
    return {"message": "DocField deleted successfully"}
