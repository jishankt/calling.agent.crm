from app.database import engine, Base
from app.models import RolePermission
import sqlalchemy as sa

def fix_schema():
    print("Connecting to database...")
    with engine.connect() as conn:
        print("Dropping old role_permissions table...")
        # Use text() for raw SQL
        conn.execute(sa.text("DROP TABLE IF EXISTS role_permissions CASCADE"))
        conn.commit()
    
    print("Recreating tables...")
    Base.metadata.create_all(bind=engine)
    print("Done! The role_permissions table has been recreated with the correct columns.")

if __name__ == "__main__":
    fix_schema()
