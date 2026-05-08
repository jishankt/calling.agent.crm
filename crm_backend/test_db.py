import re
from sqlalchemy import create_engine, text
from app.database import SQLALCHEMY_DATABASE_URL, Base

def test():
    company_name = "Fujitsu Test"
    cleaned = re.sub(r'[^a-zA-Z0-9_]', '_', company_name.lower())
    cleaned = re.sub(r'_+', '_', cleaned).strip('_')
    db_name = f"kylecrm_{cleaned}"
    
    print(f"Testing DB creation for: {db_name}")
    system_url = SQLALCHEMY_DATABASE_URL.rsplit('/', 1)[0] + "/postgres"
    print(f"System URL: {system_url}")
    
    try:
        engine_master = create_engine(system_url, isolation_level="AUTOCOMMIT")
        with engine_master.connect() as conn:
            exists = conn.execute(text(f"SELECT 1 FROM pg_database WHERE datname='{db_name}'")).fetchone()
            if not exists:
                conn.execute(text(f"CREATE DATABASE {db_name}"))
                print(f"Database created: {db_name}")
            else:
                print(f"Database already exists: {db_name}")
                
        tenant_url = SQLALCHEMY_DATABASE_URL.rsplit('/', 1)[0] + f"/{db_name}"
        print(f"Tenant URL: {tenant_url}")
        engine_tenant = create_engine(tenant_url)
        Base.metadata.create_all(bind=engine_tenant)
        print("Schema migrations successful!")
    except Exception as e:
        print(f"Error during test: {e}")

if __name__ == "__main__":
    test()
