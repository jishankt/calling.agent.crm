import uuid
from sqlalchemy import Column, String, Integer, Boolean
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base

class Module(Base):
    __tablename__ = "modules"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, unique=True, index=True, nullable=False) # e.g., "CRM"
    label = Column(String, nullable=False) # e.g., "CRM"
    icon = Column(String, nullable=True) # e.g., "Briefcase"
    sequence = Column(Integer, default=0)
    is_system = Column(Boolean, default=False)