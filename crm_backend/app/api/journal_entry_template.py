from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(
    prefix="/api/journal-entry-templates",
    tags=["Journal Entry Templates"]
)

@router.post("/", response_model=schemas.JournalEntryTemplate, status_code=status.HTTP_201_CREATED)
def create_journal_entry_template(
    template: schemas.JournalEntryTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "JournalEntryTemplate", "create")
    db_template = models.JournalEntryTemplateDB(
        template_title=template.template_title,
        company_id=template.company_id,
        entry_type=template.entry_type,
        is_opening=template.is_opening,
        series=template.series,
        multi_currency=template.multi_currency
    )
    try:
        db.add(db_template)
        db.commit()
        db.refresh(db_template)

        for account in template.accounts:
            db_account = models.JournalEntryTemplateAccountDB(
                template_id=db_template.id,
                account=account.account
            )
            db.add(db_account)
        
        db.commit()
        db.refresh(db_template)
        return db_template
    except HTTPException:
        db.rollback()
        raise
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Database integrity error (e.g., Template Title already exists): {str(e.orig)}"
        )

@router.get("/", response_model=List[schemas.JournalEntryTemplate])
def get_journal_entry_templates(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "JournalEntryTemplate", "read")
    query = db.query(models.JournalEntryTemplateDB)
    query = filter_query_by_owner(db, current_user, "JournalEntryTemplate", query, models.JournalEntryTemplateDB)
    return query.all()

@router.get("/{template_id}", response_model=schemas.JournalEntryTemplate)
def get_journal_entry_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    template = db.query(models.JournalEntryTemplateDB).filter(models.JournalEntryTemplateDB.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Journal Entry Template not found")
    check_doc_permission(db, current_user, "JournalEntryTemplate", "read", record=template)
    return template

@router.delete("/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal_entry_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    template = db.query(models.JournalEntryTemplateDB).filter(models.JournalEntryTemplateDB.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Journal Entry Template not found")
    check_doc_permission(db, current_user, "JournalEntryTemplate", "delete", record=template)
    
    db.delete(template)
    db.commit()
    return None
