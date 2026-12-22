from contextvars import ContextVar
from sqlalchemy import create_engine, text, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from databases import Database
from fastapi import Request
from jose import jwt
import os
import re
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

import time

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/KyleCrm")
database = Database(SQLALCHEMY_DATABASE_URL)

SECRET_KEY = "your-secret-key-keep-it-hidden"
ALGORITHM = "HS256"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    pool_size=20, 
    max_overflow=40,
    pool_pre_ping=True,
    pool_recycle=300
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, expire_on_commit=False, bind=engine)

_KNOWN_SCHEMAS = set()
_LAST_SCHEMA_REFRESH = 0.0
_USER_SCHEMA_CACHE = {}

def get_known_schemas(db=None) -> set:
    global _KNOWN_SCHEMAS, _LAST_SCHEMA_REFRESH
    now = time.time()
    if _KNOWN_SCHEMAS and (now - _LAST_SCHEMA_REFRESH < 60.0):
        return _KNOWN_SCHEMAS
    try:
        should_close = False
        if db is None:
            db = SessionLocal()
            should_close = True
        res = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' OR schema_name = 'public'")).fetchall()
        _KNOWN_SCHEMAS = {row[0] for row in res}
        _LAST_SCHEMA_REFRESH = now
        if should_close:
            db.close()
    except Exception:
        pass
    return _KNOWN_SCHEMAS

def invalidate_schema_cache():
    global _KNOWN_SCHEMAS, _LAST_SCHEMA_REFRESH, _USER_SCHEMA_CACHE
    _KNOWN_SCHEMAS = set()
    _LAST_SCHEMA_REFRESH = 0.0
    _USER_SCHEMA_CACHE.clear()

@event.listens_for(SessionLocal, "after_begin")
def set_search_path(session, transaction, connection):
    schema = getattr(session, "active_schema", "public") or "public"
    connection.execute(text(f'SET search_path TO "{schema}", public'))

Base = declarative_base()

def create_all_tables_in_all_schemas():
    from app import models
    with engine.begin() as conn:
        res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"))
        schema_names = [row[0] for row in res.fetchall()]
        for schema in schema_names:
            # SET search_path is not enough for SQLAlchemy's create_all to know the schema
            conn.execute(text(f"SET search_path TO {schema}"))
            
            # We must use schema_translate_map so MetaData knows to create tables in 'schema'
            # (Assuming Base models have no explicit schema defined, so they map to None)
            connection_with_schema = conn.execution_options(schema_translate_map={None: schema})
            models.Base.metadata.create_all(bind=connection_with_schema)
            
            # Ensure Google OAuth columns exist in users table safely
            alter_queries = [
                "ALTER TABLE payment_entries ADD COLUMN IF NOT EXISTS custom_fields JSONB DEFAULT '{}'::jsonb",
                "ALTER TABLE cost_centers_new ADD COLUMN IF NOT EXISTS custom_fields JSONB DEFAULT '{}'::jsonb",
                f'ALTER TABLE "{schema}".addresses ADD COLUMN IF NOT EXISTS custom_fields JSON DEFAULT \'{{}}\'',
                f'ALTER TABLE "{schema}".mode_of_payment ADD COLUMN IF NOT EXISTS custom_fields JSON DEFAULT \'{{}}\'',
                f'ALTER TABLE "{schema}".campaigns ADD COLUMN IF NOT EXISTS custom_fields JSON DEFAULT \'{{}}\'',
                f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS custom_fields JSON DEFAULT \'{{}}\'',
                f'ALTER TABLE "{schema}".custom_fields ADD COLUMN IF NOT EXISTS company_id VARCHAR(100)',
                f'ALTER TABLE "{schema}".property_setters ADD COLUMN IF NOT EXISTS company_id VARCHAR(100)',
                f'ALTER TABLE "{schema}".form_layouts ADD COLUMN IF NOT EXISTS company_id VARCHAR(100)',
                f'ALTER TABLE "{schema}".custom_fields ALTER COLUMN company_id TYPE VARCHAR(100) USING company_id::text',
                f'ALTER TABLE "{schema}".property_setters ALTER COLUMN company_id TYPE VARCHAR(100) USING company_id::text',
                f'ALTER TABLE "{schema}".form_layouts ALTER COLUMN company_id TYPE VARCHAR(100) USING company_id::text',
                f'CREATE INDEX IF NOT EXISTS idx_custom_fields_company_id ON "{schema}".custom_fields (company_id)',
                f'CREATE INDEX IF NOT EXISTS idx_property_setters_company_id ON "{schema}".property_setters (company_id)',
                f'CREATE INDEX IF NOT EXISTS idx_form_layouts_company_id ON "{schema}".form_layouts (company_id)',
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub VARCHAR",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS gcal_email VARCHAR",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_refresh_token TEXT",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_access_token TEXT",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS google_token_expiry TIMESTAMP WITH TIME ZONE",
                "ALTER TABLE purchase_receipt_items ADD COLUMN IF NOT EXISTS warehouse VARCHAR",
                "ALTER TABLE purchase_receipt_items ADD COLUMN IF NOT EXISTS batch_no VARCHAR(140)",
                "ALTER TABLE purchase_receipt_items ADD COLUMN IF NOT EXISTS serial_no TEXT",
                "ALTER TABLE purchase_receipt_items ADD COLUMN IF NOT EXISTS expiry_date DATE",
                "ALTER TABLE purchase_receipt_items ADD COLUMN IF NOT EXISTS manufacturing_date DATE",
                f'ALTER TABLE "{schema}".purchase_receipt_items ADD COLUMN IF NOT EXISTS warehouse VARCHAR',
                f'ALTER TABLE "{schema}".purchase_receipt_items ADD COLUMN IF NOT EXISTS batch_no VARCHAR(140)',
                f'ALTER TABLE "{schema}".purchase_receipt_items ADD COLUMN IF NOT EXISTS serial_no TEXT',
                f'ALTER TABLE "{schema}".purchase_receipt_items ADD COLUMN IF NOT EXISTS expiry_date DATE',
                f'ALTER TABLE "{schema}".purchase_receipt_items ADD COLUMN IF NOT EXISTS manufacturing_date DATE',
                f'ALTER TABLE "{schema}".sales_orders ADD COLUMN IF NOT EXISTS customer_address VARCHAR',
                "ALTER TABLE sales_orders ADD COLUMN IF NOT EXISTS customer_address VARCHAR",
                f'ALTER TABLE "{schema}".purchase_receipts ADD COLUMN IF NOT EXISTS rejected_warehouse VARCHAR',
                "ALTER TABLE purchase_receipts ADD COLUMN IF NOT EXISTS rejected_warehouse VARCHAR",
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS batch_no VARCHAR(140)',
                f'ALTER TABLE "{schema}".batches ADD COLUMN IF NOT EXISTS stock_uom VARCHAR(100)',
                f'ALTER TABLE "{schema}".batches ADD COLUMN IF NOT EXISTS use_batchwise_valuation BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".batches ADD COLUMN IF NOT EXISTS reference_doctype VARCHAR(100)',
                f'ALTER TABLE "{schema}".batches ADD COLUMN IF NOT EXISTS reference_name VARCHAR(140)',
                f'ALTER TABLE "{schema}".batches ADD COLUMN IF NOT EXISTS produced_qty NUMERIC(15, 4) DEFAULT 0.0',
                "ALTER TABLE batches ADD COLUMN IF NOT EXISTS stock_uom VARCHAR(100)",
                "ALTER TABLE batches ADD COLUMN IF NOT EXISTS use_batchwise_valuation BOOLEAN DEFAULT FALSE",
                "ALTER TABLE batches ADD COLUMN IF NOT EXISTS reference_doctype VARCHAR(100)",
                "ALTER TABLE batches ADD COLUMN IF NOT EXISTS reference_name VARCHAR(140)",
                "ALTER TABLE batches ADD COLUMN IF NOT EXISTS produced_qty NUMERIC(15, 4) DEFAULT 0.0",
                f'ALTER TABLE "{schema}".projects ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()',
                f'ALTER TABLE "{schema}".market_segments ADD COLUMN IF NOT EXISTS project VARCHAR(255)',
                f'ALTER TABLE "{schema}".quotations ADD COLUMN IF NOT EXISTS market_segment VARCHAR(100)',
                "ALTER TABLE market_segments ADD COLUMN IF NOT EXISTS project VARCHAR(255)",
                "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS market_segment VARCHAR(100)",
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS serial_no TEXT',
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS company VARCHAR',
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS project VARCHAR',
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS is_cancelled BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS incoming_rate NUMERIC(15, 4) DEFAULT 0.0',
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS stock_value NUMERIC(15, 2) DEFAULT 0.0',
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS stock_value_difference NUMERIC(15, 2) DEFAULT 0.0',
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS posting_time VARCHAR',
                f'ALTER TABLE "{schema}".stock_ledger_entries ADD COLUMN IF NOT EXISTS created_by VARCHAR',
                f'ALTER TABLE "{schema}".stock_balances ADD COLUMN IF NOT EXISTS company VARCHAR',
                "ALTER TABLE stock_ledger_entries ADD COLUMN IF NOT EXISTS batch_no VARCHAR(140)",
                "ALTER TABLE stock_ledger_entries ADD COLUMN IF NOT EXISTS serial_no TEXT",
                "ALTER TABLE stock_ledger_entries ADD COLUMN IF NOT EXISTS company VARCHAR",
                "ALTER TABLE stock_ledger_entries ADD COLUMN IF NOT EXISTS project VARCHAR",
                "ALTER TABLE stock_ledger_entries ADD COLUMN IF NOT EXISTS is_cancelled BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_balances ADD COLUMN IF NOT EXISTS company VARCHAR",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS item_naming_by VARCHAR DEFAULT 'Item Code'",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS default_warehouse VARCHAR",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS default_item_group VARCHAR",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS default_valuation_method VARCHAR DEFAULT 'FIFO'",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS sample_retention_warehouse VARCHAR",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS auto_insert_price_list_rate_if_missing BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS update_existing_price_list_rate BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS update_price_list_based_on VARCHAR DEFAULT 'Price List Rate'",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS default_stock_uom VARCHAR DEFAULT 'Nos'",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS allow_edit_stock_uom_qty_for_sales BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS allow_edit_stock_uom_qty_for_purchase BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS allow_edit_stock_uom_qty_for_stock_entry BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS allow_uom_with_conversion_rate_defined BOOLEAN DEFAULT TRUE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS enable_stock_reservation BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS auto_reserve_stock BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS allow_partial_reservation BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS auto_reserve_stock_on_purchase BOOLEAN DEFAULT FALSE",
                "ALTER TABLE stock_settings ADD COLUMN IF NOT EXISTS auto_reserve_serial_batch BOOLEAN DEFAULT FALSE",
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS allow_material_transfer_from_purchase_receipt_to_purchase_invoice BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS allow_material_transfer_from_delivery_note_to_sales_invoice BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS enable_stock_reservation BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS auto_reserve_stock BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS allow_partial_reservation BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS auto_reserve_stock_on_purchase BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS auto_reserve_serial_batch BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS stock_reservation_validity_based_on VARCHAR DEFAULT \'Days\'',
                f'ALTER TABLE "{schema}".stock_settings ADD COLUMN IF NOT EXISTS stock_reservation_validity_duration INTEGER DEFAULT 7',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS design_json JSON',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS custom_css TEXT',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS header_html TEXT',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS footer_html TEXT',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS page_size VARCHAR(20) DEFAULT \'A4\'',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS orientation VARCHAR(20) DEFAULT \'portrait\'',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS margin_top DOUBLE PRECISION DEFAULT 10.0',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS margin_bottom DOUBLE PRECISION DEFAULT 10.0',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS margin_left DOUBLE PRECISION DEFAULT 10.0',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS margin_right DOUBLE PRECISION DEFAULT 10.0',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS google_font VARCHAR(100)',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS font_family VARCHAR(100) DEFAULT \'Inter, sans-serif\'',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS font_size INTEGER DEFAULT 12',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS show_page_number BOOLEAN DEFAULT TRUE',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS show_section_headings BOOLEAN DEFAULT TRUE',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS align_labels_right BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS show_line_breaks_after_sections BOOLEAN DEFAULT FALSE',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS template_category VARCHAR(50) DEFAULT \'Custom\'',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS description TEXT',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS preview_image VARCHAR(500)',
                f'ALTER TABLE "{schema}"."tabPrint_Format" ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP',
            ]
            for query in alter_queries:
                try:
                    conn.execute(text(query))
                except Exception as ex:
                    print(f"[Database Schema Migration Warning] {query}: {ex}")

            # Backfill legacy NULL company_id customization rows strictly within dedicated comp_<owner_id> schemas
            if schema.startswith("comp_"):
                owner_part = schema[5:]
                if owner_part.isdigit():
                    try:
                        co_rows = conn.execute(
                            text("SELECT id FROM public.companies WHERE owner_id = :oid"),
                            {"oid": int(owner_part)}
                        ).fetchall()
                        if len(co_rows) == 1 and co_rows[0][0]:
                            owner_cid = str(co_rows[0][0])
                            for tbl in ("custom_fields", "property_setters", "form_layouts"):
                                conn.execute(
                                    text(f'UPDATE "{schema}"."{tbl}" SET company_id = :cid WHERE company_id IS NULL'),
                                    {"cid": owner_cid}
                                )
                    except Exception as bf_err:
                        print(f"[Database Legacy Backfill Warning] {schema}: {bf_err}")

            # Auto-sync any model columns that are missing from PostgreSQL tables in this schema
            try:
                schema_cols_rows = conn.execute(text(
                    f"SELECT table_name, column_name, data_type FROM information_schema.columns WHERE table_schema = '{schema}'"
                )).fetchall()
                existing_table_cols = {}
                existing_table_col_types = {}
                for r_tbl, r_col, r_dtype in schema_cols_rows:
                    if r_tbl not in existing_table_cols:
                        existing_table_cols[r_tbl] = set()
                        existing_table_col_types[r_tbl] = {}
                    existing_table_cols[r_tbl].add(r_col)
                    existing_table_col_types[r_tbl][r_col] = (r_dtype or "").lower()

                for table_name, table in models.Base.metadata.tables.items():
                    if table_name not in existing_table_cols:
                        continue
                    existing_cols = existing_table_cols[table_name]
                    col_types = existing_table_col_types[table_name]
                    for col in table.columns:
                        if col.name not in existing_cols:
                            compiled_type = col.type.compile(engine.dialect)
                            conn.execute(text(f'ALTER TABLE "{schema}"."{table_name}" ADD COLUMN IF NOT EXISTS "{col.name}" {compiled_type} NULL'))
                            existing_cols.add(col.name)
                        elif table_name.startswith("delivery_note") and col.type.__class__.__name__ in ("Float", "Numeric") and col_types.get(col.name) in ("text", "character varying"):
                            conn.execute(text(
                                f'ALTER TABLE "{schema}"."{table_name}" ALTER COLUMN "{col.name}" TYPE DOUBLE PRECISION '
                                f'USING CASE WHEN TRIM("{col.name}"::text) ~ \'^-?[0-9]+(\\.[0-9]+)?$\' '
                                f'THEN TRIM("{col.name}"::text)::double precision ELSE 0.0 END'
                            ))
            except Exception as table_err:
                pass

    migrate_territory_schema_in_all_schemas()
    migrate_user_area_mapping_in_all_schemas()


def ensure_tenant_territory_tables(conn, schema_name: str):
    """Create tenant-scoped Territory and TerritoryCountry tables from SQLAlchemy models."""
    from app import models
    conn_with_schema = conn.execution_options(schema_translate_map={None: schema_name})
    models.Base.metadata.create_all(
        bind=conn_with_schema,
        tables=[models.Territory.__table__, models.TerritoryCountry.__table__],
    )


def ensure_tenant_user_area_mapping_table(conn, schema_name: str):
    """Create tenant-scoped UserAreaMapping table from SQLAlchemy model."""
    from app import models
    conn_with_schema = conn.execution_options(schema_translate_map={None: schema_name})
    models.Base.metadata.create_all(
        bind=conn_with_schema,
        tables=[models.UserAreaMapping.__table__],
    )


def _constraint_exists(conn, schema_name: str, table_name: str, constraint_name: str) -> bool:
    return bool(
        conn.execute(
            text("""
                SELECT 1
                FROM pg_constraint con
                JOIN pg_class cl ON cl.oid = con.conrelid
                JOIN pg_namespace ns ON ns.oid = cl.relnamespace
                WHERE ns.nspname = :schema
                  AND cl.relname = :table
                  AND con.conname = :cname
                LIMIT 1
            """),
            {"schema": schema_name, "table": table_name, "cname": constraint_name},
        ).scalar()
    )


def migrate_territory_schema_in_all_schemas():
    """Idempotently migrate existing territories tables, backfill safe links, and create territory_countries."""
    from app import models

    report = {
        "schemas_inspected": [],
        "schemas_migrated": [],
        "schemas_skipped": [],
        "schema_errors": {},
        "backfill": {},
    }

    with engine.connect() as discovery_conn:
        res = discovery_conn.execute(
            text(
                "SELECT schema_name FROM information_schema.schemata "
                "WHERE schema_name = 'public' OR schema_name LIKE 'comp_%' "
                "ORDER BY schema_name"
            )
        )
        schema_names = [row[0] for row in res.fetchall()]

    report["schemas_inspected"] = schema_names

    for schema in schema_names:
        try:
            with engine.begin() as conn:
                has_territories = conn.execute(
                    text(
                        "SELECT 1 FROM information_schema.tables "
                        "WHERE table_schema = :schema AND table_name = 'territories' LIMIT 1"
                    ),
                    {"schema": schema},
                ).scalar()

                if not has_territories:
                    print(f"[Territory Migration] Skipping schema '{schema}': territories table not found.")
                    report["schemas_skipped"].append(schema)
                    continue

                # 1. Add Phase 1B/2B columns (keep territory_type nullable during initial alteration, no DB default)
                if schema == "public":
                    conn.execute(text('ALTER TABLE public.region_countries ADD COLUMN IF NOT EXISTS remarks TEXT'))

                alter_statements = [
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS territory_code VARCHAR(50)',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS description TEXT',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS territory_type VARCHAR(50)',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS parent_territory_id INTEGER',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS region_id INTEGER',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS country_id INTEGER',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS administrative_division_id INTEGER',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS effective_from DATE',
                    f'ALTER TABLE "{schema}".territories ADD COLUMN IF NOT EXISTS effective_to DATE',
                ]
                for stmt in alter_statements:
                    conn.execute(text(stmt))

                # 2. Backfill territory_type and is_active only where NULL
                tt_res = conn.execute(
                    text(
                        f'UPDATE "{schema}".territories '
                        f"SET territory_type = 'Custom Territory' "
                        f'WHERE territory_type IS NULL'
                    )
                )
                active_res = conn.execute(
                    text(f'UPDATE "{schema}".territories SET is_active = TRUE WHERE is_active IS NULL')
                )

                # Enforce NOT NULL on territory_type and ensure no DB default remains
                null_tt_count = conn.execute(
                    text(f'SELECT COUNT(*) FROM "{schema}".territories WHERE territory_type IS NULL')
                ).scalar()
                if null_tt_count == 0:
                    conn.execute(text(f'ALTER TABLE "{schema}".territories ALTER COLUMN territory_type SET NOT NULL'))
                conn.execute(text(f'ALTER TABLE "{schema}".territories ALTER COLUMN territory_type DROP DEFAULT'))
                conn.execute(text(f'ALTER TABLE "{schema}".territories ALTER COLUMN is_active SET NOT NULL'))

                # 3. Safe backfill: country_id via trimmed case-insensitive exact match on public.country_master
                country_res = conn.execute(
                    text(f"""
                        UPDATE "{schema}".territories t
                        SET country_id = cm.id
                        FROM public.country_master cm
                        WHERE t.country_id IS NULL
                          AND t.country IS NOT NULL
                          AND TRIM(t.country) <> ''
                          AND LOWER(TRIM(t.country)) = LOWER(TRIM(cm.country_name))
                    """)
                )
                unmatched_countries = conn.execute(
                    text(f"""
                        SELECT id, territory_name, country
                        FROM "{schema}".territories
                        WHERE country_id IS NULL
                          AND country IS NOT NULL
                          AND TRIM(country) <> ''
                        ORDER BY id
                    """)
                ).fetchall()
                for tid, tname, cval in unmatched_countries:
                    print(
                        f"[Territory Migration][{schema}] Unmatched country for territory "
                        f"id={tid} ('{tname}'): '{cval}'"
                    )

                # 4. Safe backfill: parent_territory_id within same schema, excluding self-reference
                parent_res = conn.execute(
                    text(f"""
                        UPDATE "{schema}".territories t
                        SET parent_territory_id = p.id
                        FROM "{schema}".territories p
                        WHERE t.parent_territory_id IS NULL
                          AND t.parent_territory IS NOT NULL
                          AND TRIM(t.parent_territory) <> ''
                          AND p.id <> t.id
                          AND LOWER(TRIM(t.parent_territory)) = LOWER(TRIM(p.territory_name))
                    """)
                )
                unmatched_parents = conn.execute(
                    text(f"""
                        SELECT id, territory_name, parent_territory
                        FROM "{schema}".territories
                        WHERE parent_territory_id IS NULL
                          AND parent_territory IS NOT NULL
                          AND TRIM(parent_territory) <> ''
                        ORDER BY id
                    """)
                ).fetchall()
                for tid, tname, pval in unmatched_parents:
                    print(
                        f"[Territory Migration][{schema}] Unmatched parent_territory for territory "
                        f"id={tid} ('{tname}'): '{pval}'"
                    )

                # 5. Idempotent CHECK constraints
                if not _constraint_exists(conn, schema, "territories", "ck_territories_territory_type"):
                    conn.execute(
                        text(
                            f'ALTER TABLE "{schema}".territories '
                            f'ADD CONSTRAINT ck_territories_territory_type '
                            f"CHECK (territory_type IN ('Geographical Region', 'Country', 'Administrative Area', 'Multiple Countries', 'Custom Territory'))"
                        )
                    )
                if not _constraint_exists(conn, schema, "territories", "ck_territories_no_self_parent"):
                    conn.execute(
                        text(
                            f'ALTER TABLE "{schema}".territories '
                            f'ADD CONSTRAINT ck_territories_no_self_parent '
                            f'CHECK (parent_territory_id IS NULL OR parent_territory_id <> id)'
                        )
                    )
                if not _constraint_exists(conn, schema, "territories", "ck_territories_effective_dates"):
                    conn.execute(
                        text(
                            f'ALTER TABLE "{schema}".territories '
                            f'ADD CONSTRAINT ck_territories_effective_dates '
                            f'CHECK (effective_to IS NULL OR effective_from IS NULL OR effective_to >= effective_from)'
                        )
                    )

                # 6. Idempotent Foreign Keys (ON DELETE RESTRICT)
                fk_defs = [
                    (
                        "territories_parent_territory_id_fkey",
                        f'FOREIGN KEY (parent_territory_id) REFERENCES "{schema}".territories(id) ON DELETE RESTRICT',
                    ),
                    (
                        "territories_region_id_fkey",
                        "FOREIGN KEY (region_id) REFERENCES public.regions(id) ON DELETE RESTRICT",
                    ),
                    (
                        "territories_country_id_fkey",
                        "FOREIGN KEY (country_id) REFERENCES public.country_master(id) ON DELETE RESTRICT",
                    ),
                    (
                        "territories_administrative_division_id_fkey",
                        "FOREIGN KEY (administrative_division_id) REFERENCES public.country_administrative_divisions(id) ON DELETE RESTRICT",
                    ),
                ]
                for fk_name, fk_clause in fk_defs:
                    if not _constraint_exists(conn, schema, "territories", fk_name):
                        conn.execute(
                            text(f'ALTER TABLE "{schema}".territories ADD CONSTRAINT {fk_name} {fk_clause}')
                        )

                # 7. Idempotent Indexes on territories
                conn.execute(
                    text(
                        f'CREATE UNIQUE INDEX IF NOT EXISTS "uq_{schema}_territories_territory_code" '
                        f'ON "{schema}".territories (territory_code) WHERE territory_code IS NOT NULL'
                    )
                )
                for col in (
                    "territory_type",
                    "parent_territory_id",
                    "region_id",
                    "country_id",
                    "administrative_division_id",
                ):
                    conn.execute(
                        text(
                            f'CREATE INDEX IF NOT EXISTS "ix_{schema}_territories_{col}" '
                            f'ON "{schema}".territories ({col})'
                        )
                    )

                # 8. Create tenant-scoped territory_countries from SQLAlchemy model
                conn_with_schema = conn.execution_options(schema_translate_map={None: schema})
                models.Base.metadata.create_all(
                    bind=conn_with_schema,
                    tables=[models.TerritoryCountry.__table__],
                )
                conn.execute(text(f'ALTER TABLE "{schema}".territory_countries ADD COLUMN IF NOT EXISTS remarks TEXT'))

                report["schemas_migrated"].append(schema)
                report["backfill"][schema] = {
                    "territory_type_backfilled": tt_res.rowcount or 0,
                    "is_active_backfilled": active_res.rowcount or 0,
                    "country_id_backfilled": country_res.rowcount or 0,
                    "parent_territory_id_backfilled": parent_res.rowcount or 0,
                    "unmatched_countries": [(r[0], r[1], r[2]) for r in unmatched_countries],
                    "unmatched_parents": [(r[0], r[1], r[2]) for r in unmatched_parents],
                }
        except Exception as schema_err:
            print(f"[Territory Migration ERROR] Schema '{schema}': {schema_err}")
            report["schema_errors"][schema] = str(schema_err)

    return report


def migrate_user_area_mapping_in_all_schemas():
    """
    Idempotently create tenant-scoped user_area_mappings tables in all comp_% schemas
    and safely migrate unambiguously owned legacy rows from public.user_area_mappings
    without modifying or deleting the public archive.
    """
    import json as _json

    report = {
        "schemas_inspected": [],
        "schemas_migrated": [],
        "schemas_skipped": [],
        "schema_errors": {},
        "rows_migrated": [],
        "rows_skipped": [],
    }

    with engine.connect() as discovery_conn:
        res = discovery_conn.execute(
            text(
                "SELECT schema_name FROM information_schema.schemata "
                "WHERE schema_name LIKE 'comp_%' ORDER BY schema_name"
            )
        )
        tenant_schemas = [row[0] for row in res.fetchall()]

    report["schemas_inspected"] = tenant_schemas
    tenant_schema_set = set(tenant_schemas)

    for schema in tenant_schemas:
        try:
            with engine.begin() as conn:
                has_users = conn.execute(
                    text(
                        "SELECT 1 FROM information_schema.tables "
                        "WHERE table_schema = :schema AND table_name = 'users' LIMIT 1"
                    ),
                    {"schema": schema},
                ).scalar()
                if not has_users:
                    report["schemas_skipped"].append(schema)
                    continue
                ensure_tenant_user_area_mapping_table(conn, schema)
                report["schemas_migrated"].append(schema)
        except Exception as schema_err:
            print(f"[UserAreaMapping Migration ERROR] Schema '{schema}': {schema_err}")
            report["schema_errors"][schema] = str(schema_err)

    # Migrate legacy rows from public.user_area_mappings without altering public archive
    try:
        with engine.connect() as read_conn:
            has_legacy = read_conn.execute(
                text(
                    "SELECT 1 FROM information_schema.tables "
                    "WHERE table_schema = 'public' AND table_name = 'user_area_mappings' LIMIT 1"
                )
            ).scalar()
            if not has_legacy:
                return report

            legacy_rows = read_conn.execute(
                text(
                    "SELECT id, user_id, region, countries, territories, created_at "
                    "FROM public.user_area_mappings ORDER BY id"
                )
            ).fetchall()
    except Exception as legacy_err:
        print(f"[UserAreaMapping Legacy Read ERROR]: {legacy_err}")
        return report

    touched_schemas = set()

    for row in legacy_rows:
        row_id, uid, region, countries, territories, created_at = row
        try:
            with engine.begin() as conn:
                pub_user = conn.execute(
                    text("SELECT company_id FROM public.users WHERE id = :uid LIMIT 1"),
                    {"uid": uid},
                ).first()
                if not pub_user:
                    reason = "user_not_found_in_public_users"
                    print(f"[UserAreaMapping Migration SKIP] row_id={row_id} user_id={uid}: {reason}")
                    report["rows_skipped"].append({"id": row_id, "user_id": uid, "reason": reason})
                    continue

                company_id = pub_user[0]
                if not company_id or not str(company_id).strip():
                    reason = "null_or_empty_company_id"
                    print(f"[UserAreaMapping Migration SKIP] row_id={row_id} user_id={uid}: {reason}")
                    report["rows_skipped"].append({"id": row_id, "user_id": uid, "reason": reason})
                    continue

                comp_row = conn.execute(
                    text("SELECT owner_id FROM public.companies WHERE id = :cid LIMIT 1"),
                    {"cid": str(company_id)},
                ).first()

                target_schema = None
                if comp_row and comp_row[0]:
                    cand = f"comp_{comp_row[0]}"
                    if cand in tenant_schema_set:
                        target_schema = cand
                elif str(company_id).isdigit() and f"comp_{company_id}" in tenant_schema_set:
                    target_schema = f"comp_{company_id}"

                if not target_schema:
                    reason = "target_tenant_schema_not_resolved"
                    print(f"[UserAreaMapping Migration SKIP] row_id={row_id} user_id={uid} company_id={company_id}: {reason}")
                    report["rows_skipped"].append({"id": row_id, "user_id": uid, "reason": reason})
                    continue

                user_in_tenant = conn.execute(
                    text(f'SELECT 1 FROM "{target_schema}".users WHERE id = :uid LIMIT 1'),
                    {"uid": uid},
                ).scalar()
                if not user_in_tenant:
                    reason = f"user_missing_in_{target_schema}"
                    print(f"[UserAreaMapping Migration SKIP] row_id={row_id} user_id={uid}: {reason}")
                    report["rows_skipped"].append({"id": row_id, "user_id": uid, "reason": reason})
                    continue

                countries_json = _json.dumps(countries if countries is not None else [])
                territories_json = _json.dumps(territories if territories is not None else [])

                ins = conn.execute(
                    text(
                        f'INSERT INTO "{target_schema}".user_area_mappings '
                        '(id, user_id, region, countries, territories, created_at) '
                        'VALUES (:id, :user_id, :region, CAST(:countries AS json), CAST(:territories AS json), :created_at) '
                        'ON CONFLICT (id) DO NOTHING'
                    ),
                    {
                        "id": row_id,
                        "user_id": uid,
                        "region": region,
                        "countries": countries_json,
                        "territories": territories_json,
                        "created_at": created_at,
                    },
                )
                touched_schemas.add(target_schema)
                if ins.rowcount and ins.rowcount > 0:
                    report["rows_migrated"].append({"id": row_id, "user_id": uid, "schema": target_schema})
        except Exception as row_err:
            print(f"[UserAreaMapping Migration ERROR] row_id={row_id}: {row_err}")
            report["rows_skipped"].append({"id": row_id, "user_id": uid, "reason": str(row_err)})

    for schema in touched_schemas:
        try:
            with engine.begin() as conn:
                conn.execute(
                    text(
                        f'SELECT setval(pg_get_serial_sequence(\'"{schema}".user_area_mappings\', \'id\'), '
                        f'COALESCE((SELECT MAX(id) FROM "{schema}".user_area_mappings), 1), '
                        f'(SELECT COUNT(*) > 0 FROM "{schema}".user_area_mappings))'
                    )
                )
        except Exception as seq_err:
            print(f"[UserAreaMapping Sequence ERROR] Schema '{schema}': {seq_err}")

    return report
            
def get_db(request: Request):
    db = SessionLocal()
    db.active_schema = "public"
    try:
        if request:
            schema_override = request.query_params.get("company_schema") 
            
            auth_header = request.headers.get("Authorization")
            if auth_header and auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
                try:
                    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
                    user_id = payload.get("user_id")
                    role = payload.get("role")
                    company_name = payload.get("company_name") 
                    jwt_company_id = payload.get("company_id")
                    
                    known_schemas = get_known_schemas(db)
                    cache_key = (user_id, jwt_company_id, schema_override if role == "super_admin" else None)
                    
                    # 0. Fast-path: check in-memory cache
                    schema_resolved = False
                    if not schema_override and cache_key in _USER_SCHEMA_CACHE:
                        cached_schema = _USER_SCHEMA_CACHE[cache_key]
                        if cached_schema in known_schemas:
                            db.active_schema = cached_schema
                            db.execute(text(f'SET search_path TO "{cached_schema}", public'))
                            schema_resolved = True
                    if not schema_resolved:
                        schema_name = None
                        # Never allow non-super_admin users to override company_id or schema via query params
                        is_super_admin_role = str(role or "").strip().lower() in ("super_admin", "superadmin")
                        effective_cid = (request.query_params.get("company_id") if is_super_admin_role else None) or jwt_company_id
                        if effective_cid:
                            cid_cand = f"comp_{effective_cid}"
                            if cid_cand in known_schemas:
                                schema_name = cid_cand
                            else:
                                owner_row = db.execute(
                                    text("SELECT owner_id FROM public.companies WHERE id = :cid LIMIT 1"),
                                    {"cid": str(effective_cid)}
                                ).first()
                                if owner_row and owner_row[0]:
                                    owner_cand = f"comp_{owner_row[0]}"
                                    if owner_cand in known_schemas:
                                        schema_name = owner_cand
                        
                        # 1. If role is super_admin and company_schema override or company_id is provided
                        if role == "super_admin" and schema_override:
                            schema_name = schema_override
                        company_id_param = request.query_params.get("company_id")
                        if role == "super_admin" and company_id_param:
                            creator = db.execute(
                                text("SELECT owner_id FROM public.companies WHERE id = :cid LIMIT 1"),
                                {"cid": company_id_param}
                            ).first()
                            if creator and creator[0]:
                                schema_name = f"comp_{creator[0]}"

                        if not schema_name and company_name:
                            creator = db.execute(
                                text("SELECT owner_id FROM public.companies WHERE company_name = :company_name ORDER BY created_at ASC LIMIT 1"),
                                {"company_name": company_name}
                            ).first()
                            
                            if creator and creator[0]:
                                schema_name = f"comp_{creator[0]}"
                            elif user_id:
                                schema_name = f"comp_{user_id}"
                        
                        # 3. Fallback to f"comp_{user_id}" if still not resolved
                        if not schema_name and user_id:
                            schema_name = f"comp_{user_id}"
                            
                        # 4. Entity-based schema scanning (UUID check)
                        if not schema_name or role == "super_admin":
                            uuid_match = re.search(r"[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}", request.url.path)
                            if uuid_match:
                                entity_id = uuid_match.group(0)
                                for sch in list(known_schemas):
                                    if not sch.startswith("comp_"):
                                        continue
                                    try:
                                        db.execute(text(f'SET search_path TO "{sch}", public'))
                                        # Check in leads, opportunities, companies
                                        if db.execute(text("SELECT 1 FROM leads WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar():
                                            schema_name = sch; break
                                        if db.execute(text("SELECT 1 FROM opportunities WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar():
                                            schema_name = sch; break
                                        if db.execute(text("SELECT 1 FROM companies WHERE id = :id LIMIT 1"), {"id": entity_id}).scalar():
                                            schema_name = sch; break
                                    except Exception:
                                        db.rollback()
                        
                        # Validate that schema_name actually exists in the database
                        if schema_name and schema_name not in known_schemas:
                            schema_name = f"comp_{user_id}" if user_id else "public"
                                
                        # 5. Fallback to user's own schema or public (Never pick an arbitrary tenant schema)
                        if not schema_name or schema_name not in known_schemas:
                            schema_name = f"comp_{user_id}" if (user_id and f"comp_{user_id}" in known_schemas) else "public"
                            
                        if schema_name:
                            _USER_SCHEMA_CACHE[cache_key] = schema_name
                            db.active_schema = schema_name
                            db.execute(text(f'SET search_path TO "{schema_name}", public'))
                        else:
                            db.active_schema = "public"
                            db.execute(text("SET search_path TO public"))
                        
                except Exception as e:
                    try:
                        db.rollback()
                        db.active_schema = "public"
                        db.execute(text("SET search_path TO public"))
                    except:
                        pass
            else:
                db.active_schema = "public"
                db.execute(text("SET search_path TO public"))
        else:
            db.active_schema = "public"
            db.execute(text("SET search_path TO public"))
        yield db
        
    except Exception:
        db.rollback()
        raise
    finally:
        try:
            db.rollback()
            db.active_schema = "public"
            db.execute(text("SET search_path TO public"))
            db.commit()
        except Exception:
            try:
                db.invalidate()
            except Exception:
                pass
        db.close()
