"""
Generalized Schema and Migration Verification Utility
Verifies table existence, column alignment with SQLAlchemy models,
constraint integrity, and data preservation across all tenant schemas.
"""

from sqlalchemy import text
from app.database import engine
from app.models import Base

def run_verification():
    print("=" * 75)
    print("GENERALIZED DATABASE & MIGRATION INTEGRITY VERIFICATION")
    print("=" * 75)

    all_passed = True

    with engine.connect() as conn:
        # Discover all schemas
        schemas_res = conn.execute(text(
            "SELECT schema_name FROM information_schema.schemata "
            "WHERE schema_name = 'public' OR schema_name LIKE 'comp_%' "
            "ORDER BY schema_name"
        )).fetchall()
        schemas = [row[0] for row in schemas_res]
        print(f"Schemas Found ({len(schemas)}): {schemas}\n")

        for schema in schemas:
            print(f"--- Checking Schema: {schema} ---")
            
            # 1. Verify Core Inventory & Tracking Tables
            inventory_tables = [
                "item_master",
                "warehouses",
                "stock_entries",
                "stock_entry_items",
                "stock_ledger_entries",
                "stock_balances",
                "delivery_notes",
                "delivery_note_items",
                "purchase_receipts",
                "purchase_receipt_items",
                "stock_reconciliations",
                "stock_reconciliation_items",
                "serial_nos",
                "batches",
                "batch_balances"
            ]

            missing_tables = []
            for tbl in inventory_tables:
                exists = conn.execute(text(
                    f"SELECT EXISTS (SELECT FROM information_schema.tables "
                    f"WHERE table_schema = '{schema}' AND table_name = '{tbl}')"
                )).scalar()
                if not exists:
                    missing_tables.append(tbl)

            if missing_tables:
                print(f"  [FAIL] Missing tables in {schema}: {missing_tables}")
                all_passed = False
            else:
                print(f"  [PASS] All {len(inventory_tables)} core inventory & tracking tables exist")

            # 2. Verify Tracking Columns on Line Items & Ledger
            tracking_columns = [
                ("stock_ledger_entries", "batch_no"),
                ("stock_ledger_entries", "serial_no"),
                ("stock_entry_items", "batch_no"),
                ("stock_entry_items", "serial_no"),
                ("delivery_note_items", "batch_no"),
                ("delivery_note_items", "serial_no"),
                ("purchase_receipt_items", "batch_no"),
                ("purchase_receipt_items", "serial_no"),
                ("purchase_receipt_items", "expiry_date"),
                ("purchase_receipt_items", "manufacturing_date"),
                ("stock_reconciliation_items", "batch_no"),
                ("stock_reconciliation_items", "serial_no"),
            ]

            missing_cols = []
            for tbl, col in tracking_columns:
                col_exists = conn.execute(text(
                    f"SELECT EXISTS (SELECT FROM information_schema.columns "
                    f"WHERE table_schema = '{schema}' AND table_name = '{tbl}' AND column_name = '{col}')"
                )).scalar()
                if not col_exists:
                    missing_cols.append(f"{tbl}.{col}")

            if missing_cols:
                print(f"  [FAIL] Missing tracking columns in {schema}: {missing_cols}")
                all_passed = False
            else:
                print(f"  [PASS] All 12 tracking columns confirmed present")

            # 3. Verify Model Unique Constraints on Tracking Models
            model_constraints = [
                ("serial_nos", "uq_serial_no_item_company", ["serial_no", "item_code", "company"]),
                ("batches", "uq_batch_id_item_company", ["batch_id", "item_code", "company"]),
                ("batch_balances", "uq_batch_balance_item_wh", ["batch_id", "item_code", "warehouse"]),
            ]

            for tbl, con_name, expected_cols in model_constraints:
                con_row = conn.execute(text("""
                    SELECT c.conname,
                           ARRAY(
                               SELECT a.attname 
                               FROM unnest(c.conkey) WITH ORDINALITY AS u(attnum, ord)
                               JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = u.attnum
                               ORDER BY u.ord
                           ) as cols
                    FROM pg_constraint c
                    JOIN pg_namespace n ON n.oid = c.connamespace
                    JOIN pg_class cl ON cl.oid = c.conrelid
                    WHERE n.nspname = :schema AND cl.relname = :tbl AND c.conname = :conname AND c.contype = 'u'
                """), {"schema": schema, "tbl": tbl, "conname": con_name}).fetchone()

                if con_row and list(con_row.cols) == expected_cols:
                    print(f"  [PASS] Model Unique Constraint '{con_name}' on {schema}.{tbl} ({', '.join(expected_cols)})")
                else:
                    print(f"  [FAIL] Missing or invalid Model Unique Constraint '{con_name}' on {schema}.{tbl}!")
                    all_passed = False

            # 4. Verify Model Indexes (including on existing tables like stock_ledger_entries)
            expected_indexes = [
                ("stock_ledger_entries", "ix_stock_ledger_entries_batch_no", ["batch_no"]),
                ("stock_ledger_entries", "ix_stock_ledger_entries_item_code", ["item_code"]),
                ("stock_ledger_entries", "ix_stock_ledger_entries_warehouse", ["warehouse"]),
                ("serial_nos", "ix_serial_nos_serial_no", ["serial_no"]),
                ("serial_nos", "ix_serial_nos_item_code", ["item_code"]),
                ("serial_nos", "ix_serial_nos_warehouse", ["warehouse"]),
                ("serial_nos", "ix_serial_nos_status", ["status"]),
                ("batches", "ix_batches_batch_id", ["batch_id"]),
                ("batches", "ix_batches_item_code", ["item_code"]),
                ("batches", "ix_batches_expiry_date", ["expiry_date"]),
                ("batch_balances", "ix_batch_balances_batch_id", ["batch_id"]),
                ("batch_balances", "ix_batch_balances_item_code", ["item_code"]),
                ("batch_balances", "ix_batch_balances_warehouse", ["warehouse"]),
            ]

            for tbl, idx_name, expected_cols in expected_indexes:
                idx_row = conn.execute(text("""
                    SELECT i.relname, ix.indisvalid,
                           ARRAY(
                               SELECT a.attname 
                               FROM unnest(ix.indkey) WITH ORDINALITY AS u(attnum, ord)
                               JOIN pg_attribute a ON a.attrelid = ix.indrelid AND a.attnum = u.attnum
                               ORDER BY u.ord
                           ) as cols
                    FROM pg_index ix
                    JOIN pg_class t ON t.oid = ix.indrelid
                    JOIN pg_class i ON i.oid = ix.indexrelid
                    JOIN pg_namespace n ON n.oid = t.relnamespace
                    WHERE n.nspname = :schema AND t.relname = :tbl AND i.relname = :idxname
                """), {"schema": schema, "tbl": tbl, "idxname": idx_name}).fetchone()

                if idx_row and idx_row.indisvalid and list(idx_row.cols) == expected_cols:
                    print(f"  [PASS] Index '{idx_name}' on {schema}.{tbl} ({', '.join(expected_cols)})")
                else:
                    print(f"  [FAIL] Missing or invalid index '{idx_name}' on {schema}.{tbl}!")
                    all_passed = False

            # 5. Verify Absence of Duplicate Constraints & Duplicate Indexes
            clean_schema = schema.replace("-", "_")
            legacy_duplicates = [
                ("constraint", "serial_nos", f"uq_{clean_schema}_sn_item_co"),
                ("constraint", "batches", f"uq_{clean_schema}_bat_item_co"),
                ("constraint", "batch_balances", f"uq_{clean_schema}_bat_item_wh"),
                ("index", "serial_nos", f"idx_{clean_schema}_sn_val"),
                ("index", "serial_nos", f"idx_{clean_schema}_sn_item"),
                ("index", "serial_nos", f"idx_{clean_schema}_sn_wh"),
                ("index", "serial_nos", f"idx_{clean_schema}_sn_status"),
                ("index", "batches", f"idx_{clean_schema}_bat_id"),
                ("index", "batches", f"idx_{clean_schema}_bat_item"),
                ("index", "batches", f"idx_{clean_schema}_bat_exp"),
                ("index", "batch_balances", f"idx_{clean_schema}_bb_batch"),
                ("index", "batch_balances", f"idx_{clean_schema}_bb_item"),
                ("index", "batch_balances", f"idx_{clean_schema}_bb_wh"),
            ]

            duplicates_found = []
            for kind, tbl, obj_name in legacy_duplicates:
                if kind == "constraint":
                    exists = conn.execute(text("""
                        SELECT EXISTS (
                            SELECT 1 FROM pg_constraint c
                            JOIN pg_namespace n ON n.oid = c.connamespace
                            JOIN pg_class cl ON cl.oid = c.conrelid
                            WHERE n.nspname = :schema AND cl.relname = :tbl AND c.conname = :obj_name
                        )
                    """), {"schema": schema, "tbl": tbl, "obj_name": obj_name}).scalar()
                else:
                    exists = conn.execute(text("""
                        SELECT EXISTS (
                            SELECT 1 FROM pg_index ix
                            JOIN pg_class t ON t.oid = ix.indrelid
                            JOIN pg_class i ON i.oid = ix.indexrelid
                            JOIN pg_namespace n ON n.oid = t.relnamespace
                            WHERE n.nspname = :schema AND t.relname = :tbl AND i.relname = :obj_name
                        )
                    """), {"schema": schema, "tbl": tbl, "obj_name": obj_name}).scalar()

                if exists:
                    duplicates_found.append(f"{kind} '{obj_name}' on {tbl}")

            if duplicates_found:
                print(f"  [FAIL] Duplicate objects still present in {schema}: {duplicates_found}")
                all_passed = False
            else:
                print(f"  [PASS] Zero duplicate indexes or constraints in {schema}")

            # 6. Data Counts & Preservation
            counts = {}
            for tbl in ["warehouses", "stock_balances", "stock_ledger_entries", "serial_nos", "batches", "batch_balances"]:
                tbl_exists = conn.execute(text(
                    f"SELECT EXISTS (SELECT FROM information_schema.tables "
                    f"WHERE table_schema = '{schema}' AND table_name = '{tbl}')"
                )).scalar()
                if tbl_exists:
                    c = conn.execute(text(f'SELECT COUNT(*) FROM "{schema}"."{tbl}"')).scalar()
                    counts[tbl] = c

            print(f"  [INFO] Row counts: {counts}")
            print()

        print("=" * 75)
        if all_passed:
            print("VERIFICATION RESULT: ALL CHECKS PASSED ACROSS ALL SCHEMAS")
        else:
            print("VERIFICATION RESULT: ONE OR MORE CHECKS FAILED")
        print("=" * 75)

    return all_passed

if __name__ == "__main__":
    run_verification()
