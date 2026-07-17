import sqlite3
conn = sqlite3.connect('crm.db')
cursor = conn.cursor()
cursor.execute('SELECT * FROM leads WHERE id=\"aee6b3d4-bbe7-4fc8-8e8f-413d4216a5c2\"')
print(cursor.fetchall())
