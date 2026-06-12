from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import os
import shutil
import uuid

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.utils import UPLOAD_DIR

router = APIRouter()

# Ensure upload directory exists
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/api/document-attachments/{doc_type}/{doc_id}")
async def get_document_attachments(
    doc_type: str,
    doc_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    attachments = db.query(models.DocumentAttachment).filter(
        models.DocumentAttachment.doc_type == doc_type,
        models.DocumentAttachment.doc_id == doc_id
    ).all()
    return attachments

@router.post("/api/document-attachments/{doc_type}/{doc_id}")
async def upload_document_attachment(
    doc_type: str,
    doc_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        # Create unique filename
        file_extension = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)

        # Save file to disk
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Get file size
        file_size = os.path.getsize(file_path)

        # Store relative URL path for the frontend
        relative_path = f"/uploads/{unique_filename}"

        # Create database record
        new_attachment = models.DocumentAttachment(
            doc_type=doc_type,
            doc_id=doc_id,
            file_name=file.filename,
            file_path=relative_path,
            file_type=file.content_type,
            file_size=file_size,
            uploaded_by=current_user.get("email")
        )
        
        db.add(new_attachment)
        db.commit()
        db.refresh(new_attachment)
        return new_attachment
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to upload file: {str(e)}")

@router.delete("/api/document-attachments/{attachment_id}")
async def delete_document_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    attachment = db.query(models.DocumentAttachment).filter(models.DocumentAttachment.id == attachment_id).first()
    if not attachment:
        raise HTTPException(status_code=404, detail="Attachment not found")

    # Try to delete the physical file
    try:
        file_name = attachment.file_path.split("/")[-1]
        physical_path = os.path.join(UPLOAD_DIR, file_name)
        if os.path.exists(physical_path):
            os.remove(physical_path)
    except Exception as e:
        print(f"Warning: Failed to delete physical file: {str(e)}")

    db.delete(attachment)
    db.commit()
    return {"message": "Attachment deleted successfully"}
