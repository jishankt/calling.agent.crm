from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models

def seed_currencies(db: Session):
    currencies = [
        {"currency_name": "USD", "symbol": "$", "fraction": "Cent"},
        {"currency_name": "EUR", "symbol": "€", "fraction": "Cent"},
        {"currency_name": "INR", "symbol": "₹", "fraction": "Paisa"},
        {"currency_name": "GBP", "symbol": "£", "fraction": "Penny"},
        {"currency_name": "AUD", "symbol": "A$", "fraction": "Cent"},
        {"currency_name": "CAD", "symbol": "C$", "fraction": "Cent"},
        {"currency_name": "SGD", "symbol": "S$", "fraction": "Cent"},
        {"currency_name": "AED", "symbol": "د.إ", "fraction": "Fils"}
    ]
    
    for currency in currencies:
        exists = db.execute(
            text("SELECT 1 FROM currency_master WHERE currency_name = :name"),
            {"name": currency["currency_name"]}
        ).fetchone()
        
        if not exists:
            db.execute(
                text("INSERT INTO currency_master (currency_name, symbol, fraction) VALUES (:name, :symbol, :fraction)"),
                {"name": currency["currency_name"], "symbol": currency["symbol"], "fraction": currency["fraction"]}
            )
            print(f"[OK] Seeded currency {currency['currency_name']}")
    db.commit()
