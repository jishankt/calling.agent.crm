from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import ExchangeRate
from app import schemas
from app.api.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter()

@router.post("/api/exchange-rates", response_model=schemas.ExchangeRateResponse)
def create_exchange_rate(
    rate_data: schemas.ExchangeRateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "ExchangeRate", "create")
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
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/api/exchange-rates", response_model=List[schemas.ExchangeRateResponse])
def get_exchange_rates(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "ExchangeRate", "read")
        from sqlalchemy import or_
        query = db.query(ExchangeRate).filter(
            or_(ExchangeRate.source == None, ExchangeRate.source == 'Manual')
        )
        query = filter_query_by_owner(db, current_user, "ExchangeRate", query, ExchangeRate)
        return query.order_by(ExchangeRate.rate_date.desc()).all()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/exchange-rates/{rate_id}", response_model=schemas.ExchangeRateResponse)
def get_exchange_rate_by_id(
    rate_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_rate = db.query(ExchangeRate).filter(ExchangeRate.id == rate_id).first()
    if not db_rate:
        raise HTTPException(status_code=404, detail="Exchange rate not found")
    check_doc_permission(db, current_user, "ExchangeRate", "read", record=db_rate)
    return db_rate

@router.put("/api/exchange-rates/{rate_id}", response_model=schemas.ExchangeRateResponse)
def update_exchange_rate(
    rate_id: int,
    rate_data: schemas.ExchangeRateUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_rate = db.query(ExchangeRate).filter(ExchangeRate.id == rate_id).first()
        if not db_rate:
            raise HTTPException(status_code=404, detail="Exchange rate not found")
        check_doc_permission(db, current_user, "ExchangeRate", "write", record=db_rate)

        update_dict = rate_data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(db_rate, key, value)
            
        db.commit()
        db.refresh(db_rate)
        return db_rate
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/api/exchange-rates/{rate_id}")
def delete_exchange_rate(
    rate_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_rate = db.query(ExchangeRate).filter(ExchangeRate.id == rate_id).first()
        if not db_rate:
            raise HTTPException(status_code=404, detail="Exchange rate not found")
        check_doc_permission(db, current_user, "ExchangeRate", "delete", record=db_rate)

        db.delete(db_rate)
        db.commit()
        return {"message": "Exchange rate deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
