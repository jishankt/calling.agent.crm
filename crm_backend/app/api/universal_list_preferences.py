import json
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import Column, Integer, String, Text, DateTime, UniqueConstraint, func, text

from app.database import Base, engine, get_db
from app.auth import get_current_user

router = APIRouter(prefix="/api/preferences/columns", tags=["Column Preferences"])

class UserListColumnPreference(Base):
    __tablename__ = "user_list_column_preferences"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    company_id = Column(String, index=True, nullable=False, default="public")
    user_id = Column(String, index=True, nullable=False)
    doctype = Column(String, index=True, nullable=False)
    columns = Column(Text, nullable=False)  # JSON-encoded list of field names
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint("company_id", "user_id", "doctype", name="uq_user_doctype_columns"),
    )

# Ensure table exists in database
try:
    with engine.begin() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS user_list_column_preferences (
                id SERIAL PRIMARY KEY,
                company_id VARCHAR NOT NULL DEFAULT 'public',
                user_id VARCHAR NOT NULL,
                doctype VARCHAR NOT NULL,
                columns TEXT NOT NULL,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT uq_user_doctype_columns UNIQUE (company_id, user_id, doctype)
            );
            CREATE INDEX IF NOT EXISTS ix_user_list_col_pref_lookup 
            ON user_list_column_preferences (company_id, user_id, doctype);
        """))
except Exception as e:
    print(f"[Column Preferences Table Warning]: {e}")

class ColumnPreferenceSaveRequest(BaseModel):
    doctype: str
    columns: List[str]

@router.get("/{doctype}")
def get_column_preferences(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Retrieve saved list columns for the given DocType, isolated by tenant and user."""
    company_id = str(current_user.get("company_id") or "public")
    user_id = str(current_user.get("user_id") or current_user.get("email") or "anonymous")
    clean_doctype = doctype.strip()

    pref = db.query(UserListColumnPreference).filter(
        UserListColumnPreference.company_id == company_id,
        UserListColumnPreference.user_id == user_id,
        UserListColumnPreference.doctype.ilike(clean_doctype)
    ).first()

    if not pref:
        return {"doctype": clean_doctype, "columns": None}

    try:
        cols = json.loads(pref.columns)
    except Exception:
        cols = None

    return {"doctype": clean_doctype, "columns": cols}

@router.post("")
@router.post("/")
def save_column_preferences(
    payload: ColumnPreferenceSaveRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Save or update custom column preferences for the given DocType."""
    company_id = str(current_user.get("company_id") or "public")
    user_id = str(current_user.get("user_id") or current_user.get("email") or "anonymous")
    clean_doctype = payload.doctype.strip()

    if not payload.columns or not isinstance(payload.columns, list):
        raise HTTPException(status_code=400, detail="Columns must be a non-empty list of field names.")

    cols_json = json.dumps(payload.columns)

    pref = db.query(UserListColumnPreference).filter(
        UserListColumnPreference.company_id == company_id,
        UserListColumnPreference.user_id == user_id,
        UserListColumnPreference.doctype.ilike(clean_doctype)
    ).first()

    if pref:
        pref.columns = cols_json
        pref.updated_at = datetime.now(timezone.utc)
    else:
        pref = UserListColumnPreference(
            company_id=company_id,
            user_id=user_id,
            doctype=clean_doctype,
            columns=cols_json
        )
        db.add(pref)

    db.commit()
    db.refresh(pref)
    return {"status": "success", "doctype": clean_doctype, "columns": payload.columns}

@router.delete("/{doctype}")
def reset_column_preferences(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Reset column preferences for the given DocType back to default."""
    company_id = str(current_user.get("company_id") or "public")
    user_id = str(current_user.get("user_id") or current_user.get("email") or "anonymous")
    clean_doctype = doctype.strip()

    pref = db.query(UserListColumnPreference).filter(
        UserListColumnPreference.company_id == company_id,
        UserListColumnPreference.user_id == user_id,
        UserListColumnPreference.doctype.ilike(clean_doctype)
    ).first()

    if pref:
        db.delete(pref)
        db.commit()

    return {"status": "reset", "doctype": clean_doctype, "columns": None}
