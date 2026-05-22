from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    print("=== COMPANIES ===")
    res = conn.execute(text("SELECT id, company_name, abbr, country FROM public.companies"))
    for row in res:
        print(f"ID: {row[0]}, Name: {row[1]}, Abbr: {row[2]}, Country: {row[3]}")
