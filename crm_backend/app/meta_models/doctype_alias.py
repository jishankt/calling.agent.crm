import uuid
from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base

class DocTypeAlias(Base):
    __tablename__ = "doctype_aliases"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, nullable=False) # The original core doctype name, e.g. "Opportunity"
    alias = Column(String, nullable=False) # The display name, e.g. "Deal"
    company_id = Column(String, nullable=False, index=True) # Tenant isolation
