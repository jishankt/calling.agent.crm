import psycopg2

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/KyleCrm"

def add_columns():
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()
        
        columns = [
            ("address_line_1", "VARCHAR(255)"),
            ("address_line_2", "VARCHAR(255)"),
            ("landmark", "VARCHAR(255)"),
            ("postal_code", "VARCHAR(20)"),
            ("address_type", "VARCHAR(50) DEFAULT 'Office'")
        ]
        
        for col_name, col_type in columns:
            try:
                cur.execute(f"ALTER TABLE leads ADD COLUMN {col_name} {col_type};")
                print(f"Added column {col_name}")
            except Exception as e:
                print(f"Column {col_name} might already exist or error: {e}")
                conn.rollback()
            else:
                conn.commit()
                
        cur.close()
        conn.close()
        print("Done.")
    except Exception as e:
        print(f"Error connecting to DB: {e}")

if __name__ == "__main__":
    add_columns()
