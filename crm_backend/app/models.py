import uuid
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Boolean, Float, Date, Text, Numeric
from sqlalchemy.sql import func
from app.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_superuser = Column(Boolean, default=False)

class Lead(Base):
    __tablename__ = "leads"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    # Basic Info
    salutation = Column(String(10), nullable=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=True)
    full_name = Column(String(210), nullable=True)
    email = Column(String, unique=True, index=True)
    title = Column(String(100), nullable=True)
    phone1 = Column(String)
    phone2 = Column(String)
    
    # Work Info
    designation = Column(String)
    department = Column(String(100), nullable=True)
    company = Column(String)
    industry = Column(String)
    website = Column(String(255), nullable=True)
    fax = Column(String(20), nullable=True)
    address = Column(Text, nullable=True)


    
    # Geography
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    country = Column(String(100), default="India")
    pincode = Column(String(20), nullable=True)
    
    # Deal Details
    deal_value = Column(Float, nullable=True)
    currency = Column(String(10), default="INR")
    rating = Column(String(50), default="Warm")
    expected_close = Column(Date, nullable=True)
    
    # Company Stats
    employee_count = Column(String(50), nullable=True)
    annual_revenue = Column(String(100), nullable=True)
    
    # CRM Metrics
    lead_score = Column(Integer, nullable=True)
    source = Column(String) 
    status = Column(String, default="New")
    tags = Column(String(255), nullable=True)
    notes = Column(Text, nullable=True)
    
    # Preferences
    is_subscribed = Column(Boolean, default=True, nullable=False)
    do_not_call = Column(Boolean, default=False, nullable=False)
    email_opt_out = Column(Boolean, default=False, nullable=False)
    
    # Timestamps
    assigned_to = Column(Integer, ForeignKey("users.id"))
    updated_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    