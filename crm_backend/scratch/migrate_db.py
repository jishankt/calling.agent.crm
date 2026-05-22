import sys
import os
from sqlalchemy import create_engine, text

# Add parent dir to path so we can import app models and database
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"
engine = create_engine(DATABASE_URL)

def run_migration():
    with engine.connect() as conn:
        # 1. Fetch all schemas
        schemas = conn.execute(text("SELECT schema_name FROM information_schema.schemata")).all()
        schemas = [s[0] for s in schemas if s[0] == "public" or s[0].startswith("comp_")]
        print(f"Found schemas: {schemas}")
        
        # 2. For each schema, add missing columns to users and companies tables
        for schema in schemas:
            print(f"\n--- Migrating columns in schema: {schema} ---")
            
            # --- COMPANIES TABLE ---
            # Check existing columns in companies
            comp_cols_res = conn.execute(text(f"""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_schema = :schema AND table_name = 'companies'
            """), {"schema": schema}).all()
            comp_cols = {c[0] for c in comp_cols_res}
            print(f"Schema {schema} companies columns: {comp_cols}")
            
            if comp_cols:
                cols_to_add = {
                    "company_size": "VARCHAR",
                    "industry": "VARCHAR",
                    "business_model": "VARCHAR",
                    "company_website": "VARCHAR",
                    "owner_id": "INTEGER"
                }
                for col, col_type in cols_to_add.items():
                    if col not in comp_cols:
                        print(f"Adding column {col} to {schema}.companies")
                        try:
                            conn.execute(text(f"ALTER TABLE {schema}.companies ADD COLUMN {col} {col_type}"))
                            conn.execute(text("COMMIT"))
                        except Exception as e:
                            print(f"Error adding {col} to {schema}.companies: {e}")
                            conn.execute(text("ROLLBACK"))
                
                # Check for owner_id foreign key constraint
                try:
                    conn.execute(text(f"ALTER TABLE {schema}.companies ADD CONSTRAINT fk_company_owner FOREIGN KEY (owner_id) REFERENCES {schema}.users(id) ON DELETE SET NULL"))
                    conn.execute(text("COMMIT"))
                    print(f"Added FK constraint for owner_id in {schema}.companies")
                except Exception as e:
                    print(f"FK constraint for owner_id in {schema}.companies already exists or failed: {e}")
                    conn.execute(text("ROLLBACK"))

            # --- USERS TABLE ---
            # Check existing columns in users
            user_cols_res = conn.execute(text(f"""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_schema = :schema AND table_name = 'users'
            """), {"schema": schema}).all()
            user_cols = {c[0] for c in user_cols_res}
            print(f"Schema {schema} users columns: {user_cols}")
            
            if user_cols:
                if "company_id" not in user_cols:
                    print(f"Adding company_id to {schema}.users")
                    try:
                        conn.execute(text(f"ALTER TABLE {schema}.users ADD COLUMN company_id VARCHAR"))
                        conn.execute(text("COMMIT"))
                    except Exception as e:
                        print(f"Error adding company_id to {schema}.users: {e}")
                        conn.execute(text("ROLLBACK"))
                
                try:
                    conn.execute(text(f"ALTER TABLE {schema}.users ADD CONSTRAINT fk_user_company FOREIGN KEY (company_id) REFERENCES {schema}.companies(id) ON DELETE SET NULL"))
                    conn.execute(text("COMMIT"))
                    print(f"Added FK constraint for company_id in {schema}.users")
                except Exception as e:
                    print(f"FK constraint for company_id in {schema}.users already exists or failed: {e}")
                    conn.execute(text("ROLLBACK"))

        # 3. Create the 22 missing tables for all schemas starting with 'comp_'
        tenant_schemas = [s for s in schemas if s.startswith("comp_")]
        for schema in tenant_schemas:
            print(f"\n--- Creating 22 missing tables in schema: {schema} ---")
            
            # Helper to execute statement
            def run_ddl(sql_stmt):
                try:
                    conn.execute(text(sql_stmt))
                    conn.execute(text("COMMIT"))
                except Exception as ddl_err:
                    print(f"DDL Error: {ddl_err}")
                    conn.execute(text("ROLLBACK"))

            # 1. gender_master
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.gender_master (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR UNIQUE NOT NULL,
                    is_active BOOLEAN DEFAULT TRUE,
                    sort_order INTEGER DEFAULT 0,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE
                );
            """)

            # 2. salutation_master
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.salutation_master (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(50) UNIQUE NOT NULL,
                    is_active BOOLEAN DEFAULT TRUE,
                    sort_order INTEGER DEFAULT 0,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE
                );
            """)

            # 3. country_master
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.country_master (
                    id SERIAL PRIMARY KEY,
                    country_name VARCHAR(100) UNIQUE NOT NULL,
                    date_format VARCHAR(50) DEFAULT 'dd-mm-yyyy',
                    time_format VARCHAR(50) DEFAULT 'HH:mm:ss',
                    time_zones TEXT,
                    code VARCHAR(10),
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE,
                    phone_code VARCHAR(10)
                );
            """)

            # 4. states
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.states (
                    id VARCHAR(36) PRIMARY KEY,
                    state_name VARCHAR(255) NOT NULL,
                    country_id INTEGER REFERENCES {schema}.country_master(id) ON DELETE CASCADE
                );
            """)

            # 5. currency_master
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.currency_master (
                    id SERIAL PRIMARY KEY,
                    currency_name VARCHAR(100) UNIQUE NOT NULL,
                    enabled BOOLEAN DEFAULT TRUE,
                    fraction VARCHAR(50),
                    fraction_units INTEGER,
                    smallest_fraction_value NUMERIC(10, 4),
                    symbol VARCHAR(10),
                    symbol_on_right BOOLEAN DEFAULT FALSE,
                    number_format VARCHAR(50),
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE
                );
            """)

            # 6. opportunity_types
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.opportunity_types (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(100) UNIQUE NOT NULL,
                    description TEXT,
                    is_active BOOLEAN DEFAULT TRUE,
                    sort_order INTEGER DEFAULT 0,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE
                );
            """)

            # 7. sales_stages
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.sales_stages (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(100) UNIQUE NOT NULL,
                    description TEXT,
                    is_active BOOLEAN DEFAULT TRUE,
                    sort_order INTEGER DEFAULT 0,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE
                );
            """)

            # 8. customer_groups
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.customer_groups (
                    id SERIAL PRIMARY KEY,
                    group_name VARCHAR(255) UNIQUE NOT NULL,
                    parent_group_id INTEGER REFERENCES {schema}.customer_groups(id) ON DELETE SET NULL,
                    is_group BOOLEAN DEFAULT FALSE,
                    default_price_list VARCHAR(100),
                    default_payment_terms VARCHAR(100),
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE,
                    created_by VARCHAR(100)
                );
            """)

            # 9. customers
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.customers (
                    id VARCHAR PRIMARY KEY,
                    customer_code VARCHAR(50) UNIQUE NOT NULL,
                    customer_name VARCHAR(255) NOT NULL,
                    customer_since TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    customer_type VARCHAR(50) DEFAULT 'Individual',
                    customer_group VARCHAR(100) DEFAULT 'All Customer Groups',
                    territory VARCHAR(100) DEFAULT 'All Territories',
                    industry VARCHAR(100),
                    market_segment VARCHAR(100),
                    salutation VARCHAR(50),
                    first_name VARCHAR(100),
                    middle_name VARCHAR(100),
                    last_name VARCHAR(100),
                    full_name VARCHAR(300),
                    gender VARCHAR(20),
                    email_id VARCHAR(255),
                    mobile_no VARCHAR(20),
                    phone_no VARCHAR(20),
                    whatsapp_no VARCHAR(20),
                    website VARCHAR(255),
                    tax_registration_no VARCHAR(100),
                    tax_category VARCHAR(100),
                    trade_license_no VARCHAR(100),
                    trade_license_expiry DATE,
                    legal_document VARCHAR(500),
                    lead_source VARCHAR(100),
                    sales_person VARCHAR(100),
                    account_manager VARCHAR(100),
                    currency VARCHAR(10) DEFAULT 'INR',
                    credit_limit NUMERIC(15, 2) DEFAULT 0,
                    credit_used NUMERIC(15, 2) DEFAULT 0,
                    credit_available NUMERIC(15, 2) DEFAULT 0,
                    payment_terms VARCHAR(100) DEFAULT 'Net 30',
                    price_list VARCHAR(100),
                    tax_template VARCHAR(100),
                    is_tax_payer BOOLEAN DEFAULT TRUE,
                    loyalty_program VARCHAR(100),
                    loyalty_tier VARCHAR(50),
                    loyalty_points INTEGER DEFAULT 0,
                    campaign VARCHAR(100),
                    sales_stage VARCHAR(50),
                    customer_category VARCHAR(50),
                    annual_revenue NUMERIC(15, 2),
                    employee_count INTEGER,
                    status VARCHAR(50) DEFAULT 'Draft',
                    approval_date TIMESTAMP WITHOUT TIME ZONE,
                    verified_by VARCHAR(100),
                    verification_date TIMESTAMP WITHOUT TIME ZONE,
                    freeze_reason TEXT,
                    notes TEXT,
                    is_frozen BOOLEAN DEFAULT FALSE,
                    is_blacklisted BOOLEAN DEFAULT FALSE,
                    is_internal_customer BOOLEAN DEFAULT FALSE,
                    disabled BOOLEAN DEFAULT FALSE,
                    kyc_status VARCHAR(50) DEFAULT 'Pending',
                    kyc_submitted_on TIMESTAMP WITHOUT TIME ZONE,
                    kyc_verified_on TIMESTAMP WITHOUT TIME ZONE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE,
                    created_by VARCHAR(100),
                    updated_by VARCHAR(100),
                    customer_group_id INTEGER REFERENCES {schema}.customer_groups(id) ON DELETE SET NULL
                );
            """)

            # 10. customer_addresses
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.customer_addresses (
                    id VARCHAR PRIMARY KEY,
                    customer_id VARCHAR REFERENCES {schema}.customers(id) ON DELETE CASCADE,
                    address_type VARCHAR(50) DEFAULT 'Billing',
                    address_title VARCHAR(255),
                    building_name VARCHAR(255),
                    street VARCHAR(255),
                    area VARCHAR(255),
                    city VARCHAR(100),
                    state VARCHAR(100),
                    country VARCHAR(100) DEFAULT 'India',
                    postal_code VARCHAR(20),
                    landmark VARCHAR(255),
                    is_billing_address BOOLEAN DEFAULT FALSE,
                    is_shipping_address BOOLEAN DEFAULT FALSE,
                    is_primary_address BOOLEAN DEFAULT FALSE,
                    latitude NUMERIC(10, 8),
                    longitude NUMERIC(11, 8),
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 11. customer_contacts
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.customer_contacts (
                    id VARCHAR PRIMARY KEY,
                    customer_id VARCHAR REFERENCES {schema}.customers(id) ON DELETE CASCADE,
                    salutation VARCHAR(50),
                    first_name VARCHAR(100) NOT NULL,
                    middle_name VARCHAR(100),
                    last_name VARCHAR(100),
                    full_name VARCHAR(300),
                    designation VARCHAR(100),
                    department VARCHAR(100),
                    email_id VARCHAR(255),
                    mobile_no VARCHAR(20),
                    phone_no VARCHAR(20),
                    whatsapp_no VARCHAR(20),
                    is_primary_contact BOOLEAN DEFAULT FALSE,
                    is_billing_contact BOOLEAN DEFAULT FALSE,
                    is_technical_contact BOOLEAN DEFAULT FALSE,
                    status VARCHAR(50) DEFAULT 'Active',
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 12. customer_documents
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.customer_documents (
                    id VARCHAR PRIMARY KEY,
                    customer_id VARCHAR REFERENCES {schema}.customers(id) ON DELETE CASCADE,
                    document_type VARCHAR(100) NOT NULL,
                    document_number VARCHAR(100),
                    issuing_authority VARCHAR(255),
                    issue_date DATE,
                    expiry_date DATE,
                    attachment VARCHAR(500),
                    verification_status VARCHAR(50) DEFAULT 'Pending',
                    verified_by VARCHAR(100),
                    verification_date TIMESTAMP WITHOUT TIME ZONE,
                    rejection_reason TEXT,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 13. customer_bank_accounts
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.customer_bank_accounts (
                    id VARCHAR PRIMARY KEY,
                    customer_id VARCHAR REFERENCES {schema}.customers(id) ON DELETE CASCADE,
                    bank_name VARCHAR(255) NOT NULL,
                    branch_name VARCHAR(255),
                    account_name VARCHAR(255) NOT NULL,
                    account_number VARCHAR(100) NOT NULL,
                    iban VARCHAR(100),
                    swift_code VARCHAR(20),
                    currency VARCHAR(10) DEFAULT 'INR',
                    is_primary_account BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 14. customer_group_credit_limits
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.customer_group_credit_limits (
                    id SERIAL PRIMARY KEY,
                    group_id INTEGER REFERENCES {schema}.customer_groups(id) ON DELETE CASCADE,
                    company_id VARCHAR NOT NULL,
                    credit_limit NUMERIC(15, 2) DEFAULT 0.00,
                    bypass_credit_limit_check BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE
                );
            """)

            # 15. price_lists
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.price_lists (
                    id SERIAL PRIMARY KEY,
                    price_list_name VARCHAR(255) UNIQUE NOT NULL,
                    currency VARCHAR(10) DEFAULT 'INR',
                    is_default BOOLEAN DEFAULT FALSE,
                    is_group BOOLEAN DEFAULT FALSE,
                    parent_price_list_id INTEGER REFERENCES {schema}.price_lists(id) ON DELETE SET NULL,
                    description TEXT,
                    enabled BOOLEAN DEFAULT TRUE,
                    buying BOOLEAN DEFAULT FALSE,
                    selling BOOLEAN DEFAULT FALSE,
                    price_not_uom_dependent BOOLEAN DEFAULT FALSE,
                    applicable_for_countries JSON DEFAULT '[]'::json,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE,
                    created_by VARCHAR(100)
                );
            """)

            # 16. tax_categories
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.tax_categories (
                    id SERIAL PRIMARY KEY,
                    title VARCHAR(255) UNIQUE NOT NULL,
                    description TEXT,
                    is_active BOOLEAN DEFAULT TRUE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE,
                    created_by VARCHAR(100)
                );
            """)

            # 17. mode_of_payment
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.mode_of_payment (
                    id SERIAL PRIMARY KEY,
                    mode_name VARCHAR(100) UNIQUE NOT NULL,
                    type VARCHAR(50),
                    description TEXT,
                    is_active BOOLEAN DEFAULT TRUE NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    account_mappings JSON DEFAULT '[]'::json
                );
            """)

            # 18. payment_terms
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.payment_terms (
                    id SERIAL PRIMARY KEY,
                    term_name VARCHAR(100) UNIQUE NOT NULL,
                    invoice_portion NUMERIC(5, 2) DEFAULT 100.00,
                    due_date_based_on VARCHAR(50) DEFAULT 'Days after invoice date',
                    credit_days INTEGER DEFAULT 0,
                    mode_of_payment_id INTEGER REFERENCES {schema}.mode_of_payment(id) ON DELETE SET NULL,
                    discount_type VARCHAR(20) DEFAULT 'percentage',
                    discount_value NUMERIC(10, 2) DEFAULT 0.00,
                    description TEXT,
                    is_active BOOLEAN DEFAULT TRUE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 19. payment_terms_templates
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.payment_terms_templates (
                    id SERIAL PRIMARY KEY,
                    template_name VARCHAR(100) UNIQUE NOT NULL,
                    allocate_payment_based_on_terms BOOLEAN DEFAULT FALSE,
                    description TEXT,
                    is_active BOOLEAN DEFAULT TRUE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 20. payment_terms_template_rows
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema.lower()}.payment_terms_template_rows (
                    id SERIAL PRIMARY KEY,
                    template_id INTEGER REFERENCES {schema}.payment_terms_templates(id) ON DELETE CASCADE,
                    payment_term_id INTEGER REFERENCES {schema}.payment_terms(id) ON DELETE CASCADE,
                    invoice_portion NUMERIC(5, 2) NOT NULL,
                    idx INTEGER DEFAULT 0,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # 21. addresses
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.addresses (
                    id VARCHAR PRIMARY KEY,
                    address_title VARCHAR(255),
                    address_type VARCHAR(50) DEFAULT 'Billing',
                    address_line1 VARCHAR(255) NOT NULL,
                    address_line2 VARCHAR(255),
                    city VARCHAR(100) NOT NULL,
                    county VARCHAR(100),
                    state VARCHAR(100),
                    emirate VARCHAR(100),
                    country VARCHAR(100) NOT NULL DEFAULT 'India',
                    postal_code VARCHAR(20),
                    email_id VARCHAR(255),
                    phone VARCHAR(20),
                    fax VARCHAR(20),
                    tax_category VARCHAR(100),
                    is_primary_address BOOLEAN DEFAULT FALSE,
                    is_shipping_address BOOLEAN DEFAULT FALSE,
                    is_company_address BOOLEAN DEFAULT FALSE,
                    disabled BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE,
                    created_by VARCHAR(100)
                );
            """)

            # 22. address_links
            run_ddl(f"""
                CREATE TABLE IF NOT EXISTS {schema}.address_links (
                    id SERIAL PRIMARY KEY,
                    address_id VARCHAR REFERENCES {schema}.addresses(id) ON DELETE CASCADE,
                    link_doctype VARCHAR(100) NOT NULL,
                    link_name VARCHAR(255) NOT NULL,
                    link_title VARCHAR(255),
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)
            print(f"Schema {schema} migrated successfully!")

    print("\n✅ Database column updates and retroactive schema tables creation complete!")

if __name__ == "__main__":
    run_migration()
