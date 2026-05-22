from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as conn:
    print("=== USERS IN PUBLIC SCHEMA ===")
    res = conn.execute(text("SELECT id, email, company_name, role FROM public.users")).all()
    for row in res:
        print(f"ID: {row[0]} | Email: {row[1]} | Company: {row[2]} | Role: {row[3]}")
