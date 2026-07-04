from app.database import SessionLocal
from sqlalchemy import text

def fix_users_sequence():
    db = SessionLocal()
    try:
        query = text("SELECT setval(pg_get_serial_sequence('users', 'id'), coalesce(max(id), 0) + 1, false) FROM users;")
        db.execute(query)
        db.commit()
        print("Sequence successfully fixed!")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == '__main__':
    fix_users_sequence()
