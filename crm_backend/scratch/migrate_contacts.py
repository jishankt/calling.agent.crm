import psycopg2

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"

def migrate():
    try:
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        cur = conn.cursor()
        
        print("Checking public.crm_contacts columns before migration...")
        cur.execute("""
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public' AND table_name = 'crm_contacts';
        """)
        cols_before = [row[0] for row in cur.fetchall()]
        print("Existing columns:", cols_before)
        
        if "supplier_id" not in cols_before:
            print("Adding supplier_id column to public.crm_contacts...")
            cur.execute("ALTER TABLE public.crm_contacts ADD COLUMN supplier_id INTEGER;")
            print("Successfully added supplier_id column!")
        else:
            print("supplier_id column already exists.")
            
        print("\nVerifying columns after migration...")
        cur.execute("""
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public' AND table_name = 'crm_contacts';
        """)
        cols_after = cur.fetchall()
        for col in cols_after:
            print(f"  - {col[0]}: {col[1]}")
            
        cur.close()
        conn.close()
    except Exception as e:
        print("Migration failed with error:", e)

if __name__ == "__main__":
    migrate()
