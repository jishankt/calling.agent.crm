from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified
from typing import List

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

router = APIRouter(
    prefix="/api/journal-entries",
    tags=["Journal Entry"]
)

@router.post("/", response_model=schemas.JournalEntry, status_code=status.HTTP_201_CREATED)
def create_journal_entry(journal_entry: schemas.JournalEntryCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "JournalEntry", "create")
    if getattr(journal_entry, "docstatus", None) in ["Submitted", 1, "1"]:
        check_doc_permission(db, current_user, "JournalEntry", "submit")
    company_id = current_user.get("company_id")
    
    # Exclude accounts from data to create main entry
    journal_entry_data = journal_entry.model_dump(exclude={"accounts"})
    if not journal_entry_data.get("company_id") and company_id:
        journal_entry_data["company_id"] = company_id

    if journal_entry_data.get("series"):
        journal_entry_data["series"] = make_autoname(journal_entry_data["series"], db)

    db_journal_entry = models.JournalEntryDB(**journal_entry_data)
    
    # Create child entries
    for account_data in journal_entry.accounts:
        db_account = models.JournalEntryAccountDB(**account_data.model_dump())
        db_journal_entry.accounts.append(db_account)

    db.add(db_journal_entry)
    db.commit()
    db.refresh(db_journal_entry)
    try:
        from app.api.activity_log import log_doc_activity
        user_label = current_user.get("email") or current_user.get("sub") or "User"
        entry_vno = getattr(db_journal_entry, "series", None) or str(db_journal_entry.id)
        entry_status = getattr(db_journal_entry, "status", "Draft")
        log_doc_activity(
            db=db,
            doctype="Journal Entry",
            doc_id=str(db_journal_entry.id),
            action="Created",
            details=f"Created {db_journal_entry.entry_type} ({entry_vno}) · Status: {entry_status}",
            created_by=user_label,
        )
        db.commit()
    except Exception as log_err:
        print(f"[JournalEntry] Activity log create warning: {log_err}")
    from app.services.gl_service import make_gl_entries
    vno = getattr(db_journal_entry, "series", None) or str(db_journal_entry.id)
    je_status = getattr(db_journal_entry, "status", None) or getattr(db_journal_entry, "docstatus", None)
    if je_status in ["Submitted", 1, "1"]:
        p_date = str(getattr(db_journal_entry, "posting_date", "") or "")
        gl_map = [
            {
                "posting_date": p_date,
                "account": acc.account,
                "party_type": getattr(acc, "party_type", None),
                "party": getattr(acc, "party", None),
                "debit": float(getattr(acc, "debit", 0.0) or 0.0),
                "credit": float(getattr(acc, "credit", 0.0) or 0.0),
                "voucher_type": "Journal Entry",
                "voucher_no": vno,
                "cost_center": getattr(acc, "cost_center", None),
                "project": getattr(acc, "project", None),
                "company": getattr(db_journal_entry, "company", None) or getattr(db_journal_entry, "company_id", None),
            }
            for acc in db_journal_entry.accounts
        ]
        if gl_map:
            make_gl_entries(gl_map, db)
    elif je_status in ["Cancelled", 2, "2"]:
        make_gl_entries([{"voucher_type": "Journal Entry", "voucher_no": vno}], db, cancel=True)
    return db_journal_entry

@router.get("/", response_model=List[schemas.JournalEntry])
def list_journal_entries(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "JournalEntry", "read")
    company_id = current_user.get("company_id")
    
    query = db.query(models.JournalEntryDB)
    query = filter_query_by_owner(db, current_user, "JournalEntry", query, models.JournalEntryDB)
    if company_id:
        query = query.filter(models.JournalEntryDB.company_id == company_id)
        
    return query.offset(skip).limit(limit).all()

@router.get("/{journal_entry_id}", response_model=schemas.JournalEntry)
def get_journal_entry(journal_entry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_id = current_user.get("company_id")
    
    query = db.query(models.JournalEntryDB).filter(models.JournalEntryDB.id == journal_entry_id)
    if company_id:
        query = query.filter(models.JournalEntryDB.company_id == company_id)
        
    db_journal_entry = query.first()
    if db_journal_entry is None:
        raise HTTPException(status_code=404, detail="Journal Entry not found")
    check_doc_permission(db, current_user, "JournalEntry", "read", record=db_journal_entry)
        
    return db_journal_entry

@router.delete("/{journal_entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal_entry(journal_entry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_id = current_user.get("company_id")
    
    query = db.query(models.JournalEntryDB).filter(models.JournalEntryDB.id == journal_entry_id)
    if company_id:
        query = query.filter(models.JournalEntryDB.company_id == company_id)
        
    db_journal_entry = query.first()
    if db_journal_entry is None:
        raise HTTPException(status_code=404, detail="Journal Entry not found")
    check_doc_permission(db, current_user, "JournalEntry", "delete", record=db_journal_entry)
        
    db.delete(db_journal_entry)
    db.commit()
    return None

@router.put("/{journal_entry_id}", response_model=schemas.JournalEntry)
def update_journal_entry(journal_entry_id: int, journal_entry: schemas.JournalEntryUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_id = current_user.get("company_id")
    
    query = db.query(models.JournalEntryDB).filter(models.JournalEntryDB.id == journal_entry_id)
    if company_id:
        query = query.filter(models.JournalEntryDB.company_id == company_id)
        
    db_journal_entry = query.first()
    if db_journal_entry is None:
        raise HTTPException(status_code=404, detail="Journal Entry not found")
    
    new_docstatus = getattr(journal_entry, "docstatus", None)
    if new_docstatus in ["Submitted", 1, "1"] and getattr(db_journal_entry, "docstatus", None) not in ["Submitted", 1, "1"]:
        check_doc_permission(db, current_user, "JournalEntry", "submit", record=db_journal_entry)
    elif new_docstatus in ["Cancelled", 2, "2"] and getattr(db_journal_entry, "docstatus", None) not in ["Cancelled", 2, "2"]:
        check_doc_permission(db, current_user, "JournalEntry", "cancel", record=db_journal_entry)
    else:
        check_doc_permission(db, current_user, "JournalEntry", "write", record=db_journal_entry)
        
    old_status = getattr(db_journal_entry, "status", "Draft")
    # Update main fields
    update_data = journal_entry.model_dump(exclude={"accounts"})
    changed_fields = []
    for key, value in update_data.items():
        if key == "custom_fields":
            continue
        old_val = getattr(db_journal_entry, key, None)
        if str(old_val or "") != str(value or ""):
            changed_fields.append(key.replace("_", " ").title())
        setattr(db_journal_entry, key, value)
    if "custom_fields" in update_data:
        flag_modified(db_journal_entry, "custom_fields")
        
    # Replace accounts
    db.query(models.JournalEntryAccountDB).filter(models.JournalEntryAccountDB.journal_entry_id == journal_entry_id).delete()
    
    for account in journal_entry.accounts:
        db_account = models.JournalEntryAccountDB(**account.model_dump(), journal_entry_id=db_journal_entry.id)
        db.add(db_account)
        
    db.commit()
    db.refresh(db_journal_entry)
    try:
        from app.api.activity_log import log_doc_activity
        user_label = current_user.get("email") or current_user.get("sub") or "User"
        updated_vno = getattr(db_journal_entry, "series", None) or str(db_journal_entry.id)
        new_status = getattr(db_journal_entry, "status", old_status)
        if old_status != new_status:
            if new_status == "Submitted":
                act_name = "Submitted"
                act_details = f"Submitted Journal Entry ({updated_vno})"
            elif new_status == "Cancelled":
                act_name = "Cancelled"
                act_details = f"Cancelled Journal Entry ({updated_vno})"
            elif old_status == "Cancelled" and new_status == "Draft":
                act_name = "Amended"
                act_details = f"Amended Journal Entry to {updated_vno}"
            else:
                act_name = "Updated"
                act_details = f"Status changed from {old_status} to {new_status}"
        else:
            act_name = "Updated"
            act_details = (
                f"Updated fields: {', '.join(changed_fields[:5])}"
                if changed_fields
                else f"Updated accounting entries ({len(journal_entry.accounts)} row(s))"
            )
        log_doc_activity(
            db=db,
            doctype="Journal Entry",
            doc_id=str(journal_entry_id),
            action=act_name,
            details=act_details,
            created_by=user_label,
        )
        db.commit()
    except Exception as log_err:
        print(f"[JournalEntry] Activity log update warning: {log_err}")
    from app.services.gl_service import make_gl_entries
    vno = getattr(db_journal_entry, "series", None) or str(db_journal_entry.id)
    je_status = getattr(db_journal_entry, "status", None) or getattr(db_journal_entry, "docstatus", None)
    if je_status in ["Submitted", 1, "1"]:
        existing_gle = db.query(models.GLEntry).filter(
            models.GLEntry.voucher_type == "Journal Entry",
            models.GLEntry.voucher_no == vno,
            models.GLEntry.is_cancelled == 0,
        ).first()
        if not existing_gle:
            p_date = str(getattr(db_journal_entry, "posting_date", "") or "")
            gl_map = [
                {
                    "posting_date": p_date,
                    "account": acc.account,
                    "party_type": getattr(acc, "party_type", None),
                    "party": getattr(acc, "party", None),
                    "debit": float(getattr(acc, "debit", 0.0) or 0.0),
                    "credit": float(getattr(acc, "credit", 0.0) or 0.0),
                    "voucher_type": "Journal Entry",
                    "voucher_no": vno,
                    "cost_center": getattr(acc, "cost_center", None),
                    "project": getattr(acc, "project", None),
                    "company": getattr(db_journal_entry, "company", None) or getattr(db_journal_entry, "company_id", None),
                }
                for acc in db_journal_entry.accounts
            ]
            if gl_map:
                make_gl_entries(gl_map, db)
    elif je_status in ["Cancelled", 2, "2"]:
        make_gl_entries([{"voucher_type": "Journal Entry", "voucher_no": vno}], db, cancel=True)
    return db_journal_entry