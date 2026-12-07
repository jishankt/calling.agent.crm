from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import ExchangeRate, CurrencyMaster, ForexExchangeRateLog
from app import schemas
from app.api.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
import os
import time
import urllib.request
import json
from datetime import datetime, timezone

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


# =====================================================================
# FOREX LIVE RATE FETCH (10-min cache) & AUDIT LOG ENDPOINTS
# =====================================================================
_FOREX_CACHE: dict = {}
_FOREX_CACHE_TTL = 600  # 10 minutes


def _fetch_live_forex_rate(target_currency: str, base_currency: str = "AED"):
    target = (target_currency or "").strip().upper()
    base = (base_currency or "AED").strip().upper()
    if not target:
        return None, "Target currency is required"
    if target == base:
        return 1.0, None

    cache_key = f"{base}_{target}"
    now = time.time()
    cached = _FOREX_CACHE.get(cache_key)
    if cached and (now - cached["ts"]) < _FOREX_CACHE_TTL:
        return cached["rate"], None

    api_template = os.getenv("FOREX_API_URL", "https://open.er-api.com/v6/latest/{base}")
    url = api_template.replace("{base}", base)
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "KyleCRM/1.0"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        rates = payload.get("rates") or payload.get("conversion_rates") or {}
        if target in rates and rates[target]:
            # Convert so 1 target = X base (or store direct rate)
            # open.er-api returns 1 base = rates[target] target, so 1 target = 1 / rates[target] base
            rate_val = round(1.0 / float(rates[target]), 6)
            _FOREX_CACHE[cache_key] = {"rate": rate_val, "ts": now}
            return rate_val, None
        return None, f"Currency '{target}' not found in Forex API response"
    except Exception as exc:
        return None, f"Forex API unavailable: {exc}"


@router.get("/api/forex/rate")
def get_live_forex_rate(
    currency: str,
    base_currency: str = "AED",
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    target = currency.strip().upper()
    base = (base_currency or "AED").strip().upper()
    rate, err = _fetch_live_forex_rate(target, base)
    now_iso = datetime.now(timezone.utc).isoformat()
    if rate is not None:
        return {
            "currency": target,
            "base_currency": base,
            "rate": rate,
            "source": "Forex API",
            "api_connected": True,
            "last_sync": now_iso,
        }

    # Fallback to CurrencyMaster stored rate
    master = db.query(CurrencyMaster).filter(CurrencyMaster.currency_name.ilike(target)).first()
    master_rate = float(master.exchange_rate) if master and master.exchange_rate is not None else None
    return {
        "currency": target,
        "base_currency": base,
        "rate": master_rate,
        "source": master.rate_source if master and master.rate_source else "Manual",
        "api_connected": False,
        "error": err,
        "last_sync": master.last_rate_sync.isoformat() if master and master.last_rate_sync else None,
    }


@router.post("/api/forex/override", response_model=schemas.ForexExchangeRateLogResponse)
def log_forex_override(
    payload: schemas.ForexOverrideRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    target = payload.currency.strip().upper()
    base = (payload.base_currency or "AED").strip().upper()
    master = db.query(CurrencyMaster).filter(CurrencyMaster.currency_name.ilike(target)).first()
    prev_rate = float(master.exchange_rate) if master and master.exchange_rate is not None else None

    if payload.update_master and master:
        master.exchange_rate = payload.new_rate
        master.rate_source = "Manual"
        master.last_rate_sync = datetime.now(timezone.utc)

    log_entry = ForexExchangeRateLog(
        user_email=current_user.get("email") or "System",
        currency=target,
        base_currency=base,
        previous_rate=prev_rate,
        new_rate=payload.new_rate,
        source_trigger="Voucher Override" if payload.voucher_name or payload.voucher_type else "Currency Master (Manual)",
        voucher_type=payload.voucher_type,
        voucher_name=payload.voucher_name,
        remarks=payload.remarks,
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    return log_entry


@router.get("/api/forex/audit-logs", response_model=List[schemas.ForexExchangeRateLogResponse])
def get_forex_audit_logs(
    currency: str = None,
    source_trigger: str = None,
    limit: int = 200,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    query = db.query(ForexExchangeRateLog)
    if currency:
        query = query.filter(ForexExchangeRateLog.currency.ilike(currency.strip()))
    if source_trigger:
        query = query.filter(ForexExchangeRateLog.source_trigger == source_trigger)
    return query.order_by(ForexExchangeRateLog.timestamp.desc()).limit(limit).all()