"""
Multi-Tenant Seed Script
Creates:
1. Super Admin: admin@crmoctubus.com / Admin@123
2. Tenant 1: Apex Tech Solutions (admin@apextech.com / Apex@123)
   - Configured with ERPNext:
     Base URL: http://157.173.96.252:8001
     API Key/Secret: token c0d08f2244b617e:09b118c8464398e
3. Tenant 2: BlueStar Logistics (admin@bluestar.com / Blue@123)
   - Configured with separate mock ERPNext URL
4. Tenant 3: CloudNova Inc (admin@cloudnova.com / Cloud@123)
   - Unconfigured / standalone
"""
import sys
import os
import uuid
import secrets

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import text
from app.database import engine, SessionLocal, Base
from app import models
from app.auth import get_password_hash, setup_tenant_database
from app.utils import get_utc_now

def run_seed():
    print(">>> 1. Ensuring Database Tables & Models Exist in Public Schema...")
    with engine.begin() as conn:
        conn.execute(text("CREATE SCHEMA IF NOT EXISTS public"))
        models.Base.metadata.create_all(bind=conn)
        
        # Alter columns if missing
        alter_queries = [
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS app_password VARCHAR(255)",
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS temp_password VARCHAR(255)",
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_onboarding_completed BOOLEAN DEFAULT TRUE",
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE",
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS google_sub VARCHAR",
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS gcal_email VARCHAR",
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS google_refresh_token TEXT",
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS google_access_token TEXT",
            "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS google_token_expiry TIMESTAMP WITH TIME ZONE",
            "ALTER TABLE public.integrations ADD COLUMN IF NOT EXISTS company_id VARCHAR(255)",
            "ALTER TABLE public.integrations ADD COLUMN IF NOT EXISTS api_secret VARCHAR(255)",
            "ALTER TABLE public.integrations ADD COLUMN IF NOT EXISTS webhook_secret VARCHAR(255)",
            "ALTER TABLE public.integrations ADD COLUMN IF NOT EXISTS sync_direction VARCHAR(50) DEFAULT '2_way'",
            "ALTER TABLE public.integrations ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()",
            "ALTER TABLE public.integrations ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()"
        ]
        for q in alter_queries:
            try:
                conn.execute(text(q))
            except Exception as ex:
                print(f"Warning running {q}: {ex}")

    db = SessionLocal()
    try:
        db.execute(text("SET search_path TO public"))

        print("\n>>> 2. Creating Super Admin User...")
        admin_user = db.query(models.User).filter(models.User.email == "admin@crmoctubus.com").first()
        if not admin_user:
            admin_user = models.User(
                email="admin@crmoctubus.com",
                first_name="Super",
                last_name="Admin",
                role="super_admin",
                hashed_password=get_password_hash("Admin@123"),
                is_active=True,
                is_onboarding_completed=True
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            print(f"✓ Created Super Admin (ID: {admin_user.id})")
        else:
            print(f"✓ Super Admin already exists (ID: {admin_user.id})")

        # Tenant definitions
        tenants_data = [
            {
                "email": "admin@apextech.com",
                "first_name": "Apex",
                "last_name": "Admin",
                "password": "Apex@123",
                "company_name": "Apex Tech Solutions",
                "abbr": "ATS",
                "erp_url": "http://157.173.96.252:8001",
                "erp_token": "token c0d08f2244b617e:09b118c8464398e",
                "sync_direction": "2_way"
            },
            {
                "email": "admin@bluestar.com",
                "first_name": "BlueStar",
                "last_name": "Admin",
                "password": "Blue@123",
                "company_name": "BlueStar Logistics",
                "abbr": "BSL",
                "erp_url": "https://bluestar-erp.frappe.cloud",
                "erp_token": "token 88a1b2c3d4e5f6:99a1b2c3d4e5f6",
                "sync_direction": "2_way"
            },
            {
                "email": "admin@cloudnova.com",
                "first_name": "CloudNova",
                "last_name": "Admin",
                "password": "Cloud@123",
                "company_name": "CloudNova Inc",
                "abbr": "CNI",
                "erp_url": None,
                "erp_token": None,
                "sync_direction": "2_way"
            }
        ]

        for t in tenants_data:
            print(f"\n>>> 3. Setting up Tenant: {t['company_name']} ({t['email']})...")
            user = db.query(models.User).filter(models.User.email == t["email"]).first()
            if not user:
                user = models.User(
                    email=t["email"],
                    first_name=t["first_name"],
                    last_name=t["last_name"],
                    role="admin",
                    hashed_password=get_password_hash(t["password"]),
                    is_active=True,
                    is_onboarding_completed=True
                )
                db.add(user)
                db.commit()
                db.refresh(user)

            # Check / Create Company
            company = db.query(models.Company).filter(models.Company.company_name == t["company_name"]).first()
            if not company:
                company = models.Company(
                    id=str(uuid.uuid4()),
                    company_name=t["company_name"],
                    abbr=t["abbr"],
                    default_currency="INR",
                    country="India",
                    owner_id=user.id
                )
                db.add(company)
                db.commit()
                db.refresh(company)

            user.company_id = company.id
            db.commit()

            # Provision Tenant Schema (comp_<user_id>)
            schema_name = f"comp_{user.id}"
            print(f"  - Provisioning schema '{schema_name}'...")
            setup_tenant_database(db, schema_name)

            # Setup Tenant ERP Integration in public.integrations
            if t["erp_url"]:
                integ = db.query(models.Integration).filter(
                    models.Integration.company_id == company.id,
                    models.Integration.integration_name == "ERPNext"
                ).first()
                if not integ:
                    integ = models.Integration(
                        company_id=company.id,
                        integration_name="ERPNext",
                        base_url=t["erp_url"],
                        api_key=t["erp_token"],
                        webhook_secret=secrets.token_hex(24),
                        sync_direction=t["sync_direction"],
                        is_active=True
                    )
                    db.add(integ)
                    db.commit()
                    db.refresh(integ)
                    print(f"  - Configured ERPNext for {t['company_name']}: Webhook Secret = {integ.webhook_secret}")
                else:
                    integ.base_url = t["erp_url"]
                    integ.api_key = t["erp_token"]
                    if not integ.webhook_secret:
                        integ.webhook_secret = secrets.token_hex(24)
                    db.commit()
                    print(f"  - Updated ERPNext config for {t['company_name']}: Webhook Secret = {integ.webhook_secret}")

            # Seed sample lead in tenant schema to prove isolation
            with engine.begin() as conn:
                conn.execute(text(f"SET search_path TO {schema_name}, public"))
                lead_exists = conn.execute(text(f"SELECT id FROM {schema_name}.leads LIMIT 1")).first()
                if not lead_exists:
                    conn.execute(text(f"""
                        INSERT INTO {schema_name}.leads (id, series, first_name, full_name, email, mobile_no, organization_name, is_from_erp, created_at, updated_at)
                        VALUES (
                            '{str(uuid.uuid4())}',
                            'CRM-LEAD-2026-0001',
                            '{t['abbr']} Sample Lead',
                            '{t['abbr']} Sample Lead',
                            'lead@{t['abbr'].lower()}.example.com',
                            '+919876543210',
                            '{t['company_name']}',
                            FALSE,
                            NOW(),
                            NOW()
                        )
                    """))
                    print(f"  - Seeded initial lead in {schema_name}.leads")

        print("\n========================================================")
        print("SEEDING COMPLETED SUCCESSFULLY!")
        print("========================================================")

    finally:
        db.close()

if __name__ == "__main__":
    run_seed()
