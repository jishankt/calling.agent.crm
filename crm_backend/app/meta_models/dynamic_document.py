import uuid
from sqlalchemy import Column, String
from sqlalchemy.dialects.postgresql import UUID, JSONB
from app.database import Base

class DynamicDocument(Base):
    __tablename__ = "dynamic_documents"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    doctype = Column(String, index=True, nullable=False) # Maps to DocType.name, e.g., "Lead"
    data = Column(JSONB, nullable=False, default=dict) # The actual dynamic fields payload