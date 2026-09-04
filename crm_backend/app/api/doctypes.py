from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text, func
from typing import List
import uuid

from app.database import get_db
from app.meta_models.doctype import DocType
from app.meta_models.docfield import DocField
from app.meta_models.dynamic_document import DynamicDocument
from app.meta_schemas.doctype import DocTypeCreate, DocTypeUpdate, DocTypeOut

router = APIRouter(prefix="/api/doctypes", tags=["DocTypes"])

@router.get("/", response_model=List[DocTypeOut])
def get_doctypes(db: Session = Depends(get_db)):
    """List all doctypes."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    return db.query(DocType).order_by(DocType.sequence).all()

@router.get("/{name}", response_model=DocTypeOut)
def get_doctype_by_name(name: str, db: Session = Depends(get_db)):
    """Get a single doctype by its name."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    doctype = db.query(DocType).filter(DocType.name == name).first()
    if not doctype:
        raise HTTPException(status_code=404, detail="DocType not found")
    return doctype

@router.post("/", response_model=DocTypeOut)
def create_doctype(doctype: DocTypeCreate, db: Session = Depends(get_db)):
    """Create a new doctype."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_doctype = DocType(**doctype.model_dump())
    db.add(db_doctype)
    db.commit()
    db.refresh(db_doctype)
    return db_doctype

@router.put("/{doctype_id}", response_model=DocTypeOut)
def update_doctype(doctype_id: uuid.UUID, doctype: DocTypeUpdate, db: Session = Depends(get_db)):
    """Update an existing doctype."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_doctype = db.query(DocType).filter(DocType.id == doctype_id).first()
    if not db_doctype:
        raise HTTPException(status_code=404, detail="DocType not found")
        
    for key, value in doctype.model_dump(exclude_unset=True).items():
        setattr(db_doctype, key, value)
        
    db.commit()
    db.refresh(db_doctype)
    return db_doctype

@router.delete("/{doctype_id}")
def delete_doctype(doctype_id: uuid.UUID, db: Session = Depends(get_db)):
    """Delete a doctype."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_doctype = db.query(DocType).filter(DocType.id == doctype_id).first()
    if not db_doctype:
        raise HTTPException(status_code=404, detail="DocType not found")
        
    # Cascade delete all related fields
    db.query(DocField).filter(DocField.doctype_id == db_doctype.id).delete()
    
    # Cascade delete all records in dynamic documents (case-insensitive)
    db.query(DynamicDocument).filter(func.lower(DynamicDocument.doctype) == func.lower(db_doctype.name)).delete(synchronize_session=False)
        
    db.delete(db_doctype)
    db.commit()
    return {"message": "DocType deleted successfully"}
