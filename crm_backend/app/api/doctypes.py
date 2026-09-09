from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text, func
from typing import List
import uuid
from pydantic import BaseModel

from app.database import get_db
from app.meta_models.doctype import DocType
from app.meta_models.docfield import DocField
from app.meta_models.dynamic_document import DynamicDocument
from app.meta_models.doctype_alias import DocTypeAlias
from app.meta_schemas.doctype import DocTypeCreate, DocTypeUpdate, DocTypeOut
from app.auth import get_current_user

router = APIRouter(prefix="/api/doctypes", tags=["DocTypes"])

class RenameRequest(BaseModel):
    old_name: str
    new_name: str

@router.post("/rename")
def rename_doctype(request: RenameRequest, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """
    Renames a DocType for the current user's company by setting an alias.
    """
    company_id = current_user.get("company_id")
    if not company_id:
        raise HTTPException(status_code=400, detail="User must belong to a company to rename DocTypes.")

    # Upsert the alias
    alias_record = db.query(DocTypeAlias).filter(
        DocTypeAlias.company_id == company_id,
        DocTypeAlias.name == request.old_name
    ).first()

    if alias_record:
        alias_record.alias = request.new_name
    else:
        alias_record = DocTypeAlias(name=request.old_name, alias=request.new_name, company_id=company_id)
        db.add(alias_record)

    db.commit()
    return {"message": "DocType renamed successfully"}

@router.get("/aliases")
def get_company_aliases(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """
    Returns all current DocType aliases for the logged-in user's company.
    Used by the Rename DocTypes UI to pre-fill existing custom names.
    """
    company_id = current_user.get("company_id")
    if not company_id:
        return {"aliases": {}}
    aliases = db.query(DocTypeAlias).filter(DocTypeAlias.company_id == company_id).all()
    return {"aliases": {a.name: a.alias for a in aliases}}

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
        
    old_name = db_doctype.name
    new_name = doctype.name
    
    if new_name and new_name != old_name:
        # Cascade update the name in dynamic documents
        db.query(DynamicDocument).filter(func.lower(DynamicDocument.doctype) == func.lower(old_name)).update(
            {"doctype": new_name}, synchronize_session=False
        )
        # Cascade update DocField options where fieldtype='Link' and options=old_name
        db.query(DocField).filter(
            DocField.fieldtype == 'Link',
            func.lower(DocField.options) == func.lower(old_name)
        ).update(
            {"options": new_name}, synchronize_session=False
        )
        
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
