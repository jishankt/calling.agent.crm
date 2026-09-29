print("Loading integration.py")
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db

router = APIRouter(prefix="/api/integrations", tags=["Integrations"])

@router.post("/", response_model=schemas.IntegrationResponse)
def create_integration(integration: schemas.IntegrationCreate, db: Session = Depends(get_db)):
    try:
        new_integration = models.Integration(**integration.dict())
        db.add(new_integration)
        db.commit()
        db.refresh(new_integration)
        return new_integration
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[schemas.IntegrationResponse])
def get_integrations(db: Session = Depends(get_db)):
    return db.query(models.Integration).all()

@router.get("/{integration_id}", response_model=schemas.IntegrationResponse)
def get_integration(integration_id: int, db: Session = Depends(get_db)):
    integration = db.query(models.Integration).filter(models.Integration.id == integration_id).first()
    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found")
    return integration

@router.put("/{integration_id}", response_model=schemas.IntegrationResponse)
def update_integration(integration_id: int, integration_update: schemas.IntegrationUpdate, db: Session = Depends(get_db)):
    db_integration = db.query(models.Integration).filter(models.Integration.id == integration_id).first()
    if not db_integration:
        raise HTTPException(status_code=404, detail="Integration not found")
    
    for key, value in integration_update.dict().items():
        setattr(db_integration, key, value)
    
    try:
        db.commit()
        db.refresh(db_integration)
        return db_integration
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{integration_id}")
def delete_integration(integration_id: int, db: Session = Depends(get_db)):
    db_integration = db.query(models.Integration).filter(models.Integration.id == integration_id).first()
    if not db_integration:
        raise HTTPException(status_code=404, detail="Integration not found")
    
    try:
        db.delete(db_integration)
        db.commit()
        return {"detail": "Integration deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
