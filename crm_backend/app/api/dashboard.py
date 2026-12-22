from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request, Response, Form, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func, text, create_engine, or_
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
    customers_query = db.query(models.Customer)
    leads_query = db.query(models.Lead)
    opportunities_query = db.query(models.Opportunity)
    revenue_query = db.query(models.Opportunity)
    tasks_query = db.query(models.Task)
    
    # Apply role-based filters
    if user_role in ADMIN_ROLES:
        # Admins see everything - no filter needed
        print("Admin access - showing all data")
        
    elif user_role == "sales_manager":
        # Managers see all leads (can add territory filter later)
        print("Manager access - showing all data for now")
        
    else:
        # Regular users (sales_user, support_agent, user) see only their own records
        print(f"User access - showing only records assigned to {user_email}")
        user_idents = [user_email.strip().lower()] if user_email else []
        try:
            db_user = db.query(models.User).filter(func.lower(models.User.email) == user_email.lower()).first() if user_email else None
            if db_user:
                if db_user.first_name:
                    user_idents.append(db_user.first_name.strip().lower())
                full_n = f"{db_user.first_name or ''} {db_user.last_name or ''}".strip().lower()
                if full_n:
                    user_idents.append(full_n)
                user_idents.append(str(db_user.id))
        except Exception:
            pass

        lead_filters = []
        for ident in user_idents:
            if not ident:
                continue
            lead_filters.append(func.lower(models.Lead.assigned_to) == ident)
            lead_filters.append(func.lower(models.Lead.assigned_to).like(f"{ident},%"))
            lead_filters.append(func.lower(models.Lead.assigned_to).like(f"%, {ident},%"))
            lead_filters.append(func.lower(models.Lead.assigned_to).like(f"%,{ident},%"))
            lead_filters.append(func.lower(models.Lead.assigned_to).like(f"%, {ident}"))
            lead_filters.append(func.lower(models.Lead.assigned_to).like(f"%,{ident}"))
            lead_filters.append(func.lower(models.Lead.assigned_to).ilike(f"%{ident}%"))
            lead_filters.append(func.lower(models.Lead.lead_owner) == ident)
            lead_filters.append(func.lower(models.Lead.lead_owner).ilike(f"%{ident}%"))

        if lead_filters:
            leads_query = leads_query.filter(or_(*lead_filters))
        else:
            leads_query = leads_query.filter(models.Lead.assigned_to == user_email)
        customers_query = customers_query.filter(
            or_(
                models.Customer.created_by == user_email,
                models.Customer.account_manager == user_email
            )
        )
        opportunities_query = opportunities_query.filter(
            models.Opportunity.opportunity_owner == user_email
        )
        revenue_query = revenue_query.filter(
            models.Opportunity.opportunity_owner == user_email
        )
        tasks_query = tasks_query.filter(
            or_(
                models.Task.assigned_to == user_email,
                models.Task.created_by == user_email
            )
        )
    
    # Execute queries
    total_customers = customers_query.count()
    total_leads = leads_query.count()
    total_opportunities = opportunities_query.count()
    
    total_revenue = revenue_query.with_entities(
        func.coalesce(func.sum(models.Opportunity.deal_value), 0)
    ).scalar()

    completed_tasks_query = tasks_query.filter(
        func.lower(models.Task.status).in_(["completed", "closed", "done"])
    )
    tasks_completed = completed_tasks_query.count()

    # Month-over-month trend calculation helper
    now = datetime.now(timezone.utc)
    curr_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    prev_month_end = curr_month_start
    prev_month_start = (curr_month_start - timedelta(days=1)).replace(day=1)

    def _format_trend(curr_val: float, prev_val: float) -> str:
        if prev_val <= 0:
            if curr_val > 0:
                return "+100% vs last month"
            return "0% vs last month"
        pct = ((curr_val - prev_val) / prev_val) * 100.0
        sign = "+" if pct >= 0 else ""
        return f"{sign}{pct:.1f}% vs last month"

    curr_customers = customers_query.filter(models.Customer.created_at >= curr_month_start).count()
    prev_customers = customers_query.filter(
        models.Customer.created_at >= prev_month_start,
        models.Customer.created_at < prev_month_end
    ).count()

    curr_deals = opportunities_query.filter(models.Opportunity.created_at >= curr_month_start).count()
    prev_deals = opportunities_query.filter(
        models.Opportunity.created_at >= prev_month_start,
        models.Opportunity.created_at < prev_month_end
    ).count()

    curr_revenue = float(revenue_query.filter(models.Opportunity.created_at >= curr_month_start).with_entities(
        func.coalesce(func.sum(models.Opportunity.deal_value), 0)
    ).scalar() or 0)
    prev_revenue = float(revenue_query.filter(
        models.Opportunity.created_at >= prev_month_start,
        models.Opportunity.created_at < prev_month_end
    ).with_entities(
        func.coalesce(func.sum(models.Opportunity.deal_value), 0)
    ).scalar() or 0)

    curr_tasks = completed_tasks_query.filter(models.Task.created_at >= curr_month_start).count()
    prev_tasks = completed_tasks_query.filter(
        models.Task.created_at >= prev_month_start,
        models.Task.created_at < prev_month_end
    ).count()

    # Real monthly sales & pipeline breakdown from opportunities
    all_opps = opportunities_query.all()
    month_buckets = []
    m_cursor = curr_month_start
    for _ in range(6):
        month_buckets.append((m_cursor.year, m_cursor.month, m_cursor.strftime("%b")))
        m_cursor = (m_cursor - timedelta(days=1)).replace(day=1)
    month_buckets.reverse()

    monthly_counts = {(y, m): 0 for y, m, _ in month_buckets}
    stage_counts = {"New": 0, "Qualified": 0, "Proposal": 0, "Won": 0}

    for opp in all_opps:
        dt = opp.opportunity_date or opp.created_at
        if dt is not None:
            key = (dt.year, dt.month)
            if key in monthly_counts:
                monthly_counts[key] += 1

        st = (opp.stage or opp.status or "").strip().lower()
        if "won" in st or "ordered" in st or "closed won" in st:
            stage_counts["Won"] += 1
        elif "proposal" in st or "quotation" in st or "quote" in st:
            stage_counts["Proposal"] += 1
        elif "qualif" in st:
            stage_counts["Qualified"] += 1
        else:
            stage_counts["New"] += 1

    monthly_sales = [
        {"name": label, "value": monthly_counts[(y, m)]}
        for y, m, label in month_buckets
    ]
    pipeline_breakdown = [
        {"name": k, "value": v}
        for k, v in stage_counts.items()
    ]

    # Query recent 5 opportunities for the Recent Deals section
    raw_recent = opportunities_query.order_by(models.Opportunity.id.desc()).limit(5).all()
    recent_deals = []
    for opp in raw_recent:
        recent_deals.append({
            "id": opp.id,
            "title": opp.title or f"Deal #{opp.id}",
            "company": opp.lead_name or opp.company or opp.contact_person or "—",
            "stage": opp.stage or opp.status or "Open",
            "deal_value": float(opp.deal_value or 0),
            "closing_date": str(opp.closing_date) if opp.closing_date else None
        })
    
    return {
        "customers": total_customers,
        "leads": total_leads,
        "opportunities": total_opportunities,
        "revenue": float(total_revenue or 0),
        "tasks_completed": tasks_completed,
        "trends": {
            "customers": _format_trend(curr_customers, prev_customers),
            "deals": _format_trend(curr_deals, prev_deals),
            "revenue": _format_trend(curr_revenue, prev_revenue),
            "tasks": _format_trend(curr_tasks, prev_tasks),
        },
        "monthly_sales": monthly_sales,
        "pipeline_breakdown": pipeline_breakdown,
        "recent_deals": recent_deals
    }


# ==================== CUSTOMER DASHBOARD ENDPOINT ====================
# Uses ONLY existing data from Customer, ActivityLog, and CustomerDocument tables

from datetime import datetime, timedelta
from sqlalchemy import func

@router.get("/api/customers/{customer_id}/dashboard")
def get_customer_dashboard(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get customer dashboard using existing data (no invoices/orders required)"""
    
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(404, "Customer not found")
    
    # ========== 1. TOTAL SALES ==========
    # For now, use Annual Revenue from customer record
    total_sales = float(customer.annual_revenue) if customer.annual_revenue else 0
    
    # ========== 2. OUTSTANDING AMOUNT ==========
    # Use Credit Used / Credit Limit as proxy
    outstanding = float(customer.credit_used) if customer.credit_used else 0
    credit_limit = float(customer.credit_limit) if customer.credit_limit else 0
    
    # ========== 3. LAST INVOICE ==========
    # Check documents for invoices
    last_invoice_doc = db.query(CustomerDocument).filter(
        CustomerDocument.customer_id == customer_id,
        CustomerDocument.document_type.ilike("%invoice%")
    ).order_by(CustomerDocument.created_at.desc()).first()
    
    last_invoice = {
        "date": last_invoice_doc.created_at.isoformat() if last_invoice_doc else None,
        "number": last_invoice_doc.document_number if last_invoice_doc else None,
        "amount": 0,  # Can't determine from document alone
    }
    
    # ========== 4. OPEN ORDERS ==========
    # No orders table yet - use 0
    open_orders = {
        "count": 0,
        "amount": 0
    }
    
    # ========== 5. LAST COMMUNICATION ==========
    # Use Activity Logs (you have this table!)
    last_communication = db.query(ActivityLog).filter(
        ActivityLog.entity_type == "Customer",
        ActivityLog.entity_id == customer_id
    ).order_by(ActivityLog.created_at.desc()).first()
    
    last_communication_data = {
        "date": last_communication.created_at.isoformat() if last_communication else customer.created_at.isoformat(),
        "type": last_communication.action if last_communication else "CUSTOMER_CREATED",
        "description": last_communication.description if last_communication else "Customer was created",
        "user": last_communication.user_email if last_communication else customer.created_by
    }
    
    # ========== 6. PAYMENT DELAY ==========
    # Check for overdue documents (expired trade license, expired KYC)
    today = datetime.now().date()
    
    # Find expired documents
    expired_docs = db.query(CustomerDocument).filter(
        CustomerDocument.customer_id == customer_id,
        CustomerDocument.expiry_date < today,
        CustomerDocument.expiry_date.isnot(None)
    ).count()
    
    # Check if trade license is expired
    trade_license_expired = False
    if customer.trade_license_expiry:
        trade_license_expired = customer.trade_license_expiry < today
    
    payment_delay_days = 0
    if trade_license_expired or expired_docs > 0:
        payment_delay_days = 15  # Default warning
        if trade_license_expired:
            payment_delay_days = (today - customer.trade_license_expiry).days
    
    # ========== EXTRA: KYC Status ==========
    kyc_completed = customer.kyc_status == "Verified"
    
    # ========== EXTRA: Credit Status ==========
    credit_used_percentage = 0
    if credit_limit > 0:
        credit_used_percentage = (outstanding / credit_limit) * 100
    
    # ========== RETURN DASHBOARD ==========
    return {
        "customer_id": customer_id,
        "customer_name": customer.customer_name,
        "customer_code": customer.customer_code,
        "status": customer.status,
        "kyc_status": customer.kyc_status,
        
        # Widget 1: Total Sales (from Annual Revenue)
        "total_sales": {
            "amount": total_sales,
            "currency": customer.currency or "INR",
            "formatted": f"{customer.currency or 'INR'} {total_sales:,.2f}",
            "note": "Based on annual revenue" if total_sales > 0 else "No sales data yet"
        },
        
        # Widget 2: Outstanding Amount (from Credit Used)
        "outstanding_amount": {
            "amount": outstanding,
            "currency": customer.currency or "INR",
            "formatted": f"{customer.currency or 'INR'} {outstanding:,.2f}",
            "credit_limit": credit_limit,
            "credit_limit_formatted": f"{customer.currency or 'INR'} {credit_limit:,.2f}",
            "credit_used_percentage": round(credit_used_percentage, 1),
            "is_high": credit_used_percentage > 80,
            "note": "Based on credit usage" if outstanding > 0 else "No outstanding amount"
        },
        
        # Widget 3: Last Invoice (from Documents)
        "last_invoice": {
            "date": last_invoice["date"],
            "number": last_invoice["number"],
            "amount": last_invoice["amount"],
            "has_invoice": last_invoice["date"] is not None,
            "days_ago": (datetime.now().date() - datetime.fromisoformat(last_invoice["date"]).date()).days if last_invoice["date"] else None,
            "message": f"Last invoice was {last_invoice['number']}" if last_invoice["number"] else "No invoices found in documents"
        },
        
        # Widget 4: Open Orders
        "open_orders": {
            "count": open_orders["count"],
            "amount": open_orders["amount"],
            "has_orders": False,
            "message": "Orders module coming soon"
        },
        
        # Widget 5: Last Communication
        "last_communication": {
            "date": last_communication_data["date"],
            "type": last_communication_data["type"],
            "description": last_communication_data["description"],
            "user": last_communication_data["user"],
            "days_ago": (datetime.now().date() - datetime.fromisoformat(last_communication_data["date"]).date()).days if last_communication_data["date"] else 0,
            "has_communication": True
        },
        
        # Widget 6: Payment Delay / Risk Assessment
        "payment_delay": {
            "average_days": payment_delay_days,
            "has_delay": payment_delay_days > 0,
            "expired_documents_count": expired_docs,
            "trade_license_expired": trade_license_expired,
            "trade_license_expiry": customer.trade_license_expiry.isoformat() if customer.trade_license_expiry else None,
            "risk_level": "High" if payment_delay_days > 30 else "Medium" if payment_delay_days > 7 else "Low",
            "message": f"Trade license expired {payment_delay_days} days ago" if trade_license_expired else "No payment delays detected"
        },
        
        
       
    }
