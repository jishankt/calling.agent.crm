from app.database import SessionLocal
from app.models import User
import sys
db = SessionLocal()
try:
    new_user = User(
        email="test_refresh_error@example.com",
        first_name="Test",
        role="admin"
    )
    db.add(new_user)
    db.commit()
    print("Commit successful, id is", new_user.id)
    db.refresh(new_user)
    print("Refresh successful!")
except Exception as e:
    print("Error:", type(e).__name__, str(e))
finally:
    db.query(User).filter(User.email=="test_refresh_error@example.com").delete()
    db.commit()
    db.close()
