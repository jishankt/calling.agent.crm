from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission
from app.meta_models.dynamic_document import DynamicDocument
from app.meta_schemas.dynamic_document import DynamicDocumentCreate, DynamicDocumentUpdate, DynamicDocumentOut

router = APIRouter(prefix="/api/generic_docs", tags=["Generic Documents"])

@router.get("/{doctype}", response_model=List[DynamicDocumentOut])
def get_documents_by_doctype(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get all documents for a specific doctype."""
    check_doc_permission(db, current_user, doctype, "read")
    return db.query(DynamicDocument).filter(DynamicDocument.doctype == doctype).all()

@router.get("/{doctype}/{doc_id}", response_model=DynamicDocumentOut)
def get_document(
    doctype: str,
    doc_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get a specific document."""
    document = db.query(DynamicDocument).filter(
        DynamicDocument.id == doc_id,
        DynamicDocument.doctype == doctype
    ).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    check_doc_permission(db, current_user, doctype, "read", record=document)
    return document

@router.post("/{doctype}", response_model=DynamicDocumentOut)
def create_document(
    doctype: str,
    document: DynamicDocumentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Create a new dynamic document."""
    check_doc_permission(db, current_user, doctype, "create")
    if document.doctype != doctype:
        raise HTTPException(status_code=400, detail="Doctype mismatch in URL and payload")
    
    db_document = DynamicDocument(
        doctype=document.doctype,
        data=document.data
    )
    db.add(db_document)
    db.commit()
    db.refresh(db_document)
    return db_document

@router.put("/{doctype}/{doc_id}", response_model=DynamicDocumentOut)
def update_document(
    doctype: str,
    doc_id: uuid.UUID,
    document: DynamicDocumentUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Update an existing dynamic document."""
    db_document = db.query(DynamicDocument).filter(
        DynamicDocument.id == doc_id,
        DynamicDocument.doctype == doctype
    ).first()
    
    if not db_document:
        raise HTTPException(status_code=404, detail="Document not found")
    check_doc_permission(db, current_user, doctype, "write", record=db_document)
        
    db_document.data = document.data
        
    db.commit()
    db.refresh(db_document)
    return db_document

@router.delete("/{doctype}/{doc_id}")
def delete_document(
    doctype: str,
    doc_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Delete a dynamic document."""
    db_document = db.query(DynamicDocument).filter(
        DynamicDocument.id == doc_id,
        DynamicDocument.doctype == doctype
    ).first()
    
    if not db_document:
        raise HTTPException(status_code=404, detail="Document not found")
    check_doc_permission(db, current_user, doctype, "delete", record=db_document)
        
    db.delete(db_document)
    db.commit()
    return {"message": "Document deleted successfully"}
