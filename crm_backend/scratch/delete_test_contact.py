import psycopg2

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"

def remove_test_data():
    try:
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        cur = conn.cursor()
        
        # Delete contact with email starting with test_ or id = 1
        print("Deleting test contacts...")
        cur.execute("""
            DELETE FROM public.crm_contacts 
            WHERE id = 1 OR email_address LIKE 'test_%%';
        """)
        rows_deleted = cur.rowcount
        print(f"Successfully deleted {rows_deleted} test contact record(s)!")
        
        # Verify remaining records
        cur.execute("SELECT id, first_name, last_name, email_address FROM public.crm_contacts;")
        remaining = cur.fetchall()
        print(f"\nRemaining contacts in database ({len(remaining)}):")
        for r in remaining:
            print(f"  - ID: {r[0]} | Name: {r[1]} {r[2]} | Email: {r[3]}")
            
        cur.close()
        conn.close()
    except Exception as e:
        print("Error during deletion:", e)

if __name__ == "__main__":
    remove_test_data()
