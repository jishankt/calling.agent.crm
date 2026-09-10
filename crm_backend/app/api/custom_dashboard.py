from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime, timedelta

from app import models, schemas
from app.database import SessionLocal, get_db

router = APIRouter(prefix="/api", tags=["Custom Dashboard"])

# ─── Number Cards ─────────────────────────────────────────────────────────────

@router.post("/number-cards/", response_model=schemas.NumberCardResponse)
def create_number_card(card: schemas.NumberCardCreate, db: Session = Depends(get_db)):
    if db.query(models.NumberCard).filter(models.NumberCard.label == card.label).first():
        raise HTTPException(status_code=400, detail="A Number Card with this label already exists")
    db_card = models.NumberCard(**card.model_dump())
    db.add(db_card)
    db.commit()
    db.refresh(db_card)
    return db_card


@router.get("/number-cards/", response_model=List[schemas.NumberCardResponse])
def get_number_cards(db: Session = Depends(get_db)):
    return db.query(models.NumberCard).all()


@router.get("/number-cards/{card_id}", response_model=schemas.NumberCardResponse)
def get_number_card(card_id: int, db: Session = Depends(get_db)):
    db_card = db.query(models.NumberCard).filter(models.NumberCard.id == card_id).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="NumberCard not found")
    return db_card


@router.put("/number-cards/{card_id}", response_model=schemas.NumberCardResponse)
def update_number_card(card_id: int, card: schemas.NumberCardUpdate, db: Session = Depends(get_db)):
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
def delete_number_card(card_id: int, db: Session = Depends(get_db)):
    db_card = db.query(models.NumberCard).filter(models.NumberCard.id == card_id).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="NumberCard not found")
    db.delete(db_card)
    db.commit()
    return {"message": "NumberCard deleted"}


# ─── Dashboard Charts ─────────────────────────────────────────────────────────

@router.post("/dashboard-charts/", response_model=schemas.DashboardChartResponse)
def create_dashboard_chart(chart: schemas.DashboardChartCreate, db: Session = Depends(get_db)):
    if db.query(models.DashboardChart).filter(models.DashboardChart.chartName == chart.chartName).first():
        raise HTTPException(status_code=400, detail="A Dashboard Chart with this name already exists")
    db_chart = models.DashboardChart(**chart.model_dump())
    db.add(db_chart)
    db.commit()
    db.refresh(db_chart)
    return db_chart


@router.get("/dashboard-charts/", response_model=List[schemas.DashboardChartResponse])
def get_dashboard_charts(db: Session = Depends(get_db)):
    return db.query(models.DashboardChart).all()


@router.get("/dashboard-charts/{chart_id}", response_model=schemas.DashboardChartResponse)
def get_dashboard_chart(chart_id: int, db: Session = Depends(get_db)):
    db_chart = db.query(models.DashboardChart).filter(models.DashboardChart.id == chart_id).first()
    if not db_chart:
        raise HTTPException(status_code=404, detail="DashboardChart not found")
    return db_chart


@router.put("/dashboard-charts/{chart_id}", response_model=schemas.DashboardChartResponse)
def update_dashboard_chart(chart_id: int, chart: schemas.DashboardChartUpdate, db: Session = Depends(get_db)):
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
def delete_dashboard_chart(chart_id: int, db: Session = Depends(get_db)):
    db_chart = db.query(models.DashboardChart).filter(models.DashboardChart.id == chart_id).first()
    if not db_chart:
        raise HTTPException(status_code=404, detail="DashboardChart not found")
    db.delete(db_chart)
    db.commit()
    return {"message": "DashboardChart deleted"}


# ─── Custom Dashboards ────────────────────────────────────────────────────────

@router.post("/custom-dashboards/", response_model=schemas.CustomDashboardResponse)
def create_custom_dashboard(dashboard: schemas.CustomDashboardCreate, db: Session = Depends(get_db)):
    if db.query(models.CustomDashboard).filter(models.CustomDashboard.dashboardName == dashboard.dashboardName).first():
        raise HTTPException(status_code=400, detail="A Custom Dashboard with this name already exists")
    db_dashboard = models.CustomDashboard(**dashboard.model_dump())
    db.add(db_dashboard)
    db.commit()
    db.refresh(db_dashboard)
    return db_dashboard


@router.get("/custom-dashboards/", response_model=List[schemas.CustomDashboardResponse])
def get_custom_dashboards(db: Session = Depends(get_db)):
    return db.query(models.CustomDashboard).all()


@router.get("/custom-dashboards/{dashboard_id}", response_model=schemas.CustomDashboardResponse)
def get_custom_dashboard(dashboard_id: int, db: Session = Depends(get_db)):
    db_dashboard = db.query(models.CustomDashboard).filter(models.CustomDashboard.id == dashboard_id).first()
    if not db_dashboard:
        raise HTTPException(status_code=404, detail="CustomDashboard not found")
    return db_dashboard


@router.put("/custom-dashboards/{dashboard_id}", response_model=schemas.CustomDashboardResponse)
def update_custom_dashboard(dashboard_id: int, dashboard: schemas.CustomDashboardUpdate, db: Session = Depends(get_db)):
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
def delete_custom_dashboard(dashboard_id: int, db: Session = Depends(get_db)):
    db_dashboard = db.query(models.CustomDashboard).filter(models.CustomDashboard.id == dashboard_id).first()
    if not db_dashboard:
        raise HTTPException(status_code=404, detail="CustomDashboard not found")
    db.delete(db_dashboard)
    db.commit()
    return {"message": "CustomDashboard deleted"}

# ─── Evaluation Engine ────────────────────────────────────────────────────────

def get_model_from_doctype(doctype: str):
    if not doctype: return None
    normalized_dt = doctype.replace(" ", "").lower()
    for mapper in models.Base.registry.mappers:
        if mapper.class_.__name__.lower() == normalized_dt:
            return mapper.class_
    return None

class EvaluateRequest(BaseModel):
    documentType: str
    function: Optional[str] = "Count"
    aggregateFunctionBasedOn: Optional[str] = None
    basedOn: Optional[str] = "created_at"
    timespan: Optional[str] = None
    timeInterval: Optional[str] = None
    type: Optional[str] = None

@router.post("/custom-dashboards/evaluate")
def evaluate_dashboard_item(req: EvaluateRequest, db: Session = Depends(get_db)):
    model = get_model_from_doctype(req.documentType)
    if not model:
        raise HTTPException(status_code=400, detail=f"Invalid documentType: {req.documentType}")

    # Determine date field
    date_col_name = req.basedOn if req.basedOn else "created_at"
    date_col = getattr(model, date_col_name, None)
    
    # Fallbacks if the specific date column doesn't exist on this model
    if not date_col:
        date_col = getattr(model, "current_date", None) or getattr(model, "date", None)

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

    # NUMBER CARD EVALUATION
    if not req.type:
        agg_col = getattr(model, req.aggregateFunctionBasedOn, None) if req.aggregateFunctionBasedOn else None
        
        val = 0
        if req.function == "Count":
            val = query.count()
        elif req.function == "Sum" and agg_col:
            val = query.with_entities(func.sum(agg_col)).scalar() or 0
        elif req.function == "Average" and agg_col:
            val = query.with_entities(func.avg(agg_col)).scalar() or 0
            
        return {"value": float(val), "change": 0.0}

    # CHART EVALUATION
    else:
        if req.type.lower() in ["donut", "pie"]:
            # Categorical Grouping (fallback to status or owner)
            group_col = getattr(model, "status", None) or getattr(model, "owner", None)
            if not group_col:
                return [{"name": "Default", "value": query.count()}]
            
            res = query.with_entities(group_col, func.count()).group_by(group_col).all()
            return [{"name": str(r[0] if r[0] else 'Unknown'), "value": r[1]} for r in res]
            
        else: # Bar, Area, Line
            if not date_col:
                return [{"name": "Total", "value": query.count()}]
                
            if req.timeInterval == "Monthly":
                res = query.with_entities(
                    func.to_char(date_col, 'Mon YYYY').label('month'),
                    func.count()
                ).group_by(func.to_char(date_col, 'Mon YYYY')).all()
                return [{"name": str(r[0]), "value": r[1]} for r in res]
            elif req.timeInterval == "Yearly":
                res = query.with_entities(
                    func.to_char(date_col, 'YYYY').label('year'),
                    func.count()
                ).group_by(func.to_char(date_col, 'YYYY')).all()
                return [{"name": str(r[0]), "value": r[1]} for r in res]
            
            return [{"name": "Total", "value": query.count()}]
