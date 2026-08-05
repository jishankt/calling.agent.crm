import uuid
from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base

class DocType(Base):
    __tablename__ = "doctypes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, unique=True, index=True, nullable=False) # e.g., "Lead"
    label = Column(String, nullable=False) # e.g., "Lead"
    module_id = Column(UUID(as_uuid=True), ForeignKey("modules.id"), nullable=False)
    route = Column(String, nullable=True) # e.g., "leads"
    icon = Column(String, nullable=True)
    is_system = Column(Boolean, default=False) # If true, it's a core doctype
    is_custom = Column(Boolean, default=False) # If true, it was created dynamically
    is_single = Column(Boolean, default=False) # For settings pages like 'System Settings'
    table_name = Column(String, nullable=True) # Underlying DB table name, e.g., 'leads'
    backend_model = Column(String, nullable=True) # If there's a hardcoded SQLAlchemy model
    frontend_component = Column(String, nullable=True) # React component name if custom
    is_active = Column(Boolean, default=True)
    sequence = Column(Integer, default=0)
    description = Column(Text, nullable=True)

    module = relationship("Module", backref="doctypes")