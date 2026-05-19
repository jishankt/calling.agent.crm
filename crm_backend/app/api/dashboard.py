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

router = APIRouter()
DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency', 'Customer', 'PriceList','CustomerGroup','ModeOfPayment','PaymentTerm','PaymentTermsTemplate'
    ]


@router.get("/api/dashboard")
async def dashboard(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # Change from token to current_user
):
    user_role = current_user.get("role")
    user_email = current_user.get("email")
    
    print(f"Dashboard requested by: {user_email} (Role: {user_role})")
    
    # Start with base queries
    leads_query = db.query(models.Lead)
    opportunities_query = db.query(models.Opportunity)
    revenue_query = db.query(models.Opportunity)
    
    # Apply role-based filters
    if user_role in ADMIN_ROLES:
        # Admins see everything - no filter needed
        print("Admin access - showing all data")
        
    elif user_role == "sales_manager":
        # Managers see all leads (can add territory filter later)
        print("Manager access - showing all data for now")
        
    else:
        # Regular users (sales_user, support_agent, user) see only their own records
        print(f"User access - showing only records owned by {user_email}")
        leads_query = leads_query.filter(models.Lead.lead_owner == user_email)
        opportunities_query = opportunities_query.filter(
            models.Opportunity.opportunity_owner == user_email
        )
        revenue_query = revenue_query.filter(
            models.Opportunity.opportunity_owner == user_email
        )
    
    # Execute queries
    total_leads = leads_query.count()
    total_opportunities = opportunities_query.count()
    
    total_revenue = revenue_query.with_entities(
        func.coalesce(func.sum(models.Opportunity.opportunity_amount), 0)
    ).scalar()
    
    return {
        "leads": total_leads,
        "opportunities": total_opportunities,
        "revenue": float(total_revenue or 0)
    }

