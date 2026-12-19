from app.permissions import has_permission, check_doc_permission
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request, Response, Form, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func, text, create_engine
from typing import Optional, List, Annotated
from uuid import UUID
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
import os
import shutil
import json

from app.database import get_db
from app import database, models, schemas
from app.schemas import *
from app.models import *
from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context
from app.utils import ADMIN_ROLES, get_utc_now, convert_to_utc, sync_user_to_master, UPLOAD_DIR, LEADS_UPLOAD_DIR
from app.services.coa_seeder import create_default_coa
from app.services.sidebar_seeder import seed_default_sidebar

router = APIRouter()
DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency', 'Customer', 'PriceList','CustomerGroup','ModeOfPayment','PaymentTerm','PaymentTermsTemplate'
    ]


@router.post("/api/companies", response_model=schemas.CompanyResponse)
def create_company(
    company_data: schemas.CompanyCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
): 
    # 1. Permission Check
    check_doc_permission(db, current_user, "Company", "create")
        
    # 2. Duplicate Check
    existing_company = db.query(Company).filter(Company.company_name == company_data.company_name).first()
    if existing_company:
        raise HTTPException(status_code=400, detail="Company with this name already exists")
    
    # 3. Create Instance
    # Filter only valid columns that exist on Company model to be completely safe against unexpected attributes
    company_dict = company_data.model_dump(exclude_unset=True, exclude_none=True)
    valid_cols = {col.key for col in Company.__table__.columns}
    filtered_data = {k: v for k, v in company_dict.items() if k in valid_cols}
    if "custom_fields" in company_dict and "custom_fields" in valid_cols:
        filtered_data["custom_fields"] = company_dict["custom_fields"]
    new_company = Company(**filtered_data)
    
    # 4. Database Operations
    try:
        db.add(new_company)
        db.flush()   # ID ജനറേറ്റ് ചെയ്യാൻ flush മാത്രം മതി (Tenant DB-യിൽ ഇത് സുരക്ഷിതമാണ്)
        
        # Create Default COA — pass country for localized chart of accounts
        is_generic = create_default_coa(new_company.id, new_company.company_name, new_company.abbr, new_company.country or "default", db)
        
        # Setup Default Sidebar and ensure default Modules/Doctypes exist
        seed_default_sidebar(new_company.id, db)
        
        db.commit()  # അതിന് ശേഷം പെർമനന്റ് ആയി സേവ് ചെയ്യുന്നു
        
        result = schemas.CompanyResponse.model_validate(new_company)
        result_dict = result.model_dump()
        if is_generic:
            result_dict["coa_note"] = (
                f"We\'ve set up a standard global Chart of Accounts for your company. "
                f"No specific template was found for \'{new_company.country}\'. "
                "You can customize it to fit your local tax needs under Accounts."
            )
        return result_dict
        
    except Exception as e:
        db.rollback() 
        print(f"Error creating company: {str(e)}") # എറർ കൃത്യമായി ടെർമിനലിൽ കാണാൻ
        raise HTTPException(status_code=500, detail=f"Database Error: {str(e)}")


@router.post("/api/companies/{company_id}/setup-coa")
def setup_default_coa(
    company_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # 1. Permission Check
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    check_doc_permission(db, current_user, "Company", "write", record=company)
        
    try:
        is_generic = create_default_coa(company.id, company.company_name, company.abbr, company.country or "default", db)
        db.commit()
        msg = "Chart of Accounts initialized successfully."
        if is_generic:
            msg += f" Note: No specific template found for '{company.country}'. A standard global template was applied."
        return {"message": msg}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database Error: {str(e)}")


@router.get("/api/companies/lookup")
def lookup_companies(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Minimal authenticated lookup for company currency and cross-module dropdowns."""
    companies = db.query(Company).all()
    return [
        {
            "id": c.id,
            "company_name": c.company_name,
            "abbr": c.abbr,
            "default_currency": c.default_currency,
            "country": c.country,
        }
        for c in companies
    ]


@router.get("/api/companies", response_model=list[schemas.CompanyResponse])
def get_all_companies(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Company", "read")
    companies = db.query(Company).all()
    return companies



@router.get("/api/companies/{company_id}", response_model=schemas.CompanyResponse)
def get_company(
    company_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    company = db.query(Company).filter(Company.id == company_id).first()
    
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    check_doc_permission(db, current_user, "Company", "read", record=company)
        
    return company



@router.put("/api/companies/{company_id}", response_model=schemas.CompanyResponse)
def update_company(
    company_id: str, 
    company_update: schemas.CompanyUpdate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_company = db.query(Company).filter(Company.id == company_id).first()
    
    if not db_company:
        raise HTTPException(status_code=404, detail="Company not found")
    check_doc_permission(db, current_user, "Company", "write", record=db_company)

    # Check if updating name to an existing one
    if company_update.company_name:
        name_check = db.query(Company).filter(
            Company.company_name == company_update.company_name,
            Company.id != company_id
        ).first()
        if name_check:
            raise HTTPException(status_code=400, detail="Another company with this name already exists")

    # Update only the provided fields that exist on Company model
    update_data = company_update.model_dump(exclude_unset=True)
    valid_cols = {col.key for col in Company.__table__.columns}
    
    for key, value in update_data.items():
        if key in valid_cols:
            setattr(db_company, key, value)
        
    db.commit()
    db.refresh(db_company)
    
    return db_company



@router.delete("/api/companies/{company_id}")
def delete_company(
    company_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_company = db.query(Company).filter(Company.id == company_id).first()
    
    if not db_company:
        raise HTTPException(status_code=404, detail="Company not found")
    check_doc_permission(db, current_user, "Company", "delete", record=db_company)
        
    company_name = db_company.company_name
    
    db.delete(db_company)
    db.commit()
    
    return {"message": f"Company '{company_name}' has been successfully deleted"}