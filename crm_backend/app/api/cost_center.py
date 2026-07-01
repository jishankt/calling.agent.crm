from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
# Database connection session import cheyyuka
from app.database import get_db 
from typing import List
from app.auth import get_current_user
from app.models import User
from sqlalchemy import text


router = APIRouter()

# POST API - Matches your CreateCostCenter handleSave function
@router.post("/api/createcc", response_model=schemas.CostCenterResponse, status_code=status.HTTP_201_CREATED)
def create_cost_center(cc: schemas.CostCenterCreate, db: Session = Depends(get_db)):
    """
    Creates a new cost center from the React form payload.
    """
    # Validation: Prevent duplicate Cost Center Numbers
    if cc.costCenterNumber:
        existing_cc = db.query(models.CostCenter).filter(models.CostCenter.costCenterNumber == cc.costCenterNumber).first()
        if existing_cc:
            raise HTTPException(status_code=400, detail="Cost Center number already exists")

    # Create and save the new record
    new_cc = models.CostCenter(**cc.model_dump())
    db.add(new_cc)
    db.commit()
    db.refresh(new_cc)
    
    return new_cc

@router.get("/api/listcc", response_model=List[schemas.CostCenterResponse])
def list_cost_centers(db: Session = Depends(get_db)):
    """
    Fetches all cost centers to populate the list table.
    First checks 'public' schema, if empty, falls back to 'comp_1'.
    """
    try:
        db.execute(text("SET search_path TO public"))
        cost_centers = db.query(models.CostCenter).all()
        
        if not cost_centers:
            db.execute(text("SET search_path TO comp_1"))
            cost_centers = db.query(models.CostCenter).all()
            
        return cost_centers

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching cost centers: {str(e)}"
        )




@router.get("/api/cost-centers/{cc_id}", response_model=schemas.CostCenterResponse)
def get_cost_center(cc_id: int, db: Session = Depends(get_db)):
    cc = db.query(models.CostCenter).filter(models.CostCenter.id == cc_id).first()
    if not cc:
        raise HTTPException(status_code=404, detail="Cost Center not found")
    return cc

@router.put("/api/updatecc/{cc_id}", response_model=schemas.CostCenterResponse)
def update_cost_center(cc_id: int, cc_data: schemas.CostCenterCreate, db: Session = Depends(get_db)):
    cc = db.query(models.CostCenter).filter(models.CostCenter.id == cc_id).first()
    if not cc:
        raise HTTPException(status_code=404, detail="Cost Center not found")
    
    for key, value in cc_data.model_dump().items():
        setattr(cc, key, value)
    
    db.commit()
    db.refresh(cc)
    return cc



@router.delete("/api/deletecc/{cc_id}")
def delete_cost_center(cc_id: int, db: Session = Depends(get_db)):
    cc = db.query(models.CostCenter).filter(models.CostCenter.id == cc_id).first()
    
    if not cc:
        raise HTTPException(status_code=404, detail="Cost Center not found")
    
    db.delete(cc)
    db.commit()
    
    return {"message": "Cost Center deleted successfully"}