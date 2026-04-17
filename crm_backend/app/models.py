import uuid
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Boolean, Float, Date, Text, Numeric
from sqlalchemy.sql import func
from app.database import Base

import uuid
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Boolean, Float, Date, Text, Numeric
from sqlalchemy.sql import func
from app.database import Base

from sqlalchemy import Column, Integer, String, Boolean, Date, JSON, Text
from .database import Base #

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False) 
    first_name = Column(String, nullable=False)
    middle_name = Column(String, nullable=True)
    last_name = Column(String, nullable=False)   
    temp_password = Column(String, nullable=True)
    language = Column(String, default="English")
    timezone = Column(String, default="Asia/Kolkata")   
    gender = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    mobile = Column(String, nullable=False)
    birth_date = Column(Date, nullable=True)
    location = Column(String, nullable=True) 
    role = Column(String, default="user")
    designation = Column(String, default="Employee")
    employee_type = Column(String, nullable=False) 
    custom_fields = Column(JSON, nullable=True) 
    is_recording = Column(Boolean, default=False)


from sqlalchemy import Table, ForeignKey

role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("id", Integer, primary_key=True),
    Column("user_id", Integer, ForeignKey("users.id")),
    Column("module_name", String),
    Column("can_view", Boolean, default=False),
    Column("can_edit", Boolean, default=False),
    Column("can_delete", Boolean, default=False),
)

class Lead(Base):
    __tablename__ = "leads"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    # Basic Info
    salutation = Column(String(10), nullable=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=True)
    full_name = Column(String(210), nullable=True)
    middle_name = Column(String(100), nullable=True)
    gender = Column(String(20), nullable=True)
    email = Column(String, unique=True, index=True)
    title = Column(String(100), nullable=True)
    phone1 = Column(String)
    phone2 = Column(String)
    whatsapp = Column(String(20), nullable=True)
    phone_ext = Column(String(10), nullable=True)
    territory = Column(String(100), nullable=True)
    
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

    market_segment = Column(String(100), nullable=True)
    lead_type = Column(String(50), nullable=True)    
    request_type = Column(String(100), nullable=True)
    

# OPPORTUNITY


from sqlalchemy import Column, String, Integer, Numeric, DateTime, Text, ForeignKey, Float
from sqlalchemy.sql import func
import uuid

class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    # --- Details Section ---
    deal_value = Column(Numeric(10, 2)) 
    closing_date = Column(DateTime)
    series = Column(String, default="CRM-OPP-.YYYY.-") # e.g., CRM-OPP-2026-
    opportunity_from = Column(String, nullable=False) # Lead / Customer
    party = Column(String, nullable=False)           # The actual name/entity
    status = Column(String, default="Open")          # Open, Closed, etc.
    opportunity_type = Column(String, default="Sales") # Sales, Support, etc.
    source = Column(String, nullable=True)
    opportunity_owner = Column(String, nullable=True)
    
    # --- Sales Section ---
    title = Column(String, nullable=False)           # Note: Add this in your form too
    lead_id = Column(String, ForeignKey("leads.id"), nullable=True)
    stage = Column(String, default="Prospecting")    # Sales Stage
    expected_closing_date = Column(DateTime, nullable=True)
    probability = Column(Float, default=0.0)         # Probability (%)

    # --- Organization Section ---
    no_of_employees = Column(String, nullable=True)  # e.g., "1-10", "11-50"
    annual_revenue = Column(Numeric(15, 2), nullable=True)
    industry = Column(String, nullable=True)
    market_segment = Column(String, nullable=True)
    website = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state_province = Column(String, nullable=True)
    country = Column(String, default="India")
    territory = Column(String, nullable=True)

    # --- Opportunity Value Section ---
    currency = Column(String(10), default="INR")
    exchange_rate = Column(Float, default=1.0)
    opportunity_amount = Column(Numeric(15, 2), nullable=True) # Total Value
    base_opportunity_amount = Column(Numeric(15, 2), nullable=True) # Value in base currency (AED/INR)

    # --- Extra Metadata ---
    loss_reason = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now()) 
    
    