import psycopg2

def cleanup():
    try:
        # 1. Connect to Postgres to drop any kylecrm_ tenant databases
        conn = psycopg2.connect("postgresql://postgres:1234@localhost:5432/postgres")
        conn.autocommit = True
        cur = conn.cursor()
        
        cur.execute("SELECT datname FROM pg_database WHERE datname ILIKE 'kylecrm_%'")
        dbs = [row[0] for row in cur.fetchall()]
        print("Tenant databases to drop:", dbs)
        
        for db in dbs:
            try:
                cur.execute(f"DROP DATABASE {db}")
                print(f"Dropped database: {db}")
            except Exception as e:
                print(f"Error dropping database {db}: {e}")
                
        cur.close()
        conn.close()
        
        # 2. Connect to the master database KyleCrm and clear all tables except superadmin
        master_conn = psycopg2.connect("postgresql://postgres:1234@localhost:5432/KyleCrm")
        master_conn.autocommit = True
        master_cur = master_conn.cursor()
        
        print("\n--- Cleaning up tables in KyleCrm Master DB ---")
        
        # We delete all users EXCEPT 'admin@example.com' or 'admin'
        master_cur.execute("DELETE FROM users WHERE email NOT IN ('admin@example.com', 'admin')")
        print("Cleared users table (except super_admin)")
        
        # Delete all other data tables
        tables_to_clear = [
            "leads", "opportunities", "companies", "contacts", "activity_logs", 
            "lead_tasks", "lead_events", "lead_attachments", "role_permissions"
        ]
        
        for table in tables_to_clear:
            try:
                master_cur.execute(f"TRUNCATE TABLE {table} RESTART IDENTITY CASCADE")
                print(f"Cleared table: {table}")
            except Exception as e:
                try:
                    master_cur.execute(f"DELETE FROM {table}")
                    print(f"Cleared table (via delete): {table}")
                except Exception as ex:
                    print(f"Could not clear table {table}: {ex}")
                    
        master_cur.close()
        master_conn.close()
        print("\n✅ Database cleanup completed successfully!")
        
    except Exception as e:
        print("Error during cleanup:", e)

if __name__ == "__main__":
    cleanup()
