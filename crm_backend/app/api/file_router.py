import os
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import FileRecord
from app.api.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/files", tags=["Files"])


def _ensure_files_table(db: Session):
    FileRecord.__table__.create(bind=db.get_bind(), checkfirst=True)


@router.get("")
@router.get("/")
def list_files(
    search: Optional[str] = Query(None),
    attached_to_doctype: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_files_table(db)
    check_doc_permission(db, current_user, "File", "read")
    q = db.query(FileRecord)
    q = filter_query_by_owner(db, current_user, "File", q, FileRecord)
    if attached_to_doctype:
        q = q.filter(FileRecord.attached_to_doctype == attached_to_doctype)
    if search:
        q = q.filter(FileRecord.file_name.ilike(f"%{search}%"))
    rows = q.order_by(FileRecord.created_at.desc(), FileRecord.id.desc()).all()
    return [
        {
            "id": r.id,
            "file_name": r.file_name,
            "file_url": r.file_url,
            "file_size": r.file_size,
            "mime_type": r.mime_type,
            "attached_to_doctype": r.attached_to_doctype,
            "attached_to_name": r.attached_to_name,
            "created_by": r.created_by,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]


@router.delete("/{file_id}")
def delete_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_files_table(db)
    rec = db.query(FileRecord).filter(FileRecord.id == file_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="File not found")
    check_doc_permission(db, current_user, "File", "delete", record=rec)
    if rec.file_url and rec.file_url.startswith("/uploads/"):
        disk_path = rec.file_url.lstrip("/")
        if os.path.exists(disk_path):
            try:
                os.remove(disk_path)
            except OSError:
                pass
    db.delete(rec)
    db.commit()
    return {"status": "deleted"}
