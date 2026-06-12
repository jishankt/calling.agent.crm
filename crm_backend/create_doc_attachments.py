from app.database import engine
from sqlalchemy import text

def create_table_all_schemas():
    with engine.begin() as conn:
        schemas_res = conn.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'")).fetchall()
        schemas = [row[0] for row in schemas_res]
        
        for schema in schemas:
            print(f"Creating document_attachments in {schema}...")
            conn.execute(text(f"""
                CREATE TABLE IF NOT EXISTS {schema}.document_attachments (
                    id SERIAL PRIMARY KEY,
                    doc_type VARCHAR(50) NOT NULL,
                    doc_id VARCHAR(50) NOT NULL,
                    file_name VARCHAR(255) NOT NULL,
                    file_path VARCHAR(255) NOT NULL,
                    file_type VARCHAR(100),
                    file_size INTEGER,
                    uploaded_by VARCHAR(255),
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
                CREATE INDEX IF NOT EXISTS ix_{schema}_doc_attachments_id ON {schema}.document_attachments (id);
                CREATE INDEX IF NOT EXISTS ix_{schema}_doc_attachments_doc_type ON {schema}.document_attachments (doc_type);
                CREATE INDEX IF NOT EXISTS ix_{schema}_doc_attachments_doc_id ON {schema}.document_attachments (doc_id);
            """))

if __name__ == "__main__":
    create_table_all_schemas()
