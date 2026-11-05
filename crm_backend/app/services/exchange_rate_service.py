import httpx
from datetime import date
from sqlalchemy.orm import Session
from app.models import ExchangeRate, Integration

async def get_exchange_rate(db: Session, from_currency: str, to_currency: str, company_id: str = None):
    # Clean up currency codes (extract first 3 letters / uppercase)
    from_currency = from_currency.strip()[:3].upper() if from_currency else ""
    to_currency = to_currency.strip()[:3].upper() if to_currency else ""
    today = date.today()

    if from_currency == to_currency:
        return {
            "from_currency": from_currency,
            "to_currency": to_currency,
            "rate": 1.0,
            "rate_date": today.isoformat(),
            "source": "System Default"
        }

    from sqlalchemy import or_

    # 1. Check for custom / manual exchange rate first (regardless of live API integration)
    manual_rate = db.query(ExchangeRate).filter(
        ExchangeRate.from_currency.like(f"{from_currency}%"),
        ExchangeRate.to_currency.like(f"{to_currency}%"),
        or_(ExchangeRate.source == None, ExchangeRate.source == "Manual")
    ).order_by(ExchangeRate.rate_date.desc()).first()

    if manual_rate:
        return {
            "from_currency": manual_rate.from_currency,
            "to_currency": manual_rate.to_currency,
            "rate": f"{manual_rate.rate:.8f}",
            "rate_date": manual_rate.rate_date.isoformat(),
            "source": manual_rate.source or "Manual"
        }

    # 1.5 Check Reverse DB cache for manual rate
    reverse_manual_rate = db.query(ExchangeRate).filter(
        ExchangeRate.from_currency.like(f"{to_currency}%"),
        ExchangeRate.to_currency.like(f"{from_currency}%"),
        or_(ExchangeRate.source == None, ExchangeRate.source == "Manual")
    ).order_by(ExchangeRate.rate_date.desc()).first()
    
    if reverse_manual_rate and reverse_manual_rate.rate != 0:
        return {
            "from_currency": from_currency,
            "to_currency": to_currency,
            "rate": f"{(1.0 / reverse_manual_rate.rate):.8f}",
            "rate_date": reverse_manual_rate.rate_date.isoformat(),
            "source": reverse_manual_rate.source or "Manual"
        }

    # 2. Check for today's API cached rate
    api_cached_rate = db.query(ExchangeRate).filter(
        ExchangeRate.from_currency.like(f"{from_currency}%"),
        ExchangeRate.to_currency.like(f"{to_currency}%"),
        ExchangeRate.rate_date == today
    ).first()

    if api_cached_rate:
        return {
            "from_currency": api_cached_rate.from_currency,
            "to_currency": api_cached_rate.to_currency,
            "rate": f"{api_cached_rate.rate:.8f}",
            "rate_date": api_cached_rate.rate_date.isoformat(),
            "source": api_cached_rate.source
        }

    # 3. If no manual or cached rate exists, attempt to use Live Exchange Rate API
    query = db.query(Integration).filter(Integration.integration_name == "Exchange Rate API", Integration.is_active == True)
    if company_id:
        query = query.filter(Integration.company_id == company_id)
    integration = query.first()
    
    api_key = integration.api_key if integration else None

    if not api_key:
        raise Exception(f"No custom exchange rate found for {from_currency} to {to_currency}, and Exchange Rate API Key is not configured in Integrations.")

    # 4. If API key exists, call API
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

        # 5. Save API rate to DB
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
            "rate": f"{new_rate.rate:.8f}",
            "rate_date": new_rate.rate_date.isoformat(),
            "source": new_rate.source
        }
