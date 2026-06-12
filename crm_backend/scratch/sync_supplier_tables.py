from sqlalchemy import text
from app.database import engine, SessionLocal
from app import models
import traceback

def sync_tables():
    db = SessionLocal()
    try:
        # Get all comp_ schemas + public
        schemas_res = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' OR schema_name = 'public'")).all()
        
        for row in schemas_res:
            schema_name = row[0]
            print(f"Syncing supplier tables for schema: {schema_name}")
            
            with engine.connect() as conn:
                conn.execute(text(f"SET search_path TO {schema_name}"))
                models.Base.metadata.create_all(bind=conn)
                conn.commit()
            
            # Check if supplier_owner column exists in suppliers
            table_exists = db.execute(
                text("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = :schema AND table_name = 'suppliers')"),
                {"schema": schema_name}
            ).scalar()
            
            if table_exists:
                column_exists = db.execute(
                    text("SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_schema = :schema AND table_name = 'suppliers' AND column_name = 'supplier_owner')"),
                    {"schema": schema_name}
                ).scalar()
                
                if not column_exists:
                    print(f"  -> Adding supplier_owner to {schema_name}.suppliers")
                    db.execute(text(f"ALTER TABLE {schema_name}.suppliers ADD COLUMN supplier_owner VARCHAR(255)"))
                    db.execute(text(f"CREATE INDEX ix_{schema_name}_suppliers_supplier_owner ON {schema_name}.suppliers (supplier_owner)"))
                    db.commit()
                else:
                    print(f"  -> supplier_owner already exists in {schema_name}.suppliers")
            
            print(f"  -> Complete for {schema_name}")
            
    except Exception as e:
        print(f"Error: {e}")
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    sync_tables()
