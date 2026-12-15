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
    schema = getattr(session, "active_schema", "public")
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
            
def get_db(request: Request = None):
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
            db.execute(text("SET search_path TO public"))
        yield db
        
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
