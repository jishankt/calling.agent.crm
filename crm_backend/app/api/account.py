from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.orm.attributes import flag_modified
from app.database import get_db
from app.models import Account
from app.schemas import AccountCreate, AccountUpdate, AccountResponse, AccountTreeResponse
from app.models import JournalEntryAccountDB
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/accounts", tags=["Accounts"])


# ── Helpers ──────────────────────────────────────────────────

def get_account_or_404(account_id: str, db: Session) -> Account:
    acc = db.query(Account).filter(Account.id == account_id).first()
    if not acc:
        raise HTTPException(404, f"Account '{account_id}' not found")
    return acc


def _build_tree(account: Account) -> dict:
    d = {c.name: getattr(account, c.name) for c in account.__table__.columns}
    sorted_children = sorted(account.children or [], key=lambda c: c.account_name.lower())
    d["children"] = [_build_tree(c) for c in sorted_children]
    return d


def _get_auto_name(account_name: str, account_number: Optional[str], company_abbr: str) -> str:
    """Mirrors ERPNext autoname: '1000 - Cash - ABBR'"""
    parts = [account_name.strip(), company_abbr]
    if account_number:
        parts.insert(0, account_number.strip())
    return " - ".join(parts)


def _validate_parent(parent_id: str, company: str, db: Session):
    parent = get_account_or_404(parent_id, db)
    if not parent.is_group:
        raise HTTPException(400, f"Parent account '{parent.account_name}' is not a group account")
    if parent.company != company:
        raise HTTPException(400, f"Parent account belongs to a different company")
    return parent


def _propagate_root_type(account: Account, db: Session):
    """Push root_type and report_type down to all children — mirrors ERPNext set_root_and_report_type."""
    if not account.is_group:
        return
    children = db.query(Account).filter(Account.parent_account == account.id).all()
    for child in children:
        child.root_type   = account.root_type
        child.report_type = account.report_type
        _propagate_root_type(child, db)


# ── Endpoints ─────────────────────────────────────────────────

@router.post("", response_model=AccountResponse, status_code=201)
@router.post("/", response_model=AccountResponse, status_code=201)
def create_account(
    payload: AccountCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Account", "create")

    # Validate parent
    if payload.parent_account:
        parent = _validate_parent(payload.parent_account, payload.company, db)
        # Inherit root_type and report_type from parent if not set
        if not payload.root_type:
            payload.root_type   = parent.root_type
        if not payload.report_type:
            payload.report_type = parent.report_type
    else:
        # Root account — must be group
        if not payload.is_group:
            raise HTTPException(400, "Root account must be a group")

    # Duplicate check — same name + number + company
    existing = db.query(Account).filter(
        Account.account_name   == payload.account_name,
        Account.company        == payload.company,
    ).first()
    if existing:
        raise HTTPException(400, f"Account '{payload.account_name}' already exists for this company")

    account = Account(**payload.model_dump())
    user_email = current_user.get("email") or current_user.get("sub")
    if user_email and hasattr(account, "created_by"):
        account.created_by = user_email
    db.add(account)
    db.flush()
    db.refresh(account)
    db.commit()
    return account


@router.get("", response_model=List[AccountResponse])
@router.get("/", response_model=List[AccountResponse])
def list_accounts(
    company:      Optional[str]  = Query(None),
    is_group:     Optional[bool] = Query(None),
    disabled:     Optional[bool] = Query(None),
    root_type:    Optional[str]  = Query(None),
    account_type: Optional[str]  = Query(None),
    search:       Optional[str]  = Query(None),
    skip:  int = Query(0,   ge=0),
    limit: int = Query(200, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Account", "read")
    q = db.query(Account)
    q = filter_query_by_owner(db, current_user, "Account", q, Account)
    if company:      q = q.filter(Account.company      == company)
    if is_group is not None: q = q.filter(Account.is_group == is_group)
    if disabled is not None: q = q.filter(Account.disabled == disabled)
    if root_type:    q = q.filter(Account.root_type    == root_type)
    if account_type: q = q.filter(Account.account_type == account_type)
    if search:
        q = q.filter(
            Account.account_name.ilike(f"%{search}%") |
            Account.account_number.ilike(f"%{search}%")
        )
    return q.order_by(Account.account_name).offset(skip).limit(limit).all()


@router.get("/tree", response_model=List[AccountTreeResponse])
def get_account_tree(
    company: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Account", "read")
    q = db.query(Account).options(joinedload(Account.children))
    if company:
        q = q.filter(Account.company == company)
    roots = q.filter(Account.parent_account == None).order_by(Account.account_name).all()
    return [_build_tree(r) for r in roots]


@router.get("/{account_id}", response_model=AccountResponse)
def get_account(
    account_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    account = get_account_or_404(account_id, db)
    check_doc_permission(db, current_user, "Account", "read", record=account)
    return account




@router.put("/{account_id}", response_model=AccountResponse)
def update_account(
    account_id: str,
    payload: AccountUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    account = get_account_or_404(account_id, db)
    check_doc_permission(db, current_user, "Account", "write", record=account)

    # Remove this block — root accounts should be editable
    # if not account.parent_account:
    #     raise HTTPException(400, "Root account cannot be edited")

    if payload.parent_account and payload.parent_account != account.parent_account:
        if payload.parent_account == account_id:
            raise HTTPException(400, "Account cannot be its own parent")
        _validate_parent(payload.parent_account, account.company, db)

    if payload.is_group is False and account.is_group:
        has_children = db.query(Account).filter(Account.parent_account == account_id).first()
        if has_children:
            raise HTTPException(400, "Cannot convert to ledger — child accounts exist")

    update_dict = payload.model_dump(exclude_unset=True)
    for field, value in update_dict.items():
        setattr(account, field, value)

    if "custom_fields" in update_dict:
        flag_modified(account, "custom_fields")

    if payload.root_type or payload.report_type:
        _propagate_root_type(account, db)

    db.flush()
    db.refresh(account)
    db.commit()
    return account


class ResetAccountsRequest(BaseModel):
    consent_accepted: bool = False


@router.post("/reset")
def reset_chart_of_accounts(payload: ResetAccountsRequest, company: str = Query(...), db: Session = Depends(get_db)):
    """
    Clears all accounts for a specific company and re-seeds the default template.
    """
    if not payload.consent_accepted:
        raise HTTPException(status_code=400, detail="Consent must be accepted before resetting accounts.")

    entries_exist = db.query(JournalEntryAccountDB).join(Account, JournalEntryAccountDB.account == Account.id)\
                      .filter(Account.company == company).first()
    if entries_exist:
        raise HTTPException(status_code=400, detail="Cannot reset accounts because financial transactions already exist.")
        
    from app.models import Company
    comp = db.query(Company).filter(Company.id == company).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Company not found")
        
    try:
        from sqlalchemy import text
        db.execute(
            text("""
                UPDATE shipping_rules
                SET shipping_account_id = NULL
                WHERE shipping_account_id IN (
                    SELECT id FROM accounts WHERE company = :company
                )
            """),
            {"company": company}
        )
        db.execute(
            text("DELETE FROM accounts WHERE company = :company"),
            {"company": company}
        )
        db.flush()
        
        from app.services.coa_seeder import create_default_coa
        words = comp.company_name.split()
        abbr = "".join([w[0].upper() for w in words if w])[:5] if words else "CO"
        create_default_coa(comp.id, comp.company_name, comp.abbr or abbr, comp.country or "India", db)
        
        db.commit()
        return {"status": "success", "message": "Chart of accounts reset successfully."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{account_id}", status_code=204)
def delete_account(
    account_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    account = get_account_or_404(account_id, db)
    check_doc_permission(db, current_user, "Account", "delete", record=account)

    if not account.parent_account:
        raise HTTPException(400, "Root account cannot be deleted")

    has_children = db.query(Account).filter(Account.parent_account == account_id).first()
    if has_children:
        raise HTTPException(400, "Cannot delete — child accounts exist. Delete or reassign them first.")

    # Check if used in transactions
    is_used = db.query(JournalEntryAccountDB).filter(JournalEntryAccountDB.account == account_id).first()
    if is_used:
        raise HTTPException(400, "Cannot delete — account has existing transactions. Disable it instead.")

    db.delete(account)
    db.commit()