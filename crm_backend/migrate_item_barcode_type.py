import sys
from app.database import engine
from sqlalchemy import text

def run_migration():
    print("=== Starting Barcode Type Migration for item_master ===")
    results = {"success": [], "skipped": [], "failed": []}
    
    with engine.connect() as conn:
        # 1. Discover all candidate schemas (public + any comp_* tenant schemas)
        schemas_res = conn.execute(text(
            "SELECT schema_name FROM information_schema.schemata "
            "WHERE schema_name = 'public' OR schema_name LIKE 'comp_%' "
            "ORDER BY schema_name"
        )).fetchall()
        candidate_schemas = [r[0] for r in schemas_res]
        print(f"Discovered {len(candidate_schemas)} candidate schemas: {candidate_schemas}")

        for schema in candidate_schemas:
            try:
                # 2. Check if item_master table exists in this schema
                tbl_check = conn.execute(
                    text("SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = :s AND table_name = 'item_master')"),
                    {"s": schema}
                ).scalar()
                
                if not tbl_check:
                    print(f"[-] Schema '{schema}': 'item_master' table does NOT exist. Skipping safely.")
                    results["skipped"].append(schema)
                    continue

                # 3. Check if barcode_type column already exists
                col_check = conn.execute(
                    text("SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = :s AND table_name = 'item_master' AND column_name = 'barcode_type')"),
                    {"s": schema}
                ).scalar()

                if col_check:
                    print(f"[=] Schema '{schema}': 'barcode_type' column already present.")
                    results["success"].append(schema)
                else:
                    print(f"[+] Schema '{schema}': Adding 'barcode_type' column to 'item_master'...")
                    conn.execute(text(f'ALTER TABLE "{schema}"."item_master" ADD COLUMN IF NOT EXISTS "barcode_type" VARCHAR(50) DEFAULT NULL;'))
                    conn.commit()
                    print(f"[OK] Schema '{schema}': Column successfully added.")
                    results["success"].append(schema)

            except Exception as e:
                print(f"[!] Schema '{schema}': Migration failed with error: {e}")
                conn.rollback()
                results["failed"].append((schema, str(e)))

    print("\n=== Migration Summary ===")
    print(f"Successfully processed schemas: {results['success']}")
    print(f"Skipped schemas (no item_master): {results['skipped']}")
    print(f"Failed schemas: {results['failed']}")
    if results["failed"]:
        sys.exit(1)
    print("Migration finished cleanly.")

if __name__ == "__main__":
    run_migration()
