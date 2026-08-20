import sys
sys.path.append('.')
from app.database import SessionLocal, engine
from app.models import Account, Company
from app.services.coa_seeder import create_default_coa
from sqlalchemy import text

with engine.connect() as conn:
    schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name NOT IN ('information_schema', 'pg_catalog') AND schema_name NOT LIKE 'pg_toast%'")).fetchall()

for (schema,) in schemas:
    try:
        db = SessionLocal()
        db.execute(text(f'SET search_path TO "{schema}"'))
        companies = db.query(Company).all()
        for company in companies:
            print(f'Attempting to update COA for company {company.company_name} in schema {schema}')
            try:
                # Delete all existing accounts for this company to start fresh.
                # If there are already transactions tied to these accounts, this delete will fail safely
                # (due to database foreign key constraints) and it will skip to the except block.
                db.query(Account).filter(Account.company == company.id).delete(synchronize_session=False)
                db.flush()
                
                # Seed the new fully-nested structure (Assets, Liabilities, Equity, Income, Expenses)
                create_default_coa(company.id, company.company_name, company.abbr, db)
                db.commit()
                print(f'SUCCESS: Updated COA for {company.company_name}')
            except Exception as e:
                db.rollback()
                print(f'SKIPPED {company.company_name} (Likely already in use with active transactions): {e}')
                
    except Exception as e:
        print(f"Error accessing schema {schema}: {e}")
    finally:
        db.close()
        
print('Done!')
