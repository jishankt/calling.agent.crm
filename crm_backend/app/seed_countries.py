from sqlalchemy.orm import Session
from sqlalchemy import text

def seed_countries(db: Session):
    countries = [
        {"country_name": "United States", "code": "US"},
        {"country_name": "India", "code": "IN"},
        {"country_name": "United Kingdom", "code": "UK"},
        {"country_name": "Canada", "code": "CA"},
        {"country_name": "Australia", "code": "AU"},
        {"country_name": "Singapore", "code": "SG"},
        {"country_name": "United Arab Emirates", "code": "AE"},
        {"country_name": "Germany", "code": "DE"}
    ]
    
    for country in countries:
        exists = db.execute(
            text("SELECT 1 FROM country_master WHERE country_name = :name"),
            {"name": country["country_name"]}
        ).fetchone()
        
        if not exists:
            db.execute(
                text("INSERT INTO country_master (country_name, code) VALUES (:name, :code)"),
                {"name": country["country_name"], "code": country["code"]}
            )
            print(f"[OK] Seeded country {country['country_name']}")
    db.commit()
