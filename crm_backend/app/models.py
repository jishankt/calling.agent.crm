import enum
from datetime import datetime, timezone
from typing import Optional, List
import uuid
from pydantic import BaseModel
from sqlalchemy import (
    Column, String, Integer, DateTime, ForeignKey, Boolean, 
    Float, Date, Text, JSON, Numeric, UniqueConstraint, Table, Index,
    Enum as SAEnum, Identity
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    app_password = Column(String, nullable=True)
    temp_password = Column(String, nullable=True)
    hashed_password = Column(String, nullable=True)  
    first_name = Column(String, nullable=True)
    middle_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True, default=None)  
    language = Column(String, default="English")
    timezone = Column(String, default="Asia/Kolkata")   
    gender = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    mobile = Column(String, nullable=True)
    birth_date = Column(Date, nullable=True)
    location = Column(String, nullable=True) 
    country = Column(String, nullable=True) 
    designation = Column(String, nullable=True)
    employee_type = Column(String, nullable=True) 
    position = Column(String, nullable=True)
    primary_goal = Column(String, nullable=True)
    current_workflow = Column(String, nullable=True)
    team_structure = Column(String, nullable=True)
    custom_fields = Column(JSON, nullable=True) 
    is_recording = Column(Boolean, default=False)
    role = Column(String, default="user")
    roles = Column(JSON, nullable=True, default=list)
    company_id = Column(String, ForeignKey("companies.id"), nullable=True)
    company = relationship("Company", back_populates="users", foreign_keys=[company_id])

    @property
    def company_name(self):
        return self.company.company_name if self.company else None

    @company_name.setter
    def company_name(self, value):
        pass


class Lead(Base):
    __tablename__ = "leads"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Main Information
    series = Column(String(50), unique=True, nullable=False)
    salutation = Column(String(10), nullable=True)
    first_name = Column(String(100), nullable=False)
    middle_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=True)
    full_name = Column(String(210), nullable=True)
    gender = Column(String(20), nullable=True)
    status = Column(String, default="Lead")
    job_title = Column(String(100), nullable=True)
    lead_owner = Column(String(100), nullable=True)
    lead_type = Column(String(50), nullable=True)
    request_type = Column(String(100), nullable=True)
    source = Column(String, nullable=True)

    # Contact Information
    email = Column(String, unique=True, index=True, nullable=True)
    mobile_no = Column(String(20), nullable=True)
    phone = Column(String(20), nullable=True)
    phone_ext = Column(String(10), nullable=True)
    whatsapp = Column(String(20), nullable=True)
    website = Column(String(255), nullable=True)

    # Organization
    organization_name = Column(String(255), nullable=True)
    annual_revenue = Column(String(100), nullable=True)
    territory = Column(String(100), nullable=True)
    no_of_employees = Column(String(50), nullable=True)
    industry = Column(String(100), nullable=True)
    fax = Column(String(20), nullable=True)
    market_segment = Column(String(100), nullable=True)

    # Address
    address_line_1 = Column(String(255), nullable=True)
    address_line_2 = Column(String(255), nullable=True)
    landmark = Column(String(255), nullable=True)
    city = Column(String(100), nullable=True)
    state_province = Column(String(100), nullable=True)
    country = Column(String(100), default="India")
    postal_code = Column(String(20), nullable=True)
    address_type = Column(String(50), default="Office")

    # Qualification
    qualification_status = Column(String(50), default="Unqualified")
    qualified_by = Column(String(100), nullable=True)
    qualified_on = Column(Date, nullable=True)

    # Additional Information
    company = Column(String(255), nullable=True)
    campaign_name = Column(String(100), nullable=True)
    print_language = Column(String(50), default="English")
    disabled = Column(Boolean, default=False)
    unsubscribed = Column(Boolean, default=False)
    blog_subscriber = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)
    custom_fields = Column(JSON, nullable=True, default={})
   
class LeadCreate(BaseModel):
    first_name: str
    last_name: Optional[str] = None  
    organization_name: str
    series: Optional[str] = None

# OPPORTUNITY
class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    # --- Details Section ---
    deal_value = Column(Numeric(10, 2)) 
    closing_date = Column(DateTime)
    series = Column(String, default="CRM-OPP-.YYYY.-") # e.g., CRM-OPP-2026-
    party = Column(String, nullable=False, default="General") 
    title = Column(String, nullable=False, default="New Opportunity") 
    opportunity_from = Column(String, nullable=True, default="Manual")
    status = Column(String, default="Open")          # Open, Closed, etc.
    opportunity_type = Column(String, default="Sales") # Sales, Support, etc.
    source = Column(String, nullable=True)
    opportunity_owner = Column(String, nullable=True)
    
    # --- Sales Section ---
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

class GenderMaster(Base):
    __tablename__ = "gender_master"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True, index=True)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class SalutationMaster(Base):
    __tablename__ = "salutation_master"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    is_active = Column(Boolean, default=True)  # Add this
    sort_order = Column(Integer, default=0)     # Add this
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
class SourceMaster(Base):
    __tablename__ = "source_master"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String(255), nullable=True) 
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
class Company(Base):
    __tablename__ = "companies"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_name = Column(String(255), nullable=False)      # Company *
    abbr = Column(String(50), nullable=False)               # Abbr *
    default_currency = Column(String(10), nullable=False)   # Default Currency *
    country = Column(String(100), nullable=False, default="India") # Country * 
    company_size = Column(String, nullable=True)            # Moved from User
    industry = Column(String, nullable=True)                # Moved from User
    business_model = Column(String, nullable=True)          # Moved from User
    company_website = Column(String, nullable=True)         # Moved from User
    is_group = Column(Boolean, default=False)               # Is Group Checkbox
    default_holiday_list = Column(String(255), nullable=True) # Default Holiday List
    default_letter_head = Column(String(255), nullable=True) # Default Letter Head
    tax_id = Column(String(100), nullable=True)             # Tax ID
    domain = Column(String(100), nullable=True)             # Domain
    date_of_establishment = Column(Date, nullable=True)     # Date of Establishment
    registration_details = Column(Text, nullable=True) 

    parent_company_id = Column(String, ForeignKey("companies.id"), nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    users = relationship("User", back_populates="company", foreign_keys=[User.company_id])
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class CountryMaster(Base):
    __tablename__ = "country_master"  
    id = Column(Integer, primary_key=True, index=True)
    country_name = Column(String(100), unique=True, nullable=False)
    date_format = Column(String(50), default="dd-mm-yyyy")
    time_format = Column(String(50), default="HH:mm:ss")
    time_zones = Column(Text, nullable=True) 
    code = Column(String(10), nullable=True) 
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    phone_code = Column(String(10), nullable=True)  
    states = relationship("State", back_populates="country")  

class State(Base):
    __tablename__ = "states"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    state_name = Column(String(255), index=True, nullable=False)
    country_id = Column(Integer, ForeignKey("country_master.id"), nullable=False)
    # Relationship
    country = relationship("CountryMaster", back_populates="states")
 
class CurrencyMaster(Base):
    __tablename__ = "currency_master" 
    id = Column(Integer, primary_key=True, index=True)
    currency_name = Column(String(100), unique=True, nullable=False) # e.g., US Dollar
    enabled = Column(Boolean, default=True) # Checkbox
    fraction = Column(String(50), nullable=True) # e.g., Cent
    fraction_units = Column(Integer, nullable=True) # e.g., 100
    smallest_fraction_value = Column(Numeric(10, 4), nullable=True) # e.g., 0.01
    symbol = Column(String(10), nullable=True) # e.g., $
    symbol_on_right = Column(Boolean, default=False) # Checkbox
    number_format = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Territory(Base):
    __tablename__ = "territories" 
    id = Column(Integer, primary_key=True, index=True)
    territory_name = Column(String(100), unique=True, nullable=False)
    parent_territory = Column(String(100), nullable=True)  # stores name of parent
    is_group = Column(Boolean, default=False)
    territory_manager = Column(String(100), nullable=True)  # for reference only
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class TerritoryTarget(Base):
    __tablename__ = "territory_targets"
    id = Column(Integer, primary_key=True, index=True)
    territory_id = Column(Integer, ForeignKey("territories.id", ondelete="CASCADE"), nullable=False)
    item_group = Column(String(100), nullable=True)
    fiscal_year = Column(String(20), nullable=False)
    target_qty = Column(Float, default=0)
    target_amount = Column(Numeric(15, 2), default=0)
    target_distribution = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
class MarketSegment(Base):
    __tablename__ = "market_segments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True, index=True)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
class CustomField(Base):
    __tablename__ = "custom_fields"
    id = Column(Integer, primary_key=True, index=True)
    doctype = Column(String, index=True) # e.g., "Lead"
    section = Column(String) # e.g., "Additional Information"
    label = Column(String, nullable=False) # e.g., "Skype ID"
    fieldname = Column(String, nullable=False) # e.g., "skype_id"
    fieldtype = Column(String, nullable=False) # Data, Select, Date, Checkbox
    options = Column(Text, nullable=True) # For Dropdowns (Select)
    idx = Column(Integer, default=0) # For ordering

class ActivityLog(Base):
    __tablename__ = "activity_logs"
    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String, index=True) # e.g., "Lead"
    entity_id = Column(String, index=True)
    action = Column(String) # e.g., "Created", "Updated", "Field Added"
    description = Column(Text)
    user_email = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Industry(Base):
    __tablename__ = "industries"
    id = Column(Integer, primary_key=True, index=True)
    industry_name = Column(String(100), unique=True, nullable=False)
    
class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    campaign_name = Column(String(255), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), default="Active") # Active, Completed, Planned
    created_at = Column(DateTime, default=datetime.utcnow)
    
class LeadTask(Base):
    __tablename__ = "lead_tasks"
    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(String, nullable=False)  # Simple foreign key, no relationship
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    due_date = Column(DateTime, nullable=True)
    assigned_to = Column(String, nullable=True)
    status = Column(String, default="Pending")
    attachments = Column(String, nullable=True) # comma-separated filenames or JSON
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class LeadEvent(Base):
    __tablename__ = "lead_events"
    id = Column(Integer, primary_key=True)
    lead_id = Column(String, ForeignKey("leads.id"))
    category = Column(String, default="Event")
    summary = Column(String, nullable=False)
    description = Column(String, nullable=True)
    date = Column(DateTime(timezone=True), nullable=True) 
    timezone = Column(String, nullable=True)
    assigned_to = Column(String, nullable=True)
    attachments = Column(String, nullable=True)
    is_public = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now()) 
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class NoteModel:
    def __init__(self, content: str, parent_type: str, parent_id: str, user_email: str):
        self.id = uuid.uuid4()
        self.content = content
        self.parent_type = parent_type
        self.parent_id = parent_id
        self.user_email = user_email
        self.created_at = datetime.now(timezone.utc)

class Contact(Base):
    __tablename__ = "contacts"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=True)
    email = Column(String, unique=True, index=True, nullable=True)
    phone = Column(String(20), nullable=True)
    mobile_no = Column(String(20), nullable=True)
    organization_name = Column(String(255), nullable=True)
    designation = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
        
class RolePermission(Base):
    __tablename__ = "role_permissions"   
    id = Column(Integer, primary_key=True, index=True)
    role_name = Column(String(100), nullable=False, index=True)
    doctype = Column(String(100), nullable=False, index=True)   
    can_create = Column(Boolean, default=False)
    can_read = Column(Boolean, default=False)
    can_write = Column(Boolean, default=False)
    can_delete = Column(Boolean, default=False)
    can_submit = Column(Boolean, default=False)
    can_cancel = Column(Boolean, default=False)   
    create_if_owner = Column(Boolean, default=False)
    read_if_owner = Column(Boolean, default=False)
    write_if_owner = Column(Boolean, default=False)
    delete_if_owner = Column(Boolean, default=False)
    submit_if_owner = Column(Boolean, default=False)
    cancel_if_owner = Column(Boolean, default=False)    
    created_at = Column(DateTime(timezone=True), server_default=func.now()) 
    __table_args__ = (UniqueConstraint('role_name', 'doctype', name='uix_role_doctype'),)

class LeadAttachment(Base):
    __tablename__ = "lead_attachments"
    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(String, ForeignKey("leads.id"), index=True)
    file_name = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_type = Column(String, nullable=True) # mime type
    file_size = Column(Integer, nullable=True) # in bytes
    uploaded_by = Column(String, nullable=True) # user email
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class OpportunityType(Base):
    __tablename__ = "opportunity_types"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class SalesStage(Base):
    __tablename__ = "sales_stages"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Customer(Base):
    __tablename__ = "customers"
    # Basic Information
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_code = Column(String(50), unique=True, nullable=False, index=True)
    customer_name = Column(String(255), nullable=False, index=True)
    customer_since = Column(DateTime, server_default=func.now())
    # Customer Classification
    customer_type = Column(String(50), default="Individual")  # Individual, Company, Government, Non-Profit
    customer_group = Column(String(100), default="All Customer Groups")
    territory = Column(String(100), default="All Territories")
    industry = Column(String(100), nullable=True)
    market_segment = Column(String(100), nullable=True)
    # Contact Information
    salutation = Column(String(50), nullable=True)
    first_name = Column(String(100), nullable=True)
    middle_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=True)
    full_name = Column(String(300), nullable=True)
    gender = Column(String(20), nullable=True)
    # Communication
    email_id = Column(String(255), index=True, nullable=True)
    mobile_no = Column(String(20), index=True, nullable=True)
    phone_no = Column(String(20), nullable=True)
    whatsapp_no = Column(String(20), nullable=True)
    website = Column(String(255), nullable=True)
    # Tax & Legal
    tax_registration_no = Column(String(100), index=True, nullable=True)  # TRN/VAT/GST
    tax_category = Column(String(100), nullable=True)
    trade_license_no = Column(String(100), nullable=True)
    trade_license_expiry = Column(Date, nullable=True)
    legal_document = Column(String(500), nullable=True)  # File path or URL
    # Sales Ownership
    lead_source = Column(String(100), nullable=True)
    sales_person = Column(String(100), nullable=True)
    account_manager = Column(String(100), nullable=True)
    # Financial Settings
    currency = Column(String(10), default="INR")
    credit_limit = Column(Numeric(15, 2), default=0)
    credit_used = Column(Numeric(15, 2), default=0)
    credit_available = Column(Numeric(15, 2), default=0)
    payment_terms = Column(String(100), default="Net 30")
    price_list = Column(String(100), nullable=True)
    tax_template = Column(String(100), nullable=True)
    is_tax_payer = Column(Boolean, default=True)
    # Loyalty & Rewards
    loyalty_program = Column(String(100), nullable=True)
    loyalty_tier = Column(String(50), nullable=True)
    loyalty_points = Column(Integer, default=0)
    # CRM & Sales
    lead_source = Column(String(100), nullable=True)
    campaign = Column(String(100), nullable=True)
    sales_stage = Column(String(50), nullable=True)
    customer_category = Column(String(50), nullable=True)
    annual_revenue = Column(Numeric(15, 2), nullable=True)
    employee_count = Column(Integer, nullable=True)
    # Workflow Status
    status = Column(String(50), default="Draft")  # Draft, Pending Verification, Pending Approval, Active, On Hold, Blacklisted
    approval_date = Column(DateTime, nullable=True)
    verified_by = Column(String(100), nullable=True)
    verification_date = Column(DateTime, nullable=True)
    freeze_reason = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    # Internal Controls
    is_frozen = Column(Boolean, default=False)
    is_blacklisted = Column(Boolean, default=False)
    is_internal_customer = Column(Boolean, default=False)
    disabled = Column(Boolean, default=False)
    # KYC Verification
    kyc_status = Column(String(50), default="Pending")
    kyc_submitted_on = Column(DateTime, nullable=True)
    kyc_verified_on = Column(DateTime, nullable=True)
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)
    updated_by = Column(String(100), nullable=True)
    customer_group_id = Column(Integer, ForeignKey("customer_groups.id"), nullable=True)  
    # Relationships
    addresses = relationship("CustomerAddress", back_populates="customer", cascade="all, delete-orphan")
    contacts = relationship("CustomerContact", back_populates="customer", cascade="all, delete-orphan")
    documents = relationship("CustomerDocument", back_populates="customer", cascade="all, delete-orphan")
    bank_accounts = relationship("CustomerBankAccount", back_populates="customer", cascade="all, delete-orphan")   
    # Indexes for performance
    __table_args__ = (
        Index('idx_customer_name', 'customer_name'),
        Index('idx_customer_code', 'customer_code'),
        Index('idx_mobile_no', 'mobile_no'),
        Index('idx_email', 'email_id'),
        Index('idx_tax_reg', 'tax_registration_no'),
        Index('idx_status', 'status'),
        Index('idx_customer_type', 'customer_type'),
        Index('idx_territory', 'territory'),
    )


class CustomerAddress(Base):
    __tablename__ = "customer_addresses"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), nullable=False)
    # Address Details
    address_type = Column(String(50), default="Billing")  # Billing, Shipping, Office, Home
    address_title = Column(String(255), nullable=True)
    building_name = Column(String(255), nullable=True)
    street = Column(String(255), nullable=True)
    area = Column(String(255), nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    country = Column(String(100), default="India")
    postal_code = Column(String(20), nullable=True)
    landmark = Column(String(255), nullable=True)
    # Default Flags
    is_billing_address = Column(Boolean, default=False)
    is_shipping_address = Column(Boolean, default=False)
    is_primary_address = Column(Boolean, default=False)
    # GPS Coordinates (Future Use)
    latitude = Column(Numeric(10, 8), nullable=True)
    longitude = Column(Numeric(11, 8), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    customer = relationship("Customer", back_populates="addresses")


class CustomerContact(Base):
    __tablename__ = "customer_contacts"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), nullable=False)
    # Contact Person Details
    salutation = Column(String(50), nullable=True)
    first_name = Column(String(100), nullable=False)
    middle_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=True)
    full_name = Column(String(300), nullable=True)
    designation = Column(String(100), nullable=True)
    department = Column(String(100), nullable=True)
    # Communication
    email_id = Column(String(255), index=True, nullable=True)
    mobile_no = Column(String(20), index=True, nullable=True)
    phone_no = Column(String(20), nullable=True)
    whatsapp_no = Column(String(20), nullable=True)
    # Flags
    is_primary_contact = Column(Boolean, default=False)
    is_billing_contact = Column(Boolean, default=False)
    is_technical_contact = Column(Boolean, default=False)
    # Status
    status = Column(String(50), default="Active")  # Active, Inactive
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    customer = relationship("Customer", back_populates="contacts")


class CustomerDocument(Base):
    __tablename__ = "customer_documents"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), nullable=False)
    # Document Details
    document_type = Column(String(100), nullable=False)  # Trade License, Passport, Emirates ID, VAT Certificate, etc.
    document_number = Column(String(100), nullable=True)
    issuing_authority = Column(String(255), nullable=True)
    issue_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)
    attachment = Column(String(500), nullable=True)  # File path
    # Verification
    verification_status = Column(String(50), default="Pending")  # Pending, Verified, Rejected
    verified_by = Column(String(100), nullable=True)
    verification_date = Column(DateTime, nullable=True)
    rejection_reason = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    customer = relationship("Customer", back_populates="documents")


class CustomerBankAccount(Base):
    __tablename__ = "customer_bank_accounts"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), nullable=False) 
    # Bank Details
    bank_name = Column(String(255), nullable=False)
    branch_name = Column(String(255), nullable=True)
    account_name = Column(String(255), nullable=False)
    account_number = Column(String(100), nullable=False, index=True)
    iban = Column(String(100), nullable=True)
    swift_code = Column(String(20), nullable=True)
    currency = Column(String(10), default="INR")
    # Default Flags
    is_primary_account = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    customer = relationship("Customer", back_populates="bank_accounts")

# --- CUSTOMER GROUP MODEL ---
class CustomerGroup(Base):
    __tablename__ = "customer_groups"
    id = Column(Integer, primary_key=True, index=True)
    group_name = Column(String(255), unique=True, nullable=False, index=True)
    parent_group_id = Column(Integer, ForeignKey("customer_groups.id"), nullable=True)
    is_group = Column(Boolean, default=False)
    default_price_list = Column(String(100), nullable=True)
    default_payment_terms = Column(String(100), nullable=True)
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)
    # Relationships
    parent = relationship("CustomerGroup", remote_side=[id], backref="children")
    credit_limits = relationship("CustomerGroupCreditLimit", back_populates="group", cascade="all, delete-orphan")

class CustomerGroupCreditLimit(Base):
    __tablename__ = "customer_group_credit_limits"
    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("customer_groups.id", ondelete="CASCADE"), nullable=False)
    company_id = Column(String, nullable=False)  # UUID reference to your Company table
    credit_limit = Column(Numeric(15, 2), default=0.00)
    bypass_credit_limit_check = Column(Boolean, default=False)
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    group = relationship("CustomerGroup", back_populates="credit_limits")

class PriceList(Base):
    __tablename__ = "price_lists"
    id = Column(Integer, primary_key=True, index=True)
    price_list_name = Column(String(255), unique=True, nullable=False, index=True)
    currency = Column(String(10), default="INR")
    is_default = Column(Boolean, default=False)
    is_group = Column(Boolean, default=False)
    parent_price_list_id = Column(Integer, ForeignKey("price_lists.id"), nullable=True)
    description = Column(Text, nullable=True)
    # Checkbox fields
    enabled = Column(Boolean, default=True)
    buying = Column(Boolean, default=False)
    selling = Column(Boolean, default=False)
    price_not_uom_dependent = Column(Boolean, default=False)
    applicable_for_countries = Column(JSON, default=list)  # List of country IDs
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)
    # Relationships
    parent = relationship("PriceList", remote_side=[id], backref="children")

class TaxCategory(Base):
    __tablename__ = "tax_categories"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)

class ModeOfPayment(Base):
    __tablename__ = "mode_of_payment"
    id = Column(Integer, primary_key=True, index=True)
    mode_name = Column(String(100), unique=True, nullable=False, index=True)
    type = Column(String(50), nullable=True)  # Cash, Bank, Card, UPI, Wallet
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    account_mappings = Column(JSON, nullable=True, default=list)

class PaymentTerm(Base):
    __tablename__ = "payment_terms"
    
    id = Column(Integer, primary_key=True, index=True)
    term_name = Column(String(100), unique=True, nullable=False, index=True)
    # Payment Term Details
    invoice_portion = Column(Numeric(5, 2), default=100.00)  # Percentage (0-100)
    due_date_based_on = Column(String(50), default="Days after invoice date")
    credit_days = Column(Integer, default=0)  # Number of days/months
    mode_of_payment_id = Column(Integer, ForeignKey("mode_of_payment.id"), nullable=True)
    # Discount Settings
    discount_type = Column(String(20), default="percentage")  # "percentage" or "amount"
    discount_value = Column(Numeric(10, 2), default=0.00)  # Discount percentage or amount
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    # Relationships
    mode_of_payment = relationship("ModeOfPayment", backref="payment_terms")

class PaymentTermsTemplate(Base):
    __tablename__ = "payment_terms_templates"
    id = Column(Integer, primary_key=True, index=True)
    template_name = Column(String(100), unique=True, nullable=False, index=True)
    allocate_payment_based_on_terms = Column(Boolean, default=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    # Relationships
    rows = relationship(
        "PaymentTermsTemplateRow",
        back_populates="template",
        cascade="all, delete-orphan"
    )


class PaymentTermsTemplateRow(Base):
    __tablename__ = "payment_terms_template_rows"

    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("payment_terms_templates.id", ondelete="CASCADE"), nullable=False)
    payment_term_id = Column(Integer, ForeignKey("payment_terms.id"), nullable=False)
    invoice_portion = Column(Numeric(5, 2), nullable=False)  # Percentage of total invoice
    idx = Column(Integer, default=0)  # Sort order
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    template = relationship("PaymentTermsTemplate", back_populates="rows")
    payment_term = relationship("PaymentTerm")  # Read due_date_based_on, credit_days from here


class Address(Base):
    __tablename__ = "addresses"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    # ── Core Fields ──────────────────────────────────────────────
    address_title    = Column(String(255), nullable=True)
    address_type     = Column(String(50),  default="Billing")   # Billing / Shipping / Office / Personal / Plant / Postal / Shop / Subsidiary / Warehouse / Current / Permanent / Other
    # ── Address Lines ────────────────────────────────────────────
    address_line1    = Column(String(255), nullable=False)       # required
    address_line2    = Column(String(255), nullable=True)
    city             = Column(String(100), nullable=False)       # required (City/Town)
    county           = Column(String(100), nullable=True)        # District / County
    state            = Column(String(100), nullable=True)        # State / Province
    emirate          = Column(String(100), nullable=True)        # UAE-specific
    country          = Column(String(100), nullable=False, default="India")  # required
    postal_code      = Column(String(20),  nullable=True)
 
    # ── Contact Info ─────────────────────────────────────────────
    email_id         = Column(String(255), nullable=True)
    phone            = Column(String(20),  nullable=True)
    fax              = Column(String(20),  nullable=True)
 
    # ── Tax ──────────────────────────────────────────────────────
    tax_category     = Column(String(100), nullable=True)        # Link → TaxCategory
 
    # ── Flags ────────────────────────────────────────────────────
    is_primary_address   = Column(Boolean, default=False)        # Preferred Billing Address
    is_shipping_address  = Column(Boolean, default=False)        # Preferred Shipping Address
    is_company_address   = Column(Boolean, default=False)        # Is Your Company Address
    disabled             = Column(Boolean, default=False)
 
    # ── Timestamps ───────────────────────────────────────────────
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), onupdate=func.now())
    created_by  = Column(String(100), nullable=True)
 
    # ── Relationships ────────────────────────────────────────────
    links = relationship(
        "AddressLink",
        back_populates="address",
        cascade="all, delete-orphan"
    )
 
 
class AddressLink(Base):
    __tablename__ = "address_links"
    id           = Column(Integer, primary_key=True, index=True)
    address_id   = Column(String, ForeignKey("addresses.id", ondelete="CASCADE"), nullable=False)
    link_doctype = Column(String(100), nullable=False)   # e.g. "Customer"
    link_name    = Column(String(255), nullable=False)   # e.g. "CUST-0001"
    link_title   = Column(String(255), nullable=True)    # auto-fetched display label
    created_at   = Column(DateTime(timezone=True), server_default=func.now())
    # ── Relationship back to parent ──────────────────────────────
    address = relationship("Address", back_populates="links")

class Account(Base):
    __tablename__ = "accounts"

    id          = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    account_name   = Column(String(255), nullable=False)
    account_number = Column(String(100), nullable=True)
    is_group       = Column(Boolean, default=False)
    disabled       = Column(Boolean, default=False)

    # Company link
    company = Column(String, ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False, index=True)

    # Tree structure
    parent_account = Column(String, ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True, index=True)

    # Type classification
    root_type   = Column(SAEnum("Asset", "Liability", "Income", "Expense", "Equity", name="account_root_type_enum"), nullable=True)
    report_type = Column(SAEnum("Balance Sheet", "Profit and Loss", name="account_report_type_enum"), nullable=True)
    account_type = Column(String(100), nullable=True)  # Tax, Bank, Cash, Receivable, Payable etc.
    account_category = Column(String, nullable=True)

    # Currency
    account_currency = Column(String(20), nullable=True)

    # Tax
    tax_rate = Column(Float, nullable=True)

    # Accounting controls
    freeze_account    = Column(SAEnum("No", "Yes", name="freeze_account_enum"), default="No")
    balance_must_be   = Column(SAEnum("Debit", "Credit", name="balance_must_be_enum"), nullable=True)
    include_in_gross  = Column(Boolean, default=False)

    # Nested set model (for tree traversal like ERPNext)
    lft = Column(Integer, nullable=True)
    rgt = Column(Integer, nullable=True)
    old_parent = Column(String, nullable=True)

    # Audit
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)

    # Relationships
    parent = relationship("Account", remote_side="Account.id", back_populates="children")
    children = relationship("Account", back_populates="parent")
    company_rel = relationship("Company", foreign_keys=[company])

    __table_args__ = (
        Index("idx_account_name",    "account_name"),
        Index("idx_account_company", "company"),
        Index("idx_account_parent",  "parent_account"),
        Index("idx_account_lft_rgt", "lft", "rgt"),
        UniqueConstraint("account_name", "account_number", "company", name="uq_account_company"),
    )

class WarehouseType(Base):
    __tablename__ = "warehouse_types"

    id                  = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    warehouse_type_name = Column(String, nullable=False, unique=True)
    description         = Column(Text, nullable=True)
    created_at          = Column(DateTime, default=datetime.utcnow)
    updated_at          = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Warehouse(Base):
    __tablename__ = "warehouses"

    id               = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    warehouse_name   = Column(String(255), nullable=False)
    company          = Column(String, ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False, index=True)
    is_group         = Column(Boolean, default=False)
    disabled         = Column(Boolean, default=False)
    is_rejected_warehouse = Column(Boolean, default=False)

    # Account link
    account          = Column(String, ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True)

    # Tree structure
    parent_warehouse = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True, index=True)
    lft              = Column(Integer, nullable=True)
    rgt              = Column(Integer, nullable=True)
    old_parent       = Column(String, nullable=True)

    # Type
    warehouse_type   = Column(String, ForeignKey("warehouse_types.id", ondelete="SET NULL"), nullable=True)
    default_in_transit_warehouse = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)

    # Customer (subcontracting)
    customer         = Column(String, ForeignKey("customers.id", ondelete="SET NULL"), nullable=True)

    # Contact info
    email_id         = Column(String(255), nullable=True)
    phone_no         = Column(String(20), nullable=True)
    mobile_no        = Column(String(20), nullable=True)

    # Address
    address_line_1   = Column(String(255), nullable=True)
    address_line_2   = Column(String(255), nullable=True)
    city             = Column(String(100), nullable=True)
    state            = Column(String(100), nullable=True)
    pin              = Column(String(20), nullable=True)

    # Timestamps
    created_at       = Column(DateTime(timezone=True), server_default=func.now())
    updated_at       = Column(DateTime(timezone=True), onupdate=func.now())
    created_by       = Column(String(100), nullable=True)

    # Relationships
    parent           = relationship("Warehouse", foreign_keys=[parent_warehouse], remote_side="Warehouse.id", back_populates="children")
    children         = relationship("Warehouse", foreign_keys=[parent_warehouse], back_populates="parent")
    company_rel      = relationship("Company", foreign_keys=[company])
    warehouse_type_rel = relationship("WarehouseType", foreign_keys=[warehouse_type])

    __table_args__ = (
        UniqueConstraint("warehouse_name", "company", name="uq_warehouse_company"),
        Index("idx_warehouse_name",    "warehouse_name"),
        Index("idx_warehouse_company", "company"),
        Index("idx_warehouse_parent",  "parent_warehouse"),
        Index("idx_warehouse_lft_rgt", "lft", "rgt"),
    )

class ContactStatusEnum(str, enum.Enum):
    PASSIVE = "Passive"
    OPEN = "Open"
    REPLIED = "Replied"

class ContactGenderEnum(str, enum.Enum):
    MALE = "Male"
    FEMALE = "Female"
    OTHER = "Other"
    PREFER_NOT_TO_SAY = "Prefer not to say"


# =====================================================================
# 🌿 1. PARENT TABLE (CONTACT MODEL)
# =====================================================================
class ContactModel(Base):
    __tablename__ = "crm_contacts"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(100), nullable=False)
    middle_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=False)
    email_address = Column(String(255), unique=True, index=True, nullable=False)
    designation = Column(String(150), nullable=True)
    gender = Column(SAEnum(ContactGenderEnum), default=ContactGenderEnum.PREFER_NOT_TO_SAY, nullable=False)
    status = Column(SAEnum(ContactStatusEnum), default=ContactStatusEnum.OPEN, nullable=False)
    company_name = Column(String(200), nullable=True)
    
    # Structural Core Links (Foreign Keys mapping to database tables)
    address_id = Column(String, ForeignKey("addresses.id", ondelete="SET NULL"), nullable=True)
    # supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True)

    # 🌿 FIXED: Swapped table names for the actual dependent Class Names
    address = relationship("Address", backref="contacts")
    # supplier = relationship("Supplier", backref="contacts")
    
    # Relationships to Child Tables (Enables Cascade Deletes)
    phone_numbers = relationship("ContactPhoneModel", back_populates="contact", cascade="all, delete-orphan")
    social_links = relationship("ContactSocialModel", back_populates="contact", cascade="all, delete-orphan")


# =====================================================================
# 🌿 2. CHILD TABLE 1: PHONE NUMBERS MATRIX
# =====================================================================
class ContactPhoneModel(Base):
    __tablename__ = "crm_contact_phones"

    id = Column(Integer, primary_key=True, index=True)
    contact_id = Column(Integer, ForeignKey("crm_contacts.id", ondelete="CASCADE"), nullable=False)
    phone_type = Column(String(50), default="Mobile") 
    phone_number = Column(String(30), nullable=False)

    contact = relationship("ContactModel", back_populates="phone_numbers")


# =====================================================================
# 🌿 3. CHILD TABLE 2: SOCIAL LINKS MATRIX
# =====================================================================
class ContactSocialModel(Base):
    __tablename__ = "crm_contact_socials"

    id = Column(Integer, primary_key=True, index=True)
    contact_id = Column(Integer, ForeignKey("crm_contacts.id", ondelete="CASCADE"), nullable=False)
    platform = Column(String(50), nullable=False) 
    profile_url = Column(String(255), nullable=False)

    contact = relationship("ContactModel", back_populates="social_links")
