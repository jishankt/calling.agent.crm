# Monkeypatch bcrypt to fix passlib compatibility with bcrypt >= 4.0.0 / 5.0.0
import bcrypt
# Truncate password to 72 bytes to avoid ValueError: password cannot be longer than 72 bytes
_original_hashpw = bcrypt.hashpw
def _patched_hashpw(password, salt):
    if isinstance(password, str):
        password_bytes = password.encode('utf-8')
    else:
        password_bytes = password
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
    return _original_hashpw(password_bytes, salt)
bcrypt.hashpw = _patched_hashpw

_original_checkpw = bcrypt.checkpw
def _patched_checkpw(password, hashed_password):
    if isinstance(password, str):
        password_bytes = password.encode('utf-8')
    else:
        password_bytes = password
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
    return _original_checkpw(password_bytes, hashed_password)
bcrypt.checkpw = _patched_checkpw

# Add __about__ module to avoid warning: (trapped) error reading bcrypt version
if not hasattr(bcrypt, "__about__"):
    bcrypt.__about__ = type('About', (object,), {'__version__': bcrypt.__version__})

from sqlalchemy import text
from app.models import Base
from fastapi import HTTPException, status, Depends, Request
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from sqlalchemy.orm import Session

# Configuration
SECRET_KEY = "your-secret-key-keep-it-hidden"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="login", auto_error=False)

def get_optional_current_user(request: Request, token: str = Depends(oauth2_scheme_optional)):
    if not token:
        return None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except Exception:
        return None

def get_password_hash(password):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    if not hashed_password:
        return False
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        return False

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(request: Request, token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        try:
            from app.api.activity_log import set_activity_user
            set_activity_user(email)
        except Exception:
            pass
        
        # Trial Expiry & Start Logic
        trial_ends_at_str = payload.get("trial_ends_at")
        trial_starts_at_str = payload.get("trial_starts_at")
        
        allowed_paths = ["/api/login", "/api/auth", "/api/billing", "/api/users/me"]
        path = request.url.path
        
        # Super admin and unlimited trial bypass
        role = payload.get("role") or ""
        is_unlimited = bool(payload.get("is_unlimited_trial"))
        if not is_unlimited and trial_ends_at_str:
            try:
                ends_dt = datetime.fromisoformat(trial_ends_at_str)
                if (ends_dt - datetime.now(timezone.utc)).days > 60:
                    is_unlimited = True
            except Exception:
                pass

        if not is_unlimited and role not in ["super_admin", "superadmin"]:
            trial_ends_at = None
            if trial_ends_at_str:
                trial_ends_at = datetime.fromisoformat(trial_ends_at_str)

            if trial_starts_at_str:
                trial_starts_at = datetime.fromisoformat(trial_starts_at_str)
                # Only check future start date if the user does NOT have an active trial right now
                if not (trial_ends_at and datetime.now(timezone.utc) < trial_ends_at):
                    if datetime.now(timezone.utc).date() < trial_starts_at.date():
                        if not any(path.startswith(allowed) for allowed in allowed_paths):
                            raise HTTPException(
                                status_code=403,
                                detail=f"Your trial extension begins on {trial_starts_at.strftime('%Y-%m-%d')}."
                            )
                        
            if trial_ends_at:
                if datetime.now(timezone.utc) > trial_ends_at:
                    if not any(path.startswith(allowed) for allowed in allowed_paths):
                        raise HTTPException(
                            status_code=403,
                            detail="Trial Expired. Please upgrade to continue."
                        )

        return {
            "email": email,
            "role": payload.get("role"),
            "roles": payload.get("roles") or ([payload.get("role")] if payload.get("role") else []),
            "user_id": payload.get("user_id"),
            "company_name": payload.get("company_name"),
            "company_id": payload.get("company_id") 
        }
    except JWTError:
        raise credentials_exception
def setup_tenant_database(db: Session, schema_name: str):
    try:
        db.execute(text(f"CREATE SCHEMA IF NOT EXISTS {schema_name}"))
        db.commit()

        # Provision all SQLAlchemy metadata tables in the new tenant schema
        conn = db.connection()
        conn.execute(text(f"SET search_path TO {schema_name}"))
        Base.metadata.create_all(bind=conn)
        db.commit()

        # ==========================================
        # 1. 22 NEW TABLES (FROM migrate_db.py)
        # ==========================================

        # 1. gender_master
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.gender_master (
                id SERIAL PRIMARY KEY,
                name VARCHAR UNIQUE NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                sort_order INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 2. salutation_master
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.salutation_master (
                id SERIAL PRIMARY KEY,
                name VARCHAR(50) UNIQUE NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                sort_order INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 3. country_master
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.country_master (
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
        """))

        # 4. states
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.states (
                id VARCHAR(36) PRIMARY KEY,
                state_name VARCHAR(255) NOT NULL,
                country_id INTEGER REFERENCES {schema_name}.country_master(id) ON DELETE CASCADE
            );
        """))

        # 5. currency_master
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.currency_master (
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
        """))

        # 6. opportunity_types
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.opportunity_types (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL,
                description TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                sort_order INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 7. sales_stages
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_stages (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL,
                description TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                sort_order INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 8. customer_groups
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.customer_groups (
                id SERIAL PRIMARY KEY,
                group_name VARCHAR(255) UNIQUE NOT NULL,
                parent_group_id INTEGER REFERENCES {schema_name}.customer_groups(id) ON DELETE SET NULL,
                is_group BOOLEAN DEFAULT FALSE,
                default_price_list VARCHAR(100),
                default_payment_terms VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE,
                created_by VARCHAR(100)
            );
        """))

        # 9. customers
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.customers (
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
                customer_group_id INTEGER REFERENCES {schema_name}.customer_groups(id) ON DELETE SET NULL
            );
        """))

        # 10. customer_addresses
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.customer_addresses (
                id VARCHAR PRIMARY KEY,
                customer_id VARCHAR REFERENCES {schema_name}.customers(id) ON DELETE CASCADE,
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
        """))

        # 11. customer_contacts
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.customer_contacts (
                id VARCHAR PRIMARY KEY,
                customer_id VARCHAR REFERENCES {schema_name}.customers(id) ON DELETE CASCADE,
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
        """))

        # 12. customer_documents
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.customer_documents (
                id VARCHAR PRIMARY KEY,
                customer_id VARCHAR REFERENCES {schema_name}.customers(id) ON DELETE CASCADE,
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
        """))

        # 13. customer_bank_accounts
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.customer_bank_accounts (
                id VARCHAR PRIMARY KEY,
                customer_id VARCHAR REFERENCES {schema_name}.customers(id) ON DELETE CASCADE,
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
        """))

        # 14. customer_group_credit_limits
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.customer_group_credit_limits (
                id SERIAL PRIMARY KEY,
                group_id INTEGER REFERENCES {schema_name}.customer_groups(id) ON DELETE CASCADE,
                company_id VARCHAR NOT NULL,
                credit_limit NUMERIC(15, 2) DEFAULT 0.00,
                bypass_credit_limit_check BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 15. price_lists
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.price_lists (
                id SERIAL PRIMARY KEY,
                price_list_name VARCHAR(255) UNIQUE NOT NULL,
                currency VARCHAR(10) DEFAULT 'INR',
                is_default BOOLEAN DEFAULT FALSE,
                is_group BOOLEAN DEFAULT FALSE,
                parent_price_list_id INTEGER REFERENCES {schema_name}.price_lists(id) ON DELETE SET NULL,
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
        """))

        # 16. tax_categories
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.tax_categories (
                id SERIAL PRIMARY KEY,
                description TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE,
                created_by VARCHAR(100),
                title VARCHAR(255) UNIQUE NOT NULL
            );
        """))

        # 17. mode_of_payment
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.mode_of_payment (
                id SERIAL PRIMARY KEY,
                mode_name VARCHAR(100) UNIQUE NOT NULL,
                type VARCHAR(50),
                description TEXT,
                is_active BOOLEAN DEFAULT TRUE NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                account_mappings JSON DEFAULT '[]'::json
            );
        """))

        # 18. payment_terms
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.payment_terms (
                id SERIAL PRIMARY KEY,
                term_name VARCHAR(100) UNIQUE NOT NULL,
                invoice_portion NUMERIC(5, 2) DEFAULT 100.00,
                due_date_based_on VARCHAR(50) DEFAULT 'Days after invoice date',
                credit_days INTEGER DEFAULT 0,
                mode_of_payment_id INTEGER REFERENCES {schema_name}.mode_of_payment(id) ON DELETE SET NULL,
                discount_type VARCHAR(20) DEFAULT 'percentage',
                discount_value NUMERIC(10, 2) DEFAULT 0.00,
                description TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 19. payment_terms_templates
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.payment_terms_templates (
                id SERIAL PRIMARY KEY,
                template_name VARCHAR(100) UNIQUE NOT NULL,
                allocate_payment_based_on_terms BOOLEAN DEFAULT FALSE,
                description TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 20. payment_terms_template_rows
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.payment_terms_template_rows (
                id SERIAL PRIMARY KEY,
                template_id INTEGER REFERENCES {schema_name}.payment_terms_templates(id) ON DELETE CASCADE,
                payment_term_id INTEGER REFERENCES {schema_name}.payment_terms(id) ON DELETE CASCADE,
                invoice_portion NUMERIC(5, 2) NOT NULL,
                idx INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 21. addresses
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.addresses (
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
        """))

        # 22. address_links
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.address_links (
                id SERIAL PRIMARY KEY,
                address_id VARCHAR REFERENCES {schema_name}.addresses(id) ON DELETE CASCADE,
                link_doctype VARCHAR(100) NOT NULL,
                link_name VARCHAR(255) NOT NULL,
                link_title VARCHAR(255),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # ==========================================
        # 2. ORIGINAL 17 TABLES
        # ==========================================

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.source_master (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL,
                description VARCHAR(255),
                is_active BOOLEAN DEFAULT TRUE,
                sort_order INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.territories (
                id SERIAL PRIMARY KEY,
                territory_name VARCHAR(100) UNIQUE NOT NULL,
                parent_territory VARCHAR(100),
                is_group BOOLEAN DEFAULT FALSE,
                territory_manager VARCHAR(100),
                country VARCHAR(100) NOT NULL,
                custom_fields JSON DEFAULT '{{}}',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.market_segments (
                id SERIAL PRIMARY KEY,
                name VARCHAR UNIQUE NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                sort_order INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.industries (
                id SERIAL PRIMARY KEY,
                industry_name VARCHAR(100) UNIQUE NOT NULL
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.campaigns (
                id SERIAL PRIMARY KEY,
                campaign_name VARCHAR(255) UNIQUE NOT NULL,
                description TEXT,
                status VARCHAR(50) DEFAULT 'Active',
                created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.custom_fields (
                id SERIAL PRIMARY KEY,
                doctype VARCHAR,
                section VARCHAR,
                label VARCHAR NOT NULL,
                fieldname VARCHAR NOT NULL,
                fieldtype VARCHAR NOT NULL,
                options TEXT,
                idx INTEGER DEFAULT 0
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.activity_logs (
                id SERIAL PRIMARY KEY,
                entity_type VARCHAR,
                entity_id VARCHAR,
                action VARCHAR,
                description TEXT,
                user_email VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.contacts (
                id VARCHAR PRIMARY KEY,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100),
                email VARCHAR UNIQUE,
                phone VARCHAR(20),
                mobile_no VARCHAR(20),
                organization_name VARCHAR(255),
                designation VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.role_permissions (
                id SERIAL PRIMARY KEY,
                role_name VARCHAR(100) NOT NULL,
                doctype VARCHAR(100) NOT NULL,
                can_create BOOLEAN DEFAULT FALSE,
                can_read BOOLEAN DEFAULT FALSE,
                can_write BOOLEAN DEFAULT FALSE,
                can_delete BOOLEAN DEFAULT FALSE,
                can_submit BOOLEAN DEFAULT FALSE,
                can_cancel BOOLEAN DEFAULT FALSE,
                create_if_owner BOOLEAN DEFAULT FALSE,
                read_if_owner BOOLEAN DEFAULT FALSE,
                write_if_owner BOOLEAN DEFAULT FALSE,
                delete_if_owner BOOLEAN DEFAULT FALSE,
                submit_if_owner BOOLEAN DEFAULT FALSE,
                cancel_if_owner BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT uix_role_doctype UNIQUE (role_name, doctype)
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.companies (
                id VARCHAR PRIMARY KEY,
                company_name VARCHAR(255) NOT NULL,
                abbr VARCHAR(50) NOT NULL,
                default_currency VARCHAR(10) NOT NULL,
                country VARCHAR(100) DEFAULT 'India',
                company_size VARCHAR,
                industry VARCHAR,
                business_model VARCHAR,
                company_website VARCHAR,
                is_group BOOLEAN DEFAULT FALSE,
                default_holiday_list VARCHAR(255),
                default_letter_head VARCHAR(255),
                tax_id VARCHAR(100),
                domain VARCHAR(100),
                date_of_establishment DATE,
                parent_company_id VARCHAR REFERENCES {schema_name}.companies(id),
                owner_id INTEGER,
                registration_details TEXT,
                allow_lead_distribution BOOLEAN DEFAULT FALSE,
                lead_distribution_type VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))
        db.commit()

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.users (
                id SERIAL PRIMARY KEY,
                email VARCHAR UNIQUE NOT NULL,
                hashed_password VARCHAR,
                app_password VARCHAR,
                first_name VARCHAR,
                middle_name VARCHAR,
                last_name VARCHAR,
                temp_password VARCHAR,
                language VARCHAR DEFAULT 'English',
                timezone VARCHAR DEFAULT 'Asia/Kolkata',
                gender VARCHAR,
                phone VARCHAR,
                mobile VARCHAR,
                birth_date DATE,
                location VARCHAR,
                country VARCHAR,
                designation VARCHAR DEFAULT 'Employee',
                employee_type VARCHAR,
                position VARCHAR,
                primary_goal VARCHAR,
                current_workflow VARCHAR,
                team_structure VARCHAR,
                custom_fields JSON,
                is_recording BOOLEAN DEFAULT FALSE,
                role VARCHAR DEFAULT 'user',
                roles JSON DEFAULT '[]'::json,
                trial_ends_at TIMESTAMP WITH TIME ZONE,
                company_id VARCHAR REFERENCES {schema_name}.companies(id) ON DELETE SET NULL
            );
        """))
        db.commit()

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.leads (
                id VARCHAR PRIMARY KEY,
                series VARCHAR(50) UNIQUE NOT NULL,
                salutation VARCHAR(10),
                first_name VARCHAR(100) NOT NULL,
                middle_name VARCHAR(100),
                last_name VARCHAR(100),
                full_name VARCHAR(210),
                gender VARCHAR(20),
                status VARCHAR DEFAULT 'Lead',
                job_title VARCHAR(100),
                lead_owner VARCHAR(100),
                assigned_to VARCHAR(100),
                lead_type VARCHAR(50),
                request_type VARCHAR(100),
                source VARCHAR,
                lead_category VARCHAR(50),
                disposition VARCHAR(50),
                email VARCHAR UNIQUE,
                mobile_no VARCHAR(20),
                phone VARCHAR(20),
                phone_ext VARCHAR(10),
                whatsapp VARCHAR(20),
                website VARCHAR(255),
                primary_contact VARCHAR(255),
                image VARCHAR,
                organization_name VARCHAR(255),
                annual_revenue VARCHAR(100),
                territory VARCHAR(100),
                no_of_employees VARCHAR(50),
                industry VARCHAR(100),
                fax VARCHAR(20),
                market_segment VARCHAR(100),
                currency VARCHAR(50),
                address_line_1 VARCHAR(255),
                address_line_2 VARCHAR(255),
                landmark VARCHAR(255),
                city VARCHAR(100),
                state_province VARCHAR(100),
                country VARCHAR(100) DEFAULT 'India',
                postal_code VARCHAR(20),
                address_type VARCHAR(50) DEFAULT 'Office',
                qualification_status VARCHAR(50) DEFAULT 'Unqualified',
                qualified_by VARCHAR(100),
                qualified_on DATE,
                company VARCHAR(255),
                campaign_name VARCHAR(100),
                print_language VARCHAR(50) DEFAULT 'English',
                disabled BOOLEAN DEFAULT FALSE,
                unsubscribed BOOLEAN DEFAULT FALSE,
                blog_subscriber BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE,
                custom_fields JSON DEFAULT '{{}}'
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.territory_targets (
                id SERIAL PRIMARY KEY,
                territory_id INTEGER REFERENCES {schema_name}.territories(id) ON DELETE CASCADE,
                item_group VARCHAR(100),
                fiscal_year VARCHAR(20) NOT NULL,
                target_qty FLOAT DEFAULT 0,
                target_amount NUMERIC(15, 2) DEFAULT 0,
                target_distribution VARCHAR(100),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.opportunities (
                id VARCHAR PRIMARY KEY,
                lead_id VARCHAR,
                deal_value NUMERIC(15, 2),
                closing_date DATE NOT NULL,
                series VARCHAR DEFAULT 'CRM-OPP-.YYYY.-',
                opportunity_from VARCHAR NOT NULL,
                lead_name VARCHAR NOT NULL,
                title VARCHAR NOT NULL,
                company VARCHAR NOT NULL,
                status VARCHAR DEFAULT 'Open',
                
                contact_person VARCHAR,
                job_title VARCHAR,                
                contact_email VARCHAR,
                contact_phone VARCHAR,
                primary_contact_number VARCHAR,    
                alternative_number VARCHAR,       
                whatsapp VARCHAR,                 
                tags VARCHAR,                      
                
                territory VARCHAR,
                currency VARCHAR(10) DEFAULT 'INR',
                probability FLOAT DEFAULT 50.0,
                source VARCHAR,
                opportunity_type VARCHAR,
                opportunity_owner VARCHAR,
                assigned_to VARCHAR,
                no_of_employees VARCHAR,
                industry VARCHAR,
                annual_revenue NUMERIC(15, 2),
                market_segment VARCHAR,
                website VARCHAR,
                city VARCHAR,
                state_province VARCHAR,
                country VARCHAR DEFAULT 'India',
                stage VARCHAR DEFAULT 'Prospecting',
                print_language VARCHAR,
                opportunity_date DATE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.opportunity_items (
                id VARCHAR PRIMARY KEY,
                opportunity_id VARCHAR NOT NULL,
                item_code VARCHAR NOT NULL,
                description VARCHAR,
                qty NUMERIC(15, 2) DEFAULT 0,
                rate NUMERIC(15, 2) DEFAULT 0,
                amount NUMERIC(15, 2) DEFAULT 0,
                CONSTRAINT fk_opportunity
                    FOREIGN KEY(opportunity_id) 
                    REFERENCES {schema_name}.opportunities(id)
                    ON DELETE CASCADE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.lead_tasks (
                id SERIAL PRIMARY KEY,
                lead_id VARCHAR NOT NULL,
                title VARCHAR NOT NULL,
                description TEXT,
                due_date TIMESTAMP WITHOUT TIME ZONE,
                assigned_to VARCHAR,
                status VARCHAR DEFAULT 'Pending',
                attachments VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.lead_events (
                id SERIAL PRIMARY KEY,
                lead_id VARCHAR REFERENCES {schema_name}.leads(id),
                category VARCHAR DEFAULT 'Event',
                summary VARCHAR NOT NULL,
                description VARCHAR,
                date TIMESTAMP WITH TIME ZONE,
                timezone VARCHAR,
                assigned_to VARCHAR,
                attachments VARCHAR,
                is_public BOOLEAN DEFAULT FALSE,
                google_event_id VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.lead_attachments (
                id SERIAL PRIMARY KEY,
                lead_id VARCHAR REFERENCES {schema_name}.leads(id),
                file_name VARCHAR NOT NULL,
                file_path VARCHAR NOT NULL,
                file_type VARCHAR,
                file_size INTEGER,
                uploaded_by VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"Error Initializing Tenant: {e}")
        return False


# SALES ORDER DB

        # 1. Main Sales Orders Table
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_orders (
                id SERIAL PRIMARY KEY,
                customer VARCHAR NOT NULL,
                delivery_date DATE,
                order_type VARCHAR,
                "current_date" DATE NOT NULL,
                series VARCHAR,
                cost_center VARCHAR,
                project VARCHAR,
                currency VARCHAR(10) DEFAULT 'AED',
                price_list VARCHAR,
                mode_of_payment VARCHAR,
                tax_category VARCHAR,
                sales_taxes_template VARCHAR,
                
                total_quantity NUMERIC(15, 2) DEFAULT 0.0,
                subtotal NUMERIC(15, 2) DEFAULT 0.0,
                total_taxes NUMERIC(15, 2) DEFAULT 0.0,
                net_total NUMERIC(15, 2) DEFAULT 0.0,
                grand_total NUMERIC(15, 2) DEFAULT 0.0,
                advance_paid NUMERIC(15, 2) DEFAULT 0.0,
                
                additional_discount_amount NUMERIC(15, 2) DEFAULT 0.0,
                additional_discount_percent NUMERIC(5, 2) DEFAULT 0.0,
                additional_discount_on VARCHAR,
                coupon_code VARCHAR,
                
                payment_terms_template VARCHAR,
                tc_name VARCHAR,
                terms_and_conditions TEXT,
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 2. Sales Order Items Table
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_order_items (
                id SERIAL PRIMARY KEY,
                sales_order_id INTEGER NOT NULL,
                item_code VARCHAR,
                item_name VARCHAR,
                qty NUMERIC(15, 2) DEFAULT 0.0,
                rate NUMERIC(15, 2) DEFAULT 0.0,
                amount NUMERIC(15, 2) DEFAULT 0.0,
                tax NUMERIC(5, 2) DEFAULT 0.0,
                discount NUMERIC(15, 2) DEFAULT 0.0,
                total NUMERIC(15, 2) DEFAULT 0.0,
                CONSTRAINT fk_so_item
                    FOREIGN KEY(sales_order_id) 
                    REFERENCES {schema_name}.sales_orders(id)
                    ON DELETE CASCADE
            );
        """))

        # 3. Sales Order Taxes Table
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_order_taxes (
                id SERIAL PRIMARY KEY,
                sales_order_id INTEGER NOT NULL,
                tax_type VARCHAR,
                account_head VARCHAR,
                tax_rate NUMERIC(5, 2) DEFAULT 0.0,
                amount NUMERIC(15, 2) DEFAULT 0.0,
                total NUMERIC(15, 2) DEFAULT 0.0,
                CONSTRAINT fk_so_tax
                    FOREIGN KEY(sales_order_id) 
                    REFERENCES {schema_name}.sales_orders(id)
                    ON DELETE CASCADE
            );
        """))



        # PROJECTS 


                # 1. MAIN PROJECTS TABLE
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.projects (
                id SERIAL PRIMARY KEY,
                series VARCHAR NOT NULL DEFAULT 'PROJ-.####',
                from_template VARCHAR,
                project_name VARCHAR NOT NULL,
                expected_start_date DATE,
                status VARCHAR DEFAULT 'Open',
                expected_end_date DATE,
                project_type VARCHAR,
                priority VARCHAR DEFAULT 'Medium',
                is_active VARCHAR DEFAULT 'Yes',
                department VARCHAR,
                percent_complete_method VARCHAR DEFAULT 'Task Completion',
                
                -- Customer Details
                customer VARCHAR,
                sales_order VARCHAR,
                
                -- Notes (WYSIWYG HTML Content)
                notes TEXT,
                
                -- Costing and Billing
                estimated_cost NUMERIC(15, 2) DEFAULT 0.0,
                default_cost_center VARCHAR,
                company VARCHAR NOT NULL,
                
                -- Monitor Progress Section
                collect_progress BOOLEAN DEFAULT FALSE,
                holiday_list VARCHAR,
                frequency_to_collect_progress VARCHAR DEFAULT 'Hourly',
                from_time TIME,
                to_time TIME,
                subject VARCHAR,
                message TEXT,
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 2. CHILD TABLE FOR PROJECT USERS (Multi-row grid-ന് വേണ്ടി)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.project_users (
                id SERIAL PRIMARY KEY,
                project_id INTEGER NOT NULL REFERENCES {schema_name}.projects(id) ON DELETE CASCADE,
                "user" VARCHAR NOT NULL,
                full_name VARCHAR,
                view_attachments BOOLEAN DEFAULT FALSE,
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))


        # 3. COST CENTERS TABLE
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.cost_centers (
                id SERIAL PRIMARY KEY,
                cost_center_name VARCHAR NOT NULL,
                cost_center_number VARCHAR,
                parent_cost_center VARCHAR NOT NULL,
                company_id VARCHAR REFERENCES {schema_name}.companies(id),
                company VARCHAR NOT NULL DEFAULT '',
                is_group BOOLEAN DEFAULT FALSE,
                disabled BOOLEAN DEFAULT FALSE,
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))



        # ---------------------------------------------------------
        # PROJECT TEMPLATES TABLE (Parent)
        # ---------------------------------------------------------
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.project_templates (
                id SERIAL PRIMARY KEY,
                name VARCHAR NOT NULL,
                project_type VARCHAR,
                
                -- Standard Tenant Tracking Fields (from your pattern)
                company_id VARCHAR REFERENCES {schema_name}.companies(id),
                company VARCHAR NOT NULL DEFAULT '',
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # ---------------------------------------------------------
        # PROJECT TEMPLATE TASKS TABLE (Child)
        # ---------------------------------------------------------
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.project_template_tasks (
                id SERIAL PRIMARY KEY,
                
                -- Foreign key strictly linked to the parent template in the same schema
                project_template_id INTEGER NOT NULL REFERENCES {schema_name}.project_templates(id) ON DELETE CASCADE,
                
                -- Exact fields as required
                task VARCHAR NOT NULL,
                subject VARCHAR,
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))




                # TERMS AND CONDITIONS TABLE
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.terms_and_conditions (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                terms_and_conditions TEXT NOT NULL,
                
                -- Standard Tenant Tracking Fields
                company_id VARCHAR REFERENCES {schema_name}.companies(id),
                company VARCHAR NOT NULL DEFAULT '',
                
                -- Audit Fields
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))


        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_invoices (
                id SERIAL PRIMARY KEY,
                doc_status VARCHAR(255) DEFAULT 'Draft',
                customer VARCHAR(255) NOT NULL,
                date DATE NOT NULL,
                posting_time VARCHAR(50),
                company_tax_id VARCHAR(100),
                edit_posting_date BOOLEAN DEFAULT FALSE,
                payment_due_date DATE,
                against_issue VARCHAR(255),
                include_payment_pos BOOLEAN DEFAULT FALSE,
                is_return BOOLEAN DEFAULT FALSE,
                is_rate_adjustment BOOLEAN DEFAULT FALSE,
                discount_approval VARCHAR(255),
                series VARCHAR(100),
                cost_center VARCHAR(255),
                project VARCHAR(255),
                scan_barcode VARCHAR(255),
                update_stock BOOLEAN DEFAULT FALSE,
                total_quantity NUMERIC(15, 6) DEFAULT 0.0,
                total_aed NUMERIC(15, 6) DEFAULT 0.0,
                tax_category VARCHAR(100),
                shipping_rule VARCHAR(255),
                incoterm VARCHAR(255),
                sales_taxes_template VARCHAR(255),
                delivery_charges NUMERIC(15, 6) DEFAULT 0.0,
                total_taxes NUMERIC(15, 6) DEFAULT 0.0,
                grand_total NUMERIC(15, 6) DEFAULT 0.0,
                rounding_adjustment NUMERIC(15, 6) DEFAULT 0.0,
                use_default_cost_center BOOLEAN DEFAULT FALSE,
                rounded_total NUMERIC(15, 6) DEFAULT 0.0,
                total_advance NUMERIC(15, 6) DEFAULT 0.0,
                outstanding_amount NUMERIC(15, 6) DEFAULT 0.0,
                apply_additional_discount_on VARCHAR(100),
                additional_discount_percentage NUMERIC(15, 6) DEFAULT 0.0,
                is_cash_or_non_trade BOOLEAN DEFAULT FALSE,
                additional_discount_amount NUMERIC(15, 6) DEFAULT 0.0,
                payment_terms TEXT,
                tc_name VARCHAR(255),
                letter_head VARCHAR(255),
                group_same_items BOOLEAN DEFAULT FALSE,
                customer_address VARCHAR(255),
                contact_person VARCHAR(255),
                territory VARCHAR(255),
                shipping_address_name VARCHAR(255),
                dispatch_address_name VARCHAR(255),
                customer_gstin VARCHAR(100),
                company_address_name VARCHAR(255),
                company_contact_person VARCHAR(255),
                company_trn VARCHAR(100),
                company_address_display TEXT
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_invoice_payment_schedules (
                id SERIAL PRIMARY KEY,
                sales_invoice_id INTEGER REFERENCES {schema_name}.sales_invoices(id) ON DELETE CASCADE,
                payment_term VARCHAR(255),
                description TEXT,
                due_date DATE,
                invoice_portion NUMERIC(15, 6) DEFAULT 0.0,
                payment_amount NUMERIC(15, 6) DEFAULT 0.0
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_invoice_team (
                id SERIAL PRIMARY KEY,
                sales_invoice_id INTEGER REFERENCES {schema_name}.sales_invoices(id) ON DELETE CASCADE,
                sales_person VARCHAR(255),
                contribution NUMERIC(15, 6) DEFAULT 0.0,
                contribution_net_total NUMERIC(15, 6) DEFAULT 0.0,
                commission_rate NUMERIC(15, 6) DEFAULT 0.0,
                incentives NUMERIC(15, 6) DEFAULT 0.0
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_invoice_taxes (
                id SERIAL PRIMARY KEY,
                sales_invoice_id INTEGER REFERENCES {schema_name}.sales_invoices(id) ON DELETE CASCADE,
                tax_type VARCHAR(255),
                account_head VARCHAR(255),
                tax_rate NUMERIC(15, 6),
                amount NUMERIC(15, 6),
                total NUMERIC(15, 6)
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_invoice_advances (
                id SERIAL PRIMARY KEY,
                sales_invoice_id INTEGER REFERENCES {schema_name}.sales_invoices(id) ON DELETE CASCADE,
                reference_name VARCHAR(255),
                remarks TEXT,
                advance_amount NUMERIC(15, 6) DEFAULT 0.0,
                allocated_amount NUMERIC(15, 6) DEFAULT 0.0,
                difference_posting_date DATE
            );
        """))

        # Delivery Note Tables
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.delivery_notes (
                id SERIAL PRIMARY KEY,
                series VARCHAR(255),
                date DATE,
                posting_time VARCHAR(255),
                is_return BOOLEAN DEFAULT FALSE,
                customer VARCHAR(255) NOT NULL,
                cost_center VARCHAR(255),
                project VARCHAR(255),
                currency VARCHAR(255) DEFAULT 'AED',
                price_list VARCHAR(255),
                tax_category VARCHAR(255),
                sales_taxes_template VARCHAR(255),
                total_quantity NUMERIC(15, 6) DEFAULT 0.0,
                subtotal NUMERIC(15, 6) DEFAULT 0.0,
                total_taxes NUMERIC(15, 6) DEFAULT 0.0,
                net_total NUMERIC(15, 6) DEFAULT 0.0,
                grand_total NUMERIC(15, 6) DEFAULT 0.0,
                additional_discount_amount NUMERIC(15, 6) DEFAULT 0.0,
                additional_discount_percent NUMERIC(15, 6) DEFAULT 0.0,
                additional_discount_on VARCHAR(255),
                customer_address VARCHAR(255),
                contact_person VARCHAR(255),
                territory VARCHAR(255),
                shipping_address_name VARCHAR(255),
                dispatch_address_name VARCHAR(255),
                customer_gstin VARCHAR(255),
                company_address_name VARCHAR(255),
                company_contact_person VARCHAR(255),
                company_trn VARCHAR(255),
                company_address_display TEXT,
                tc_name VARCHAR(255),
                tc_details TEXT,
                source VARCHAR(255),
                campaign VARCHAR(255),
                inter_company_order_reference VARCHAR(255),
                company VARCHAR(255),
                amended_from VARCHAR(255),
                letter_head VARCHAR(255),
                assigned_to VARCHAR(255),
                set_source_warehouse VARCHAR(255),
                tags TEXT,
                ignore_pricing_rule BOOLEAN DEFAULT FALSE,
                group_same_items BOOLEAN DEFAULT FALSE,
                doc_status VARCHAR(50) DEFAULT 'Draft',
                attachments JSONB
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.delivery_note_items (
                id SERIAL PRIMARY KEY,
                delivery_note_id INTEGER REFERENCES {schema_name}.delivery_notes(id) ON DELETE CASCADE,
                item_code VARCHAR(100) NOT NULL,
                item_name VARCHAR(255),
                description TEXT,
                qty NUMERIC(15, 6) DEFAULT 0.0,
                rate NUMERIC(15, 6) DEFAULT 0.0,
                amount NUMERIC(15, 6) DEFAULT 0.0,
                total NUMERIC(15, 6) DEFAULT 0.0,
                uom VARCHAR(50)
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.delivery_note_taxes (
                id SERIAL PRIMARY KEY,
                delivery_note_id INTEGER REFERENCES {schema_name}.delivery_notes(id) ON DELETE CASCADE,
                tax_type VARCHAR(255),
                account_head VARCHAR(255),
                tax_rate NUMERIC(15, 6) DEFAULT 0.0,
                amount NUMERIC(15, 6) DEFAULT 0.0,
                total NUMERIC(15, 6) DEFAULT 0.0
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.delivery_note_sales_team (
                id SERIAL PRIMARY KEY,
                delivery_note_id INTEGER REFERENCES {schema_name}.delivery_notes(id) ON DELETE CASCADE,
                sales_person VARCHAR(255),
                contribution NUMERIC(15, 6) DEFAULT 0.0,
                contribution_net_total NUMERIC(15, 6) DEFAULT 0.0,
                commission_rate NUMERIC(15, 6) DEFAULT 0.0,
                incentives NUMERIC(15, 6) DEFAULT 0.0
            );
        """))





        # PAYMENT ENTRY
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.payment_entries (
                id SERIAL PRIMARY KEY,
                series VARCHAR NOT NULL,
                posting_date VARCHAR NOT NULL,
                payment_type VARCHAR NOT NULL,
                mode_of_payment VARCHAR,
                party_type VARCHAR,
                party VARCHAR,
                party_name VARCHAR,
                account_paid_from VARCHAR,
                account_paid_to VARCHAR,
                sales_taxes_template VARCHAR,
                purchase_taxes_template VARCHAR,
                apply_tax_withholding BOOLEAN DEFAULT FALSE,
                project VARCHAR,
                cost_center VARCHAR,
                docstatus VARCHAR DEFAULT 'Draft',
                amended_from VARCHAR,
                company_bank_account VARCHAR,
                party_bank_account VARCHAR,
                contact VARCHAR,
                party_balance FLOAT DEFAULT 0.0,
                account_currency_from VARCHAR,
                account_balance_from FLOAT DEFAULT 0.0
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.payment_entry_taxes (
                id SERIAL PRIMARY KEY,
                payment_entry_id INTEGER REFERENCES {schema_name}.payment_entries(id) ON DELETE CASCADE,
                type VARCHAR NOT NULL,
                account_head VARCHAR NOT NULL,
                tax_rate FLOAT DEFAULT 0.0,
                amount FLOAT DEFAULT 0.0,
                total FLOAT DEFAULT 0.0
            );
        """))

        # TAX TEMPLATES (Sales & Purchase)
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_taxes_templates (
                id SERIAL PRIMARY KEY,
                title VARCHAR NOT NULL,
                company VARCHAR NOT NULL,
                is_default BOOLEAN DEFAULT FALSE,
                disabled BOOLEAN DEFAULT FALSE,
                is_inter_state BOOLEAN DEFAULT FALSE,
                tax_category VARCHAR
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.sales_taxes_template_details (
                id SERIAL PRIMARY KEY,
                template_id INTEGER REFERENCES {schema_name}.sales_taxes_templates(id) ON DELETE CASCADE,
                type VARCHAR NOT NULL,
                account_head VARCHAR NOT NULL,
                tax_rate FLOAT DEFAULT 0.0,
                amount FLOAT DEFAULT 0.0,
                total FLOAT DEFAULT 0.0
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.purchase_taxes_templates (
                id SERIAL PRIMARY KEY,
                title VARCHAR NOT NULL,
                company VARCHAR NOT NULL,
                is_default BOOLEAN DEFAULT FALSE,
                disabled BOOLEAN DEFAULT FALSE,
                is_inter_state BOOLEAN DEFAULT FALSE,
                tax_category VARCHAR
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.purchase_taxes_template_details (
                id SERIAL PRIMARY KEY,
                template_id INTEGER REFERENCES {schema_name}.purchase_taxes_templates(id) ON DELETE CASCADE,
                type VARCHAR NOT NULL,
                account_head VARCHAR NOT NULL,
                tax_rate FLOAT DEFAULT 0.0,
                amount FLOAT DEFAULT 0.0,
                total FLOAT DEFAULT 0.0
            );
        """))

        # 30. bank_accounts
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.bank_accounts (
                id SERIAL PRIMARY KEY,
                account_name VARCHAR NOT NULL,
                company_account VARCHAR NOT NULL,
                company VARCHAR,
                bank VARCHAR NOT NULL,
                account_type VARCHAR,
                account_subtype VARCHAR,
                disabled BOOLEAN DEFAULT FALSE,
                is_default_account BOOLEAN DEFAULT FALSE,
                is_company_account BOOLEAN DEFAULT FALSE,
                iban VARCHAR,
                branch_code VARCHAR,
                bank_account_no VARCHAR,
                last_integration_date DATE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 31. banks
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.banks (
                id SERIAL PRIMARY KEY,
                bank_name VARCHAR NOT NULL,
                website VARCHAR,
                swift_number VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 32. bank_transaction_mappings
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.bank_transaction_mappings (
                id SERIAL PRIMARY KEY,
                bank_id INTEGER REFERENCES {schema_name}.banks(id) ON DELETE CASCADE,
                field_in_bank_transaction VARCHAR NOT NULL,
                column_in_bank_file VARCHAR NOT NULL
            );
        """))

        # 33. bank_account_types
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.bank_account_types (
                id SERIAL PRIMARY KEY,
                account_type VARCHAR NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # 34. bank_account_subtypes
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.bank_account_subtypes (
                id SERIAL PRIMARY KEY,
                account_subtype VARCHAR NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))





        
        # --- Employees Table ---
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.employees (
                id VARCHAR PRIMARY KEY,
                series VARCHAR DEFAULT 'HR-EMP-',
                first_name VARCHAR NOT NULL,
                middle_name VARCHAR,
                last_name VARCHAR,
                gender VARCHAR,
                date_of_birth DATE,
                salutation VARCHAR,
                status VARCHAR DEFAULT 'Active',
                user_id VARCHAR,
                company VARCHAR DEFAULT 'KEPLER TECH LLC',
                department VARCHAR,
                employment_type VARCHAR,
                designation VARCHAR,
                reports_to VARCHAR,
                branch VARCHAR,
                grade VARCHAR,
                
                date_of_joining DATE,
                confirmation_date DATE,
                notice_days INTEGER,
                job_applicant VARCHAR,
                contract_end_date DATE,
                date_of_retirement DATE,
                offer_date DATE,
                
                mobile VARCHAR,
                personal_email VARCHAR,
                prefered_contact_email VARCHAR,
                personal_mobile_number VARCHAR,
                company_email VARCHAR,
                unsubscribed BOOLEAN DEFAULT FALSE,
                reference_mobile_number VARCHAR,
                current_address TEXT,
                permanent_address TEXT,
                current_address_is VARCHAR,
                permanent_address_is VARCHAR,
                
                emergency_contact_name VARCHAR,
                emergency_phone VARCHAR,
                relation VARCHAR,
                
                attendance_device_id VARCHAR,
                holiday_list VARCHAR,
                default_shift VARCHAR,
                expense_approver VARCHAR,
                leave_approver VARCHAR,
                shift_request_approver VARCHAR,
                
                ctc DOUBLE PRECISION,
                salary_currency VARCHAR DEFAULT 'AED',
                salary_mode VARCHAR,
                employee_advance_account VARCHAR,
                payroll_cost_center VARCHAR,
                basic_salary DOUBLE PRECISION,
                hra DOUBLE PRECISION,
                ta DOUBLE PRECISION,
                
                marital_status VARCHAR,
                blood_group VARCHAR,
                family_background TEXT,
                health_details TEXT,
                health_insurance_provider VARCHAR,
                passport_number VARCHAR,
                passport_date_of_issue DATE,
                passport_valid_upto DATE,
                passport_place_of_issue VARCHAR,
                visa_number VARCHAR,
                visa_start_date DATE,
                visa_valid_upto DATE,
                visa_issuing_department VARCHAR,
                labour_card_number VARCHAR,
                labour_card_starting_date DATE,
                labour_card_valid_upto DATE,
                labour_card_issuing_department VARCHAR,
                driving_licence_number VARCHAR,
                driving_licence_issue_date DATE,
                driving_licence_expiry_date DATE,
                driving_licence_place_of_issue VARCHAR,
                emirates_id VARCHAR,
                emirates_id_date_of_issue DATE,
                emirates_id_valid_upto DATE,
                emirates_id_department_of_issue VARCHAR,
                
                visa_attached BOOLEAN DEFAULT FALSE,
                emirates_id_attached BOOLEAN DEFAULT FALSE,
                labour_card_attached BOOLEAN DEFAULT FALSE,
                passport_attached BOOLEAN DEFAULT FALSE,
                driving_license_attached BOOLEAN DEFAULT FALSE,
                insurance_attached BOOLEAN DEFAULT FALSE,
                
                bio TEXT,
                resignation_letter_date DATE,
                exit_interview_held_on DATE,
                leave_encashed VARCHAR,
                relieving_date DATE,
                new_workplace VARCHAR,
                reason_for_leaving TEXT,
                feedback TEXT,
                
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE
            );
        """))

        # --- Employee Profile Tables ---
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.employee_educational_qualifications (
                id SERIAL PRIMARY KEY,
                employee_id VARCHAR REFERENCES {schema_name}.employees(id) ON DELETE CASCADE,
                school VARCHAR,
                qualification VARCHAR,
                level VARCHAR,
                year VARCHAR
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.employee_previous_work_experiences (
                id SERIAL PRIMARY KEY,
                employee_id VARCHAR REFERENCES {schema_name}.employees(id) ON DELETE CASCADE,
                company VARCHAR,
                designation VARCHAR,
                salary VARCHAR,
                address VARCHAR
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.employee_history_in_company (
                id SERIAL PRIMARY KEY,
                employee_id VARCHAR REFERENCES {schema_name}.employees(id) ON DELETE CASCADE,
                branch VARCHAR,
                department VARCHAR,
                designation VARCHAR,
                from_date DATE,
                to_date DATE
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS public.user_area_mappings (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
                region VARCHAR(100),
                countries JSON DEFAULT '[]',
                territories JSON DEFAULT '[]',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.delivery_trips (
                id SERIAL PRIMARY KEY,
                series VARCHAR,
                company VARCHAR,
                driver VARCHAR,
                vehicle VARCHAR,
                driver_address VARCHAR,
                departure_time VARCHAR,
                initial_email_notification_sent BOOLEAN DEFAULT FALSE,
                status VARCHAR DEFAULT 'Draft'
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.delivery_trip_stops (
                id SERIAL PRIMARY KEY,
                trip_id INTEGER REFERENCES {schema_name}.delivery_trips(id) ON DELETE CASCADE,
                customer VARCHAR,
                address_name VARCHAR,
                locked BOOLEAN DEFAULT FALSE,
                delivery_note VARCHAR,
                estimated_arrival VARCHAR
            );
        """))
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.drivers (
                id SERIAL PRIMARY KEY,
                series VARCHAR,
                full_name VARCHAR NOT NULL,
                status VARCHAR DEFAULT 'Active',
                transporter VARCHAR,
                employee VARCHAR,
                cellphone_number VARCHAR,
                address VARCHAR,
                license_number VARCHAR,
                issuing_date VARCHAR,
                expiry_date VARCHAR
            );
        """))

        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.driver_license_categories (
                id SERIAL PRIMARY KEY,
                driver_id INTEGER REFERENCES {schema_name}.drivers(id) ON DELETE CASCADE,
                driver_licence_class VARCHAR,
                description VARCHAR,
                issuing_date VARCHAR,
                expiry_date VARCHAR
            );
        """))
        db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.vehicles (
                id SERIAL PRIMARY KEY,
                license_plate VARCHAR NOT NULL,
                make VARCHAR NOT NULL,
                model VARCHAR NOT NULL,
                owner_email VARCHAR NOT NULL,
                
                odometer_value VARCHAR NOT NULL,
                chassis_no VARCHAR,
                acquisition_date VARCHAR,
                vehicle_value VARCHAR,
                location VARCHAR,
                employee VARCHAR,
                
                insurance_company VARCHAR,
                insurance_start_date VARCHAR,
                policy_no VARCHAR,
                insurance_end_date VARCHAR,
                
                registration_number VARCHAR,
                registration_start_date VARCHAR,
                registration_end_date VARCHAR,
                authority VARCHAR,
                
                bank VARCHAR,
                loan_start_date VARCHAR,
                loan_amount VARCHAR,
                loan_end_date VARCHAR,
                
                fuel_type VARCHAR NOT NULL,
                color VARCHAR,
                fuel_uom VARCHAR NOT NULL,
                wheels VARCHAR,
                last_carbon_check VARCHAR,
                doors VARCHAR
            );
        """))

        db.commit()

        return True
    except Exception as e:
        db.rollback()
        print(f"Error Initializing Tenant: {e}")
        return False

    db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.supplier_quotations (
                id SERIAL PRIMARY KEY,
                series VARCHAR,
                date DATE,
                valid_till DATE,
                quotation_number VARCHAR,
                supplier VARCHAR,
                cost_center VARCHAR,
                project VARCHAR,
                currency VARCHAR DEFAULT '',
                price_list VARCHAR DEFAULT '',
                ignore_pricing_rule BOOLEAN DEFAULT FALSE,
                
                total_quantity FLOAT DEFAULT 0.0,
                total FLOAT DEFAULT 0.0,
                
                tax_category VARCHAR,
                shipping_rule VARCHAR,
                incoterm VARCHAR,
                purchase_taxes_and_charges_template VARCHAR,
                total_taxes_and_charges FLOAT DEFAULT 0.0,
                
                apply_additional_discount_on VARCHAR DEFAULT 'Grand Total',
                additional_discount_percentage FLOAT DEFAULT 0.0,
                additional_discount_amount FLOAT DEFAULT 0.0,
                
                grand_total FLOAT DEFAULT 0.0,
                disable_rounded_total BOOLEAN DEFAULT TRUE,
                
                subtotal FLOAT DEFAULT 0.0,
                net_total FLOAT DEFAULT 0.0,
                taxes_and_charges_added FLOAT DEFAULT 0.0,
                taxes_and_charges_deducted FLOAT DEFAULT 0.0,
                rounded_total FLOAT DEFAULT 0.0,
                rounding_adjustment FLOAT DEFAULT 0.0,
                advance_paid FLOAT DEFAULT 0.0,
                
                tc_name VARCHAR,
                tc_details VARCHAR,
                payment_terms VARCHAR,
                delivery_terms VARCHAR,
                coupon_code VARCHAR,
                source VARCHAR,
                campaign VARCHAR,
                inter_company_order_reference VARCHAR,
                company VARCHAR,
                amended_from VARCHAR,
                sales_partner VARCHAR,
                commission_rate FLOAT DEFAULT 0.0,
                total_commission FLOAT DEFAULT 0.0,
                mode_of_payment VARCHAR,
                
                letter_head VARCHAR,
                group_same_items BOOLEAN DEFAULT FALSE,
                
                status VARCHAR DEFAULT 'Draft',
                assigned_to VARCHAR,
                tags VARCHAR,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

    db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.supplier_quotation_items (
                id SERIAL PRIMARY KEY,
                supplier_quotation_id INTEGER REFERENCES {schema_name}.supplier_quotations(id) ON DELETE CASCADE,
                item_code VARCHAR,
                qty FLOAT DEFAULT 0.0,
                uom VARCHAR,
                rate FLOAT DEFAULT 0.0,
                amount FLOAT DEFAULT 0.0
            );
        """))

    db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.supplier_quotation_taxes (
                id SERIAL PRIMARY KEY,
                supplier_quotation_id INTEGER REFERENCES {schema_name}.supplier_quotations(id) ON DELETE CASCADE,
                type VARCHAR,
                account_head VARCHAR,
                tax_rate FLOAT DEFAULT 0.0,
                amount FLOAT DEFAULT 0.0,
                total FLOAT DEFAULT 0.0
            );
        """))

    db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.user_groups (
                id VARCHAR PRIMARY KEY,
                name VARCHAR UNIQUE NOT NULL,
                members JSON DEFAULT '[]'::json
            );
            CREATE INDEX IF NOT EXISTS ix_{schema_name}_user_groups_name ON {schema_name}.user_groups (name);
        """))

    db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.reports (
                id SERIAL PRIMARY KEY,
                report_name VARCHAR NOT NULL,
                report_type VARCHAR DEFAULT 'Report Builder',
                ref_doctype VARCHAR NOT NULL,
                reference_report VARCHAR,
                is_standard VARCHAR DEFAULT 'No',
                module VARCHAR,
                disabled BOOLEAN DEFAULT FALSE,
                prepared_report BOOLEAN DEFAULT TRUE,
                add_translate_data BOOLEAN DEFAULT FALSE,
                timeout INTEGER DEFAULT 1500,
                assigned_to VARCHAR,
                tags VARCHAR,
                doc_status VARCHAR DEFAULT 'Draft',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """))

    db.execute(text(f"""
            CREATE TABLE IF NOT EXISTS {schema_name}.report_roles (
                id SERIAL PRIMARY KEY,
                report_id INTEGER REFERENCES {schema_name}.reports(id) ON DELETE CASCADE,
                role VARCHAR NOT NULL
            );
        """))

    