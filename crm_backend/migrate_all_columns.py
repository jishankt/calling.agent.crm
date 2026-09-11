from app.database import engine
from app.models import Base
from sqlalchemy import text

def migrate():
    with engine.connect() as conn:
        # Get all schemas starting with 'comp_' plus the 'public' schema
        schemas_res = conn.execute(text(
            "SELECT schema_name FROM information_schema.schemata "
            "WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"
        )).fetchall()
        schemas = [row[0] for row in schemas_res]
        print(f"Found schemas to check: {schemas}")

        for schema in schemas:
            print(f"\n--- Checking schema: {schema} ---")
            
            # Create any missing tables first
            conn.execute(text(f"SET search_path TO {schema}"))
            Base.metadata.create_all(bind=conn)
            
            for table_name, table in Base.metadata.tables.items():
                # Check if table exists in this schema
                table_exists = conn.execute(text(
                    f"SELECT EXISTS (SELECT FROM information_schema.tables "
                    f"WHERE table_schema = '{schema}' AND table_name = '{table_name}')"
                )).scalar()
                
                if not table_exists:
                    continue
                
                print(f"Checking table: {schema}.{table_name}")
                # Get existing columns in this schema's table
                existing_cols_rows = conn.execute(text(
                    f"SELECT column_name FROM information_schema.columns "
                    f"WHERE table_schema = '{schema}' AND table_name = '{table_name}'"
                )).fetchall()
                existing_cols = {row[0] for row in existing_cols_rows}
                
                # Compare with model columns
                for col in table.columns:
                    col_name = col.name
                    if col_name not in existing_cols:
                        print(f"  [MISSING] Column '{col_name}' in {schema}.{table_name}")
                        compiled_type = col.type.compile(engine.dialect)
                        alter_query = f'ALTER TABLE "{schema}"."{table_name}" ADD COLUMN "{col_name}" {compiled_type} NULL'
                        print(f"    Executing: {alter_query}")
                        try:
                            conn.execute(text(alter_query))
                            conn.commit()
                            print(f"    Successfully added column '{col_name}' to {schema}.{table_name}")
                        except Exception as col_err:
                            print(f"    Failed to add column '{col_name}': {col_err}")
                            conn.rollback()

if __name__ == "__main__":
    migrate()
