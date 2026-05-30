import psycopg2

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"

def inspect():
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()
        
        cur.execute("SELECT id, first_name, last_name, email_address, status FROM public.crm_contacts;")
        rows = cur.fetchall()
        print(f"Total contacts: {len(rows)}")
        for r in rows:
            print(f"ID: {r[0]} | Name: {r[1]} {r[2]} | Email: {r[3]} | Status: {r[4]}")
            
        cur.close()
        conn.close()
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    inspect()
