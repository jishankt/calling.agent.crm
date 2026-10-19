from app.database import engine
from app.models import Base
import app.meta_models
from app.meta_models.sidebar_config import SidebarConfig
from sqlalchemy import text

def migrate():
    with engine.connect() as conn:
        # Get all schemas starting with 'comp_' plus the 'public' schema
        schemas_res = conn.execute(text(
            "SELECT schema_name FROM information_schema.schemata "
            "WHERE schema_name = 'public' OR schema_name LIKE 'comp_%' "
            "ORDER BY schema_name"
        )).fetchall()
        schemas = [row[0] for row in schemas_res]
        print(f"Found schemas to check ({len(schemas)}): {schemas}")

        for schema in schemas:
            print(f"\n--- Checking schema: {schema} ---")
            clean_schema = schema.replace("-", "_")
            
            # 1. Create any missing tables first
            conn.execute(text(f"SET search_path TO {schema}"))
            connection_with_schema = conn.execution_options(schema_translate_map={None: schema})
            Base.metadata.create_all(bind=connection_with_schema)
            
            # 2. Check each model table for missing columns and missing indexes
            for table_name, table in Base.metadata.tables.items():
                # Check if table exists in this schema
                table_exists = conn.execute(text(
                    f"SELECT EXISTS (SELECT FROM information_schema.tables "
                    f"WHERE table_schema = '{schema}' AND table_name = '{table_name}')"
                )).scalar()
                
                if not table_exists:
                    continue
                
                # Get existing columns in this schema's table
                existing_cols_rows = conn.execute(text(
                    f"SELECT column_name FROM information_schema.columns "
                    f"WHERE table_schema = '{schema}' AND table_name = '{table_name}'"
                )).fetchall()
                existing_cols = {row[0] for row in existing_cols_rows}
                
                # A. Add missing columns
                for col in table.columns:
                    col_name = col.name
                    if col_name not in existing_cols:
                        print(f"  [MISSING COLUMN] '{col_name}' in {schema}.{table_name}")
                        compiled_type = col.type.compile(engine.dialect)
                        alter_query = f'ALTER TABLE "{schema}"."{table_name}" ADD COLUMN IF NOT EXISTS "{col_name}" {compiled_type} NULL'
                        print(f"    Executing: {alter_query}")
                        try:
                            conn.execute(text(alter_query))
                            conn.commit()
                            print(f"    Successfully added column '{col_name}' to {schema}.{table_name}")
                            existing_cols.add(col_name)
                        except Exception as col_err:
                            print(f"    Failed to add column '{col_name}': {col_err}")
                            conn.rollback()

                # B. Schema-aware index inspection and creation
                existing_indexes_res = conn.execute(text("""
                    SELECT 
                        i.relname AS index_name,
                        ix.indisunique AS is_unique,
                        ix.indisvalid AS is_valid,
                        ARRAY(
                            SELECT a.attname 
                            FROM unnest(ix.indkey) WITH ORDINALITY AS u(attnum, ord)
                            JOIN pg_attribute a ON a.attrelid = ix.indrelid AND a.attnum = u.attnum
                            ORDER BY u.ord
                        ) AS column_names
                    FROM pg_index ix
                    JOIN pg_class t ON t.oid = ix.indrelid
                    JOIN pg_class i ON i.oid = ix.indexrelid
                    JOIN pg_namespace n ON n.oid = t.relnamespace
                    WHERE n.nspname = :schema AND t.relname = :table_name
                """), {"schema": schema, "table_name": table_name}).fetchall()

                existing_index_names = {row.index_name for row in existing_indexes_res}
                existing_index_defs = {(tuple(row.column_names), row.is_unique): row.index_name for row in existing_indexes_res}
                existing_col_tuples = {tuple(row.column_names) for row in existing_indexes_res}

                for idx in table.indexes:
                    col_names = tuple(c.name for c in idx.columns)
                    is_unique = bool(idx.unique)
                    
                    # Skip if index already exists by exact name
                    if idx.name in existing_index_names:
                        continue
                    
                    # Skip if an index already exists matching the definition (columns + uniqueness)
                    if (col_names, is_unique) in existing_index_defs:
                        continue
                    
                    # For non-unique indexes, skip if an existing index already covers the exact columns
                    if not is_unique and col_names in existing_col_tuples:
                        continue

                    # Missing index - create safely
                    print(f"  [MISSING INDEX] '{idx.name}' on {schema}.{table_name} ({', '.join(col_names)})")
                    cols_sql = ", ".join(f'"{c}"' for c in col_names)
                    unique_clause = "UNIQUE " if is_unique else ""
                    create_idx_sql = f'CREATE {unique_clause}INDEX IF NOT EXISTS "{idx.name}" ON "{schema}"."{table_name}" ({cols_sql})'
                    print(f"    Executing: {create_idx_sql}")
                    try:
                        conn.execute(text(create_idx_sql))
                        conn.commit()
                        print(f"    Successfully created index '{idx.name}' on {schema}.{table_name}")
                        existing_index_names.add(idx.name)
                        existing_index_defs[(col_names, is_unique)] = idx.name
                        existing_col_tuples.add(col_names)
                    except Exception as idx_err:
                        print(f"    Failed to create index '{idx.name}': {idx_err}")
                        conn.rollback()

            # 3. Safeguarded cleanup of duplicate constraints and indexes from manual Phase 2 migration
            # Duplicate unique constraints
            constraint_pairs = [
                ("serial_nos", f"uq_{clean_schema}_sn_item_co", "uq_serial_no_item_company", ["serial_no", "item_code", "company"]),
                ("batches", f"uq_{clean_schema}_bat_item_co", "uq_batch_id_item_company", ["batch_id", "item_code", "company"]),
                ("batch_balances", f"uq_{clean_schema}_bat_item_wh", "uq_batch_balance_item_wh", ["batch_id", "item_code", "warehouse"]),
            ]

            for tbl, dup_con, repl_con, expected_cols in constraint_pairs:
                dup_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT 1 FROM pg_constraint c
                        JOIN pg_namespace n ON n.oid = c.connamespace
                        JOIN pg_class cl ON cl.oid = c.conrelid
                        WHERE n.nspname = :schema AND cl.relname = :tbl AND c.conname = :conname
                    )
                """), {"schema": schema, "tbl": tbl, "conname": dup_con}).scalar()
                
                if dup_exists:
                    # Verify model-defined replacement exists, is valid unique constraint, and covers expected columns
                    repl_check = conn.execute(text("""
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
                    """), {"schema": schema, "tbl": tbl, "conname": repl_con}).fetchone()
                    
                    # Verify no foreign key dependencies reference this table/constraint
                    fk_deps = conn.execute(text("""
                        SELECT con.conname
                        FROM pg_constraint con
                        JOIN pg_class cl ON cl.oid = con.conrelid
                        JOIN pg_namespace n ON n.oid = cl.relnamespace
                        WHERE con.contype = 'f' AND con.confrelid = (
                            SELECT c.oid FROM pg_class c JOIN pg_namespace ns ON ns.oid = c.relnamespace
                            WHERE ns.nspname = :schema AND c.relname = :tbl
                        )
                    """), {"schema": schema, "tbl": tbl}).fetchall()
                    
                    if repl_check and list(repl_check.cols) == expected_cols and len(fk_deps) == 0:
                        print(f"  [CLEANUP CONSTRAINT] Dropping duplicate '{dup_con}' on {schema}.{tbl} (verified replaced by '{repl_con}')")
                        try:
                            conn.execute(text(f'ALTER TABLE "{schema}"."{tbl}" DROP CONSTRAINT IF EXISTS "{dup_con}"'))
                            conn.commit()
                        except Exception as drop_err:
                            print(f"    Failed to drop duplicate constraint '{dup_con}': {drop_err}")
                            conn.rollback()

            # Duplicate non-unique indexes
            index_pairs = [
                ("serial_nos", f"idx_{clean_schema}_sn_val", "ix_serial_nos_serial_no", ["serial_no"]),
                ("serial_nos", f"idx_{clean_schema}_sn_item", "ix_serial_nos_item_code", ["item_code"]),
                ("serial_nos", f"idx_{clean_schema}_sn_wh", "ix_serial_nos_warehouse", ["warehouse"]),
                ("serial_nos", f"idx_{clean_schema}_sn_status", "ix_serial_nos_status", ["status"]),
                ("batches", f"idx_{clean_schema}_bat_id", "ix_batches_batch_id", ["batch_id"]),
                ("batches", f"idx_{clean_schema}_bat_item", "ix_batches_item_code", ["item_code"]),
                ("batches", f"idx_{clean_schema}_bat_exp", "ix_batches_expiry_date", ["expiry_date"]),
                ("batch_balances", f"idx_{clean_schema}_bb_batch", "ix_batch_balances_batch_id", ["batch_id"]),
                ("batch_balances", f"idx_{clean_schema}_bb_item", "ix_batch_balances_item_code", ["item_code"]),
                ("batch_balances", f"idx_{clean_schema}_bb_wh", "ix_batch_balances_warehouse", ["warehouse"]),
            ]

            for tbl, dup_idx, repl_idx, expected_cols in index_pairs:
                dup_exists = conn.execute(text("""
                    SELECT EXISTS (
                        SELECT 1 FROM pg_index ix
                        JOIN pg_class t ON t.oid = ix.indrelid
                        JOIN pg_class i ON i.oid = ix.indexrelid
                        JOIN pg_namespace n ON n.oid = t.relnamespace
                        WHERE n.nspname = :schema AND t.relname = :tbl AND i.relname = :idxname
                    )
                """), {"schema": schema, "tbl": tbl, "idxname": dup_idx}).scalar()
                
                if dup_exists:
                    repl_check = conn.execute(text("""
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
                    """), {"schema": schema, "tbl": tbl, "idxname": repl_idx}).fetchone()
                    
                    if repl_check and repl_check.indisvalid and list(repl_check.cols) == expected_cols:
                        print(f"  [CLEANUP INDEX] Dropping duplicate '{dup_idx}' on {schema}.{tbl} (verified covered by '{repl_idx}')")
                        try:
                            conn.execute(text(f'DROP INDEX IF EXISTS "{schema}"."{dup_idx}"'))
                            conn.commit()
                        except Exception as drop_err:
                            print(f"    Failed to drop duplicate index '{dup_idx}': {drop_err}")
                            conn.rollback()

            # 4. Ensure stock_ledger_entries.is_cancelled has DEFAULT false, backfilled, and NOT NULL
            sle_exists = conn.execute(text(
                f"SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = '{schema}' AND table_name = 'stock_ledger_entries')"
            )).scalar()
            if sle_exists:
                try:
                    conn.execute(text(f'UPDATE "{schema}"."stock_ledger_entries" SET is_cancelled = false WHERE is_cancelled IS NULL'))
                    conn.execute(text(f'ALTER TABLE "{schema}"."stock_ledger_entries" ALTER COLUMN is_cancelled SET DEFAULT false'))
                    conn.execute(text(f'ALTER TABLE "{schema}"."stock_ledger_entries" ALTER COLUMN is_cancelled SET NOT NULL'))
                    conn.commit()
                except Exception as sle_err:
                    conn.rollback()
                    print(f"  [ERROR] Failed to enforce is_cancelled schema consistency on {schema}.stock_ledger_entries: {sle_err}")
                    raise sle_err


if __name__ == "__main__":
    migrate()
