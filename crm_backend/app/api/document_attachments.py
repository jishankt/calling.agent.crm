from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import os
import shutil
import uuid

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.permissions import check_doc_permission, is_admin_user, resolve_user_effective_roles
from app.utils import UPLOAD_DIR

router = APIRouter()

# Ensure upload directory exists
os.makedirs(UPLOAD_DIR, exist_ok=True)


def _authorize_project_attachment(db: Session, current_user: dict, doc_type: str, doc_id: str, action: str):
    if (doc_type or "").strip().lower() not in ("project", "projects"):
        return
    s_id = str(doc_id).strip()
    project = (
        db.query(models.DBProject).filter(models.DBProject.id == int(s_id)).first()
        if s_id.isdigit()
        else db.query(models.DBProject).filter(models.DBProject.project_name == s_id).first()
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    check_doc_permission(db, current_user, "Project", action, record=project)
    eff_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role") if isinstance(current_user, dict) else None,
        user_email=(current_user.get("email") or current_user.get("sub")) if isinstance(current_user, dict) else None,
        jwt_roles=current_user.get("roles") if isinstance(current_user, dict) else None,
    )
    if not is_admin_user(eff_roles):
        members = db.query(models.DBProjectUser).filter(models.DBProjectUser.project_id == project.id).all()
        if members:
            user_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
            matched = [m for m in members if (m.user or "").strip().lower() == user_email]
            if not matched or not any(bool(m.view_attachments) for m in matched):
                raise HTTPException(status_code=403, detail="You do not have permission to view attachments for this project")


@router.get("/api/document-attachments/{doc_type}/{doc_id}")
async def get_document_attachments(
    doc_type: str,
    doc_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _authorize_project_attachment(db, current_user, doc_type, doc_id, "read")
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
    _authorize_project_attachment(db, current_user, doc_type, doc_id, "write")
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
    _authorize_project_attachment(db, current_user, attachment.doc_type, attachment.doc_id, "write")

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
