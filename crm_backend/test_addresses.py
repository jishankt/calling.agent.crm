import requests
import json
import sqlite3
import psycopg2

try:
    conn = psycopg2.connect("dbname='KyleCrm' user='postgres' password='1234' host='localhost'")
    cursor = conn.cursor()
    cursor.execute("SELECT id, customer_name FROM public.customers;")
    print("Customers in public:", cursor.fetchall())
    
    cursor.execute("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")
    schemas = cursor.fetchall()
    
    for sch in schemas:
        s = sch[0]
        cursor.execute(f"SELECT id, customer_name FROM {s}.customers;")
        customers = cursor.fetchall()
        print(f"Customers in {s}:", customers)
        for c in customers:
            cursor.execute(f"SELECT id, address_title FROM {s}.addresses JOIN {s}.dynamic_links ON {s}.dynamic_links.link_name = '{c[0]}' WHERE {s}.dynamic_links.link_doctype = 'Customer'")
            print(f"  Addresses for {c[1]}:", cursor.fetchall())
            
except Exception as e:
    print("Error:", e)
