import sqlite3

try:
    conn = sqlite3.connect('crm.db')
    cursor = conn.cursor()
    cursor.execute("SELECT id, title FROM terms_and_conditions")
    rows = cursor.fetchall()
    print("Terms in DB:", rows)
except Exception as e:
    print("Error:", e)
finally:
    if 'conn' in locals():
        conn.close()
