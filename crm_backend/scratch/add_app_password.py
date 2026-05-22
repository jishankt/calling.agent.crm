import psycopg2

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/postgres"

def run_migration():
    try:
        # Connect to system postgres DB to list databases
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        cur = conn.cursor()
        
        cur.execute("SELECT datname FROM pg_database WHERE datname = 'KyleCrm' OR datname LIKE 'kylecrm_%';")
        dbs = [row[0] for row in cur.fetchall()]
        cur.close()
        conn.close()
        
        print(f"Found databases: {dbs}")
        
        for db in dbs:
            print(f"\nProcessing database: {db}")
            db_url = f"postgresql://postgres:1234@localhost:5432/{db}"
            db_conn = psycopg2.connect(db_url)
            db_conn.autocommit = True
            db_cur = db_conn.cursor()
            
            # Find all schemas (public and comp_%)
            db_cur.execute("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%';")
            schemas = [row[0] for row in db_cur.fetchall()]
            
            for schema in schemas:
                # Check if users table exists in this schema
                db_cur.execute("""
                    SELECT EXISTS (
                        SELECT FROM information_schema.tables 
                        WHERE table_schema = %s AND table_name = 'users'
                    );
                """, (schema,))
                table_exists = db_cur.fetchone()[0]
                
                if table_exists:
                    # Check if app_password column exists
                    db_cur.execute("""
                        SELECT EXISTS (
                            SELECT FROM information_schema.columns 
                            WHERE table_schema = %s AND table_name = 'users' AND column_name = 'app_password'
                        );
                    """, (schema,))
                    col_exists = db_cur.fetchone()[0]
                    
                    if not col_exists:
                        try:
                            # Add column app_password
                            db_cur.execute(f"ALTER TABLE {schema}.users ADD COLUMN app_password VARCHAR;")
                            print(f"  Added column 'app_password' to {schema}.users in {db}")
                        except Exception as e:
                            print(f"  Error adding column to {schema}.users in {db}: {e}")
                    else:
                        print(f"  Column 'app_password' already exists in {schema}.users in {db}")
                else:
                    print(f"  Table 'users' does not exist in schema '{schema}' in {db}")
            
            db_cur.close()
            db_conn.close()
            
        print("\nMigration Completed Successfully!")
    except Exception as e:
        print(f"Error in migration: {e}")

if __name__ == "__main__":
    run_migration()
