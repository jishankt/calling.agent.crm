import httpx
from datetime import date
from sqlalchemy.orm import Session
from app.models import ExchangeRate, SystemSettings

async def get_exchange_rate(db: Session, from_currency: str, to_currency: str):
    settings = db.query(SystemSettings).first()
    api_key = settings.exchange_rate_api_key if settings else None

    if not api_key:
        raise Exception("Exchange Rate API Key is not configured in System Settings.")

    from_currency = from_currency.upper()
    to_currency = to_currency.upper()
    today = date.today()

    if from_currency == to_currency:
        return {
            "from_currency": from_currency,
            "to_currency": to_currency,
            "rate": 1.0,
            "rate_date": today.isoformat(),
            "source": "System Default"
        }

    # 1. Check DB cache
    cached_rate = db.query(ExchangeRate).filter(
        ExchangeRate.from_currency.like(f"{from_currency}%"),
        ExchangeRate.to_currency.like(f"{to_currency}%"),
        ExchangeRate.rate_date == today
    ).first()

    if cached_rate:
        return {
            "from_currency": from_currency,
            "to_currency": to_currency,
            "rate": cached_rate.rate,
            "rate_date": cached_rate.rate_date.isoformat(),
            "source": cached_rate.source
        }

    # 1.5 Check Reverse DB cache for latest rate
    reverse_cached_rate = db.query(ExchangeRate).filter(
        ExchangeRate.from_currency.like(f"{to_currency}%"),
        ExchangeRate.to_currency.like(f"{from_currency}%")
    ).order_by(ExchangeRate.rate_date.desc()).first()

    # 2. If not in DB, call API
    url = f"https://v6.exchangerate-api.com/v6/{api_key}/latest/{from_currency}"

    async with httpx.AsyncClient() as client:
        response = await client.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()

        if data.get("result") != "success":
            raise Exception(data.get("error-type", "Exchange rate API error"))

        rate = data.get("conversion_rates", {}).get(to_currency)
        if rate is None:
            raise Exception(f"Currency {to_currency} not found")
            
        rate_date_str = data.get("time_last_update_utc", today.isoformat())

        # 3. Save to DB
        new_rate = ExchangeRate(
            from_currency=from_currency,
            to_currency=to_currency,
            rate=float(rate),
            rate_date=today,
            source="ExchangeRate-API"
        )
        db.add(new_rate)
        db.commit()
        db.refresh(new_rate)

        return {
            "from_currency": new_rate.from_currency,
            "to_currency": new_rate.to_currency,
            "rate": new_rate.rate,
            "rate_date": new_rate.rate_date.isoformat(),
            "source": new_rate.source
        }
