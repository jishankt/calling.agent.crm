import sqlalchemy as sa
from sqlalchemy import create_engine, text

def update_role_permissions():
    # Base URL without DB name
    base_url = "postgresql://postgres:1234@localhost:5432/postgres"
    print("Connecting to PostgreSQL server...")
    
    try:
        engine = create_engine(base_url)
        with engine.connect() as conn:
            # Query all database names matching 'KyleCrm' or 'kylecrm_%'
            result = conn.execute(text("SELECT datname FROM pg_database WHERE datname = 'KyleCrm' OR datname LIKE 'kylecrm_%'"))
            databases = [row[0] for row in result]
            print(f"Found {len(databases)} relevant databases: {databases}")
    except Exception as e:
        print(f"Error querying list of databases: {e}")
        return

    for db_name in databases:
        db_url = f"postgresql://postgres:1234@localhost:5432/{db_name}"
        print(f"\nProcessing database: '{db_name}'...")
        try:
            db_engine = create_engine(db_url)
            with db_engine.connect() as conn:
                # Check if 'role_permissions' table exists in this database
                table_check = conn.execute(text(
                    "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'role_permissions')"
                ))
                exists = table_check.scalar()
                
                if not exists:
                    print(f"  Table 'role_permissions' does not exist in '{db_name}'. Skipping.")
                    continue
                
                # Perform the update
                print(f"  Table 'role_permissions' found. Executing update...")
                update_result = conn.execute(text("UPDATE role_permissions SET can_read = TRUE WHERE can_read = FALSE"))
                conn.commit()
                
                # Get number of affected rows
                row_count = update_result.rowcount
                print(f"  Successfully updated {row_count} rows in '{db_name}'.")
        except Exception as e:
            print(f"  Error processing database '{db_name}': {e}")

if __name__ == "__main__":
    update_role_permissions()
