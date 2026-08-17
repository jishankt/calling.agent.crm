from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import EstimationBasedOn
from app.schemas import EstimationBasedOnCreate, EstimationBasedOnResponse

router = APIRouter(
    prefix="/api/estimation-based-on",
    tags=["Estimation Based On"]
)

@router.get("/", response_model=List[EstimationBasedOnResponse])
def get_all_estimation_based_on(db: Session = Depends(get_db)):
    return db.query(EstimationBasedOn).all()

@router.post("/", response_model=EstimationBasedOnResponse)
def create_estimation_based_on(data: EstimationBasedOnCreate, db: Session = Depends(get_db)):
    existing = db.query(EstimationBasedOn).filter(EstimationBasedOn.name == data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Type already exists")
    
    new_type = EstimationBasedOn(name=data.name)
    db.add(new_type)
    db.commit()
    db.refresh(new_type)
    return new_type

@router.delete("/{type_id}")
def delete_estimation_based_on(type_id: int, db: Session = Depends(get_db)):
    db_type = db.query(EstimationBasedOn).filter(EstimationBasedOn.id == type_id).first()
    if not db_type:
        raise HTTPException(status_code=404, detail="Type not found")
    
    db.delete(db_type)
    db.commit()
    return {"message": "Type deleted successfully"}
