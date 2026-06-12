from app.database import engine
from sqlalchemy import text

def create_table_all_schemas():
    with engine.begin() as conn:
        schemas_res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'")).fetchall()
        schemas = [row[0] for row in schemas_res]
        
        for schema in schemas:
            print(f"Creating lead_permissions in {schema}...")
            conn.execute(text(f"""
                CREATE TABLE IF NOT EXISTS {schema}.lead_permissions (
                    id SERIAL PRIMARY KEY,
                    lead_id VARCHAR(50) NOT NULL,
                    user_id INTEGER NOT NULL,
                    user_email VARCHAR(255) NOT NULL,
                    can_read BOOLEAN DEFAULT TRUE,
                    can_write BOOLEAN DEFAULT FALSE,
                    can_submit BOOLEAN DEFAULT FALSE,
                    can_share BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE,
                    CONSTRAINT fk_lead FOREIGN KEY(lead_id) REFERENCES {schema}.leads(id) ON DELETE CASCADE
                );
                CREATE INDEX IF NOT EXISTS ix_{schema}_lead_permissions_id ON {schema}.lead_permissions (id);
                CREATE INDEX IF NOT EXISTS ix_{schema}_lead_permissions_lead_id ON {schema}.lead_permissions (lead_id);
            """))

if __name__ == "__main__":
    create_table_all_schemas()
