from app.database import engine
from sqlalchemy import text

def run():
    with engine.connect() as conn:
        schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' OR schema_name = 'public'")).fetchall()
        for s in schemas:
            schema_name = s[0]
            try:
                conn.execute(text(f'ALTER TABLE "{schema_name}".custom_fields ADD COLUMN IF NOT EXISTS company_id INTEGER;'))
                conn.execute(text(f'ALTER TABLE "{schema_name}".form_layouts ADD COLUMN IF NOT EXISTS company_id INTEGER;'))
            except Exception as e:
                print(f"Error on {schema_name}:", e)
        conn.commit()
        print(f"Successfully migrated {len(schemas)} schemas.")

if __name__ == '__main__':
    run()
