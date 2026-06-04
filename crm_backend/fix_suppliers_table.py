"""
Add all missing columns to the suppliers table to match the SQLAlchemy model.
"""
from app.database import engine
from sqlalchemy import text

# All columns that the Supplier model expects, with their SQL types
# (excluding id, supplier_name, created_at, updated_at, supplier_code which already exist)
MISSING_COLUMNS = [
    ("naming_series", "VARCHAR(255)"),
    ("legal_name", "VARCHAR(255)"),
    ("supplier_type", "VARCHAR(50)"),
    ("supplier_group", "VARCHAR(100)"),
    ("territory", "VARCHAR(100) DEFAULT 'India'"),
    ("status", "VARCHAR(50) DEFAULT 'Draft'"),
    ("supplier_since", "DATE"),
    ("assigned_buyer", "VARCHAR(100)"),
    ("territory_id", "INTEGER REFERENCES territories(id) ON DELETE SET NULL"),
    # Contact Details
    ("primary_contact", "VARCHAR(255)"),
    ("designation", "VARCHAR(100)"),
    ("mobile_number", "VARCHAR(30)"),
    ("alt_number", "VARCHAR(30)"),
    ("email", "VARCHAR(255)"),
    ("whatsapp", "VARCHAR(30)"),
    ("website", "VARCHAR(255)"),
    ("pref_communication", "VARCHAR(50) DEFAULT 'Email'"),
    # Tax & Legal
    ("trn_vat_number", "VARCHAR(50)"),
    ("trade_license_no", "VARCHAR(100)"),
    ("trade_license_expiry", "DATE"),
    ("company_reg_no", "VARCHAR(100)"),
    ("tax_category", "VARCHAR(100)"),
    ("customs_code", "VARCHAR(50)"),
    # Financial
    ("currency", "VARCHAR(10) DEFAULT 'INR'"),
    ("payment_terms", "VARCHAR(100)"),
    ("payment_terms_template_id", "INTEGER REFERENCES payment_terms_templates(id) ON DELETE SET NULL"),
    ("credit_days", "INTEGER DEFAULT 0"),
    ("credit_limit", "NUMERIC(15,2) DEFAULT 0.00"),
    ("default_payable_account", "VARCHAR(150)"),
    ("tax_template", "VARCHAR(150)"),
    ("bank_details", "TEXT"),
    ("iban", "VARCHAR(50)"),
    ("swift_code", "VARCHAR(50)"),
    # Purchase Configuration
    ("purchase_category", "VARCHAR(100)"),
    ("lead_time_days", "INTEGER DEFAULT 0"),
    ("pref_delivery_method", "VARCHAR(100)"),
    ("supplier_rating", "NUMERIC(3,2) DEFAULT 5.00"),
    ("is_preferred", "BOOLEAN DEFAULT FALSE"),
    ("moq", "NUMERIC(15,2) DEFAULT 0.00"),
    ("incoterms", "VARCHAR(50)"),
    # Risk Controls
    ("is_frozen", "BOOLEAN DEFAULT FALSE"),
    ("is_disabled", "BOOLEAN DEFAULT FALSE"),
    ("allow_purchase_invoice_without_po", "BOOLEAN DEFAULT FALSE"),
    ("allow_purchase_invoice_without_pr", "BOOLEAN DEFAULT FALSE"),
    ("block_supplier", "BOOLEAN DEFAULT FALSE"),
    ("freeze_reason", "TEXT"),
    ("internal_notes", "TEXT"),
    ("approved_by", "VARCHAR(100)"),
    ("approval_date", "TIMESTAMP"),
]

with engine.connect() as conn:
    # Get existing columns
    result = conn.execute(text(
        "SELECT column_name FROM information_schema.columns WHERE table_name='suppliers'"
    ))
    existing = {r[0] for r in result}
    print(f"Existing columns ({len(existing)}): {sorted(existing)}\n")

    added = 0
    skipped = 0
    failed = 0

    for col_name, col_type in MISSING_COLUMNS:
        if col_name in existing:
            print(f"  SKIP  {col_name} (already exists)")
            skipped += 1
            continue
        
        # Strip FK references for safety - add them separately if needed
        safe_type = col_type
        if "REFERENCES" in safe_type:
            safe_type = safe_type.split("REFERENCES")[0].strip()

        sql = f"ALTER TABLE suppliers ADD COLUMN {col_name} {safe_type}"
        try:
            conn.execute(text(sql))
            print(f"  ADDED {col_name} ({safe_type})")
            added += 1
        except Exception as e:
            print(f"  FAIL  {col_name}: {e}")
            failed += 1

    conn.commit()
    print(f"\nDone! Added: {added}, Skipped: {skipped}, Failed: {failed}")
