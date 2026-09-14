from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import func, text
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime, timedelta

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user

router = APIRouter(prefix="/api", tags=["Custom Dashboard"])

def set_tenant_schema(db: Session, current_user: dict):
    """Ensure search path is properly set to the user's company tenant schema."""
    user_id = current_user.get("user_id")
    company_name = current_user.get("company_name")
    
    schema_name = None
    if company_name:
        creator = db.execute(
            text("SELECT owner_id FROM public.companies WHERE company_name = :company_name ORDER BY created_at ASC LIMIT 1"),
            {"company_name": company_name}
        ).first()
        if creator and creator[0]:
            schema_name = f"comp_{creator[0]}"
    
    if not schema_name and user_id:
        schema_name = f"comp_{user_id}"
        
    if schema_name:
        db.active_schema = schema_name
        db.execute(text(f"SET search_path TO {schema_name}, public"))
    else:
        db.active_schema = "public"
        db.execute(text("SET search_path TO public"))

# ─── Number Cards ─────────────────────────────────────────────────────────────

@router.post("/number-cards/", response_model=schemas.NumberCardResponse)
def create_number_card(
    card: schemas.NumberCardCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    if db.query(models.NumberCard).filter(models.NumberCard.label == card.label).first():
        raise HTTPException(status_code=400, detail="A Number Card with this label already exists")
    db_card = models.NumberCard(**card.model_dump())
    db.add(db_card)
    db.commit()
    db.refresh(db_card)
    return db_card


@router.get("/number-cards/", response_model=List[schemas.NumberCardResponse])
def get_number_cards(
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    return db.query(models.NumberCard).all()


@router.get("/number-cards/{card_id}", response_model=schemas.NumberCardResponse)
def get_number_card(
    card_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_card = db.query(models.NumberCard).filter(models.NumberCard.id == card_id).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="NumberCard not found")
    return db_card


@router.put("/number-cards/{card_id}", response_model=schemas.NumberCardResponse)
def update_number_card(
    card_id: int,
    card: schemas.NumberCardUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    if card.label:
        existing = db.query(models.NumberCard).filter(models.NumberCard.label == card.label, models.NumberCard.id != card_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="A Number Card with this label already exists")
    db_card = db.query(models.NumberCard).filter(models.NumberCard.id == card_id).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="NumberCard not found")
    for key, value in card.model_dump(exclude_unset=True).items():
        setattr(db_card, key, value)
    db.commit()
    db.refresh(db_card)
    return db_card


@router.delete("/number-cards/{card_id}")
def delete_number_card(
    card_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_card = db.query(models.NumberCard).filter(models.NumberCard.id == card_id).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="NumberCard not found")
    db.delete(db_card)
    db.commit()
    return {"message": "NumberCard deleted"}


# ─── Dashboard Charts ─────────────────────────────────────────────────────────

@router.post("/dashboard-charts/", response_model=schemas.DashboardChartResponse)
def create_dashboard_chart(
    chart: schemas.DashboardChartCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    if db.query(models.DashboardChart).filter(models.DashboardChart.chartName == chart.chartName).first():
        raise HTTPException(status_code=400, detail="A Dashboard Chart with this name already exists")
    db_chart = models.DashboardChart(**chart.model_dump())
    db.add(db_chart)
    db.commit()
    db.refresh(db_chart)
    return db_chart


@router.get("/dashboard-charts/", response_model=List[schemas.DashboardChartResponse])
def get_dashboard_charts(
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    return db.query(models.DashboardChart).all()


@router.get("/dashboard-charts/{chart_id}", response_model=schemas.DashboardChartResponse)
def get_dashboard_chart(
    chart_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_chart = db.query(models.DashboardChart).filter(models.DashboardChart.id == chart_id).first()
    if not db_chart:
        raise HTTPException(status_code=404, detail="DashboardChart not found")
    return db_chart


@router.put("/dashboard-charts/{chart_id}", response_model=schemas.DashboardChartResponse)
def update_dashboard_chart(
    chart_id: int,
    chart: schemas.DashboardChartUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    if chart.chartName:
        existing = db.query(models.DashboardChart).filter(models.DashboardChart.chartName == chart.chartName, models.DashboardChart.id != chart_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="A Dashboard Chart with this name already exists")
    db_chart = db.query(models.DashboardChart).filter(models.DashboardChart.id == chart_id).first()
    if not db_chart:
        raise HTTPException(status_code=404, detail="DashboardChart not found")
    for key, value in chart.model_dump(exclude_unset=True).items():
        setattr(db_chart, key, value)
    db.commit()
    db.refresh(db_chart)
    return db_chart


@router.delete("/dashboard-charts/{chart_id}")
def delete_dashboard_chart(
    chart_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_chart = db.query(models.DashboardChart).filter(models.DashboardChart.id == chart_id).first()
    if not db_chart:
        raise HTTPException(status_code=404, detail="DashboardChart not found")
    db.delete(db_chart)
    db.commit()
    return {"message": "DashboardChart deleted"}


# ─── Custom Dashboards ────────────────────────────────────────────────────────

@router.post("/custom-dashboards/", response_model=schemas.CustomDashboardResponse)
def create_custom_dashboard(
    dashboard: schemas.CustomDashboardCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    if db.query(models.CustomDashboard).filter(models.CustomDashboard.dashboardName == dashboard.dashboardName).first():
        raise HTTPException(status_code=400, detail="A Custom Dashboard with this name already exists")
    db_dashboard = models.CustomDashboard(**dashboard.model_dump())
    db.add(db_dashboard)
    db.commit()
    db.refresh(db_dashboard)
    return db_dashboard


@router.get("/custom-dashboards/", response_model=List[schemas.CustomDashboardResponse])
def get_custom_dashboards(
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    return db.query(models.CustomDashboard).all()

@router.get("/custom-dashboards/sources")
def get_chart_sources(request: Request, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Fetch existing dashboard charts as chart sources"""
    set_tenant_schema(db, current_user)
    try:
        res = db.execute(text('SELECT "chartName" FROM dashboard_charts WHERE "chartName" IS NOT NULL')).fetchall()
        result = [r[0] for r in res]
        print(f"[Chart Sources] Found {len(result)} sources: {result}")
        return result
    except Exception as e:
        print(f"[Chart Sources Error] {e}")
        return []


@router.get("/custom-dashboards/{dashboard_id}", response_model=schemas.CustomDashboardResponse)
def get_custom_dashboard(
    dashboard_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_dashboard = db.query(models.CustomDashboard).filter(models.CustomDashboard.id == dashboard_id).first()
    if not db_dashboard:
        raise HTTPException(status_code=404, detail="CustomDashboard not found")
    return db_dashboard


@router.put("/custom-dashboards/{dashboard_id}", response_model=schemas.CustomDashboardResponse)
def update_custom_dashboard(
    dashboard_id: int,
    dashboard: schemas.CustomDashboardUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    if dashboard.dashboardName:
        existing = db.query(models.CustomDashboard).filter(models.CustomDashboard.dashboardName == dashboard.dashboardName, models.CustomDashboard.id != dashboard_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="A Custom Dashboard with this name already exists")
    db_dashboard = db.query(models.CustomDashboard).filter(models.CustomDashboard.id == dashboard_id).first()
    if not db_dashboard:
        raise HTTPException(status_code=404, detail="CustomDashboard not found")
    for key, value in dashboard.model_dump(exclude_unset=True).items():
        setattr(db_dashboard, key, value)
    db.commit()
    db.refresh(db_dashboard)
    return db_dashboard


@router.delete("/custom-dashboards/{dashboard_id}")
def delete_custom_dashboard(
    dashboard_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    db_dashboard = db.query(models.CustomDashboard).filter(models.CustomDashboard.id == dashboard_id).first()
    if not db_dashboard:
        raise HTTPException(status_code=404, detail="CustomDashboard not found")
    db.delete(db_dashboard)
    db.commit()
    return {"message": "CustomDashboard deleted"}


# ─── Evaluation Engine ────────────────────────────────────────────────────────

DOCTYPE_MODEL_MAP = {
    "lead": models.Lead,
    "leads": models.Lead,
    "opportunity": models.Opportunity,
    "opportunities": models.Opportunity,
    "customer": models.Customer,
    "customers": models.Customer,
    "customergroup": models.CustomerGroup,
    "customergroups": models.CustomerGroup,
    "quotation": models.Quotation,
    "quotations": models.Quotation,
    "salesorder": models.SalesOrder,
    "salesorders": models.SalesOrder,
    "deliverynote": models.DeliveryNote,
    "deliverynotes": models.DeliveryNote,
    "salesinvoice": models.SalesInvoice,
    "salesinvoices": models.SalesInvoice,
    "salesinvioce": models.SalesInvoice,
    "supplierquotation": models.SupplierQuotation,
    "supplierquotations": models.SupplierQuotation,
    "supplier": models.Supplier,
    "suppliers": models.Supplier,
    "purchaseorder": models.PurchaseOrder,
    "purchaseorders": models.PurchaseOrder,
    "purchasereceipt": models.PurchaseReceipt,
    "purchasereceipts": models.PurchaseReceipt,
    "purchaseinvoice": models.PurchaseInvoice,
    "purchaseinvoices": models.PurchaseInvoice,
    "user": models.User,
    "users": models.User,
    "employee": models.Employee,
    "employees": models.Employee,
    "salesperson": getattr(models, "SalesPersonDB", None) or getattr(models, "SalesPerson", None),
    "salespersons": getattr(models, "SalesPersonDB", None) or getattr(models, "SalesPerson", None),
    "chartofaccounts": getattr(models, "Account", None),
    "account": getattr(models, "Account", None),
    "accounts": getattr(models, "Account", None),
    "journalentry": getattr(models, "JournalEntryDB", None) or getattr(models, "JournalEntry", None),
    "journalentries": getattr(models, "JournalEntryDB", None) or getattr(models, "JournalEntry", None),
    "paymententry": getattr(models, "PaymentEntry", None),
    "paymententries": getattr(models, "PaymentEntry", None),
    "item": getattr(models, "ItemMaster", None),
    "itemmaster": getattr(models, "ItemMaster", None),
    "items": getattr(models, "ItemMaster", None),
    "company": models.Company,
    "companies": models.Company,
    "campaign": models.Campaign,
    "campaigns": models.Campaign,
}

def get_model_from_doctype(doctype: str):
    if not doctype:
        return None
    normalized_dt = str(doctype).replace(" ", "").replace("_", "").replace("-", "").lower()
    if normalized_dt in DOCTYPE_MODEL_MAP:
        return DOCTYPE_MODEL_MAP[normalized_dt]
    for mapper in models.Base.registry.mappers:
        if mapper.class_.__name__.lower() == normalized_dt:
            return mapper.class_
    return None

class EvaluateRequest(BaseModel):
    documentType: Optional[str] = None
    function: Optional[str] = "Count"
    aggregateFunctionBasedOn: Optional[str] = None
    basedOn: Optional[str] = "created_at"
    timespan: Optional[str] = None
    timeInterval: Optional[str] = None
    isTimeSeries: Optional[bool] = False
    type: Optional[str] = None
    groupByType: Optional[str] = None
    groupByBasedOn: Optional[str] = None
    numberOfGroups: Optional[int] = None
    chartSource: Optional[str] = None
    reportName: Optional[str] = None
def get_default_numeric_column(model):
    preferred_cols = ["grand_total", "net_total", "total_amount", "opportunity_amount", "amount", "total", "salary", "net_pay"]
    for col_name in preferred_cols:
        if hasattr(model, col_name):
            return getattr(model, col_name)
    return None

@router.post("/custom-dashboards/evaluate")
def evaluate_dashboard_item(
    req: EvaluateRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    set_tenant_schema(db, current_user)
    
    if req.function == "Custom" or req.function == "Report":
        return [{"name": "Custom Data Pending Implementation", "value": 0}]
        
    model = get_model_from_doctype(req.documentType)
    if not model:
        raise HTTPException(status_code=400, detail=f"Invalid documentType: {req.documentType}")

    # Determine date field
    date_col_name = req.basedOn if req.basedOn else "created_at"
    date_col = getattr(model, date_col_name, None)
    
    # Fallbacks if the specific date column doesn't exist on this model
    if not date_col:
        date_col = getattr(model, "current_date", None) or getattr(model, "date", None) or getattr(model, "posting_date", None) or getattr(model, "transaction_date", None)

    query = db.query(model)
    
    # Timespan filter
    if date_col:
        now = datetime.utcnow()
        if req.timespan == "Last Year":
            query = query.filter(date_col >= now - timedelta(days=365))
        elif req.timespan == "Last Month":
            query = query.filter(date_col >= now - timedelta(days=30))
        elif req.timespan == "Last Quarter":
            query = query.filter(date_col >= now - timedelta(days=90))
        elif req.timespan == "Last Week":
            query = query.filter(date_col >= now - timedelta(days=7))

    agg_col = getattr(model, req.aggregateFunctionBasedOn, None) if req.aggregateFunctionBasedOn else get_default_numeric_column(model)

    # NUMBER CARD EVALUATION
    if not req.type:
        val = 0
        if req.function == "Count":
            val = query.count()
        elif req.function == "Sum" and agg_col:
            val = query.with_entities(func.sum(agg_col)).scalar() or 0
        elif req.function == "Average" and agg_col:
            val = query.with_entities(func.avg(agg_col)).scalar() or 0
        elif req.function == "Minimum" and agg_col:
            val = query.with_entities(func.min(agg_col)).scalar() or 0
        elif req.function == "Maximum" and agg_col:
            val = query.with_entities(func.max(agg_col)).scalar() or 0
        else:
            val = query.count()
            
        return {"value": float(val), "change": 0.0}

    # CHART EVALUATION
    else:
        if req.function == "Group By":
            group_based_on = req.groupByBasedOn if req.groupByBasedOn else "status"
            group_col = getattr(model, group_based_on, None)
            
            if not group_col:
                return [{"name": "Invalid Group By Field", "value": 0}]

            if req.groupByType == "Sum" and agg_col:
                agg_expr = func.sum(agg_col)
            elif req.groupByType == "Average" and agg_col:
                agg_expr = func.avg(agg_col)
            elif req.groupByType == "Minimum" and agg_col:
                agg_expr = func.min(agg_col)
            elif req.groupByType == "Maximum" and agg_col:
                agg_expr = func.max(agg_col)
            else:
                agg_expr = func.count()
                
            q = query.with_entities(group_col, agg_expr).group_by(group_col).order_by(agg_expr.desc())
            if req.numberOfGroups:
                q = q.limit(req.numberOfGroups)
                
            res = q.all()
            return [{"name": str(r[0] if r[0] else 'Unknown'), "value": float(r[1] or 0)} for r in res]
            
        if req.function == "Sum" and agg_col:
            agg_expr = func.sum(agg_col)
        elif req.function == "Average" and agg_col:
            agg_expr = func.avg(agg_col)
        elif req.function == "Minimum" and agg_col:
            agg_expr = func.min(agg_col)
        elif req.function == "Maximum" and agg_col:
            agg_expr = func.max(agg_col)
        else:
            agg_expr = func.count()

        if req.type.lower() in ["donut", "pie"]:
            # Categorical Grouping (fallback to status, doc_status, lead_status, or owner)
            group_col = getattr(model, "status", None) or getattr(model, "doc_status", None) or getattr(model, "lead_status", None) or getattr(model, "owner", None)
            if not group_col:
                val = query.with_entities(agg_expr).scalar() or 0
                return [{"name": "Total", "value": float(val)}]
            
            res = query.with_entities(group_col, agg_expr).group_by(group_col).all()
            return [{"name": str(r[0] if r[0] else 'Unknown'), "value": float(r[1] or 0)} for r in res]
            
        else: # Bar, Area, Line
            if not req.isTimeSeries:
                val = query.with_entities(agg_expr).scalar() or 0
                return [{"name": "Total", "value": float(val)}]
                
            if not date_col:
                val = query.with_entities(agg_expr).scalar() or 0
                return [{"name": "Total", "value": float(val)}]
                
            if req.timeInterval == "Monthly":
                res = query.with_entities(
                    func.to_char(date_col, 'Mon YYYY').label('period'),
                    agg_expr
                ).group_by(func.to_char(date_col, 'Mon YYYY')).all()
            elif req.timeInterval == "Yearly":
                res = query.with_entities(
                    func.to_char(date_col, 'YYYY').label('period'),
                    agg_expr
                ).group_by(func.to_char(date_col, 'YYYY')).all()
            elif req.timeInterval == "Daily":
                res = query.with_entities(
                    func.to_char(date_col, 'DD Mon YYYY').label('period'),
                    agg_expr
                ).group_by(func.to_char(date_col, 'DD Mon YYYY')).all()
            elif req.timeInterval == "Weekly":
                res = query.with_entities(
                    func.to_char(date_col, 'IYYY-IW').label('period'),
                    agg_expr
                ).group_by(func.to_char(date_col, 'IYYY-IW')).all()
            elif req.timeInterval == "Quarterly":
                res = query.with_entities(
                    func.to_char(date_col, 'YYYY-"Q"Q').label('period'),
                    agg_expr
                ).group_by(func.to_char(date_col, 'YYYY-"Q"Q')).all()
            else:
                val = query.with_entities(agg_expr).scalar() or 0
                return [{"name": "Total", "value": float(val)}]
                
            return [{"name": str(r[0]), "value": float(r[1] or 0)} for r in res]
