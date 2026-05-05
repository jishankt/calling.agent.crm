from app.database import engine
from app.models import Base
import app.models

print("Creating all tables including lead_attachments...")
Base.metadata.create_all(bind=engine)
print("Done.")
