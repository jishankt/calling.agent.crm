from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import ExchangeRate
from app import schemas
from app.api.auth import get_current_user

router = APIRouter()

@router.post("/api/exchange-rates", response_model=schemas.ExchangeRateResponse)
def create_exchange_rate(
    rate_data: schemas.ExchangeRateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Check if a rate already exists for this pair and date
    existing = db.query(ExchangeRate).filter(
        ExchangeRate.from_currency == rate_data.from_currency,
        ExchangeRate.to_currency == rate_data.to_currency,
        ExchangeRate.rate_date == rate_data.rate_date
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"An exchange rate for {rate_data.from_currency} to {rate_data.to_currency} on {rate_data.rate_date} already exists."
        )

    new_rate = ExchangeRate(**rate_data.model_dump())
    db.add(new_rate)
    db.commit()
    db.refresh(new_rate)
    return new_rate

@router.get("/api/exchange-rates", response_model=List[schemas.ExchangeRateResponse])
def get_exchange_rates(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from sqlalchemy import or_
    return db.query(ExchangeRate).filter(
        or_(ExchangeRate.source == None, ExchangeRate.source == 'Manual')
    ).order_by(ExchangeRate.rate_date.desc()).all()
@router.get("/api/exchange-rates/{rate_id}", response_model=schemas.ExchangeRateResponse)
def get_exchange_rate_by_id(
    rate_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_rate = db.query(ExchangeRate).filter(ExchangeRate.id == rate_id).first()
    if not db_rate:
        raise HTTPException(status_code=404, detail="Exchange rate not found")
    return db_rate
@router.put("/api/exchange-rates/{rate_id}", response_model=schemas.ExchangeRateResponse)
def update_exchange_rate(
    rate_id: int,
    rate_data: schemas.ExchangeRateUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_rate = db.query(ExchangeRate).filter(ExchangeRate.id == rate_id).first()
    if not db_rate:
        raise HTTPException(status_code=404, detail="Exchange rate not found")

    update_dict = rate_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(db_rate, key, value)
        
    db.commit()
    db.refresh(db_rate)
    return db_rate

@router.delete("/api/exchange-rates/{rate_id}")
def delete_exchange_rate(
    rate_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_rate = db.query(ExchangeRate).filter(ExchangeRate.id == rate_id).first()
    if not db_rate:
        raise HTTPException(status_code=404, detail="Exchange rate not found")

    db.delete(db_rate)
    db.commit()
    return {"message": "Exchange rate deleted successfully"}
