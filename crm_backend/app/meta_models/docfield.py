import uuid
from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base

class DocField(Base):
    __tablename__ = "docfields"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    doctype_id = Column(UUID(as_uuid=True), ForeignKey("doctypes.id", ondelete="CASCADE"), nullable=False)
    
    fieldname = Column(String, nullable=False, index=True) # e.g., "first_name"
    fieldtype = Column(String, nullable=False) # e.g., "Data", "Select", "Date", "Int"
    label = Column(String, nullable=False) # e.g., "First Name"
    
    reqd = Column(Boolean, default=False) # Is this field mandatory?
    options = Column(Text, nullable=True) # Used for Select dropdown choices or link targets
    default_value = Column(String, nullable=True)
    
    read_only = Column(Boolean, default=False)
    hidden = Column(Boolean, default=False)
    sequence = Column(Integer, default=0) # Order of the field in the form
    description = Column(Text, nullable=True)

    doctype = relationship("DocType", backref="fields")
