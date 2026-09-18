import uuid
from sqlalchemy import Column, String, JSON
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base

class SidebarConfig(Base):
    __tablename__ = "sidebar_configs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    company_id = Column(String, nullable=False, index=True, unique=True) # One config per company
    module_order = Column(JSON, nullable=True) # List of module UUID strings
    doctype_order = Column(JSON, nullable=True) # Dict: { "module_uuid_string": ["doctype_uuid_string", ...] }
    hidden_doctypes = Column(JSON, default=list) # List of doctype UUID strings explicitly hidden by tenant
