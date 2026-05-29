import psycopg2

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"

def inspect():
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()
        
        # Get all schemas
        cur.execute("SELECT schema_name FROM information_schema.schemata;")
        schemas = [row[0] for row in cur.fetchall()]
        
        print(f"Total schemas: {len(schemas)}")
        
        for schema in schemas:
            # Check if crm_contacts exists in this schema
            cur.execute("""
                SELECT EXISTS (
                    SELECT 1 
                    FROM information_schema.tables 
                    WHERE table_schema = %s AND table_name = 'crm_contacts'
                );
            """, (schema,))
            exists = cur.fetchone()[0]
            if exists:
                print(f"\nSchema '{schema}' has 'crm_contacts' table!")
                # Get columns
                cur.execute("""
                    SELECT column_name, data_type 
                    FROM information_schema.columns 
                    WHERE table_schema = %s AND table_name = 'crm_contacts';
                """, (schema,))
                cols = cur.fetchall()
                print("Columns:")
                for col in cols:
                    print(f"  - {col[0]}: {col[1]}")
            else:
                pass
                
        cur.close()
        conn.close()
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    inspect()
