import json
import uuid
import sys
import os

# Add the app directory to sys.path to import models
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from app.database import SessionLocal, engine
from app.models import CountryMaster, State, Base

def seed_data():
    db = SessionLocal()
    try:
        # Create tables if not exists (though they should)
        Base.metadata.create_all(bind=engine)

        print("Loading countries.json...")
        with open('scratch/countries.json', 'r', encoding='utf-8') as f:
            countries_data = json.load(f)

        print("Loading states.json...")
        with open('scratch/states.json', 'r', encoding='utf-8') as f:
            states_data = json.load(f)

        # Clear existing data to avoid conflicts? 
        # Or just skip if exists?
        # The user wants "sync", so let's skip if exists.

        country_id_map = {} # Maps JSON country ID to DB country ID

        print(f"Processing {len(countries_data)} countries...")
        for c in countries_data:
            existing = db.query(CountryMaster).filter(CountryMaster.country_name == c['name']).first()
            if not existing:
                time_zones_str = "\n".join([tz['zoneName'] for tz in c.get('timezones', [])])
                new_country = CountryMaster(
                    country_name=c['name'],
                    date_format="dd-mm-yyyy",
                    time_format="HH:mm:ss",
                    time_zones=time_zones_str,
                    code=c.get('iso2'),
                    phone_code=c.get('phonecode')
                )
                db.add(new_country)
                db.flush() # To get the generated ID
                country_id_map[c['id']] = new_country.id
            else:
                country_id_map[c['id']] = existing.id

        db.commit()
        print("Countries seeded successfully.")

        print(f"Processing {len(states_data)} states...")
        # To speed up, we can process states in chunks
        chunk_size = 1000
        for i in range(0, len(states_data), chunk_size):
            chunk = states_data[i:i + chunk_size]
            for s in chunk:
                # Check if country exists in our map
                db_country_id = country_id_map.get(s['country_id'])
                if db_country_id:
                    # Check if state already exists
                    existing_state = db.query(State).filter(
                        State.state_name == s['name'],
                        State.country_id == db_country_id
                    ).first()
                    
                    if not existing_state:
                        new_state = State(
                            id=str(uuid.uuid4()),
                            state_name=s['name'],
                            country_id=db_country_id
                        )
                        db.add(new_state)
            
            db.commit()
            print(f"Processed {min(i + chunk_size, len(states_data))} states...")

        print("All data seeded successfully!")

    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
