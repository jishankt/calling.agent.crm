import builtins
import enum
from datetime import datetime, date, timezone
from decimal import Decimal
from typing import Optional, List
import uuid
from pydantic import BaseModel
from sqlalchemy import (
    Column, String, Integer, BigInteger, DateTime, ForeignKey, Boolean, 
    Float, Date, Text, JSON, Numeric, UniqueConstraint, CheckConstraint, Table, Index,
    Enum as SAEnum, Identity, cast, text
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship, Mapped, mapped_column, backref
from app.database import Base
from sqlalchemy import Column, String, Numeric, ForeignKey
from sqlalchemy.orm import relationship
import uuid

from sqlalchemy.sql import func
from sqlalchemy.orm import relationship, Mapped, mapped_column, backref
from app.database import Base
from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship

from sqlalchemy import Column, Integer, String, Boolean, Float, Date, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from sqlalchemy import Column, String, Float, Numeric, Date, DateTime, func
from sqlalchemy.orm import relationship
import uuid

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
    is_active = Column(Boolean, default=True)
    is_onboarding_completed = Column(Boolean, default=True)
    role = Column(String, default="user")
    roles = Column(JSON, nullable=True, default=list)
    trial_ends_at = Column(DateTime(timezone=True), nullable=True)

    # --- Persistent Google Calendar OAuth Credentials ---
    google_sub = Column(String, nullable=True)
    gcal_email = Column(String, nullable=True)
    google_refresh_token = Column(Text, nullable=True)
    google_access_token = Column(Text, nullable=True)
    google_token_expiry = Column(DateTime(timezone=True), nullable=True)

    @property
    def assigned_to(self):
        if isinstance(self.custom_fields, dict):
            return self.custom_fields.get("assigned_to")
        return None

    @assigned_to.setter
    def assigned_to(self, value):
        cf = dict(self.custom_fields) if self.custom_fields else {}
        cf["assigned_to"] = value
        self.custom_fields = cf

    company_id = Column(String, ForeignKey("companies.id"), nullable=True)
    company = relationship("Company", back_populates="users", foreign_keys=[company_id])

    @property
    def company_name(self):
        try:
            return self.company.company_name if self.company else None
        except Exception:
            return None

    @company_name.setter
    def company_name(self, value):
        pass


class TrialExtensionRequest(Base):
    __tablename__ = "trial_extension_requests"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    requested_days = Column(Integer, nullable=False)
    status = Column(String, default="pending") # pending, approved, rejected
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", backref="trial_requests")


class ExchangeRate(Base):
    __tablename__ = "exchange_rates"
    id = Column(Integer, primary_key=True, index=True)
    from_currency = Column(String(10), nullable=False, index=True)
    to_currency = Column(String(10), nullable=False, index=True)
    rate = Column(Float, nullable=False)
    rate_date = Column(Date, nullable=False, index=True)
    source = Column(String(50), nullable=True)
    last_updated = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())



class Lead(Base):
    __tablename__ = "leads"
    __table_args__ = {'extend_existing': True}
    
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
    job_title = Column(String(200), nullable=True)
    lead_owner = Column(String(100), nullable=True)
    assigned_to = Column(String(100), nullable=True)
    lead_type = Column(String(50), nullable=True)
    request_type = Column(String(100), nullable=True)
    source = Column(String, nullable=True)
    lead_category = Column(String(50), nullable=True)
    disposition = Column(String(50), nullable=True)
    date = Column(Date, nullable=True)
    next_follow_up = Column(Date, nullable=True)
    estimated_value = Column(Float, nullable=True)
    
    # ERP Tracking
    erp_lead_id = Column(String(255), nullable=True, unique=True, index=True)
    is_from_erp = Column(Boolean, default=False)

    # Contact Information
    email = Column(String, unique=True, index=True, nullable=True)
    country_code = Column(String(10), default="")
    mobile_no = Column(String(20), nullable=True)
    phone = Column(String(20), nullable=True)
    phone_ext = Column(String(10), nullable=True)
    whatsapp_code = Column(String(10), default="")
    whatsapp = Column(String(20), nullable=True)
    website = Column(String(255), nullable=True)
    primary_contact_code = Column(String(10), default="")
    primary_contact_number = Column(String(20), nullable=True)
    primary_contact = Column(String(255), nullable=True)
    image = Column(String, nullable=True)
    

    # Organization
    organization_name = Column(String(255), nullable=True)
    annual_revenue = Column(String(100), nullable=True)
    territory = Column(String(100), nullable=True)
    no_of_employees = Column(String(50), nullable=True)
    industry = Column(String(100), nullable=True)
    fax = Column(String(20), nullable=True)
    market_segment = Column(String(100), nullable=True)
    currency = Column(String(50), nullable=True)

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
    sales_stage = Column(String(100), nullable=True)
    probability = Column(Integer, default=0)


class LeadCreate(BaseModel):
    first_name: str
    last_name: Optional[str] = None  
    organization_name: str
    series: Optional[str] = None

class LeadTag(Base):
    __tablename__ = "lead_tags"
    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(String, ForeignKey("leads.id", ondelete="CASCADE"), index=True, nullable=False)
    tag_name = Column(String(100), nullable=False)
    color = Column(String(20), nullable=True, default="#099268")  # optional, for colored chips
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        UniqueConstraint('lead_id', 'tag_name', name='uix_lead_tag'),
    )
# OPPORTUNITY

# OPPORTUNITY

# OPPORTUNITY



class Opportunity(Base):
    __tablename__ = "opportunities"

    # --- DB Mandatory Fields ---
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    lead_id = Column(String, nullable=True)
    
    # 1. Opportunity Details
    series = Column(String, default="CRM-OPP-.YYYY.-", nullable=False)
    opportunity_from = Column(String, nullable=False)
    lead_name = Column(String, nullable=False)  # Party / Lead Name
    title = Column(String, nullable=False)      # Opportunity Title
    company = Column(String, nullable=False)
    status = Column(String, default="Open")
    
    contact_person = Column(String, nullable=True)
    job_title = Column(String, nullable=True)                 # NEW
    contact_email = Column(String, nullable=True)
    contact_phone = Column(String, nullable=True)
    primary_contact_number = Column(String, nullable=True)    # NEW
    alternative_number = Column(String, nullable=True)        # NEW
    whatsapp = Column(String, nullable=True)                  # NEW
    # ---------------------------------------------

    # 2. Deal Information
    territory = Column(String, nullable=True)
    currency = Column(String(10), default="INR")
    probability = Column(Float, default=50.0)
    deal_value = Column(Numeric(15, 2), nullable=True) # Opportunity Amount
    closing_date = Column(Date, nullable=False)

    # 3. Source & Assignment
    source = Column(String, nullable=True)             # Lead Source
    opportunity_type = Column(String, nullable=True)
    opportunity_owner = Column(String, nullable=True)
    assigned_to = Column(String(100), nullable=True)

    # 4. Organization Details
    no_of_employees = Column(String, nullable=True)
    industry = Column(String, nullable=True)
    annual_revenue = Column(Numeric(15, 2), nullable=True)
    market_segment = Column(String, nullable=True)
    website = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state_province = Column(String, nullable=True)
    country = Column(String, nullable=True)

    # 5. Additional Information
    stage = Column(String, nullable=False)             # Sales Stage
    print_language = Column(String, nullable=True)
    opportunity_date = Column(Date, nullable=True)
    items = relationship("OpportunityItem", back_populates="opportunity", cascade="all, delete-orphan")

    tags = Column(String(255), nullable=True)

    # --- DB Timestamps ---
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    custom_fields = Column(JSON, nullable=True, default={})

    addresses = relationship(
        "Address",
        secondary="address_links",
        primaryjoin="and_(AddressLink.link_doctype=='Opportunity', foreign(AddressLink.link_name)==Opportunity.id)",
        secondaryjoin="Address.id==foreign(AddressLink.address_id)",
        viewonly=True
    )



class OpportunityItem(Base):
    __tablename__ = "opportunity_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    opportunity_id = Column(String, ForeignKey("opportunities.id", ondelete="CASCADE"), nullable=False)
    
    item_code = Column(String, nullable=False)
    description = Column(String, nullable=True)
    qty = Column(Numeric(15, 2), default=0)
    rate = Column(Numeric(15, 2), default=0)
    amount = Column(Numeric(15, 2), default=0)
    opportunity = relationship("Opportunity", back_populates="items")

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
    image = Column(Text, nullable=True)
    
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
    allow_lead_distribution = Column(Boolean, default=False)
    lead_distribution_type = Column(String(50), nullable=True)
    custom_fields = Column(JSON, nullable=True, default={})

    parent_company_id = Column(String, ForeignKey("companies.id"), nullable=True)
    children = relationship("Company", backref=backref("parent", remote_side=[id]))

    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    users = relationship("User", back_populates="company", foreign_keys=[User.company_id])
    custom_fields = Column(JSON, nullable=True, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # cost_centers = relationship("CostCenter", back_populates="company")

class CountryMaster(Base):
    __tablename__ = "country_master"  
    __table_args__ = {"schema": "public"}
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
    region_countries = relationship("RegionCountry", back_populates="country")
    administrative_divisions = relationship("CountryAdministrativeDivision", back_populates="country")

class State(Base):
    __tablename__ = "states"
    __table_args__ = {"schema": "public"}
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    state_name = Column(String(255), index=True, nullable=False)
    country_id = Column(Integer, ForeignKey("public.country_master.id"), nullable=False)
    # Relationship
    country = relationship("CountryMaster", back_populates="states")


class Region(Base):
    """Shared geographical or commercial region master in the public schema."""
    __tablename__ = "regions"

    id = Column(Integer, primary_key=True, index=True)
    region_name = Column(String(120), unique=True, nullable=False, index=True)
    region_code = Column(String(30), unique=True, nullable=True, index=True)
    parent_region_id = Column(
        Integer,
        ForeignKey("public.regions.id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True, server_default=text("true"))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), nullable=True)

    parent_region = relationship("Region", remote_side=[id], back_populates="child_regions")
    child_regions = relationship("Region", back_populates="parent_region")
    region_countries = relationship(
        "RegionCountry",
        back_populates="region",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        CheckConstraint("parent_region_id IS NULL OR parent_region_id <> id", name="ck_regions_no_self_parent"),
        {"schema": "public"},
    )


class RegionCountry(Base):
    """Shared many-to-many membership linking public Regions to public CountryMaster."""
    __tablename__ = "region_countries"

    id = Column(Integer, primary_key=True, index=True)
    region_id = Column(
        Integer,
        ForeignKey("public.regions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    country_id = Column(
        Integer,
        ForeignKey("public.country_master.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    is_active = Column(Boolean, nullable=False, default=True, server_default=text("true"))
    remarks = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    region = relationship("Region", back_populates="region_countries")
    country = relationship("CountryMaster", back_populates="region_countries")

    __table_args__ = (
        UniqueConstraint("region_id", "country_id", name="uq_region_countries_region_country"),
        {"schema": "public"},
    )


class CountryAdministrativeDivision(Base):
    """Official country-specific administrative divisions in the shared public schema."""
    __tablename__ = "country_administrative_divisions"

    id = Column(Integer, primary_key=True, index=True)
    country_id = Column(
        Integer,
        ForeignKey("public.country_master.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    parent_division_id = Column(
        Integer,
        ForeignKey("public.country_administrative_divisions.id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    administrative_level = Column(Integer, nullable=False, default=1, server_default=text("1"))
    level_label = Column(String(60), nullable=True)
    official_code = Column(String(50), nullable=True)
    official_name = Column(String(150), nullable=False)
    data_source = Column(String(100), nullable=True)
    effective_from = Column(Date, nullable=True)
    effective_to = Column(Date, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True, server_default=text("true"))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), nullable=True)

    country = relationship("CountryMaster", back_populates="administrative_divisions")
    parent_division = relationship(
        "CountryAdministrativeDivision",
        remote_side=[id],
        back_populates="child_divisions",
    )
    child_divisions = relationship(
        "CountryAdministrativeDivision",
        back_populates="parent_division",
    )

    __table_args__ = (
        CheckConstraint(
            "parent_division_id IS NULL OR parent_division_id <> id",
            name="ck_cad_no_self_parent",
        ),
        CheckConstraint("administrative_level >= 1", name="ck_cad_level_positive"),
        CheckConstraint(
            "effective_to IS NULL OR effective_from IS NULL OR effective_to >= effective_from",
            name="ck_cad_effective_dates",
        ),
        Index(
            "uq_cad_root_name",
            country_id,
            func.lower(func.trim(official_name)),
            unique=True,
            postgresql_where=text("parent_division_id IS NULL"),
        ),
        Index(
            "uq_cad_child_name",
            country_id,
            parent_division_id,
            func.lower(func.trim(official_name)),
            unique=True,
            postgresql_where=text("parent_division_id IS NOT NULL"),
        ),
        Index(
            "uq_cad_country_code",
            country_id,
            func.upper(func.trim(official_code)),
            unique=True,
            postgresql_where=text("official_code IS NOT NULL AND TRIM(official_code) <> ''"),
        ),
        {"schema": "public"},
    )
 
class CurrencyMaster(Base):
    __tablename__ = "currency_master" 
    __table_args__ = {"schema": "public"}
    id = Column(Integer, primary_key=True, index=True)
    currency_name = Column(String(100), unique=True, nullable=False) # e.g., US Dollar
    enabled = Column(Boolean, default=True) # Checkbox
    fraction = Column(String(50), nullable=True) # e.g., Cent
    fraction_units = Column(Integer, nullable=True) # e.g., 100
    smallest_fraction_value = Column(Numeric(10, 4), nullable=True) # e.g., 0.01
    symbol = Column(String(10), nullable=True) # e.g., $
    symbol_logo = Column(String(500), nullable=True) # e.g., /uploads/currency_symbols/AED.png
    symbol_on_right = Column(Boolean, default=False) # Checkbox
    number_format = Column(String(50), nullable=True)
    exchange_rate = Column(Numeric(18, 6), nullable=True)
    rate_source = Column(String(50), nullable=True) # "Forex API" or "Manual"
    last_rate_sync = Column(DateTime(timezone=True), nullable=True)
    iso_numeric_code = Column(String(3), nullable=True)
    country = Column(String(100), nullable=True)
    decimal_places = Column(Integer, default=2, nullable=True)
    supported_payment_methods = Column(Text, nullable=True) # JSON array string or comma-separated
    rounding_rule = Column(String(50), nullable=True)
    fx_settlement_buffer = Column(Numeric(10, 4), nullable=True)
    default_clearing_account = Column(String(150), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class ForexExchangeRateLog(Base):
    __tablename__ = "forex_exchange_rate_logs"
    __table_args__ = {"schema": "public"}
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    user_email = Column(String(150), nullable=True)
    currency = Column(String(20), nullable=False, index=True)
    base_currency = Column(String(20), nullable=False, default="AED")
    previous_rate = Column(Numeric(18, 6), nullable=True)
    new_rate = Column(Numeric(18, 6), nullable=False)
    source_trigger = Column(String(100), nullable=False) # "Currency Master (API)", "Currency Master (Manual)", "Voucher Override"
    voucher_type = Column(String(100), nullable=True)
    voucher_name = Column(String(150), nullable=True)
    remarks = Column(Text, nullable=True)

class Territory(Base):
    __tablename__ = "territories"
    id = Column(Integer, primary_key=True, index=True)
    territory_name = Column(String(100), unique=True, nullable=False)
    territory_code = Column(String(50), unique=True, nullable=True, index=True)
    description = Column(Text, nullable=True)
    territory_type = Column(String(50), nullable=False, index=True)
    parent_territory = Column(String(100), nullable=True)  # stores name of parent
    parent_territory_id = Column(
        Integer,
        ForeignKey("territories.id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    region_id = Column(
        Integer,
        ForeignKey("public.regions.id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    country_id = Column(
        Integer,
        ForeignKey("public.country_master.id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    administrative_division_id = Column(
        Integer,
        ForeignKey("public.country_administrative_divisions.id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    is_group = Column(Boolean, default=False)
    is_active = Column(Boolean, nullable=False, default=True, server_default=text("true"))
    effective_from = Column(Date, nullable=True)
    effective_to = Column(Date, nullable=True)
    territory_manager = Column(String(100), nullable=True)  # for reference only
    country = Column(String(100), nullable=False)
    custom_fields = Column(JSON, default=dict, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    parent_territory_rel = relationship(
        "Territory",
        remote_side=[id],
        foreign_keys=[parent_territory_id],
        back_populates="child_territories",
    )
    child_territories = relationship(
        "Territory",
        foreign_keys=[parent_territory_id],
        back_populates="parent_territory_rel",
    )
    region = relationship("Region", foreign_keys=[region_id])
    country_master = relationship("CountryMaster", foreign_keys=[country_id])
    administrative_division = relationship(
        "CountryAdministrativeDivision",
        foreign_keys=[administrative_division_id],
    )
    territory_countries = relationship(
        "TerritoryCountry",
        back_populates="territory",
        cascade="all, delete-orphan",
    )
    targets = relationship(
        "TerritoryTarget",
        back_populates="territory",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        CheckConstraint(
            "territory_type IN ('Geographical Region', 'Country', 'Administrative Area', 'Multiple Countries', 'Custom Territory')",
            name="ck_territories_territory_type",
        ),
        CheckConstraint(
            "parent_territory_id IS NULL OR parent_territory_id <> id",
            name="ck_territories_no_self_parent",
        ),
        CheckConstraint(
            "effective_to IS NULL OR effective_from IS NULL OR effective_to >= effective_from",
            name="ck_territories_effective_dates",
        ),
    )


class TerritoryCountry(Base):
    """Tenant-scoped child table linking a Multiple Countries Territory to shared CountryMaster."""
    __tablename__ = "territory_countries"

    id = Column(Integer, primary_key=True, index=True)
    territory_id = Column(
        Integer,
        ForeignKey("territories.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    country_id = Column(
        Integer,
        ForeignKey("public.country_master.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    remarks = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    territory = relationship("Territory", back_populates="territory_countries")
    country = relationship("CountryMaster")

    __table_args__ = (
        UniqueConstraint("territory_id", "country_id", name="uq_territory_countries_territory_country"),
    )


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

    territory = relationship("Territory", back_populates="targets")
    
class MarketSegment(Base):
    __tablename__ = "market_segments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True, index=True)
    project = Column(String(255), nullable=True)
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
    company_id = Column(String(100), nullable=True, index=True)

class PropertySetter(Base):
    __tablename__ = "property_setters"
    id = Column(Integer, primary_key=True, index=True)
    doctype = Column(String, index=True) # e.g., "Opportunity"
    fieldname = Column(String, index=True) # e.g., "website"
    property = Column(String, nullable=False) # "hidden", "mandatory", "read_only", "label"
    value = Column(String, nullable=False) # "1", "0", "Custom Label"
    company_id = Column(String(100), nullable=True, index=True)

    @builtins.property
    def property_name(self):
        return self.property

    @builtins.property
    def property_value(self):
        return self.value

class FormLayout(Base):
    __tablename__ = "form_layouts"
    id = Column(Integer, primary_key=True, index=True)
    doctype = Column(String, index=True) # e.g., "Opportunity"
    view_type = Column(String(20), default="form", nullable=True, index=True) # "form" | "list"
    layout_json = Column(JSON, nullable=False) # Complete JSON of sections, columns, ordering
    layout_revision = Column(Integer, default=1, nullable=True)
    schema_version = Column(Integer, default=2, nullable=True)
    company_id = Column(String(100), nullable=True, index=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class ClientScript(Base):
    __tablename__ = "client_scripts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(140), index=True, nullable=False)
    dt = Column(String(140), index=True, nullable=False)  # DocType e.g., "Lead", "Quotation"
    script_type = Column(String(50), default="DocType Event")  # "DocType Event", "List View"
    script = Column(Text, nullable=False)
    enabled = Column(Boolean, default=True, index=True)
    view = Column(String(50), default="Form")  # "Form", "List"
    description = Column(Text, nullable=True)
    idx = Column(Integer, default=0)
    company_id = Column(Integer, nullable=True, index=True)
    created_by = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint("name", "company_id", name="uq_client_script_name_company"),
    )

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
    custom_fields = Column(JSON, default=dict, nullable=True)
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
    google_event_id = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now()) 
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class NoteModel:
    def __init__(self, content: str, parent_type: str, parent_id: str, user_email: str, subject: Optional[str] = None):
        self.id = uuid.uuid4()
        self.subject = subject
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
    custom_fields = Column(JSON, nullable=True, default={})
        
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


class UserPermission(Base):
    """
    ERPNext / Frappe-style User Permission DocType.
    Restricts a user's access to specific records (`for_value`) of an `allow` DocType
    and optionally all DocTypes linking to it (`apply_to_all_doctypes`) or a single
    target DocType (`applicable_for`).
    """
    __tablename__ = "user_permissions"

    id = Column(Integer, primary_key=True, index=True)
    user = Column(String(255), nullable=False, index=True)
    allow = Column(String(100), nullable=False, index=True)
    for_value = Column(String(255), nullable=False, index=True)
    is_default = Column(Boolean, default=False, nullable=False)
    apply_to_all_doctypes = Column(Boolean, default=True, nullable=False)
    applicable_for = Column(String(100), nullable=True, index=True)
    hide_descendants = Column(Boolean, default=False, nullable=False)
    owner = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class EmployeeFootprint(Base):
    """
    Immutable Employee Footprint / Audit Log DocType.
    Tracks user activity chronologically from Login through every DocType
    operation (Created, Updated, Amended, Deleted, Submitted, Cancelled) to Logout.
    """
    __tablename__ = "employee_footprints"

    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String(255), nullable=False, index=True)
    user_name = Column(String(255), nullable=True)
    session_id = Column(String(100), nullable=True, index=True)
    doctype = Column(String(100), nullable=False, index=True)
    doc_id = Column(String(120), nullable=True, index=True)
    activity_type = Column(String(50), nullable=False, index=True)
    description = Column(Text, nullable=True)
    http_method = Column(String(10), nullable=True)
    endpoint = Column(String(255), nullable=True)
    ip_address = Column(String(64), nullable=True)
    status_code = Column(Integer, nullable=True)
    activity_date = Column(Date, nullable=False, index=True)
    activity_time = Column(String(20), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

class LeadAttachment(Base):
    __tablename__ = "lead_attachments"
    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(String, ForeignKey("leads.id", ondelete="CASCADE"), index=True)
    file_name = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_type = Column(String, nullable=True) # mime type
    file_size = Column(Integer, nullable=True) # in bytes
    uploaded_by = Column(String, nullable=True) # user email
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class DocumentAttachment(Base):
    __tablename__ = "document_attachments"
    id = Column(Integer, primary_key=True, index=True)
    doc_type = Column(String(50), nullable=False, index=True)
    doc_id = Column(String(50), nullable=False, index=True)
    file_name = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_type = Column(String, nullable=True) # mime type
    file_size = Column(Integer, nullable=True) # in bytes
    uploaded_by = Column(String, nullable=True) # user email
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class DocumentPermission(Base):
    __tablename__ = "document_permissions"
    id = Column(Integer, primary_key=True, index=True)
    doc_type = Column(String(50), nullable=False, index=True)
    doc_id = Column(String(50), nullable=False, index=True)
    user_id = Column(Integer, nullable=False) # -1 for Everyone
    user_email = Column(String, nullable=False)
    can_read = Column(Boolean, default=True)
    can_write = Column(Boolean, default=False)
    can_submit = Column(Boolean, default=False)
    can_share = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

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
    points = Column(Integer, default=0)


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
    primary_contact_number = Column(String(50), nullable=True)
    phone_no = Column(String(20), nullable=True)
    whatsapp_no = Column(String(20), nullable=True)
    website = Column(String(255), nullable=True)
    # Tax & Legal
    tax_registration_no = Column(String(100), index=True, nullable=True)  # TRN/VAT/GST
    tax_category = Column(String(100), nullable=True)
    trade_license_no = Column(String(100), nullable=True)
    trade_license_issued = Column(Date, nullable=True)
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
    tags = Column(String(500), nullable=True)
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
    custom_fields = Column(JSON, nullable=True, default={})
    created_by = Column(String(100), nullable=True)
    updated_by = Column(String(100), nullable=True)
    customer_group_id = Column(Integer, ForeignKey("customer_groups.id"), nullable=True)  
    lead_id = Column(String(100), index=True, nullable=True)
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
    attachment = Column(Text, nullable=True)  # File path or base64 data URI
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
    custom_fields = Column(JSON, nullable=True, default={})
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)
    # Relationships
    parent = relationship("PriceList", remote_side=[id], backref="children")
    items = relationship("PriceListItem", back_populates="price_list", cascade="all, delete-orphan")

class PriceListItem(Base):
    __tablename__ = "price_list_items"
    id = Column(Integer, primary_key=True, index=True)
    price_list_id = Column(Integer, ForeignKey("price_lists.id", ondelete="CASCADE"), nullable=False, index=True)
    item = Column(String(255), nullable=True)
    price = Column(Numeric(15, 2), nullable=True)
    proposed_percentage = Column(Numeric(5, 2), nullable=True)
    actual_price = Column(Numeric(15, 2), nullable=True)
    suggested_price = Column(Numeric(15, 2), nullable=True)
    margin = Column(String(255), nullable=True)
    price_history = Column(Text, nullable=True)
    
    price_list = relationship("PriceList", back_populates="items")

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

class TaxTemplate(Base):
    __tablename__ = "tax_templates"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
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
    custom_fields = Column(JSON, default=dict, nullable=True)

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
    custom_fields        = Column(JSON, default=dict, nullable=True)
 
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
    custom_fields = Column(JSON, default=dict, nullable=True)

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
    custom_fields    = Column(JSON, nullable=True, default={})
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


# Duplicate simple Supplier model removed to resolve class registry conflicts (full definition is at line 1590)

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
    gender = Column(String(50), nullable=False)
    status = Column(SAEnum(ContactStatusEnum), default=ContactStatusEnum.OPEN, nullable=False)
    company_name = Column(String(200), nullable=True)
    
    # Structural Core Links (Foreign Keys mapping to database tables)
    address_id = Column(String, ForeignKey("addresses.id", ondelete="SET NULL"), nullable=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True)

    # 🌿 FIXED: Swapped table names for the actual dependent Class Names
    address = relationship("Address", backref="contacts")
    supplier = relationship("Supplier", backref="contacts")
    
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

class ItemGroup(Base):
    __tablename__ = "item_groups"
 
    id          = Column(String,  primary_key=True, default=lambda: str(uuid.uuid4()))
    name        = Column(String(100), nullable=False, unique=True, index=True)
    description = Column(Text,    nullable=True)
    image       = Column(String,  nullable=True)
    is_group    = Column(Boolean, default=False)   # True = folder node, False = leaf
    is_active   = Column(Boolean, default=True)
    custom_fields = Column(JSON, nullable=True, default={})
 
    parent_group_id = Column(
        String, ForeignKey("item_groups.id", ondelete="SET NULL"), nullable=True, index=True
    )
 
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)
 
    # Relationships
    parent_group = relationship("ItemGroup", remote_side="ItemGroup.id", back_populates="children")
    children     = relationship("ItemGroup", back_populates="parent_group")
    items        = relationship("ItemMaster", back_populates="item_group")
    defaults = relationship("ItemGroupDefault", back_populates="item_group", cascade="all, delete-orphan")
    taxes    = relationship("ItemGroupTax",     back_populates="item_group", cascade="all, delete-orphan")
 
    __table_args__ = (
        Index("idx_item_group_name",   "name"),
        Index("idx_item_group_parent", "parent_group_id"),
    )
 
 
# ══════════════════════════════════════════════════════════════
#  2. ITEM MASTER
#     Core item entity. All UOM links FK → uom_master.id
#     (reuses your existing UOMMaster model).
# ══════════════════════════════════════════════════════════════
class ItemMaster(Base):
    __tablename__ = "item_master"
 
    # ── Identity ─────────────────────────────────────────────
    item_code   = Column(String(140), primary_key=True)
    item_name   = Column(String(255), nullable=False, index=True)
    alternate_name = Column(String(255), nullable=True)
    description = Column(Text,        nullable=True)
    image       = Column(String,      nullable=True)
    brand       = Column(String(100), nullable=True, index=True)
    model_number = Column(String(100), nullable=True)
    barcode     = Column(String(100), nullable=True, unique=True, index=True)
    barcode_type = Column(String(50),  nullable=True)
    hsn_sac_code = Column(String(50), nullable=True)
    sku         = Column(String(100), nullable=True)
    tags        = Column(String(500), nullable=True)
    qr_code     = Column(String(255), nullable=True)
    status      = Column(String(50), default="Active")
    has_variants = Column(Boolean, default=False)
    variant_of  = Column(String(140), ForeignKey("item_master.item_code", ondelete="SET NULL"), nullable=True)
 
    # ── Classification ────────────────────────────────────────
    is_stock_item    = Column(Boolean, default=True)
    is_service_item  = Column(Boolean, default=False)
    is_sales_item    = Column(Boolean, default=True)
    is_purchase_item = Column(Boolean, default=True)
    is_fixed_asset   = Column(Boolean, default=False)
    is_asset_item    = Column(Boolean, default=False)
    is_manufactured_item = Column(Boolean, default=False)
    is_subcontracted_item = Column(Boolean, default=False)
    disabled         = Column(Boolean, default=False, index=True)
    maintain_stock   = Column(Boolean, default=True)
 
    # ── Item Group (FK → item_groups) ─────────────────────────
    item_group_id = Column(
        String, ForeignKey("item_groups.id", ondelete="RESTRICT"), nullable=False, index=True
    )
 
    # ── UOM links (FK → uom_master) ────────────────────────────
    stock_uom_id    = Column(String, ForeignKey("uom_master.id", ondelete="RESTRICT"), nullable=False)
    purchase_uom_id = Column(String, ForeignKey("uom_master.id", ondelete="SET NULL"), nullable=True)
    sales_uom_id    = Column(String, ForeignKey("uom_master.id", ondelete="SET NULL"), nullable=True)
    manufacturing_uom_id = Column(String, ForeignKey("uom_master.id", ondelete="SET NULL"), nullable=True)
    production_uom_id = Column(String, ForeignKey("uom_master.id", ondelete="SET NULL"), nullable=True)
    weight_uom_id   = Column(String, ForeignKey("uom_master.id", ondelete="SET NULL"), nullable=True)
 
    allow_fractional_qty = Column(Boolean, default=False)
    decimal_precision     = Column(Integer, default=2)
 
    # ── Stock / Batch / Serial ────────────────────────────────
    has_batch_no     = Column(Boolean, default=False)
    has_serial_no    = Column(Boolean, default=False)
    has_expiry_date  = Column(Boolean, default=False)
    shelf_life_in_days = Column(Integer, nullable=True)
    warranty_tracking = Column(Boolean, default=False)
    warranty_period   = Column(Integer, nullable=True)
    warranty_days     = Column(Integer, nullable=True)
    valuation_method = Column(
        SAEnum("FIFO", "Moving Average", "LIFO", name="valuation_method_enum"),
        nullable=True,
    )
    allow_negative_stock = Column(Boolean, default=False)
 
    # ── Inventory ─────────────────────────────────────────────
    reorder_level   = Column(Float, default=0.0)
    reorder_qty     = Column(Float, default=0.0)
    safety_stock    = Column(Float, default=0.0)
    lead_time_days  = Column(Integer, default=0)
    opening_stock   = Column(Float, default=0.0)
    valuation_rate  = Column(Float, default=0.0)
    default_warehouse          = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)
    default_purchase_warehouse = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)
    default_sales_warehouse    = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)
    transit_warehouse          = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)
 
    # ── Purchasing ────────────────────────────────────────────
    preferred_supplier  = Column(String(255), nullable=True)
    min_order_qty       = Column(Float, default=0.0)
    max_order_qty       = Column(Float, default=0.0)
    purchase_lead_time  = Column(Integer, default=0)
    last_purchase_rate  = Column(Float, default=0.0)
    allow_purchase      = Column(Boolean, default=True)
    is_customer_provided_item = Column(Boolean, default=False)
    delivered_by_supplier     = Column(Boolean, default=False)
    country_of_origin   = Column(String(100), nullable=True)
 
    # ── Sales ─────────────────────────────────────────────────
    standard_rate      = Column(Float, default=0.0)   # "Standard Selling Rate" from frontend
    selling_price      = Column(Float, default=0.0)
    min_selling_price  = Column(Float, default=0.0)
    max_discount       = Column(Float, default=0.0)
    grant_commission   = Column(Boolean, default=False)
    allow_sales        = Column(Boolean, default=True)
 
    # ── Price Management ─────────────────────────────────────
    purchase_price     = Column(Float, default=0.0)
    wholesale_price     = Column(Float, default=0.0)
    retail_price        = Column(Float, default=0.0)
    distributor_price   = Column(Float, default=0.0)
    currency             = Column(String(10), default="USD")
 
    # ── Tax ───────────────────────────────────────────────────
    tax_category_id = Column(Integer, ForeignKey("tax_categories.id", ondelete="SET NULL"), nullable=True)
    tax_code       = Column(String(50), nullable=True)
    gst_rate       = Column(Float, default=0.0)
    cgst           = Column(Float, default=0.0)
    sgst           = Column(Float, default=0.0)
    igst           = Column(Float, default=0.0)
    is_zero_rated  = Column(Boolean, default=False)
    is_exempt      = Column(Boolean, default=False)
    allow_alternative_item = Column(Boolean, default=False)
    default_material_request_type = Column(String(50), default="Purchase")
 
    # ── Manufacturing ─────────────────────────────────────────
    default_bom    = Column(String(140), nullable=True)
    routing        = Column(String(255), nullable=True)
    scrap_percentage = Column(Float, default=0.0)
    yield_percentage = Column(Float, default=0.0)
    make_to_stock    = Column(Boolean, default=False)
    make_to_order    = Column(Boolean, default=False)
    include_item_in_manufacturing = Column(Boolean, default=True)
    supply_raw_materials_for_purchase = Column(Boolean, default=False)
 
    # ── Quality ───────────────────────────────────────────────
    quality_inspection_required = Column(Boolean, default=False)
    incoming_inspection          = Column(Boolean, default=False)
    outgoing_inspection          = Column(Boolean, default=False)
 
    # ── Physical / Packaging ─────────────────────────────────
    weight_per_unit = Column(Float, nullable=True)
    length          = Column(Float, nullable=True)
    width           = Column(Float, nullable=True)
    height          = Column(Float, nullable=True)
    volume          = Column(Float, nullable=True)
    net_weight      = Column(Float, nullable=True)
    gross_weight    = Column(Float, nullable=True)
    pack_size        = Column(String(100), nullable=True)
    units_per_box     = Column(Integer, default=0)
    units_per_carton  = Column(Integer, default=0)
    pallet_quantity   = Column(Integer, default=0)
 
    # ── Accounting ────────────────────────────────────────────
    income_account     = Column(String, ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True)
    expense_account    = Column(String, ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True)
    inventory_account  = Column(String, ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True)
    cost_center        = Column(String(255), nullable=True)
    standard_cost       = Column(Float, default=0.0)
    enable_deferred_expense = Column(Boolean, default=False)
    enable_deferred_revenue = Column(Boolean, default=False)
 
    # ── Variants ──────────────────────────────────────────────
    has_variants = Column(Boolean, default=False)
    variant_of   = Column(
        String, ForeignKey("item_master.item_code", ondelete="SET NULL"),
        nullable=True, index=True
    )
    variant_based_on = Column(String(50), default="Item Attribute")
    manufacturer      = Column(String(255), nullable=True)
 
    # ── End of Life ───────────────────────────────────────────
    end_of_life = Column(DateTime(timezone=True), nullable=True)
 
    # ── Timestamps ────────────────────────────────────────────
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)
    updated_by = Column(String(100), nullable=True)
 
    # ══ Relationships ═════════════════════════════════════════
    item_group = relationship("ItemGroup", back_populates="items")
 
    stock_uom    = relationship("UOMMaster", foreign_keys=[stock_uom_id])
    purchase_uom = relationship("UOMMaster", foreign_keys=[purchase_uom_id])
    sales_uom    = relationship("UOMMaster", foreign_keys=[sales_uom_id])
    manufacturing_uom = relationship("UOMMaster", foreign_keys=[manufacturing_uom_id])
    production_uom    = relationship("UOMMaster", foreign_keys=[production_uom_id])
    weight_uom   = relationship("UOMMaster", foreign_keys=[weight_uom_id])
 
    default_warehouse_rel          = relationship("Warehouse", foreign_keys=[default_warehouse])
    default_purchase_warehouse_rel = relationship("Warehouse", foreign_keys=[default_purchase_warehouse])
    default_sales_warehouse_rel    = relationship("Warehouse", foreign_keys=[default_sales_warehouse])
    transit_warehouse_rel          = relationship("Warehouse", foreign_keys=[transit_warehouse])
 
    income_account_rel    = relationship("Account", foreign_keys=[income_account])
    expense_account_rel   = relationship("Account", foreign_keys=[expense_account])
    inventory_account_rel = relationship("Account", foreign_keys=[inventory_account])
    tax_category_rel      = relationship("TaxCategory", foreign_keys=[tax_category_id])
 
    barcodes = relationship("ItemBarcode", back_populates="item", cascade="all, delete-orphan")
 
    uom_conversions = relationship(
        "ItemUOMConversion",
        foreign_keys="ItemUOMConversion.item_id",
        primaryjoin="ItemMaster.item_code == ItemUOMConversion.item_id",
        cascade="all, delete-orphan",
    )
 
    auto_reorder_rules = relationship("ItemAutoReorder", back_populates="item", cascade="all, delete-orphan")
    supplier_items      = relationship("ItemSupplierItem", back_populates="item", cascade="all, delete-orphan")
    customer_items       = relationship("ItemCustomerItem", back_populates="item", cascade="all, delete-orphan")
    price_list_items      = relationship("ItemPriceListItem", back_populates="item", cascade="all, delete-orphan")
    tax_mappings            = relationship("ItemTaxMapping", back_populates="item", cascade="all, delete-orphan")
    company_defaults         = relationship("ItemCompanyDefault", back_populates="item", cascade="all, delete-orphan")
    variant_attribute_rows     = relationship("ItemVariantAttribute", back_populates="item", cascade="all, delete-orphan")
 
    variants = relationship(
        "ItemMaster",
        foreign_keys=[variant_of],
        back_populates="template",
    )
    template = relationship(
        "ItemMaster",
        foreign_keys=[variant_of],
        back_populates="variants",
        remote_side="ItemMaster.item_code",
    )
    item_attributes = relationship(
        "ItemAttributeMapping",
        back_populates="item",
        cascade="all, delete-orphan"
    )
 
    __table_args__ = (
        Index("idx_item_name",     "item_name"),
        Index("idx_item_group",    "item_group_id"),
        Index("idx_item_brand",    "brand"),
        Index("idx_item_disabled", "disabled"),
        Index("idx_item_variant_of", "variant_of"),
        Index("idx_item_sku", "sku"),
        Index("idx_item_status", "status"),
    )
# ══════════════════════════════════════════════════════════════
#  3. ITEM BARCODE  (child table)
#     Mirrors ERPNext's Item Barcode child doctype.
#     Global UOM barcodes live in uom_barcodes (existing).
#     Item-level barcodes live HERE — linked to item_code.
# ══════════════════════════════════════════════════════════════
 
class ItemBarcode(Base):
    __tablename__ = "item_barcodes"
 
    id           = Column(Integer, primary_key=True, index=True)
    item_code    = Column(
        String, ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True
    )
    barcode      = Column(String(100), nullable=False, unique=True, index=True)
    barcode_type = Column(String(50),  nullable=True)
    uom_id       = Column(
        String, ForeignKey("uom_master.id", ondelete="SET NULL"), nullable=True
    )
    is_active    = Column(Boolean, default=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())
 
    item = relationship("ItemMaster", back_populates="barcodes")
    uom  = relationship("UOMMaster",  foreign_keys=[uom_id])
 
    __table_args__ = (
        Index("idx_item_barcode_item",    "item_code"),
        Index("idx_item_barcode_barcode", "barcode"),
    )


class ItemAutoReorder(Base):
    __tablename__ = "item_auto_reorder"
 
    id        = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(140), ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True)
    warehouse_id    = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)
    request_for_warehouse_id = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)
    reorder_level   = Column(Float, default=0.0)
    reorder_qty     = Column(Float, default=0.0)
    material_request_type = Column(String(50), default="Purchase")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
 
    item = relationship("ItemMaster", back_populates="auto_reorder_rules")
    warehouse = relationship("Warehouse", foreign_keys=[warehouse_id])
    request_for_warehouse = relationship("Warehouse", foreign_keys=[request_for_warehouse_id])

class ItemSupplierItem(Base):
    __tablename__ = "item_supplier_items"
 
    id        = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(140), ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True)
    supplier_id   = Column(Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True)
    supplier_name = Column(String(255), nullable=True)  # denormalized for easy display/lookup-by-name
    supplier_item_code = Column(String(100), nullable=True)
    lead_time     = Column(Integer, default=0)
    purchase_uom_id = Column(String, ForeignKey("uom_master.id", ondelete="SET NULL"), nullable=True)
    rate          = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
 
    item = relationship("ItemMaster", back_populates="supplier_items")
    purchase_uom = relationship("UOMMaster", foreign_keys=[purchase_uom_id])

class ItemCustomerItem(Base):
    __tablename__ = "item_customer_items"
 
    id        = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(140), ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True)
    customer_id    = Column(String, ForeignKey("customers.id", ondelete="SET NULL"), nullable=True)
    customer_name  = Column(String(255), nullable=True)
    customer_group_id   = Column(Integer, ForeignKey("customer_groups.id", ondelete="SET NULL"), nullable=True)
    customer_group_name = Column(String(255), nullable=True)
    ref_code       = Column(String(100), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
 
    item = relationship("ItemMaster", back_populates="customer_items")

class ItemPriceListItem(Base):
    __tablename__ = "item_price_list_items"
 
    id        = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(140), ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True)
    price_list_id   = Column(Integer, ForeignKey("price_lists.id", ondelete="SET NULL"), nullable=True)
    price_list_name = Column(String(255), nullable=True)
    currency  = Column(String(10), default="USD")
    rate      = Column(Float, default=0.0)
    valid_from = Column(Date, nullable=True)
    valid_to   = Column(Date, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
 
    item = relationship("ItemMaster", back_populates="price_list_items")
class ItemTaxMapping(Base):
    __tablename__ = "item_tax_mappings"
 
    id        = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(140), ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True)
    item_tax_template_id = Column(String, ForeignKey("tax_templates.id", ondelete="SET NULL"), nullable=True)
    tax_category_id = Column(Integer, ForeignKey("tax_categories.id", ondelete="SET NULL"), nullable=True)
    tax_category_name = Column(String(255), nullable=True)
    valid_from   = Column(Date, nullable=True)
    valid_to     = Column(Date, nullable=True)
    min_net_rate = Column(Float, default=0.0)
    max_net_rate = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
 
    item = relationship("ItemMaster", back_populates="tax_mappings")

class ItemCompanyDefault(Base):
    __tablename__ = "item_company_defaults"
 
    id        = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(140), ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True)
    company_id   = Column(String, ForeignKey("companies.id", ondelete="SET NULL"), nullable=True)
    company_name = Column(String(255), nullable=True)
    default_warehouse_id   = Column(String, ForeignKey("warehouses.id", ondelete="SET NULL"), nullable=True)
    default_price_list_id  = Column(Integer, ForeignKey("price_lists.id", ondelete="SET NULL"), nullable=True)
    income_account_id      = Column(String, ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True)
    expense_account_id     = Column(String, ForeignKey("accounts.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
 
    item = relationship("ItemMaster", back_populates="company_defaults")

class ItemVariantAttribute(Base):
    """Variant-defining attribute rows (Color=Red, Size=M, etc.) — separate from
    ItemAttributeMapping which is used for free-form non-variant attributes."""
    __tablename__ = "item_variant_attributes"
 
    id        = Column(Integer, primary_key=True, index=True)
    item_code = Column(String(140), ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True)
    attribute_id   = Column(String(36), ForeignKey("item_attributes.id", ondelete="RESTRICT"), nullable=True)
    attribute_name = Column(String(255), nullable=True)  # denormalized name as sent by frontend
    attribute_value = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
 
    item = relationship("ItemMaster", back_populates="variant_attribute_rows")

class ItemGroupDefault(Base):
    __tablename__ = "item_group_defaults"

    id            = Column(Integer, primary_key=True, autoincrement=True)
    item_group_id = Column(String, ForeignKey("item_groups.id", ondelete="CASCADE"), nullable=False, index=True)
    company_id    = Column(String,  nullable=True)   # no FK — avoids type mismatch
    warehouse_id  = Column(String,  nullable=True)
    price_list_id = Column(Integer, nullable=True)   # INTEGER to match price_lists.id

    item_group = relationship("ItemGroup", back_populates="defaults")

class ItemGroupTax(Base):
    __tablename__ = "item_group_taxes"

    id                   = Column(Integer, primary_key=True, autoincrement=True)
    item_group_id        = Column(String, ForeignKey("item_groups.id", ondelete="CASCADE"), nullable=False, index=True)
    item_tax_template_id = Column(String, ForeignKey("tax_templates.id", ondelete="SET NULL"), nullable=True)
    tax_category         = Column(String, nullable=True)
    valid_from           = Column(String, nullable=True)
    min_net_rate         = Column(Float,  nullable=True)
    max_net_rate         = Column(Float,  nullable=True)

    item_group = relationship("ItemGroup", back_populates="taxes")

class ItemAttribute(Base):
    """Master list of attributes (e.g., Color, Size, Material)"""
    __tablename__ = "item_attributes"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    attribute_name = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    is_numeric = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    values = Column(JSON, default=list)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)

    # Relationships
    item_mappings = relationship("ItemAttributeMapping", back_populates="attribute", cascade="all, delete-orphan")


class ItemAttributeMapping(Base):
    """Child table linking an Item to an Attribute with its specific value"""
    __tablename__ = "item_attribute_mappings"

    id = Column(Integer, primary_key=True, index=True)
    
    # FK -> item_master.item_code
    item_code = Column(String(140), ForeignKey("item_master.item_code", ondelete="CASCADE"), nullable=False, index=True)
    
    # FK -> item_attributes.id
    attribute_id = Column(String(36), ForeignKey("item_attributes.id", ondelete="RESTRICT"), nullable=False, index=True)
    
    # Value stored as string to support both text ("Red") and numeric ("15.5")
    attribute_value = Column(String(255), nullable=False)

    # Relationships
    item = relationship("ItemMaster", back_populates="item_attributes")
    attribute = relationship("ItemAttribute", back_populates="item_mappings")

    __table_args__ = (
        UniqueConstraint("item_code", "attribute_id", name="uix_item_attribute_mapping"),
    )

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    lead_id = Column(String, nullable=True) # Kept for backward compatibility
    reference_type = Column(String, nullable=True) # e.g. 'users', 'opportunities', 'quotations'
    reference_id = Column(String, nullable=True)   # The UUID of the referenced document
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    due_date = Column(DateTime, nullable=True)
    assigned_to = Column(String, nullable=True)
    assigned_group = Column(String, nullable=True)
    priority = Column(String, default="Medium")
    status = Column(String, default="Open")
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

# --- QUOTATION & RELATED MODELS ---


from sqlalchemy import Column, Integer, String, Float, Boolean, Date, DateTime, ForeignKey, Table, Text, Time, cast
from sqlalchemy.orm import relationship
from app.database import Base # Ensure this import matches your project structure

class Quotation(Base):
    __tablename__ = "quotations"

    id = Column(Integer, primary_key=True, index=True)
    
    # Ownership
    quotation_owner = Column(String, index=True, nullable=True)
    assigned_to = Column(String, nullable=True)
    tags = Column(String(500), nullable=True)
    
    # Header Fields
    series = Column(String)
    date = Column(Date)
    order_type = Column(String)
    quotation_to = Column(String)
    valid_till = Column(Date, nullable=True)
    customer = Column(String, index=True)
    scan_barcode = Column(String, nullable=True)
    tax_category = Column(String, nullable=True)
    shipping_rule = Column(String, nullable=True)
    incoterm = Column(String, nullable=True)
    tax_template = Column(String, nullable=True)
    disable_rounded_total = Column(Boolean, default=False)
    
    # NEWLY ADDED FIELDS (Currency & Pricing)
    currency = Column(String, nullable=True)
    price_list = Column(String, nullable=True)
    exchange_rate = Column(Float, default=1.0)
    base_currency = Column(String, nullable=True)
    base_amount = Column(Float, default=0.0)
    ignore_pricing_rule = Column(Boolean, default=False)

    # Totals (Flattened)
    total_qty = Column(Float, default=0)
    net_total = Column(Float, default=0)
    total_taxes = Column(Float, default=0)
    grand_total = Column(Float, default=0)
    in_words = Column(String, nullable=True)

    # Additional Discount
    apply_additional_discount_on = Column(String, default="Grand Total")
    additional_discount_percentage = Column(Float, nullable=True)
    additional_discount_amount = Column(Float, nullable=True)
    coupon_code = Column(String, nullable=True)
    referral_sales_partner = Column(String, nullable=True)

    # Terms (Flattened)
    payment_terms_template = Column(String, nullable=True)
    terms = Column(String, nullable=True)
    term_details = Column(Text, nullable=True)

    # More Info (Flattened)
    auto_repeat = Column(String, nullable=True)
    letter_head = Column(String, nullable=True)
    print_heading = Column(String, nullable=True)
    group_same_items = Column(Boolean, default=False)
    print_language = Column(String, default="English")
    lost_reasons = Column(Text, nullable=True)
    competitors = Column(Text, nullable=True)
    source = Column(String, nullable=True)
    campaign = Column(String, nullable=True)
    medium = Column(String, nullable=True)
    content = Column(String, nullable=True)
    status = Column(String, default="Draft")
    docstatus = Column(Integer, default=0)  # 0=Draft, 1=Submitted, 2=Cancelled
    amended_from = Column(Integer, nullable=True)  # ID of cancelled quotation this was amended from
    opportunity = Column(String, nullable=True)
    territory = Column(String, nullable=True)
    market_segment = Column(String(100), nullable=True)
    supplier_quotation = Column(String, nullable=True)
    custom_fields = Column(JSON, nullable=True, default={})

    # Relationships (Child Tables)
    items = relationship("QuotationItem", back_populates="quotation", cascade="all, delete-orphan")
    taxes = relationship("QuotationTax", back_populates="quotation", cascade="all, delete-orphan")
    payment_schedules = relationship("QuotationPaymentSchedule", back_populates="quotation", cascade="all, delete-orphan")

class QuotationItem(Base):
    __tablename__ = "quotation_items"
    id = Column(Integer, primary_key=True, index=True)
    quotation_id = Column(Integer, ForeignKey("quotations.id"))
    item_code = Column(String)
    item_name = Column(String, nullable=True)
    uom = Column(String, nullable=True)
    stock_uom = Column(String, nullable=True)
    conversion_factor = Column(Float, nullable=True, default=1.0)
    warehouse = Column(String, nullable=True)
    valuation_rate = Column(Float, nullable=True)
    qty = Column(Float)
    rate = Column(Float)
    amount = Column(Float)
    quotation = relationship("Quotation", back_populates="items")


class QuotationTax(Base):
    __tablename__ = "quotation_taxes"
    id = Column(Integer, primary_key=True, index=True)
    quotation_id = Column(Integer, ForeignKey("quotations.id"))
    type = Column(String)
    account_head = Column(String)
    tax_rate = Column(Float)
    net_amount = Column(Float)
    amount = Column(Float)
    total = Column(Float)
    quotation = relationship("Quotation", back_populates="taxes")


class QuotationPaymentSchedule(Base):
    __tablename__ = "quotation_payment_schedules"
    id = Column(Integer, primary_key=True, index=True)
    quotation_id = Column(Integer, ForeignKey("quotations.id"))
    payment_term = Column(String)
    description = Column(String, nullable=True)
    due_date = Column(Date, nullable=True)
    invoice_portion = Column(String, nullable=True)
    payment_amount = Column(Float)
    quotation = relationship("Quotation", back_populates="payment_schedules")

class UOMMaster(Base):
    __tablename__ = "uom_master"
 
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
 
    # ── Basic Information ────────────────────────────────────
    uom_name       = Column(String(100), unique=True, nullable=False, index=True)  # e.g. "Box"
    uom_short_name = Column(String(20),  nullable=True)   # e.g. "Bx"
    uom_code       = Column(String(20),  nullable=True)   # e.g. "BOX"
    description    = Column(Text,        nullable=True)
    is_active      = Column(Boolean,     default=True)
 
    # ── UOM Type ─────────────────────────────────────────────
    # Count / Weight / Volume / Length / Time / Packaging
    uom_type       = Column(String(50),  nullable=True)
 
    # ── Classification flags (which roles this UOM plays) ───
    is_inventory_uom = Column(Boolean, default=False)
    is_packaging_uom = Column(Boolean, default=False)
    is_weight_uom    = Column(Boolean, default=False)
    is_volume_uom    = Column(Boolean, default=False)
    is_sales_uom     = Column(Boolean, default=False)
    is_purchase_uom  = Column(Boolean, default=False)
 
    # ── Decimal control ──────────────────────────────────────
    allow_fraction    = Column(Boolean, default=True)
    decimal_precision = Column(Integer, default=2)    # 0 for Piece, 2 for Kg/Ltr
 
    # ── Hierarchy ────────────────────────────────────────────
    # Packaging level: 0=base unit, 1=box, 2=carton, 3=pallet
    packaging_level = Column(Integer, default=0)
    custom_fields = Column(JSON, nullable=True, default={})
 
    # ── Timestamps ───────────────────────────────────────────
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_by = Column(String(100), nullable=True)
 
    # ── Relationships ─────────────────────────────────────────
    # Global conversion rules where this UOM is the "from" side
    conversions_from = relationship(
        "UOMConversion",
        foreign_keys="UOMConversion.from_uom_id",
        back_populates="from_uom",
        cascade="all, delete-orphan"
    )
    barcodes = relationship(
        "UOMBarcode",
        back_populates="uom",
        cascade="all, delete-orphan"
    )
 
    __table_args__ = (
        Index("idx_uom_name",   "uom_name"),
        Index("idx_uom_code",   "uom_code"),
        Index("idx_uom_active", "is_active"),
    )
 
 
# ══════════════════════════════════════════════════════════════
#  2. UOM CONVERSION  (global rules)
#     e.g.  1 Box  = 12 Pieces
#           1 Carton = 24 Boxes
# ══════════════════════════════════════════════════════════════
 
class UOMConversion(Base):
    __tablename__ = "uom_conversions"
 
    id = Column(Integer, primary_key=True, index=True)
 
    from_uom_id = Column(String, ForeignKey("uom_master.id", ondelete="CASCADE"), nullable=False)
    to_uom_id   = Column(String, ForeignKey("uom_master.id", ondelete="RESTRICT"), nullable=False)
 
    # How many "to_uom" units make 1 "from_uom"
    # e.g. from=Box, to=Piece, factor=12  →  1 Box = 12 Pieces
    conversion_factor = Column(Float, nullable=False)
 
    is_active = Column(Boolean, default=True)
    is_density_dependent = Column(Boolean, default=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
 
    # Relationships
    from_uom = relationship("UOMMaster", foreign_keys=[from_uom_id], back_populates="conversions_from")
    to_uom   = relationship("UOMMaster", foreign_keys=[to_uom_id])
 
    __table_args__ = (
        # Prevent duplicate from→to pairs
        UniqueConstraint("from_uom_id", "to_uom_id", name="uix_uom_conversion_pair"),
        Index("idx_conv_from", "from_uom_id"),
        Index("idx_conv_to",   "to_uom_id"),
    )
 
 
# ══════════════════════════════════════════════════════════════
#  3. ITEM UOM CONVERSION  (item-specific overrides)
#     Product A: 1 Box = 12 Pieces
#     Product B: 1 Box = 24 Pieces
# ══════════════════════════════════════════════════════════════
 
class ItemUOMConversion(Base):
    """
    Child table attached to Item Master.
    Stores per-item UOM rules that override global conversions.
    """
    __tablename__ = "item_uom_conversions"
 
    id      = Column(Integer, primary_key=True, index=True)
    item_id = Column(String, nullable=False, index=True)  # FK → items.id
 
    uom_id            = Column(String, ForeignKey("uom_master.id", ondelete="RESTRICT"), nullable=False)
    conversion_factor = Column(Float,  nullable=False)    # relative to item's base/stock UOM
 
    # Which roles this UOM plays for this item
    is_default_purchase_uom = Column(Boolean, default=False)
    is_default_sales_uom    = Column(Boolean, default=False)
    is_default_stock_uom    = Column(Boolean, default=False)
 
    # Packaging
    packaging_level = Column(Integer, default=0)   # 0=piece, 1=box, 2=carton …
 
    # Physical properties (optional, for logistics)
    weight_per_unit  = Column(Float, nullable=True)
    volume_per_unit  = Column(Float, nullable=True)
    weight_uom_id    = Column(String, ForeignKey("uom_master.id"), nullable=True)
    volume_uom_id    = Column(String, ForeignKey("uom_master.id"), nullable=True)
 
    # Barcode for this UOM at item level
    barcode = Column(String(100), nullable=True, index=True)
 
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
 
    # Relationships
    uom        = relationship("UOMMaster", foreign_keys=[uom_id])
    weight_uom = relationship("UOMMaster", foreign_keys=[weight_uom_id])
    volume_uom = relationship("UOMMaster", foreign_keys=[volume_uom_id])

    __table_args__ = (
        UniqueConstraint("item_id", "uom_id", name="uix_item_uom"),
        Index("idx_item_uom_item",    "item_id"),
        Index("idx_item_uom_barcode", "barcode"),
    )
 
 
# ══════════════════════════════════════════════════════════════
#  4. UOM BARCODE  (global barcode → UOM map)
# ══════════════════════════════════════════════════════════════
 
class UOMBarcode(Base):
    """
    Maps barcodes to UOM at the global level.
    Item-level barcodes live in ItemUOMConversion.barcode.
    """
    __tablename__ = "uom_barcodes"
 
    id         = Column(Integer, primary_key=True, index=True)
    uom_id     = Column(String, ForeignKey("uom_master.id", ondelete="CASCADE"), nullable=False)
    barcode    = Column(String(100), unique=True, nullable=False, index=True)
    barcode_type = Column(String(50), nullable=True)   # EAN13, QR, CODE128 …
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
 
    uom = relationship("UOMMaster", back_populates="barcodes")
 
 
# ══════════════════════════════════════════════════════════════
#  5. UOM SETTINGS  (single-row configuration table)
# ══════════════════════════════════════════════════════════════
 
class UOMSettings(Base):
    __tablename__ = "uom_settings"
 
    id = Column(Integer, primary_key=True, default=1)   # always row id=1
 
    allow_fractional_qty        = Column(Boolean, default=True)
    enable_auto_conversion      = Column(Boolean, default=True)
    enable_packaging_hierarchy  = Column(Boolean, default=True)
    restrict_invalid_conversion = Column(Boolean, default=True)
    enable_barcode_uom          = Column(Boolean, default=True)
    default_decimal_precision   = Column(Integer, default=2)
 
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    updated_by = Column(String(100), nullable=True)

# --- ENUMERATIONS ---
class SupplierStatus(str, enum.Enum):
    DRAFT = "Draft"
    PENDING_VERIFICATION = "Pending Verification"
    PENDING_APPROVAL = "Pending Approval"
    APPROVED = "Approved"
    ACTIVE = "Active"
    ON_HOLD = "On Hold"
    BLACKLISTED = "Blacklisted"

class AddressType(str, enum.Enum):
    BILLING = "Billing"
    SHIPPING = "Shipping"
    WAREHOUSE = "Warehouse"
    OFFICE = "Office"

class CommMethod(str, enum.Enum):
    EMAIL = "Email"
    MOBILE = "Mobile"
    WHATSAPP = "WhatsApp"


# --- ADMIN ONBOARDING MODULE SETTINGS ---
class SupplierSettings(Base):
    """
    Onboarding runtime configuration limits set by system administrators.
    Allows toggle controls over verification stages without source modifications.
    """
    __tablename__ = "supplier_settings"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    enable_workflow: Mapped[bool] = mapped_column(Boolean, default=True)
    enable_kyc: Mapped[bool] = mapped_column(Boolean, default=True)
    enable_finance_approval: Mapped[bool] = mapped_column(Boolean, default=True)
    auto_approve: Mapped[bool] = mapped_column(Boolean, default=False)
    allow_pre_approval_transactions: Mapped[bool] = mapped_column(Boolean, default=False)


# --- PARENT MODULE: SUPPLIER MASTER ---
class SupplierAccount(Base):
    __tablename__ = "supplier_accounts"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    supplier_id: Mapped[int] = mapped_column(ForeignKey("suppliers.id", ondelete="CASCADE"), nullable=False)
    company: Mapped[str] = mapped_column(String(255), nullable=False)
    default_account: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    advance_account: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    
    supplier: Mapped["Supplier"] = relationship("Supplier", back_populates="accounts")

class Supplier(Base):
    """
    Core Supplier Entity. Maps primary business classifications, financial parameters, 
    and hooks natively into the global dynamic AddressLink framework.
    """
    __tablename__ = "suppliers"

    __table_args__ = {"extend_existing": True}

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    
    # Ownership
    supplier_owner = Column(String(255), index=True, nullable=True)

    # Basic Information & Naming Series Tracking
    # supplier_code: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    supplier_code = Column(String(255), unique=True, index=True, nullable=True)
    supplier_name: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    naming_series = Column(String(255), nullable=False) # Configuration rule placeholder attribute 
    legal_name: Mapped[str] = mapped_column(String(255))
    supplier_type: Mapped[str] = mapped_column(String(50))  # Company or Individual
    supplier_group: Mapped[str] = mapped_column(String(100), index=True)
    territory: Mapped[str] = mapped_column(String(100), default="India")
    status: Mapped[SupplierStatus] = mapped_column(SAEnum(SupplierStatus), default=SupplierStatus.DRAFT, index=True)
    supplier_since: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    assigned_buyer: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    territory_id: Mapped[Optional[int]] = mapped_column(ForeignKey("territories.id", ondelete="SET NULL"), nullable=True)
    territory_record: Mapped[Optional["Territory"]] = relationship("Territory", foreign_keys=[territory_id])

    # Contact Details
    primary_contact: Mapped[str] = mapped_column(String(255))
    designation: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    mobile_number: Mapped[str] = mapped_column(String(30), unique=True)
    alt_number: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    whatsapp: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    website: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    pref_communication: Mapped[CommMethod] = mapped_column(SAEnum(CommMethod), default=CommMethod.EMAIL)

    # Tax & Legal Information
    trn_vat_number: Mapped[Optional[str]] = mapped_column(String(50), unique=True, nullable=True)
    trade_license_no: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    trade_license_expiry: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    company_reg_no: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    tax_category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    customs_code: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    # Financial Matrix Configurations
    currency: Mapped[str] = mapped_column(String(10), default="INR")
    payment_terms: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    payment_terms_template_id: Mapped[Optional[int]] = mapped_column(ForeignKey("payment_terms_templates.id", ondelete="SET NULL"), nullable=True)
    payment_terms_template = relationship("PaymentTermsTemplate")
    
    credit_days: Mapped[int] = mapped_column(Integer, default=0)
    credit_limit: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=0.00)
    default_payable_account: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    tax_template: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    bank_details: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    iban: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    swift_code: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    
    # Relationships
    accounts: Mapped[list["SupplierAccount"]] = relationship("SupplierAccount", back_populates="supplier", cascade="all, delete-orphan")

    # Purchase Configuration
    purchase_category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    lead_time_days: Mapped[int] = mapped_column(Integer, default=0)
    pref_delivery_method: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    supplier_rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=5.00)
    is_preferred: Mapped[bool] = mapped_column(Boolean, default=False)
    moq: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=0.00)
    incoterms: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    # Internal Risk Risk Controls & Restrictions
    is_frozen: Mapped[bool] = mapped_column(Boolean, default=False)
    is_disabled: Mapped[bool] = mapped_column(Boolean, default=False)
    allow_purchase_invoice_without_po: Mapped[bool] = mapped_column(Boolean, default=False)
    allow_purchase_invoice_without_pr: Mapped[bool] = mapped_column(Boolean, default=False)
    block_supplier: Mapped[bool] = mapped_column(Boolean, default=False)
    freeze_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    internal_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    approved_by: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    approval_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    # System Change Auditing Trackers
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    custom_fields = Column(JSON, nullable=True, default={})

    # Dynamic Dynamic Mapping Relationships (Bypasses local tables redundancy)
    addresses: Mapped[List["Address"]] = relationship(
        "Address",
        secondary="address_links",
        primaryjoin="and_(AddressLink.link_doctype=='Supplier', foreign(AddressLink.link_name)==Supplier.supplier_code)",
        secondaryjoin="Address.id==foreign(AddressLink.address_id)",
        viewonly=True
    )
    
    documents: Mapped[List["SupplierDocument"]] = relationship(
        "SupplierDocument", back_populates="supplier", cascade="all, delete-orphan"
    )


# --- CHILD MODULE: COMPLIANCE DOCUMENTS ---
class SupplierDocument(Base):
    __tablename__ = "supplier_documents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    supplier_id: Mapped[int] = mapped_column(ForeignKey("suppliers.id", ondelete="CASCADE"), nullable=False)
    
    document_type: Mapped[str] = mapped_column(String(100))  
    document_number: Mapped[str] = mapped_column(String(100))
    expiry_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    attachment_url: Mapped[str] = mapped_column(String(512))  
    verification_status: Mapped[str] = mapped_column(String(50), default="Pending") 
    verified_by: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    verification_date: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    supplier: Mapped["Supplier"] = relationship("Supplier", back_populates="documents")


# --- CORE OPERATIONAL SYSTEM DATA AUDIT TRAIL LOG MATRIX ---
class SupplierAuditLog(Base):
    __tablename__ = "supplier_audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    supplier_id: Mapped[int] = mapped_column(Integer, index=True)
    modified_by: Mapped[str] = mapped_column(String(100))
    action_performed: Mapped[str] = mapped_column(String(50)) 
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    previous_values: Mapped[Optional[str]] = mapped_column(Text, nullable=True) 
    updated_values: Mapped[Optional[str]] = mapped_column(Text, nullable=True)



class SupplierGroup(Base):
    """
    Supplier Group Model. Maps categorical clusters, tree hierarchy anchors,
    and fallback default financial payment layouts.
    """
    __tablename__ = "supplier_groups"
    __table_args__ = {"extend_existing": True}

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    supplier_group_name: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    
    # Tree Structure Hierarchy Parameters
    parent_supplier_group: Mapped[Optional[str]] = mapped_column(String(100), nullable=True) 
    is_group: Mapped[bool] = mapped_column(Boolean, default=False) 
    
    # 🌿 NEW FINANCIAL FALLBACK CONFIGURATION FIELD:
    default_payment_terms: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    custom_fields: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True, default={})

    # Audit Metadata Trackers
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)



from sqlalchemy import Column, Integer, String


class DocumentNamingSetup(Base):
    __tablename__ = "document_naming_setup"
    id = Column(Integer, primary_key=True, index=True)
    doctype = Column(String(100), unique=True, nullable=False, index=True)
    series_list = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class TabSeries(Base):
    """
    Central tracking ledger.
    Stores the active sequence numbers for all dynamic prefix combinations.
    """
    __tablename__ = "tabSeries"
    
    name = Column(String(255), primary_key=True, index=True) # e.g., "SUP-2026-" or "LEAD-"
    current = Column(Integer, default=0, nullable=False)    # Stores the last number used



class OldCostCenter(Base):
    __tablename__ = "cost_centers"

    id = Column(Integer, primary_key=True, index=True)
    cost_center_name = Column(String, nullable=False, index=True)
    cost_center_number = Column(String, unique=True, index=True, nullable=True)
    
    # Hierarchical Structure (Parent Cost Center)
    parent_cost_center_id = Column(Integer, ForeignKey("cost_centers.id", ondelete="SET NULL"), nullable=True)
    parent = relationship("OldCostCenter", remote_side=[id], back_populates="children")
    children = relationship("OldCostCenter", back_populates="parent", cascade="all, delete-orphan")
    
    # 👇 FIXED: company_id must be String to match your Companies table PK
    company_id = Column(String, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False)
    company = relationship("Company")
    
    # Flags
    is_group = Column(Boolean, default=False)
    disabled = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())





# Sales order Module

# SALES ORDER



from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class SalesOrder(Base):
    __tablename__ = "sales_orders"

    id = Column(Integer, primary_key=True, index=True)
    assigned_to = Column(String, nullable=True)
    tags = Column(String(500), nullable=True)
    customer = Column(String, index=True, nullable=False)
    delivery_date = Column(Date)
    order_type = Column(String)
    current_date = Column(Date, nullable=False)
    series = Column(String)
    cost_center = Column(String)
    project = Column(String)
    currency = Column(String, default="")
    exchange_rate = Column(Float, default=1.0)
    base_currency = Column(String, nullable=True)
    base_amount = Column(Float, default=0.0)
    price_list = Column(String)
    mode_of_payment = Column(String)
    tax_category = Column(String)
    sales_taxes_template = Column(String)

    total_quantity = Column(Float, default=0.0)
    subtotal = Column(Float, default=0.0)
    total_taxes = Column(Float, default=0.0)
    net_total = Column(Float, default=0.0)
    grand_total = Column(Float, default=0.0)
    advance_paid = Column(Float, default=0.0)
    additional_discount_amount = Column(Float, default=0.0)
    additional_discount_percent = Column(Float, default=0.0)
    additional_discount_on = Column(String)
    coupon_code = Column(String)
    coupon_discount_amount = Column(Float, default=0.0)
    
    # Missing Columns
    payment_terms = Column(String)
    delivery_terms = Column(String)
    tc_name = Column(String)
    tc_details = Column(String)
    source = Column(String)
    campaign = Column(String)
    inter_company_order_reference = Column(String)
    company = Column(String)
    assigned_to = Column(String, nullable=True)
    amended_from = Column(String)
    sales_partner = Column(String)
    commission_rate = Column(Float, default=0.0)
    total_commission = Column(Float, default=0.0)
    letter_head = Column(String)
    group_same_items = Column(Boolean, default=False)
    doc_status = Column(String, default="Draft")
    lead_id = Column(String(100), index=True, nullable=True)

    # Address and Contact fields
    customer_address = Column(String, nullable=True)
    contact_person = Column(String, nullable=True)
    territory = Column(String, nullable=True)
    shipping_address_name = Column(String, nullable=True)
    dispatch_address_name = Column(String, nullable=True)
    customer_gstin = Column(String, nullable=True)
    company_address_name = Column(String, nullable=True)
    company_contact_person = Column(String, nullable=True)
    company_trn = Column(String, nullable=True)
    company_address_display = Column(Text, nullable=True)
    custom_fields = Column(JSON, nullable=True, default={})

    items = relationship(
        "SalesOrderItem",
        back_populates="sales_order",
        cascade="all, delete-orphan"
    )

    sales_taxes = relationship(
        "SalesOrderTax",
        back_populates="sales_order",
        cascade="all, delete-orphan"
    )

    payment_schedule = relationship(
        "SalesOrderPaymentSchedule",
        back_populates="sales_order",
        cascade="all, delete-orphan"
    )

    sales_team = relationship(
        "SalesOrderTeam",
        back_populates="sales_order",
        cascade="all, delete-orphan"
    )


class SalesOrderItem(Base):
    __tablename__ = "sales_order_items"

    id = Column(Integer, primary_key=True, index=True)
    sales_order_id = Column(
        Integer,
        ForeignKey("sales_orders.id", ondelete="CASCADE")
    )

    item_code = Column(String)
    item_name = Column(String)
    qty = Column(Float)
    rate = Column(Float)
    amount = Column(Float)
    tax = Column(Float)
    discount = Column(Float)
    total = Column(Float)

    sales_order = relationship(
        "SalesOrder",
        back_populates="items"
    )


class SalesOrderTax(Base):
    __tablename__ = "sales_order_taxes"

    id = Column(Integer, primary_key=True, index=True)

    sales_order_id = Column(
        Integer,
        ForeignKey("sales_orders.id", ondelete="CASCADE")
    )

    tax_type = Column(String)
    account_head = Column(String)
    tax_rate = Column(Float)
    amount = Column(Float)
    total = Column(Float)

    sales_order = relationship(
        "SalesOrder",
        back_populates="sales_taxes"
    )

    @property
    def type(self):
        return self.tax_type


class SalesOrderPaymentSchedule(Base):
    __tablename__ = "sales_order_payment_schedules"

    id = Column(Integer, primary_key=True, index=True)
    sales_order_id = Column(Integer, ForeignKey("sales_orders.id", ondelete="CASCADE"))
    payment_term = Column(String)
    description = Column(String, nullable=True)
    due_date = Column(Date, nullable=True)
    invoice_portion = Column(String, nullable=True)
    payment_amount = Column(Float)

    sales_order = relationship("SalesOrder", back_populates="payment_schedule")


class SalesOrderTeam(Base):
    __tablename__ = "sales_order_teams"

    id = Column(Integer, primary_key=True, index=True)
    sales_order_id = Column(Integer, ForeignKey("sales_orders.id", ondelete="CASCADE"))
    sales_person = Column(String)
    contribution = Column(Float, default=0.0)
    contribution_net_total = Column(Float, default=0.0)
    commission_rate = Column(Float, default=0.0)
    incentives = Column(Float, default=0.0)

    sales_order = relationship("SalesOrder", back_populates="sales_team")


# PROJECT MODEL


# models.py
from sqlalchemy import Column, Integer, String, Date, Time, Float, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship

class DBProject(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    series = Column(String, nullable=False)
    from_template = Column(String, nullable=True)
    project_name = Column(String, nullable=False)
    expected_start_date = Column(Date, nullable=True)
    status = Column(String, default="Open")
    expected_end_date = Column(Date, nullable=True)
    project_type = Column(String, nullable=True)
    priority = Column(String, default="Medium")
    is_active = Column(String, default="Yes")
    department = Column(String, nullable=True)
    percent_complete_method = Column(String, default="Task Completion")
    
    # Customer Details
    customer = Column(String, nullable=True)
    sales_order = Column(String, nullable=True)
    
    # Notes HTML Content
    notes = Column(String, nullable=True)
    
    # Costing and Billing
    estimated_cost = Column(Float, nullable=True)
    default_cost_center = Column(String, nullable=True)
    company = Column(String, nullable=False)
    
    # Monitor Progress Fields
    collect_progress = Column(Boolean, default=False)
    holiday_list = Column(String, nullable=True)
    frequency_to_collect_progress = Column(String, default="Hourly")
    from_time = Column(Time, nullable=True)
    to_time = Column(Time, nullable=True)
    subject = Column(String, nullable=True)
    message = Column(String, nullable=True)

    # Custom Fields
    custom_fields = Column(JSON, default=dict, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    users = relationship("DBProjectUser", back_populates="project", cascade="all, delete-orphan")


class DBProjectUser(Base):
    __tablename__ = "project_users"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"))
    user = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    view_attachments = Column(Boolean, default=False)

    project = relationship("DBProject", back_populates="users")


# COST CENTER 


from sqlalchemy import Column, Integer, String, Boolean

class CostCenter(Base):
    __tablename__ = "cost_centers_new"

    id = Column(Integer, primary_key=True, index=True)
    costCenterName = Column(String, index=True, nullable=False)
    costCenterNumber = Column(String, unique=True, index=True, nullable=True)
    parentCostCenter = Column(String, nullable=True)
    company = Column(String, nullable=False, default="")
    isGroup = Column(Boolean, default=False)
    disabled = Column(Boolean, default=False)
    custom_fields = Column(JSON, nullable=True, default={})

# PROJECT TEMPLATE

from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class ProjectTemplate(Base):
    __tablename__ = "project_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    project_type = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # One-to-Many relationship mapping to the nested tasks array
    tasks = relationship("ProjectTemplateTask", back_populates="template", cascade="all, delete-orphan")

class ProjectTemplateTask(Base):
    __tablename__ = "project_template_tasks"

    id = Column(Integer, primary_key=True, index=True)
    project_template_id = Column(Integer, ForeignKey("project_templates.id", ondelete="CASCADE"), nullable=False)
    
    # Exact field names as requested
    task = Column(String, nullable=False)
    subject = Column(String, nullable=True)

    template = relationship("ProjectTemplate", back_populates="tasks")


class TaskDB(Base):
    __tablename__ = "crm_tasks"

    id = Column(Integer, primary_key=True, index=True)
    subject = Column(String, nullable=False, index=True)
    status = Column(String, default="Open")
    project = Column(String, nullable=True)
    priority = Column(String, default="Low")
    issue = Column(String, nullable=True)
    weight = Column(Float, default=0.0)
    task_type = Column(String, nullable=True)
    parent_task = Column(String, nullable=True)
    color = Column(String, nullable=True)
    is_group = Column(Boolean, default=False)
    is_template = Column(Boolean, default=False)
    task_date = Column(String, nullable=True)
    task_time = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    company_id = Column(String, nullable=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())



# TERMS AND CONDITIONS

from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func


class TermsAndConditions(Base):
    __tablename__ = "terms_and_conditions"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    terms_and_conditions = Column(Text, nullable=False) 
    company = Column(String, nullable=False, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


# --- SALES TAXES TEMPLATE & RELATED MODELS ---

    


class SalesTaxesTemplate(Base):
    __tablename__ = "sales_taxes_templates"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    company = Column(String, nullable=False)
    is_default = Column(Boolean, default=False)
    disabled = Column(Boolean, default=False)
    is_inter_state = Column(Boolean, default=False)
    tax_category = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship to child table
    taxes = relationship("SalesTaxesTemplateDetail", back_populates="template", cascade="all, delete-orphan")

class SalesTaxesTemplateDetail(Base):
    __tablename__ = "sales_taxes_template_details"
    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("sales_taxes_templates.id"))
    
    type = Column(String, nullable=False)
    account_head = Column(String, nullable=False)
    tax_rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    
    template = relationship("SalesTaxesTemplate", back_populates="taxes")


class PurchaseTaxesTemplate(Base):
    __tablename__ = "purchase_taxes_templates"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    company = Column(String, nullable=False)
    is_default = Column(Boolean, default=False)
    disabled = Column(Boolean, default=False)
    is_inter_state = Column(Boolean, default=False)
    tax_category = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    taxes = relationship("PurchaseTaxesTemplateDetail", back_populates="template", cascade="all, delete-orphan")

class PurchaseTaxesTemplateDetail(Base):
    __tablename__ = "purchase_taxes_template_details"
    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("purchase_taxes_templates.id"))
    
    type = Column(String, nullable=False)
    account_head = Column(String, nullable=False)
    tax_rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    
    template = relationship("PurchaseTaxesTemplate", back_populates="taxes")



class LetterHead(Base):
    """
    Reusable Letter Head templates (Image or HTML header/footer) for Print Formats.
    Tenant-scoped via schema-per-tenant PostgreSQL isolation.
    """
    __tablename__ = "tabLetter_Head"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    letter_head_name = Column(String(150), nullable=False, unique=True, index=True)
    company_id = Column(String, ForeignKey("companies.id", ondelete="SET NULL"), nullable=True, index=True)

    # ─── HEADER CONFIGURATION ───
    header_type = Column(String(20), nullable=False, default="image")  # "image" | "html"
    header_image = Column(Text, nullable=True)
    header_html = Column(Text, nullable=True)
    image_height = Column(Float, nullable=True)
    image_width = Column(Float, nullable=True)
    image_alignment = Column(String(20), nullable=False, default="left")  # "left" | "center" | "right"

    # ─── FOOTER CONFIGURATION ───
    footer_type = Column(String(20), nullable=False, default="none")  # "none" | "html" | "image"
    footer_image = Column(Text, nullable=True)
    footer_html = Column(Text, nullable=True)
    footer_height = Column(Float, nullable=True)
    footer_width = Column(Float, nullable=True)
    footer_alignment = Column(String(20), nullable=False, default="left")  # "left" | "center" | "right"

    # ─── STATUS & TIMESTAMPS ───
    is_default = Column(Boolean, nullable=False, default=False)
    is_disabled = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class PrintFormat(Base):
    """
    Core metadata registry managing document layouts.
    Enables administrators to write custom HTML templates per module entity partition.
    """
    __tablename__ = "tabPrint_Format"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    format_name = Column(String(150), nullable=False, unique=True) # e.g., "Standard Invoice", "Minimal Lead Sheet"
    doc_type = Column(String(100), nullable=False, index=True)    # e.g., "Supplier", "Lead"
    
    # ─── ACTION RULES & CONTROLLERS ───
    is_enabled = Column(Boolean, default=True)
    is_default = Column(Boolean, default=False)
    
    # ─── CUSTOM CODE & VISUAL DESIGNER CONTENT ───
    design_json = Column(JSON, nullable=True)
    custom_html = Column(Text, nullable=True) # Stores the raw HTML layout framework with variable placeholders
    custom_css = Column(Text, nullable=True)

    # ─── HEADER & FOOTER ───
    header_html = Column(Text, nullable=True)
    footer_html = Column(Text, nullable=True)
    letter_head_id = Column(Integer, ForeignKey("tabLetter_Head.id", ondelete="SET NULL"), nullable=True, index=True)

    # ─── PAGE SETTINGS ───
    page_size = Column(String(20), nullable=True, default="A4")
    orientation = Column(String(20), nullable=True, default="portrait")
    margin_top = Column(Float, nullable=True, default=10.0)
    margin_bottom = Column(Float, nullable=True, default=10.0)
    margin_left = Column(Float, nullable=True, default=10.0)
    margin_right = Column(Float, nullable=True, default=10.0)

    # ─── TYPOGRAPHY ───
    google_font = Column(String(100), nullable=True)
    font_family = Column(String(100), nullable=True, default="Inter, sans-serif")
    font_size = Column(Integer, nullable=True, default=12)

    # ─── DISPLAY SETTINGS ───
    show_page_number = Column(Boolean, nullable=True, default=True)
    show_section_headings = Column(Boolean, nullable=True, default=True)
    align_labels_right = Column(Boolean, nullable=True, default=False)
    show_line_breaks_after_sections = Column(Boolean, nullable=True, default=False)

    # ─── TEMPLATE INFORMATION ───
    template_category = Column(String(50), nullable=True, default="Custom")
    description = Column(Text, nullable=True)
    preview_image = Column(String(500), nullable=True)

    # ─── TIMESTAMPS ───
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)




# PROJECT TYPE


from sqlalchemy import Column, Integer, String, Text
from app.database import Base

class ProjectType(Base):
    __tablename__ = "project_types"

    id = Column(Integer, primary_key=True, index=True)
    project_type = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=True)

# DEPARTMENT MODEL


from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base # Assuming standard declarative_base() setup

class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    department_name = Column(String, nullable=False)
    company = Column(String, nullable=False)
    parent_department = Column(String, nullable=True)
    is_group = Column(Boolean, default=False)
    disabled = Column(Boolean, default=False)
    payroll_cost_center = Column(String, nullable=True)
    leave_block_list = Column(String, nullable=True)

    # Relationships
    shift_request_approvers = relationship("ShiftRequestApprover", back_populates="department", cascade="all, delete-orphan")
    leave_approvers = relationship("LeaveApprover", back_populates="department", cascade="all, delete-orphan")
    expense_approvers = relationship("ExpenseApprover", back_populates="department", cascade="all, delete-orphan")

class ShiftRequestApprover(Base):
    __tablename__ = "shift_request_approvers"
    id = Column(Integer, primary_key=True, index=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    approver = Column(String, nullable=False)
    department = relationship("Department", back_populates="shift_request_approvers")

class LeaveApprover(Base):
    __tablename__ = "leave_approvers"
    id = Column(Integer, primary_key=True, index=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    approver = Column(String, nullable=False)
    department = relationship("Department", back_populates="leave_approvers")

class ExpenseApprover(Base):
    __tablename__ = "expense_approvers"
    id = Column(Integer, primary_key=True, index=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    approver = Column(String, nullable=False)
    department = relationship("Department", back_populates="expense_approvers")




# LEAVE BLOCK LIST


from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base # Assuming standard declarative_base() setup

class LeaveBlockList(Base):
    __tablename__ = "leave_block_lists"

    id = Column(Integer, primary_key=True, index=True)
    leave_block_list_name = Column(String, nullable=False)
    leave_type = Column(String, nullable=True)
    company = Column(String, nullable=False, default="")
    applies_to_company = Column(Boolean, default=False)

    # Relationships
    leave_block_list_dates = relationship("LeaveBlockListDate", back_populates="leave_block_list", cascade="all, delete-orphan")
    leave_block_list_allowed = relationship("LeaveBlockListAllowed", back_populates="leave_block_list", cascade="all, delete-orphan")

class LeaveBlockListDate(Base):
    __tablename__ = "leave_block_list_dates"
    
    id = Column(Integer, primary_key=True, index=True)
    leave_block_list_id = Column(Integer, ForeignKey("leave_block_lists.id", ondelete="CASCADE"))
    block_date = Column(String, nullable=False) # Handled as string (YYYY-MM-DD) for clean JSON serialization
    reason = Column(String, nullable=False)
    
    leave_block_list = relationship("LeaveBlockList", back_populates="leave_block_list_dates")

class LeaveBlockListAllowed(Base):
    __tablename__ = "leave_block_list_allowed"
    
    id = Column(Integer, primary_key=True, index=True)
    leave_block_list_id = Column(Integer, ForeignKey("leave_block_lists.id", ondelete="CASCADE"))
    allow_user = Column(String, nullable=False)
    
    leave_block_list = relationship("LeaveBlockList", back_populates="leave_block_list_allowed")



class ItemTableDetails(Base):
    __tablename__ = "item_table_details" # Changed table name

    # --- Primary Key & Relationship ---
    id = Column(Integer, primary_key=True, index=True)
    sales_order_id = Column(
        Integer, 
        ForeignKey("sales_orders.id", ondelete="CASCADE"), 
        nullable=True
    )
    sales_invoice_id = Column(
        Integer, 
        ForeignKey("sales_invoices.id", ondelete="CASCADE"), 
        nullable=True
    )
    
    # Relationship to parent SalesOrder and SalesInvoice
    sales_order = relationship("SalesOrder")
    sales_invoice = relationship("SalesInvoice")

    # --- Basic Fields ---
    qty = Column(Float, default=0.0) # Note: Consider removing this or 'quantity' below to avoid duplicates
    rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    tax = Column(Float, default=0.0)
    discount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)

    # --- ERP/Detailed Fields ---
    item_code = Column(String(100), index=True, nullable=False)
    delivery_date = Column(Date, nullable=False)
    ensure_delivery_serial_no = Column(Boolean, default=False)
    item_name = Column(String(255), nullable=False)
    additional_notes = Column(Text, nullable=True)

    # Description Section
    description = Column(Text, nullable=True)
    hsn_sac = Column(String(50), nullable=True)

    # Quantity and Rate
    quantity = Column(Float, default=0.0) 
    uom = Column(String(50), nullable=False)
    stock_uom = Column(String(50), nullable=True)
    uom_conversion_factor = Column(Float, default=1.0)
    qty_as_per_stock_uom = Column(Float, default=0.0)

    # Price List Rate
    price_list_rate = Column(Float, default=0.0)

    # Discount and Margin
    distributed_discount_amount = Column(Float, default=0.0)
    rate_of_stock_uom = Column(Float, default=0.0)
    is_free_item = Column(Boolean, default=False)
    grant_commission = Column(Boolean, default=False)
    item_tax_template = Column(String(100), nullable=True)
    minimum_price = Column(Float, default=0.0)
    maximum_price = Column(Float, default=0.0)

    # Readonly Finance Calcs
    billed_amt = Column(Float, default=0.0)
    valuation_rate = Column(Float, default=0.0)
    cross_profit = Column(Float, default=0.0)

    # Drop Ship
    supplier_delivers_to_customer = Column(Boolean, default=False)
    supplier = Column(String(255), nullable=True)

    # Item Weight Details
    weight_per_unit = Column(Float, default=0.0)
    weight_uom = Column(String(50), nullable=True)
    total_weight = Column(Float, default=0.0)

    # Warehouse and Reference
    delivery_warehouse = Column(String(255), nullable=True)
    against_blanket_order = Column(Boolean, default=False)

    # Available Quantity
    qty_warehouse = Column(Float, default=0.0)
    qty_company = Column(Float, default=0.0)

    # Manufacturing Section
    bom_no = Column(String(100), nullable=True)

    # Planning
    projected_qty = Column(Float, default=0.0)
    work_order_qty = Column(Float, default=0.0)
    ordered_qty = Column(Float, default=0.0)
    delivered_qty = Column(Float, default=0.0)
    production_plan_qty = Column(Float, default=0.0)
    picked_qty = Column(Float, default=0.0)

    # Shopping Cart
    shopping_cart_notes = Column(Text, nullable=True)
    page_break = Column(Boolean, default=False)

    # Inter Transfer Reference
    material_request = Column(String(255), nullable=True)
    material_request_item = Column(String(255), nullable=True)

    # Accounting Dimensions
    cost_center = Column(String(255), nullable=True)
    project = Column(String(255), nullable=True)

    # Serial and Batch Tracking
    batch_no = Column(String(140), nullable=True, index=True)
    serial_no = Column(Text, nullable=True)
    serial_and_batch_bundle = Column(String(140), nullable=True)
    manufacturing_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)

# --- SalesPerson Database Models ---
class SalesPersonDB(Base):
    __tablename__ = "sales_persons"
    
    id = Column(Integer, primary_key=True, index=True)
    sales_person_name = Column(String, unique=True, index=True, nullable=False)
    employee_id = Column(String, nullable=True)
    parent_sales_person_id = Column(Integer, ForeignKey("sales_persons.id"), nullable=True)
    cost_centre = Column(String, nullable=True)
    commission_rate = Column(Float, default=0.0)
    is_group = Column(Boolean, default=False)
    enabled = Column(Boolean, default=True)
    user_id = Column(String, nullable=True)
    company_id = Column(String, ForeignKey("companies.id", ondelete="CASCADE"), nullable=True)
    custom_fields = Column(JSON, nullable=True, default={})

    # Relationships to child tables
    targets = relationship("SalesPersonTargetDB", back_populates="sales_person", cascade="all, delete-orphan")
    monthly_targets = relationship("SalesPersonMonthlyTargetDB", back_populates="sales_person", cascade="all, delete-orphan")
    quarterly_targets = relationship("SalesPersonQuarterlyTargetDB", back_populates="sales_person", cascade="all, delete-orphan")


class SalesPersonTargetDB(Base):
    __tablename__ = "sales_person_targets"
    
    id = Column(Integer, primary_key=True, index=True)
    sales_person_id = Column(Integer, ForeignKey("sales_persons.id"))
    item_group = Column(String, nullable=False)
    fiscal_year = Column(String, nullable=False)
    target_qty = Column(Float, default=0)
    target_amount = Column(Float, default=0)
    target_distribution = Column(String, nullable=False) # e.g., "Monthly", "Quarterly"

    sales_person = relationship("SalesPersonDB", back_populates="targets")


class SalesPersonMonthlyTargetDB(Base):
    __tablename__ = "sales_person_monthly_targets"
    
    id = Column(Integer, primary_key=True, index=True)
    sales_person_id = Column(Integer, ForeignKey("sales_persons.id"))
    item_group = Column(String)
    fiscal_year = Column(String)
    target_qty = Column(Float, default=0)
    target_amount = Column(Float, default=0)
    from_date = Column(Date, nullable=True)

    sales_person = relationship("SalesPersonDB", back_populates="monthly_targets")


class SalesPersonQuarterlyTargetDB(Base):
    __tablename__ = "sales_person_quarterly_targets"
    
    id = Column(Integer, primary_key=True, index=True)
    sales_person_id = Column(Integer, ForeignKey("sales_persons.id"))
    item_group = Column(String)
    fiscal_year = Column(String)
    target_qty = Column(Float, default=0)
    target_amount = Column(Float, default=0)
    quarter = Column(String) # e.g., "Q1", "Q2"

    sales_person = relationship("SalesPersonDB", back_populates="quarterly_targets")


# ─────────────────────────── FISCAL YEAR ─────────────────────────────────────
class FiscalYearDB(Base):
    __tablename__ = "fiscal_years"

    id = Column(Integer, primary_key=True, index=True)
    year_name = Column(String, unique=True, index=True, nullable=False)
    disabled = Column(Boolean, default=False)
    is_short_long_year = Column(Boolean, default=False)
    year_start_date = Column(Date, nullable=False)
    year_end_date = Column(Date, nullable=False)

    companies = relationship("FiscalYearCompanyDB", back_populates="fiscal_year", cascade="all, delete-orphan")


class FiscalYearCompanyDB(Base):
    __tablename__ = "fiscal_year_companies"

    id = Column(Integer, primary_key=True, index=True)
    fiscal_year_id = Column(Integer, ForeignKey("fiscal_years.id"))
    company = Column(String, nullable=False)

    fiscal_year = relationship("FiscalYearDB", back_populates="companies")




# SYSTEM SETTINGS MODEL

class SystemSettings(Base):
    __tablename__ = "system_settings"
    __table_args__ = {"schema": "public"}

    id = Column(Integer, primary_key=True, index=True)
    sender_email = Column(String(255), nullable=False)
    sender_name = Column(String(255), nullable=False)
    smtp_server = Column(String(255), nullable=False)
    smtp_port = Column(Integer, nullable=False)
    smtp_username = Column(String(255), nullable=False)
    smtp_password = Column(String(255), nullable=False)
    exchange_rate_api_key = Column(String(255), nullable=True)

# SALES INVOICE MODEL

class SalesInvoice(Base):
    __tablename__ = 'sales_invoices'
    id = Column(Integer, primary_key=True, index=True)
    doc_status = Column(String, default="Draft")
    assigned_to = Column(String, nullable=True)
    owner = Column(String, nullable=True)
    tags = Column(String(500), nullable=True)
    customer = Column(String, index=True, nullable=False)
    date = Column(Date, nullable=False)
    posting_time = Column(String)
    company_tax_id = Column(String)
    edit_posting_date = Column(Boolean, default=False)
    payment_due_date = Column(Date)
    against_issue = Column(String)
    include_payment_pos = Column(Boolean, default=False)
    is_return = Column(Boolean, default=False)
    is_rate_adjustment = Column(Boolean, default=False)
    discount_approval = Column(String)
    series = Column(String)
    sales_order = Column(String, nullable=True)
    delivery_note = Column(String, nullable=True)
    cost_center = Column(String)
    project = Column(String)
    currency = Column(String, nullable=True)
    exchange_rate = Column(Float, default=1.0)
    base_currency = Column(String, nullable=True)
    base_amount = Column(Float, default=0.0)
    debit_to = Column(String, nullable=True)
    is_opening_entry = Column(String, default="No")
    price_list = Column(String, nullable=True)
    scan_barcode = Column(String)
    update_stock = Column(Boolean, default=False)
    total_quantity = Column(Float, default=0.0)
    total_aed = Column(Float, default=0.0)
    tax_category = Column(String)
    shipping_rule = Column(String)
    incoterm = Column(String)
    sales_taxes_template = Column(String)
    delivery_charges = Column(Float, default=0.0)
    total_taxes = Column(Float, default=0.0)
    grand_total = Column(Float, default=0.0)
    rounding_adjustment = Column(Float, default=0.0)
    use_default_cost_center = Column(Boolean, default=False)
    rounded_total = Column(Float, default=0.0)
    total_advance = Column(Float, default=0.0)
    outstanding_amount = Column(Float, default=0.0)
    redeem_loyalty_points = Column(Boolean, default=False)
    loyalty_points = Column(Integer, default=0)
    loyalty_amount = Column(Float, default=0.0)
    redemption_account = Column(String, nullable=True)
    redemption_cost_center = Column(String, nullable=True)
    apply_additional_discount_on = Column(String)
    additional_discount_percentage = Column(Float, default=0.0)
    is_cash_or_non_trade = Column(Boolean, default=False)
    additional_discount_amount = Column(Float, default=0.0)
    coupon_code = Column(String, nullable=True)
    coupon_discount_amount = Column(Float, default=0.0)
    payment_terms = Column(String)
    tc_name = Column(String)
    tc_details = Column(Text)
    letter_head = Column(String)
    group_same_items = Column(Boolean, default=False)
    customer_address = Column(String)
    contact_person = Column(String)
    territory = Column(String)
    shipping_address_name = Column(String)
    dispatch_address_name = Column(String)
    customer_gstin = Column(String)
    company_address_name = Column(String)
    company_contact_person = Column(String)
    company_trn = Column(String)
    company_address_display = Column(Text)
    amended_from = Column(String)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=True)
    custom_fields = Column(JSON, nullable=True, default={})

    items = relationship('ItemTableDetails', back_populates='sales_invoice', cascade='all, delete')
    sales_taxes = relationship('SalesInvoiceTax', back_populates='sales_invoice', cascade='all, delete-orphan')
    payment_schedule = relationship('SalesInvoicePaymentSchedule', back_populates='sales_invoice', cascade='all, delete-orphan')
    sales_team = relationship('SalesInvoiceTeam', back_populates='sales_invoice', cascade='all, delete-orphan')
    advances = relationship('SalesInvoiceAdvance', back_populates='sales_invoice', cascade='all, delete-orphan')

    
class SalesInvoicePaymentSchedule(Base):
    __tablename__ = 'sales_invoice_payment_schedules'
    id = Column(Integer, primary_key=True, index=True)
    sales_invoice_id = Column(Integer, ForeignKey('sales_invoices.id', ondelete='CASCADE'))
    payment_term = Column(String)
    description = Column(String)
    due_date = Column(Date)
    invoice_portion = Column(Float, default=0.0)
    payment_amount = Column(Float, default=0.0)
    sales_invoice = relationship('SalesInvoice', back_populates='payment_schedule')

class SalesInvoiceTeam(Base):
    __tablename__ = 'sales_invoice_team'
    id = Column(Integer, primary_key=True, index=True)
    sales_invoice_id = Column(Integer, ForeignKey('sales_invoices.id', ondelete='CASCADE'))
    sales_person = Column(String)
    contribution = Column(Float, default=0.0)
    contribution_net_total = Column(Float, default=0.0)
    commission_rate = Column(Float, default=0.0)
    incentives = Column(Float, default=0.0)
    sales_invoice = relationship('SalesInvoice', back_populates='sales_team')

class SalesInvoiceTax(Base):
    __tablename__ = 'sales_invoice_taxes'
    id = Column(Integer, primary_key=True, index=True)
    sales_invoice_id = Column(Integer, ForeignKey('sales_invoices.id', ondelete='CASCADE'))
    tax_type = Column(String)
    account_head = Column(String)
    tax_rate = Column(Float)
    amount = Column(Float)
    total = Column(Float)
    sales_invoice = relationship('SalesInvoice', back_populates='sales_taxes')

    @property
    def type(self):
        return self.tax_type

class SalesInvoiceAdvance(Base):
    __tablename__ = 'sales_invoice_advances'
    id = Column(Integer, primary_key=True, index=True)
    sales_invoice_id = Column(Integer, ForeignKey('sales_invoices.id', ondelete='CASCADE'))
    reference_name = Column(String)
    remarks = Column(String)
    advance_amount = Column(Float, default=0.0)
    allocated_amount = Column(Float, default=0.0)
    difference_posting_date = Column(Date)
    sales_invoice = relationship('SalesInvoice', back_populates='advances')


    # --------------------------------------------------------------
# DELIVERY NOTES
# --------------------------------------------------------------

class DeliveryNote(Base):
    __tablename__ = "delivery_notes"

    id = Column(Integer, primary_key=True, index=True)

    # Header fields
    series       = Column(String, nullable=True)
    date         = Column(Date, nullable=True)
    posting_time = Column(String, nullable=True)
    is_return    = Column(Boolean, default=False)
    customer     = Column(String, index=True, nullable=False)

    # Accounting Dimensions
    cost_center  = Column(String, nullable=True)
    project      = Column(String, nullable=True)
    sales_order  = Column(String, nullable=True)

    # Currency & Price
    currency     = Column(String, default="")
    exchange_rate = Column(Float, default=1.0)
    base_currency = Column(String, default="")
    base_amount  = Column(Float, default=0.0)
    price_list   = Column(String, nullable=True)

    # Tax
    tax_category          = Column(String, nullable=True)
    sales_taxes_template  = Column(String, nullable=True)

    # Totals
    total_quantity             = Column(Float, default=0.0)
    subtotal                   = Column(Float, default=0.0)
    total_taxes                = Column(Float, default=0.0)
    net_total                  = Column(Float, default=0.0)
    grand_total                = Column(Float, default=0.0)
    additional_discount_amount  = Column(Float, default=0.0)
    additional_discount_percent = Column(Float, default=0.0)
    additional_discount_on      = Column(String, nullable=True)
    coupon_code                 = Column(String, nullable=True)
    coupon_discount_amount      = Column(Float, default=0.0)

    # Address & Contact
    customer_address      = Column(String, nullable=True)
    contact_person        = Column(String, nullable=True)
    territory             = Column(String, nullable=True)
    shipping_address_name = Column(String, nullable=True)
    dispatch_address_name = Column(String, nullable=True)
    customer_gstin        = Column(String, nullable=True)
    company_address_name    = Column(String, nullable=True)
    company_contact_person  = Column(String, nullable=True)
    company_trn             = Column(String, nullable=True)
    company_address_display = Column(Text, nullable=True)

    # Terms
    tc_name    = Column(String, nullable=True)
    tc_details = Column(Text, nullable=True)

    # More Info
    source                         = Column(String, nullable=True)
    campaign                       = Column(String, nullable=True)
    inter_company_order_reference   = Column(String, nullable=True)
    company                        = Column(String, nullable=True)
    amended_from                   = Column(String, nullable=True)
    letter_head                    = Column(String, nullable=True)
    
    # Additional Fields
    assigned_to                    = Column(String, nullable=True)
    set_source_warehouse           = Column(String, nullable=True)
    tags                           = Column(Text, nullable=True)
    ignore_pricing_rule            = Column(Boolean, default=False)
    group_same_items               = Column(Boolean, default=False)

    doc_status = Column(String, default="Draft")
    custom_fields = Column(JSON, nullable=True, default={})

    # Relationships
    items      = relationship("DeliveryNoteItem", back_populates="delivery_note", cascade="all, delete-orphan")
    sales_taxes = relationship("DeliveryNoteTax",  back_populates="delivery_note", cascade="all, delete-orphan")
    sales_team = relationship("DeliveryNoteSalesTeam",  back_populates="delivery_note", cascade="all, delete-orphan")
    attachments = Column(JSON, nullable=True)


class DeliveryNoteItem(Base):
    __tablename__ = "delivery_note_items"

    id               = Column(Integer, primary_key=True, index=True)
    delivery_note_id = Column(Integer, ForeignKey("delivery_notes.id", ondelete="CASCADE"), nullable=False)

    item_code   = Column(String(100), nullable=False)
    item_name   = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    qty         = Column(Float, default=0.0)
    rate        = Column(Float, default=0.0)
    amount      = Column(Float, default=0.0)
    total       = Column(Float, default=0.0)
    uom         = Column(String(50), nullable=True)
    batch_no    = Column(String(140), nullable=True, index=True)
    serial_no   = Column(Text, nullable=True)
    manufacturing_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)

    delivery_note = relationship("DeliveryNote", back_populates="items")


class DeliveryNoteTax(Base):
    __tablename__ = "delivery_note_taxes"

    id               = Column(Integer, primary_key=True, index=True)
    delivery_note_id = Column(Integer, ForeignKey("delivery_notes.id", ondelete="CASCADE"), nullable=False)

    tax_type    = Column(String, nullable=True)
    account_head = Column(String, nullable=True)
    tax_rate    = Column(Float, default=0.0)
    amount      = Column(Float, default=0.0)
    total       = Column(Float, default=0.0)

    delivery_note = relationship("DeliveryNote", back_populates="sales_taxes")

    @property
    def type(self):
        return self.tax_type


class DeliveryNoteSalesTeam(Base):
    __tablename__ = "delivery_note_sales_team"

    id               = Column(Integer, primary_key=True, index=True)
    delivery_note_id = Column(Integer, ForeignKey("delivery_notes.id", ondelete="CASCADE"), nullable=False)

    sales_person           = Column(String, nullable=True)
    contribution           = Column(Float, default=0.0)
    contribution_net_total = Column(Float, default=0.0)
    commission_rate        = Column(Float, default=0.0)
    incentives             = Column(Float, default=0.0)

    delivery_note = relationship("DeliveryNote", back_populates="sales_team")

class SalesReturn(Base):
    __tablename__ = "sales_returns"

    id = Column(Integer, primary_key=True, index=True)

    # Header fields
    series       = Column(String, nullable=True)
    date         = Column(Date, nullable=True)
    posting_time = Column(String, nullable=True)
    is_return    = Column(Boolean, default=False)
    customer     = Column(String, index=True, nullable=False)

    # Accounting Dimensions
    cost_center  = Column(String, nullable=True)
    project      = Column(String, nullable=True)

    # Currency & Price
    currency     = Column(String, default="")
    price_list   = Column(String, nullable=True)

    # Tax
    tax_category          = Column(String, nullable=True)
    sales_taxes_template  = Column(String, nullable=True)

    # Totals
    total_quantity             = Column(Float, default=0.0)
    subtotal                   = Column(Float, default=0.0)
    total_taxes                = Column(Float, default=0.0)
    net_total                  = Column(Float, default=0.0)
    grand_total                = Column(Float, default=0.0)
    additional_discount_amount  = Column(Float, default=0.0)
    additional_discount_percent = Column(Float, default=0.0)
    additional_discount_on      = Column(String, nullable=True)

    # Address & Contact
    customer_address      = Column(String, nullable=True)
    contact_person        = Column(String, nullable=True)
    territory             = Column(String, nullable=True)
    shipping_address_name = Column(String, nullable=True)
    dispatch_address_name = Column(String, nullable=True)
    customer_gstin        = Column(String, nullable=True)
    company_address_name    = Column(String, nullable=True)
    company_contact_person  = Column(String, nullable=True)
    company_trn             = Column(String, nullable=True)
    company_address_display = Column(Text, nullable=True)

    # Terms
    tc_name    = Column(String, nullable=True)
    tc_details = Column(Text, nullable=True)

    # More Info
    source                         = Column(String, nullable=True)
    campaign                       = Column(String, nullable=True)
    inter_company_order_reference   = Column(String, nullable=True)
    company                        = Column(String, nullable=True)
    amended_from                   = Column(String, nullable=True)
    letter_head                    = Column(String, nullable=True)
    
    # Additional Fields
    assigned_to                    = Column(String, nullable=True)
    set_source_warehouse           = Column(String, nullable=True)
    tags                           = Column(Text, nullable=True)
    ignore_pricing_rule            = Column(Boolean, default=False)
    group_same_items               = Column(Boolean, default=False)

    doc_status = Column(String, default="Draft")

    # Relationships
    items      = relationship("SalesReturnItem", back_populates="sales_return", cascade="all, delete-orphan")
    sales_taxes = relationship("SalesReturnTax",  back_populates="sales_return", cascade="all, delete-orphan")
    sales_team = relationship("SalesReturnSalesTeam",  back_populates="sales_return", cascade="all, delete-orphan")
    attachments = Column(JSON, nullable=True)


class SalesReturnItem(Base):
    __tablename__ = "sales_return_items"

    id               = Column(Integer, primary_key=True, index=True)
    sales_return_id = Column(Integer, ForeignKey("sales_returns.id", ondelete="CASCADE"), nullable=False)

    item_code   = Column(String(100), nullable=False)
    item_name   = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    qty         = Column(Float, default=0.0)
    rate        = Column(Float, default=0.0)
    amount      = Column(Float, default=0.0)
    total       = Column(Float, default=0.0)
    uom         = Column(String(50), nullable=True)

    sales_return = relationship("SalesReturn", back_populates="items")


class SalesReturnTax(Base):
    __tablename__ = "sales_return_taxes"

    id               = Column(Integer, primary_key=True, index=True)
    sales_return_id = Column(Integer, ForeignKey("sales_returns.id", ondelete="CASCADE"), nullable=False)

    tax_type    = Column(String, nullable=True)
    account_head = Column(String, nullable=True)
    tax_rate    = Column(Float, default=0.0)
    amount      = Column(Float, default=0.0)
    total       = Column(Float, default=0.0)

    sales_return = relationship("SalesReturn", back_populates="sales_taxes")

    @property
    def type(self):
        return self.tax_type


class SalesReturnSalesTeam(Base):
    __tablename__ = "sales_return_sales_team"

    id               = Column(Integer, primary_key=True, index=True)
    sales_return_id = Column(Integer, ForeignKey("sales_returns.id", ondelete="CASCADE"), nullable=False)

    sales_person           = Column(String, nullable=True)
    contribution           = Column(Float, default=0.0)
    contribution_net_total = Column(Float, default=0.0)
    commission_rate        = Column(Float, default=0.0)
    incentives             = Column(Float, default=0.0)

    sales_return = relationship("SalesReturn", back_populates="sales_team")


# ---------------------------------------------------------
# PURCHASE ORDER MODELS
# ---------------------------------------------------------

class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"
    id = Column(Integer, primary_key=True, index=True)
    series = Column(String, index=True, nullable=True)
    date = Column(Date, nullable=True)
    posting_time = Column(String, nullable=True)
    currency = Column(String, default="")
    exchange_rate = Column(Float, default=1.0)
    base_currency = Column(String, nullable=True)
    base_amount = Column(Float, default=0.0)
    price_list = Column(String, default="")
    supplier = Column(String, nullable=True)
    required_by = Column(Date, nullable=True)
    apply_tax_withholding_amount = Column(Boolean, default=False)
    is_subcontracted = Column(Boolean, default=False)
    cost_center = Column(String, nullable=True)
    project = Column(String, nullable=True)
    scan_barcode = Column(String, nullable=True)
    set_target_warehouse = Column(String, nullable=True)
    total_quantity = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    tax_category = Column(String, nullable=True)
    shipping_rule = Column(String, nullable=True)
    incoterm = Column(String, nullable=True)
    purchase_taxes_and_charges_template = Column(String, nullable=True)
    total_taxes_and_charges = Column(Float, default=0.0)
    grand_total = Column(Float, default=0.0)
    disable_rounded_total = Column(Boolean, default=True)
    advance_paid = Column(Float, default=0.0)
    payment_terms = Column(String, nullable=True)
    tc_name = Column(String, nullable=True)
    tc_details = Column(Text, nullable=True)
    permit_number = Column(String, nullable=True)
    reverse_charge_applicable = Column(String, default="N")
    reverse_charge_applicable_vat2 = Column(String, default="N")
    recoverable_standard_rated_expenses = Column(String, nullable=True)
    net_total = Column(Float, default=0.0)
    print_heading = Column(String, nullable=True)
    print_language = Column(String, nullable=True)
    from_date = Column(Date, nullable=True)
    to_date = Column(Date, nullable=True)
    is_internal_supplier = Column(Boolean, default=False)
    status = Column(String, default="Draft")
    amended_from = Column(String, nullable=True)
    assigned_to = Column(String, nullable=True)
    tags = Column(String, nullable=True)
    custom_fields = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    items = relationship("PurchaseOrderItem", back_populates="purchase_order", cascade="all, delete-orphan")
    taxes = relationship("PurchaseOrderTax", back_populates="purchase_order", cascade="all, delete-orphan")
    payment_schedule = relationship("PurchaseOrderPaymentSchedule", back_populates="purchase_order", cascade="all, delete-orphan")

    addresses: Mapped[List["Address"]] = relationship(
        "Address",
        secondary="address_links",
        primaryjoin="and_(AddressLink.link_doctype=='Purchase Order', foreign(AddressLink.link_name)==cast(PurchaseOrder.id, String))",
        secondaryjoin="Address.id==foreign(AddressLink.address_id)",
        viewonly=True
    )

class PurchaseOrderItem(Base):
    __tablename__ = "purchase_order_items"
    id = Column(Integer, primary_key=True, index=True)
    purchase_order_id = Column(Integer, ForeignKey("purchase_orders.id", ondelete="CASCADE"))
    item_code = Column(String, nullable=True)
    qty = Column(Float, default=0.0)
    uom = Column(String, nullable=True)
    rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    
    purchase_order = relationship("PurchaseOrder", back_populates="items")

class PurchaseOrderTax(Base):
    __tablename__ = "purchase_order_taxes"
    id = Column(Integer, primary_key=True, index=True)
    purchase_order_id = Column(Integer, ForeignKey("purchase_orders.id", ondelete="CASCADE"))
    type = Column(String, nullable=True)
    account_head = Column(String, nullable=True)
    tax_rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    
    purchase_order = relationship("PurchaseOrder", back_populates="taxes")

class PurchaseOrderPaymentSchedule(Base):
    __tablename__ = "purchase_order_payment_schedules"
    id = Column(Integer, primary_key=True, index=True)
    purchase_order_id = Column(Integer, ForeignKey("purchase_orders.id", ondelete="CASCADE"))
    payment_term = Column(String, nullable=True)
    description = Column(String, nullable=True)
    due_date = Column(Date, nullable=True)
    invoice_portion = Column(Float, default=0.0)
    payment_amount = Column(Float, default=0.0)
    
    purchase_order = relationship("PurchaseOrder", back_populates="payment_schedule")



class PaymentEntry(Base):
    __tablename__ = 'payment_entries'
    id = Column(Integer, primary_key=True, index=True)
    series = Column(String, index=True, nullable=False)
    posting_date = Column(String, nullable=False)
    payment_type = Column(String, nullable=False)
    mode_of_payment = Column(String, nullable=True)
    party_type = Column(String, nullable=True)
    party = Column(String, nullable=True)
    party_name = Column(String, nullable=True)
    account_paid_from = Column(String, nullable=True)
    account_paid_to = Column(String, nullable=True)
    sales_taxes_template = Column(String, nullable=True)
    purchase_taxes_template = Column(String, nullable=True)
    apply_tax_withholding = Column(Boolean, default=False)
    project = Column(String, nullable=True)
    cost_center = Column(String, nullable=True)
    docstatus = Column(String, default='Draft')
    amended_from = Column(String, nullable=True)
    company_bank_account = Column(String, nullable=True)
    party_bank_account = Column(String, nullable=True)
    contact = Column(String, nullable=True)
    party_balance = Column(Float, default=0.0)
    account_currency_from = Column(String, nullable=True)
    account_balance_from = Column(Float, default=0.0)
    sales_invoice_id = Column(String, nullable=True)
    purchase_invoice_id = Column(String, nullable=True)
    paid_amount = Column(Numeric(14, 2), nullable=True, default=0)
    received_amount = Column(Numeric(14, 2), nullable=True, default=0)
    exchange_rate = Column(Numeric(12, 6), nullable=True, default=1)
    paid_amount_in_company_currency = Column(Numeric(14, 2), nullable=True, default=0)
    custom_fields = Column(JSON, nullable=True, default={})
    taxes = relationship('PaymentEntryTax', back_populates='payment_entry', cascade='all, delete-orphan')
    references = relationship('PaymentEntryReference', back_populates='payment_entry', cascade='all, delete-orphan')


class PaymentEntryReference(Base):
    __tablename__ = 'payment_entry_references'
    id = Column(Integer, primary_key=True, index=True)
    payment_entry_id = Column(Integer, ForeignKey('payment_entries.id', ondelete='CASCADE'), nullable=False, index=True)
    reference_doctype = Column(String(50), nullable=False)  # "Sales Invoice" | "Purchase Invoice"
    reference_name = Column(String(100), nullable=False, index=True)
    allocated_amount = Column(Numeric(14, 2), nullable=False, default=0)
    allocated_amount_in_company_currency = Column(Numeric(14, 2), nullable=False, default=0)
    exchange_rate = Column(Numeric(12, 6), nullable=False, default=1)
    creation = Column(DateTime(timezone=True), server_default=func.now())
    modified = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    payment_entry = relationship('PaymentEntry', back_populates='references')




class PaymentEntryTax(Base):
    __tablename__ = 'payment_entry_taxes'
    id = Column(Integer, primary_key=True, index=True)
    payment_entry_id = Column(Integer, ForeignKey('payment_entries.id', ondelete='CASCADE'))
    type = Column(String, nullable=False)
    account_head = Column(String, nullable=False)
    tax_rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    payment_entry = relationship('PaymentEntry', back_populates='taxes')


class PaymentReconciliationLog(Base):
    __tablename__ = 'payment_reconciliation_logs'
    id = Column(Integer, primary_key=True, index=True)
    company = Column(String(255), nullable=True, index=True)
    party_type = Column(String(50), nullable=False, index=True)
    party = Column(String(255), nullable=False, index=True)
    payment_entry_id = Column(Integer, ForeignKey('payment_entries.id', ondelete='CASCADE'), nullable=False, index=True)
    reference_id = Column(Integer, nullable=True, index=True)
    reference_doctype = Column(String(50), nullable=False)
    reference_name = Column(String(100), nullable=False, index=True)
    allocated_amount = Column(Numeric(14, 2), nullable=False, default=0)
    allocated_amount_in_company_currency = Column(Numeric(14, 2), nullable=False, default=0)
    action = Column(String(30), nullable=False, default='Reconcile')  # Reconcile | Unreconcile
    created_by = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())




class BankAccount(Base):
    __tablename__ = 'bank_accounts'
    id = Column(Integer, primary_key=True, index=True)
    account_name = Column(String, index=True, nullable=False)
    company_account = Column(String, index=True, nullable=False)
    company = Column(String, index=True, nullable=True)
    bank = Column(String, nullable=False)
    account_type = Column(String, nullable=True)
    account_subtype = Column(String, nullable=True)
    disabled = Column(Boolean, default=False)
    is_default_account = Column(Boolean, default=False)
    is_company_account = Column(Boolean, default=False)
    iban = Column(String, nullable=True)
    branch_code = Column(String, nullable=True)
    bank_account_no = Column(String, nullable=True)
    last_integration_date = Column(Date, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())




class Bank(Base):
    __tablename__ = 'banks'
    id = Column(Integer, primary_key=True, index=True)
    bank_name = Column(String, index=True, nullable=False)
    website = Column(String, nullable=True)
    swift_number = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    transaction_mappings = relationship('BankTransactionMapping', back_populates='bank', cascade='all, delete-orphan')




class BankTransactionMapping(Base):
    __tablename__ = 'bank_transaction_mappings'
    id = Column(Integer, primary_key=True, index=True)
    bank_id = Column(Integer, ForeignKey('banks.id', ondelete='CASCADE'))
    field_in_bank_transaction = Column(String, nullable=False)
    column_in_bank_file = Column(String, nullable=False)
    bank = relationship('Bank', back_populates='transaction_mappings')




class BankAccountType(Base):
    __tablename__ = 'bank_account_types'
    id = Column(Integer, primary_key=True, index=True)
    account_type = Column(String, index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())




class BankAccountSubtype(Base):
    __tablename__ = 'bank_account_subtypes'
    id = Column(Integer, primary_key=True, index=True)
    account_subtype = Column(String, index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())




class EmployeeEducationalQualification(Base):
    __tablename__ = 'employee_educational_qualifications'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String, ForeignKey('employees.id', ondelete='CASCADE'), nullable=False)
    school = Column(String)
    qualification = Column(String)
    level = Column(String)
    year = Column(String)
    employee = relationship('Employee', back_populates='educational_qualifications')




class EmployeePreviousWorkExperience(Base):
    __tablename__ = 'employee_previous_work_experiences'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String, ForeignKey('employees.id', ondelete='CASCADE'), nullable=False)
    company = Column(String)
    designation = Column(String)
    salary = Column(String)
    address = Column(String)
    employee = relationship('Employee', back_populates='previous_work_experience')




class EmployeeHistoryInCompany(Base):
    __tablename__ = 'employee_history_in_company'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String, ForeignKey('employees.id', ondelete='CASCADE'), nullable=False)
    branch = Column(String)
    department = Column(String)
    designation = Column(String)
    from_date = Column(Date)
    to_date = Column(Date)
    employee = relationship('Employee', back_populates='history_in_company')




class Employee(Base):
    __tablename__ = 'employees'
    id = Column(String, primary_key=True, index=True)
    series = Column(String, default='HR-EMP-')
    first_name = Column(String, nullable=False)
    middle_name = Column(String)
    last_name = Column(String)
    gender = Column(String)
    date_of_birth = Column(Date)
    salutation = Column(String)
    status = Column(String, default='Active')
    user_id = Column(String)
    company = Column(String, default='KEPLER TECH LLC')
    department = Column(String)
    employment_type = Column(String)
    designation = Column(String)
    reports_to = Column(String)
    branch = Column(String)
    grade = Column(String)
    date_of_joining = Column(Date)
    confirmation_date = Column(Date)
    notice_days = Column(Integer)
    job_applicant = Column(String)
    contract_end_date = Column(Date)
    date_of_retirement = Column(Date)
    offer_date = Column(Date)
    mobile = Column(String)
    personal_email = Column(String)
    prefered_contact_email = Column(String)
    personal_mobile_number = Column(String)
    company_email = Column(String)
    unsubscribed = Column(Boolean, default=False)
    reference_mobile_number = Column(String)
    current_address = Column(Text)
    permanent_address = Column(Text)
    current_address_is = Column(String)
    permanent_address_is = Column(String)
    emergency_contact_name = Column(String)
    emergency_phone = Column(String)
    relation = Column(String)
    attendance_device_id = Column(String)
    holiday_list = Column(String)
    default_shift = Column(String)
    expense_approver = Column(String)
    leave_approver = Column(String)
    shift_request_approver = Column(String)
    ctc = Column(Float)
    salary_currency = Column(String)
    salary_mode = Column(String)
    employee_advance_account = Column(String)
    payroll_cost_center = Column(String)
    basic_salary = Column(Float)
    hra = Column(Float)
    ta = Column(Float)
    marital_status = Column(String)
    blood_group = Column(String)
    family_background = Column(Text)
    health_details = Column(Text)
    health_insurance_provider = Column(String)
    passport_number = Column(String)
    passport_date_of_issue = Column(Date)
    passport_valid_upto = Column(Date)
    passport_place_of_issue = Column(String)
    visa_number = Column(String)
    visa_start_date = Column(Date)
    visa_valid_upto = Column(Date)
    visa_issuing_department = Column(String)
    labour_card_number = Column(String)
    labour_card_starting_date = Column(Date)
    labour_card_valid_upto = Column(Date)
    labour_card_issuing_department = Column(String)
    driving_licence_number = Column(String)
    driving_licence_issue_date = Column(Date)
    driving_licence_expiry_date = Column(Date)
    driving_licence_place_of_issue = Column(String)
    emirates_id = Column(String)
    emirates_id_date_of_issue = Column(Date)
    emirates_id_valid_upto = Column(Date)
    emirates_id_department_of_issue = Column(String)
    visa_attached = Column(Boolean, default=False)
    emirates_id_attached = Column(Boolean, default=False)
    labour_card_attached = Column(Boolean, default=False)
    passport_attached = Column(Boolean, default=False)
    driving_license_attached = Column(Boolean, default=False)
    insurance_attached = Column(Boolean, default=False)
    bio = Column(Text)
    educational_qualifications = relationship('EmployeeEducationalQualification', back_populates='employee', cascade='all, delete-orphan')
    previous_work_experience = relationship('EmployeePreviousWorkExperience', back_populates='employee', cascade='all, delete-orphan')
    history_in_company = relationship('EmployeeHistoryInCompany', back_populates='employee', cascade='all, delete-orphan')
    resignation_letter_date = Column(Date)
    exit_interview_held_on = Column(Date)
    leave_encashed = Column(String)
    relieving_date = Column(Date)
    new_workplace = Column(String)
    reason_for_leaving = Column(Text)
    feedback = Column(Text)
    custom_fields = Column(JSON, default=dict, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())




class UserAreaMapping(Base):
    __tablename__ = 'user_area_mappings'
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    region = Column(String(100), nullable=True)
    countries = Column(JSON, default=list)
    territories = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class LeadSettings(Base):
    __tablename__ = 'lead_settings'
    id = Column(Integer, primary_key=True, index=True, default=1)
    allow_manual_status_change = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

# ---------------------------------------------------------
# PURCHASE RECEIPT MODELS
# ---------------------------------------------------------

class PurchaseReceipt(Base):
    __tablename__ = "purchase_receipts"
    id = Column(Integer, primary_key=True, index=True)
    series = Column(String, index=True, nullable=True)
    date = Column(Date, nullable=True)
    posting_time = Column(String, nullable=True)
    currency = Column(String, default="")
    exchange_rate = Column(Float, default=1.0)
    base_currency = Column(String, default="")
    base_amount = Column(Float, default=0.0)
    price_list = Column(String, default="")
    supplier = Column(String, nullable=True)
    purchase_order = Column(String, nullable=True)
    supplier_delivery_note = Column(String, nullable=True)
    edit_posting_date_and_time = Column(Boolean, default=False)
    required_by = Column(Date, nullable=True)
    apply_tax_withholding_amount = Column(Boolean, default=False)
    is_subcontracted = Column(Boolean, default=False)
    cost_center = Column(String, nullable=True)
    project = Column(String, nullable=True)
    scan_barcode = Column(String, nullable=True)
    set_target_warehouse = Column(String, nullable=True)
    rejected_warehouse = Column(String, nullable=True)
    total_quantity = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    tax_category = Column(String, nullable=True)
    shipping_rule = Column(String, nullable=True)
    incoterm = Column(String, nullable=True)
    purchase_taxes_and_charges_template = Column(String, nullable=True)
    taxes_and_charges_added = Column(Float, default=0.0)
    taxes_and_charges_deducted = Column(Float, default=0.0)
    total_taxes_and_charges = Column(Float, default=0.0)
    apply_additional_discount_on = Column(String, default="Grand Total")
    additional_discount_percentage = Column(Float, default=0.0)
    additional_discount_amount = Column(Float, default=0.0)
    grand_total = Column(Float, default=0.0)
    disable_rounded_total = Column(Boolean, default=True)
    advance_paid = Column(Float, default=0.0)
    payment_terms = Column(String, nullable=True)
    tc_name = Column(String, nullable=True)
    tc_details = Column(Text, nullable=True)
    permit_number = Column(String, nullable=True)
    reverse_charge_applicable = Column(String, default="N")
    reverse_charge_applicable_vat2 = Column(String, default="N")
    recoverable_standard_rated_expenses = Column(String, nullable=True)
    print_heading = Column(String, nullable=True)
    print_language = Column(String, nullable=True)
    from_date = Column(Date, nullable=True)
    to_date = Column(Date, nullable=True)
    transporter_name = Column(String, nullable=True)
    vehicle_number = Column(String, nullable=True)
    vehicle_date = Column(String, nullable=True)
    instructions = Column(Text, nullable=True)
    remarks = Column(Text, nullable=True)
    consumed_items = Column(JSON, default=list)
    is_internal_supplier = Column(Boolean, default=False)
    status = Column(String, default="Draft")
    amended_from = Column(String, nullable=True)
    assigned_to = Column(String, nullable=True)
    tags = Column(String, nullable=True)
    custom_fields = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    items = relationship("PurchaseReceiptItem", back_populates="purchase_receipt", cascade="all, delete-orphan")
    taxes = relationship("PurchaseReceiptTax", back_populates="purchase_receipt", cascade="all, delete-orphan")
    payment_schedule = relationship("PurchaseReceiptPaymentSchedule", back_populates="purchase_receipt", cascade="all, delete-orphan")

    addresses: Mapped[List["Address"]] = relationship(
        "Address",
        secondary="address_links",
        primaryjoin="and_(AddressLink.link_doctype=='Purchase Receipt', foreign(AddressLink.link_name)==cast(PurchaseReceipt.id, String))",
        secondaryjoin="Address.id==foreign(AddressLink.address_id)",
        viewonly=True
    )

    @property
    def accepted_warehouse(self):
        return self.set_target_warehouse

    @accepted_warehouse.setter
    def accepted_warehouse(self, val):
        self.set_target_warehouse = val

class PurchaseReceiptItem(Base):
    __tablename__ = "purchase_receipt_items"
    id = Column(Integer, primary_key=True, index=True)
    purchase_receipt_id = Column(Integer, ForeignKey("purchase_receipts.id", ondelete="CASCADE"))
    item_code = Column(String, nullable=True)
    qty = Column(Float, default=0.0)
    uom = Column(String, nullable=True)
    rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    batch_no = Column(String(140), nullable=True, index=True)
    serial_no = Column(Text, nullable=True)
    expiry_date = Column(Date, nullable=True)
    manufacturing_date = Column(Date, nullable=True)
    warehouse = Column(String, nullable=True)
    
    purchase_receipt = relationship("PurchaseReceipt", back_populates="items")

    @property
    def delivery_warehouse(self):
        return self.warehouse

    @delivery_warehouse.setter
    def delivery_warehouse(self, val):
        self.warehouse = val

class PurchaseReceiptTax(Base):
    __tablename__ = "purchase_receipt_taxes"
    id = Column(Integer, primary_key=True, index=True)
    purchase_receipt_id = Column(Integer, ForeignKey("purchase_receipts.id", ondelete="CASCADE"))
    type = Column(String, nullable=True)
    account_head = Column(String, nullable=True)
    tax_rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    
    purchase_receipt = relationship("PurchaseReceipt", back_populates="taxes")

class PurchaseReceiptPaymentSchedule(Base):
    __tablename__ = "purchase_receipt_payment_schedules"
    id = Column(Integer, primary_key=True, index=True)
    purchase_receipt_id = Column(Integer, ForeignKey("purchase_receipts.id", ondelete="CASCADE"))
    payment_term = Column(String, nullable=True)
    description = Column(String, nullable=True)
    due_date = Column(Date, nullable=True)
    invoice_portion = Column(Float, default=0.0)
    payment_amount = Column(Float, default=0.0)
    
    purchase_receipt = relationship("PurchaseReceipt", back_populates="payment_schedule")


# ==========================================
# Purchase Invoice Models
# ==========================================

class PurchaseInvoice(Base):
    __tablename__ = "purchase_invoices"

    id = Column(Integer, primary_key=True, index=True)
    series = Column(String, index=True)
    date = Column(Date)
    supplier = Column(String, index=True)
    purchase_order = Column(String, nullable=True)
    posting_time = Column(String, nullable=True)
    edit_posting_date_and_time = Column(Boolean, default=False)
    due_date = Column(Date, nullable=True)
    is_paid = Column(Boolean, default=False)
    is_return = Column(Boolean, default=False)
    apply_tax_withholding_amount = Column(Boolean, default=False)
    
    tags = Column(String, nullable=True)
    assigned_to = Column(String, nullable=True)
    
    supplier_invoice_no = Column(String, nullable=True)
    supplier_invoice_date = Column(Date, nullable=True)
    
    cost_center = Column(String, nullable=True)
    project = Column(String, nullable=True)
    
    currency = Column(String, default="AED")
    exchange_rate = Column(Float, default=1.0)
    base_currency = Column(String, default="")
    base_amount = Column(Float, default=0.0)
    price_list = Column(String, nullable=True)
    use_transaction_date_exchange_rate = Column(Boolean, default=False)
    ignore_pricing_rule = Column(Boolean, default=False)
    
    update_stock = Column(Boolean, default=False)
    is_subcontracted = Column(Boolean, default=False)
    
    tax_category = Column(String, nullable=True)
    shipping_rule = Column(String, nullable=True)
    incoterm = Column(String, nullable=True)
    purchase_taxes_and_charges_template = Column(String, nullable=True)
    
    taxes_and_charges_added = Column(Float, default=0.0)
    taxes_and_charges_deducted = Column(Float, default=0.0)
    total_taxes_and_charges = Column(Float, default=0.0)
    grand_total = Column(Float, default=0.0)
    outstanding_amount = Column(Float, default=0.0)
    credit_to = Column(String, nullable=True)
    
    use_company_default_round_off_cost_center = Column(Boolean, default=False)
    
    # More Info fields
    status = Column(String, default="Draft")
    credit_to = Column(String, nullable=True)
    is_opening_entry = Column(String, default="No")
    
    permit_number = Column(String, nullable=True)
    print_heading = Column(String, nullable=True)
    recoverable_standard_rated_expenses = Column(Float, default=0.0)
    reverse_charge_applicable = Column(String, default="N")
    
    gst_category = Column(String, nullable=True)
    eligibility_for_itc = Column(String, default="All Other ITC")
    invoice_copy = Column(String, default="Original for Recipient")
    availed_itc_integrated_tax = Column(Float, nullable=True)
    availed_itc_central_tax = Column(Float, nullable=True)
    availed_itc_state_tax = Column(Float, nullable=True)
    availed_itc_cess = Column(Float, nullable=True)
    invoice_type = Column(String, default="Regular")
    ecommerce_gstin = Column(String, nullable=True)
    
    hold_invoice = Column(Boolean, default=False)
    
    is_internal_supplier = Column(Boolean, default=False)
    remarks = Column(String, nullable=True)
    supplier_group = Column(String, nullable=True)
    amended_from = Column(String, nullable=True)
    
    payment_terms = Column(String, nullable=True)
    tc_name = Column(String, nullable=True)
    tc_details = Column(Text, nullable=True)
    scan_barcode = Column(String, nullable=True)
    total_advance = Column(Float, default=0.0)
    apply_additional_discount_on = Column(String, default="Grand Total")
    additional_discount_percentage = Column(Float, default=0.0)
    additional_discount_amount = Column(Float, default=0.0)
    set_advances_and_allocate_fifo = Column(Boolean, default=False)
    write_off_amount = Column(Float, default=0.0)
    advances = Column(JSON, default=list)
    print_language = Column(String, nullable=True)
    instructions = Column(Text, nullable=True)
    reverse_charge_applicable_vat1 = Column(String, default="N")
    reverse_charge_applicable_vat2 = Column(String, default="N")
    custom_fields = Column(JSON, default=dict)

    # Address and Contact fields
    supplier_address = Column(String, nullable=True)
    contact_person = Column(String, nullable=True)
    territory = Column(String, nullable=True)
    shipping_address_name = Column(String, nullable=True)
    dispatch_address_name = Column(String, nullable=True)
    supplier_gstin = Column(String, nullable=True)
    company_address_name = Column(String, nullable=True)
    company_contact_person = Column(String, nullable=True)
    company_trn = Column(String, nullable=True)
    company_address_display = Column(Text, nullable=True)

    # Relationships
    items = relationship("PurchaseInvoiceItem", back_populates="purchase_invoice", cascade="all, delete-orphan")
    taxes = relationship("PurchaseInvoiceTax", back_populates="purchase_invoice", cascade="all, delete-orphan")
    payment_schedule = relationship("PurchaseInvoicePaymentSchedule", back_populates="purchase_invoice", cascade="all, delete-orphan")

    addresses: Mapped[List["Address"]] = relationship(
        "Address",
        secondary="address_links",
        primaryjoin="and_(AddressLink.link_doctype=='Purchase Invoice', foreign(AddressLink.link_name)==cast(PurchaseInvoice.id, String))",
        secondaryjoin="Address.id==foreign(AddressLink.address_id)",
        viewonly=True
    )
class PurchaseInvoiceItem(Base):
    __tablename__ = "purchase_invoice_items"

    id = Column(Integer, primary_key=True, index=True)
    purchase_invoice_id = Column(Integer, ForeignKey("purchase_invoices.id", ondelete="CASCADE"), index=True)
    item_code = Column(String, index=True)
    qty = Column(Float, default=0.0)
    uom = Column(String)
    rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    
    purchase_invoice = relationship("PurchaseInvoice", back_populates="items")


class PurchaseInvoiceTax(Base):
    __tablename__ = "purchase_invoice_taxes"

    id = Column(Integer, primary_key=True, index=True)
    purchase_invoice_id = Column(Integer, ForeignKey("purchase_invoices.id", ondelete="CASCADE"), index=True)
    type = Column(String)
    account_head = Column(String)
    tax_rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    
    purchase_invoice = relationship("PurchaseInvoice", back_populates="taxes")


class PurchaseInvoicePaymentSchedule(Base):
    __tablename__ = "purchase_invoice_payment_schedules"
    id = Column(Integer, primary_key=True, index=True)
    purchase_invoice_id = Column(Integer, ForeignKey("purchase_invoices.id", ondelete="CASCADE"))
    payment_term = Column(String, nullable=True)
    description = Column(String, nullable=True)
    due_date = Column(Date, nullable=True)
    invoice_portion = Column(Float, default=0.0)
    payment_amount = Column(Float, default=0.0)
    
    purchase_invoice = relationship("PurchaseInvoice", back_populates="payment_schedule")


# --- Journal Entry Database Models ---
class JournalEntryDB(Base):
    __tablename__ = "journal_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    entry_type = Column(String, nullable=False)
    from_template = Column(String, nullable=True)
    series = Column(String, nullable=False)
    company_id = Column(String, ForeignKey("companies.id", ondelete="CASCADE"), nullable=True)
    posting_date = Column(Date, nullable=False)
    reference_number = Column(String, nullable=True)
    reference_date = Column(Date, nullable=True)
    multi_currency = Column(Boolean, default=False)
    user_remark = Column(Text, nullable=True)
    bill_no = Column(String, nullable=True)
    bill_date = Column(Date, nullable=True)
    due_date = Column(Date, nullable=True)
    mode_of_payment = Column(String, nullable=True)
    is_opening = Column(String, nullable=True)
    status = Column(String, default="Draft")
    amended_from = Column(String, nullable=True)
    payment_type = Column(String, nullable=True)
    paid_from = Column(String, nullable=True)
    paid_to = Column(String, nullable=True)
    custom_fields = Column(JSON, default=dict, nullable=True)
    
    accounts = relationship("JournalEntryAccountDB", back_populates="journal_entry", cascade="all, delete-orphan")


class JournalEntryAccountDB(Base):
    __tablename__ = "journal_entry_accounts"
    
    id = Column(Integer, primary_key=True, index=True)
    journal_entry_id = Column(Integer, ForeignKey("journal_entries.id", ondelete="CASCADE"), nullable=False)
    account = Column(String, nullable=False)
    party_type = Column(String, nullable=True)
    party = Column(String, nullable=True)
    debit = Column(Float, default=0.0)
    credit = Column(Float, default=0.0)
    
    journal_entry = relationship("JournalEntryDB", back_populates="accounts")


class GLEntry(Base):
    __tablename__ = "gl_entries"

    id = Column(Integer, primary_key=True, index=True)
    posting_date = Column(String(20), nullable=False, index=True)
    account = Column(String(255), nullable=False, index=True)
    party_type = Column(String(100), nullable=True)
    party = Column(String(255), nullable=True, index=True)
    debit = Column(Float, default=0.0)
    credit = Column(Float, default=0.0)
    against = Column(String(255), nullable=True)
    voucher_type = Column(String(100), nullable=False, index=True)
    voucher_no = Column(String(100), nullable=False, index=True)
    voucher_subtype = Column(String(100), nullable=True)
    against_voucher_type = Column(String(100), nullable=True)
    against_voucher = Column(String(100), nullable=True)
    cost_center = Column(String(255), nullable=True)
    project = Column(String(255), nullable=True)
    company = Column(String(255), nullable=True)
    remarks = Column(Text, nullable=True)
    is_opening = Column(String(10), default="No")
    is_cancelled = Column(Integer, default=0, index=True)
    creation = Column(DateTime, default=datetime.utcnow)

# --- Journal Entry Template Database Models ---
class JournalEntryTemplateDB(Base):
    __tablename__ = "journal_entry_templates"
    
    id = Column(Integer, primary_key=True, index=True)
    template_title = Column(String, nullable=False, unique=True)
    company_id = Column(String, ForeignKey("companies.id", ondelete="CASCADE"), nullable=False)
    entry_type = Column(String, nullable=False)
    is_opening = Column(String, nullable=False, default="No")
    series = Column(String, nullable=False)
    multi_currency = Column(Boolean, default=False)
    
    accounts = relationship("JournalEntryTemplateAccountDB", back_populates="template", cascade="all, delete-orphan")

class JournalEntryTemplateAccountDB(Base):
    __tablename__ = "journal_entry_template_accounts"
    
    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("journal_entry_templates.id", ondelete="CASCADE"), nullable=False)
    account = Column(String, nullable=False)
    
    template = relationship("JournalEntryTemplateDB", back_populates="accounts")

# ---------------------------------------------------------
# DELIVERY TRIP MODELS
# ---------------------------------------------------------

class DeliveryTrip(Base):
    __tablename__ = "delivery_trips"
    id = Column(Integer, primary_key=True, index=True)
    series = Column(String, index=True, nullable=True)
    company = Column(String, nullable=True)
    driver = Column(String, nullable=True)
    vehicle = Column(String, nullable=True)
    driver_address = Column(String, nullable=True)
    departure_time = Column(String, nullable=True)
    initial_email_notification_sent = Column(Boolean, default=False)
    status = Column(String, default="Draft")
    amended_from = Column(String, nullable=True)
    
    stops = relationship("DeliveryTripStop", back_populates="trip", cascade="all, delete-orphan")

class DeliveryTripStop(Base):
    __tablename__ = "delivery_trip_stops"
    id = Column(Integer, primary_key=True, index=True)
    trip_id = Column(Integer, ForeignKey("delivery_trips.id", ondelete="CASCADE"))
    customer = Column(String, nullable=True)
    address_name = Column(String, nullable=True)
    locked = Column(Boolean, default=False)
    delivery_note = Column(String, nullable=True)
    estimated_arrival = Column(String, nullable=True)
    
    trip = relationship("DeliveryTrip", back_populates="stops")


# ---------------------------------------------------------
# DRIVER MODELS
# ---------------------------------------------------------

class Driver(Base):
    __tablename__ = "drivers"
    id = Column(Integer, primary_key=True, index=True)
    series = Column(String, nullable=True)
    full_name = Column(String, nullable=False)
    status = Column(String, default="Active")
    transporter = Column(String, nullable=True)
    employee = Column(String, nullable=True)
    cellphone_number = Column(String, nullable=True)
    address = Column(String, nullable=True)
    
    license_number = Column(String, nullable=True)
    issuing_date = Column(String, nullable=True)
    expiry_date = Column(String, nullable=True)
    
    categories = relationship("DriverLicenseCategory", back_populates="driver", cascade="all, delete-orphan")

class DriverLicenseCategory(Base):
    __tablename__ = "driver_license_categories"
    id = Column(Integer, primary_key=True, index=True)
    driver_id = Column(Integer, ForeignKey("drivers.id", ondelete="CASCADE"))
    driver_licence_class = Column(String, nullable=True)
    description = Column(String, nullable=True)
    issuing_date = Column(String, nullable=True)
    expiry_date = Column(String, nullable=True)
    
    driver = relationship("Driver", back_populates="categories")

# ---------------------------------------------------------
# VEHICLE MODELS
# ---------------------------------------------------------

class Vehicle(Base):
    __tablename__ = "vehicles"
    id = Column(Integer, primary_key=True, index=True)
    license_plate = Column(String, nullable=False)
    make = Column(String, nullable=False)
    model = Column(String, nullable=False)
    owner_email = Column(String, nullable=False)
    
    odometer_value = Column(String, nullable=False)
    chassis_no = Column(String, nullable=True)
    acquisition_date = Column(String, nullable=True)
    vehicle_value = Column(String, nullable=True)
    location = Column(String, nullable=True)
    employee = Column(String, nullable=True)
    
    insurance_company = Column(String, nullable=True)
    insurance_start_date = Column(String, nullable=True)
    policy_no = Column(String, nullable=True)
    insurance_end_date = Column(String, nullable=True)
    
    registration_number = Column(String, nullable=True)
    registration_start_date = Column(String, nullable=True)
    registration_end_date = Column(String, nullable=True)
    authority = Column(String, nullable=True)
    
    bank = Column(String, nullable=True)
    loan_start_date = Column(String, nullable=True)
    loan_amount = Column(String, nullable=True)
    loan_end_date = Column(String, nullable=True)
    
    fuel_type = Column(String, nullable=False)
    color = Column(String, nullable=True)
    fuel_uom = Column(String, nullable=False)
    wheels = Column(String, nullable=True)
    last_carbon_check = Column(String, nullable=True)
    doors = Column(String, nullable=True)

    # Suppier Quotation

class SupplierQuotation(Base):
    __tablename__ = "supplier_quotations"
    id = Column(Integer, primary_key=True, index=True)
    series = Column(String, index=True, nullable=True)
    date = Column(Date, nullable=True)
    valid_till = Column(Date, nullable=True)
    quotation_number = Column(String, nullable=True)
    supplier = Column(String, nullable=True)
    cost_center = Column(String, nullable=True)
    project = Column(String, nullable=True)
    supplier_address = Column(String, nullable=True)
    customer_address = Column(String, nullable=True)
    shipping_address_name = Column(String, nullable=True)
    dispatch_address_name = Column(String, nullable=True)
    currency = Column(String, default="")
    exchange_rate = Column(Float, default=1.0)
    base_currency = Column(String, default="")
    base_amount = Column(Float, default=0.0)
    price_list = Column(String, default="")
    ignore_pricing_rule = Column(Boolean, default=False)
    
    total_quantity = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    
    tax_category = Column(String, nullable=True)
    shipping_rule = Column(String, nullable=True)
    incoterm = Column(String, nullable=True)
    purchase_taxes_and_charges_template = Column(String, nullable=True)
    total_taxes_and_charges = Column(Float, default=0.0)
    
    apply_additional_discount_on = Column(String, default="Grand Total")
    additional_discount_percentage = Column(Float, default=0.0)
    additional_discount_amount = Column(Float, default=0.0)
    
    grand_total = Column(Float, default=0.0)
    disable_rounded_total = Column(Boolean, default=True)
    
    # Totals & Taxes
    subtotal = Column(Float, default=0.0)
    net_total = Column(Float, default=0.0)
    taxes_and_charges_added = Column(Float, default=0.0)
    taxes_and_charges_deducted = Column(Float, default=0.0)
    rounded_total = Column(Float, default=0.0)
    rounding_adjustment = Column(Float, default=0.0)
    advance_paid = Column(Float, default=0.0)
    
    # More Info & Terms
    tc_name = Column(String, nullable=True)
    tc_details = Column(String, nullable=True)
    payment_terms = Column(String, nullable=True)
    delivery_terms = Column(String, nullable=True)
    coupon_code = Column(String, nullable=True)
    source = Column(String, nullable=True)
    campaign = Column(String, nullable=True)
    inter_company_order_reference = Column(String, nullable=True)
    company = Column(String, nullable=True)
    amended_from = Column(String, nullable=True)
    sales_partner = Column(String, nullable=True)
    commission_rate = Column(Float, default=0.0)
    total_commission = Column(Float, default=0.0)
    mode_of_payment = Column(String, nullable=True)
    
    # Printing Settings
    letter_head = Column(String, nullable=True)
    group_same_items = Column(Boolean, default=False)
    
    status = Column(String, default="Draft")
    assigned_to = Column(String, nullable=True)
    tags = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    items = relationship("SupplierQuotationItem", back_populates="supplier_quotation", cascade="all, delete-orphan")
    taxes = relationship("SupplierQuotationTax", back_populates="supplier_quotation", cascade="all, delete-orphan")

    addresses: Mapped[List["Address"]] = relationship(
        "Address",
        secondary="address_links",
        primaryjoin="and_(AddressLink.link_doctype=='Supplier Quotation', foreign(AddressLink.link_name)==cast(SupplierQuotation.id, String))",
        secondaryjoin="Address.id==foreign(AddressLink.address_id)",
        viewonly=True
    )


class SupplierQuotationItem(Base):
    __tablename__ = "supplier_quotation_items"
    id = Column(Integer, primary_key=True, index=True)
    supplier_quotation_id = Column(Integer, ForeignKey("supplier_quotations.id", ondelete="CASCADE"), index=True)
    item_code = Column(String, nullable=True)
    qty = Column(Float, default=0.0)
    uom = Column(String, nullable=True)
    rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    
    supplier_quotation = relationship("SupplierQuotation", back_populates="items")


class SupplierQuotationTax(Base):
    __tablename__ = "supplier_quotation_taxes"
    id = Column(Integer, primary_key=True, index=True)
    supplier_quotation_id = Column(Integer, ForeignKey("supplier_quotations.id", ondelete="CASCADE"), index=True)
    type = Column(String, nullable=True)
    account_head = Column(String, nullable=True)
    tax_rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    
    supplier_quotation = relationship("SupplierQuotation", back_populates="taxes")

class UserGroup(Base):
    __tablename__ = "user_groups"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, index=True, nullable=False)
    members = Column(JSON, default=list)

class Estimation(Base):
    __tablename__ = "estimations"

    id = Column(Integer, primary_key=True, index=True)
    estimation_id = Column(String(100), unique=True, index=True)
    based_on = Column(String(255), nullable=True)
    quotation_id = Column(String(100), nullable=True)
    date = Column(Date, default=datetime.utcnow)
    status = Column(String(50), default="Draft")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Quotation details table
    quotation_details = relationship("EstimationQuotationDetail", back_populates="estimation", cascade="all, delete-orphan")

class EstimationQuotationDetail(Base):
    __tablename__ = "estimation_quotation_details"

    id = Column(Integer, primary_key=True, index=True)
    estimation_id = Column(Integer, ForeignKey("estimations.id", ondelete="CASCADE"))
    item = Column(String(255), nullable=True)
    description = Column(String(255), nullable=True)
    qty = Column(Float, default=1.0)
    rate = Column(Float, default=0.0)
    amount = Column(Float, default=0.0)

    estimation = relationship("Estimation", back_populates="quotation_details")
class EstimationBasedOn(Base):
    __tablename__ = "estimation_based_ons"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True, nullable=False)

# ── REPORT DOCTYPE MODELS ──────────────────────────────────────

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_name = Column(String, nullable=False, index=True)
    report_type = Column(String, default="Report Builder")
    ref_doctype = Column(String, nullable=False, index=True)
    reference_report = Column(String, nullable=True)
    is_standard = Column(String, default="No")
    module = Column(String, nullable=True)
    add_total_row = Column(Boolean, default=False)
    disabled = Column(Boolean, default=False)
    prepared_report = Column(Boolean, default=True)
    add_translate_data = Column(Boolean, default=False)
    timeout = Column(Integer, default=1500)
    assigned_to = Column(String, nullable=True)
    tags = Column(String, nullable=True)
    doc_status = Column(String, default="Draft")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    roles = relationship("ReportRole", back_populates="report", cascade="all, delete-orphan")
    filters = relationship("ReportFilter", back_populates="report", cascade="all, delete-orphan")
    columns = relationship("ReportColumn", back_populates="report", cascade="all, delete-orphan")


class ReportRole(Base):
    __tablename__ = "report_roles"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id", ondelete="CASCADE"), index=True)
    role = Column(String, nullable=False)

    report = relationship("Report", back_populates="roles")


class ReportFilter(Base):
    __tablename__ = "report_filters"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id", ondelete="CASCADE"), index=True)
    label = Column(String, nullable=False)
    fieldname = Column(String, nullable=False)
    fieldtype = Column(String, nullable=False)
    options = Column(String, nullable=True)
    mandatory = Column(Boolean, default=False)
    idx = Column(Integer, default=0)

    report = relationship("Report", back_populates="filters")


class ReportColumn(Base):
    __tablename__ = "report_columns"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id", ondelete="CASCADE"), index=True)
    label = Column(String, nullable=False)
    fieldname = Column(String, nullable=False)
    fieldtype = Column(String, nullable=False)
    width = Column(String, nullable=True)
    idx = Column(Integer, default=0)

    report = relationship("Report", back_populates="columns")


# Dashboard Models
class NumberCard(Base):
    __tablename__ = "number_cards"
    id = Column(Integer, primary_key=True, index=True)
    isStandard = Column(Boolean, default=False)
    label = Column(String, index=True)
    type = Column(String)
    function = Column(String)
    aggregateFunctionBasedOn = Column(String, nullable=True)
    basedOn = Column(String, nullable=True)
    documentType = Column(String)
    isPublic = Column(Boolean, default=False)
    currency = Column(String)
    showFullNumber = Column(Boolean, default=False)
    showPercentageStats = Column(Boolean, default=True)
    statsTimeInterval = Column(String)
    color = Column(String)
    backgroundColor = Column(String)
    reportName = Column(String, nullable=True)
    field = Column(String, nullable=True)

class DashboardChart(Base):
    __tablename__ = "dashboard_charts"
    id = Column(Integer, primary_key=True, index=True)
    isStandard = Column(Boolean, default=False)
    isPublic = Column(Boolean, default=False)
    chartName = Column(String, index=True)
    timespan = Column(String)
    chartType = Column(String)
    timeInterval = Column(String)
    documentType = Column(String)
    isTimeSeries = Column(Boolean, default=True)
    timeSeriesBasedOn = Column(String)
    type = Column(String)
    showValuesOverChart = Column(Boolean, default=False)
    color = Column(String)
    valueBasedOn = Column(String)
    groupByType = Column(String)
    groupByBasedOn = Column(String)
    numberOfGroups = Column(Integer)
    chartSource = Column(String)
    reportName = Column(String)
    customOptions = Column(Text)

class CustomDashboard(Base):
    __tablename__ = "custom_dashboards"
    id = Column(Integer, primary_key=True, index=True)
    dashboardName = Column(String, index=True)
    isDefault = Column(Boolean, default=False)
    isStandard = Column(Boolean, default=False)
    charts = Column(JSON, default=list)
    cards = Column(JSON, default=list)

class EmailAccount(Base):
    __tablename__ = "email_accounts"
    id = Column(Integer, primary_key=True, index=True)
    email_address = Column(String, unique=True, index=True)
    domain = Column(String)
    company = Column(String)
    service = Column(String)
    email_account_name = Column(String)
    method = Column(String)
    password = Column(String)
    awaiting_password = Column(Boolean, default=False)
    use_different_email_id = Column(Boolean, default=False)
    alternative_email_id = Column(String, nullable=True)
    use_ascii_encoding = Column(Boolean, default=False)
    
    # Incoming Settings
    enable_incoming = Column(Boolean, default=False)
    default_incoming = Column(Boolean, default=False)
    use_imap = Column(Boolean, default=True)
    incoming_use_ssl = Column(Boolean, default=False)
    use_starttls = Column(Boolean, default=False)
    email_sync_option = Column(String, default="UNSEEN")
    initial_sync_count = Column(String, default="250")
    incoming_server = Column(String, nullable=True)
    incoming_port = Column(String, nullable=True)
    attachment_limit = Column(String, nullable=True)
    imap_folder = Column(JSON, default=list)

    create_contacts_from_incoming = Column(Boolean, default=False)
    enable_automatic_linking = Column(Boolean, default=False)
    notify_if_unreplied = Column(Boolean, default=False)
    
    # Outgoing Settings
    enable_outgoing = Column(Boolean, default=False)
    use_tls = Column(Boolean, default=False)
    use_ssl = Column(Boolean, default=False)
    outgoing_server = Column(String, nullable=True)
    outgoing_port = Column(String, nullable=True)
    default_outgoing = Column(Boolean, default=False)
    always_use_sender_address = Column(Boolean, default=False)
    always_use_sender_name = Column(Boolean, default=False)

    send_unsubscribe_message = Column(Boolean, default=False)
    track_email_status = Column(Boolean, default=False)
    disable_smtp_server_auth = Column(Boolean, default=False)
    always_bcc_address = Column(String)
    
    # Signatures & Replies
    add_signature = Column(Boolean, default=False)
    signature = Column(Text)
    enable_auto_reply = Column(Boolean, default=False)
    auto_reply = Column(Text)
    footer = Column(Text)


class EmailDomain(Base):
    __tablename__ = "email_domains"
    id = Column(String, primary_key=True, index=True) # We will use domain_name as id to match frontend
    domain_name = Column(String, unique=True, index=True)
    incoming_server = Column(String)
    incoming_port = Column(String)
    use_imap = Column(Boolean, default=False)
    attachment_limit = Column(String)
    incoming_use_ssl = Column(Boolean, default=False)
    use_starttls = Column(Boolean, default=False)
    outgoing_server = Column(String)
    outgoing_port = Column(String)
    use_tls = Column(Boolean, default=False)
    outgoing_use_ssl = Column(Boolean, default=False)
    append_emails_to_sent_folder = Column(Boolean, default=False)


class DataImportDB(Base):
    __tablename__ = "data_imports"

    id = Column(Integer, primary_key=True, index=True)
    document_type = Column(String)
    import_type = Column(String)
    dont_send_emails = Column(Boolean, default=True)
    google_sheets_url = Column(String, nullable=True)
    file_path = Column(String, nullable=True)
    original_filename = Column(String, nullable=True)
    status = Column(String, default="Pending")
    time_taken = Column(String, nullable=True)
    field_mapping = Column(JSON, nullable=True)
    excel_headers = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=func.now())
    company_id = Column(String, ForeignKey("companies.id"), nullable=True)




class UserSectionPermission(Base):
    __tablename__ = "user_section_permissions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctype = Column(String, index=True, nullable=False)
    section = Column(String, nullable=False)
    can_view = Column(Boolean, default=True)
    can_edit = Column(Boolean, default=True)

    __table_args__ = (
        UniqueConstraint("user_id", "doctype", "section", name="_user_doctype_section_uc"),
    )

class UserFieldPermission(Base):
    __tablename__ = "user_field_permissions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctype = Column(String, index=True, nullable=False)
    field_name = Column(String, nullable=False)
    is_hidden = Column(Boolean, default=False)

    __table_args__ = (
        UniqueConstraint("user_id", "doctype", "field_name", name="_user_doctype_field_uc"),
    )

class RoleFieldPermission(Base):
    __tablename__ = "role_field_permissions"

    id = Column(Integer, primary_key=True, index=True)
    role_name = Column(String, nullable=False) 
    doctype = Column(String, index=True, nullable=False)
    field_name = Column(String, nullable=False)
    can_view = Column(Boolean, default=True)
    can_edit = Column(Boolean, default=True)

    __table_args__ = (
        UniqueConstraint("role_name", "doctype", "field_name", name="_role_doctype_field_uc"),
    )

class StockEntryType(Base):
    __tablename__ = "stock_entry_types"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, nullable=False)
    purpose = Column(String, nullable=False) # Material Receipt, Material Issue, Material Transfer



class StockEntry(Base):
    __tablename__ = "stock_entries"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    series = Column(String, nullable=True)
    entry_type = Column(String, nullable=False) # Material Receipt, Material Issue, Material Transfer
    posting_date = Column(Date, nullable=False)
    posting_time = Column(String, nullable=True)
    edit_posting_date_and_time = Column(Boolean, default=False)
    company = Column(String, nullable=True)
    status = Column(String, default="Draft") # Draft, Submitted, Cancelled
    update_stock = Column(Boolean, default=False)
    is_opening = Column(Boolean, default=False)
    inspection_required = Column(Boolean, default=False)
    work_order = Column(String, nullable=True)
    purchase_order = Column(String, nullable=True)
    subcontracting_order = Column(String, nullable=True)
    remarks = Column(Text, nullable=True)
    project = Column(String, nullable=True)
    cost_center = Column(String, nullable=True)
    add_to_transit = Column(Boolean, default=False)
    amended_from = Column(String, nullable=True)
    custom_fields = Column(JSON, nullable=True, default={})
    
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    items = relationship("StockEntryItem", back_populates="stock_entry", cascade="all, delete-orphan")

class StockEntryItem(Base):
    __tablename__ = "stock_entry_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    stock_entry_id = Column(String, ForeignKey("stock_entries.id", ondelete="CASCADE"), nullable=False)
    
    item_code = Column(String, nullable=False)
    qty = Column(Numeric(15, 4), default=0.0)
    uom = Column(String, nullable=True)
    source_warehouse_id = Column(String, nullable=True)
    target_warehouse_id = Column(String, nullable=True)
    valuation_rate = Column(Numeric(15, 4), default=0.0)
    amount = Column(Numeric(15, 2), default=0.0)
    cost_center = Column(String, nullable=True)
    batch_no = Column(String(140), nullable=True, index=True)
    serial_no = Column(Text, nullable=True)
    manufacturing_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)

    stock_entry = relationship("StockEntry", back_populates="items")


class WorkOrder(Base):
    __tablename__ = "work_orders"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, nullable=False)
    status = Column(String, default="Draft")
    item_code = Column(String, nullable=True)
    qty = Column(Numeric(15, 4), default=0.0)

class SubcontractingOrder(Base):
    __tablename__ = "subcontracting_orders"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, nullable=False)
    status = Column(String, default="Draft")
    supplier = Column(String, nullable=True)

class StockLedgerEntry(Base):
    __tablename__ = "stock_ledger_entries"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    item_code = Column(String, nullable=False, index=True)
    warehouse = Column(String, nullable=False, index=True)
    posting_date = Column(Date, nullable=False, index=True)
    posting_time = Column(String, nullable=True)
    voucher_type = Column(String, nullable=False, index=True)
    voucher_no = Column(String, nullable=False, index=True)
    
    actual_qty = Column(Numeric(15, 4), default=0.0)
    qty_after_transaction = Column(Numeric(15, 4), default=0.0)
    incoming_rate = Column(Numeric(15, 4), default=0.0)
    stock_value = Column(Numeric(15, 2), default=0.0)
    stock_value_difference = Column(Numeric(15, 2), default=0.0)
    batch_no = Column(String(140), nullable=True, index=True)
    serial_no = Column(Text, nullable=True)
    
    company = Column(String, nullable=True)
    project = Column(String, nullable=True)
    is_cancelled = Column(Boolean, default=False, server_default=text("false"), nullable=False)
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class StockBalance(Base):
    __tablename__ = "stock_balances"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    item_code = Column(String, nullable=False, index=True)
    warehouse = Column(String, nullable=False, index=True)
    actual_qty = Column(Numeric(15, 4), default=0.0)
    company = Column(String, nullable=True)
    last_updated = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())


class SerialNo(Base):
    __tablename__ = "serial_nos"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    serial_no = Column(String(140), nullable=False, index=True)
    item_code = Column(String(140), nullable=False, index=True)
    item_name = Column(String(255), nullable=True)
    warehouse = Column(String(140), nullable=True, index=True)
    status = Column(String(50), default="Active", nullable=False, index=True)  # Active, Delivered, Expired, Inactive
    batch_no = Column(String(140), nullable=True, index=True)
    company = Column(String(255), nullable=True, index=True)

    # Document references for traceability
    purchase_document_type = Column(String(100), nullable=True)
    purchase_document_no = Column(String(100), nullable=True)
    delivery_document_type = Column(String(100), nullable=True)
    delivery_document_no = Column(String(100), nullable=True)

    # Warranty and additional info
    warranty_expiry_date = Column(Date, nullable=True)
    description = Column(Text, nullable=True)

    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint("serial_no", "item_code", "company", name="uq_serial_no_item_company"),
    )


class Batch(Base):
    __tablename__ = "batches"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    batch_id = Column(String(140), nullable=False, index=True)
    item_code = Column(String(140), nullable=False, index=True)
    item_name = Column(String(255), nullable=True)
    manufacturing_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True, index=True)
    disabled = Column(Boolean, default=False, nullable=False)
    company = Column(String(255), nullable=True, index=True)
    supplier = Column(String(255), nullable=True)
    supplier_batch_no = Column(String(140), nullable=True)
    stock_uom = Column(String(100), nullable=True)
    use_batchwise_valuation = Column(Boolean, default=False, nullable=False)
    reference_doctype = Column(String(100), nullable=True)
    reference_name = Column(String(140), nullable=True)
    produced_qty = Column(Numeric(15, 4), default=0.0, nullable=True)
    description = Column(Text, nullable=True)

    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint("batch_id", "item_code", "company", name="uq_batch_id_item_company"),
    )


class BatchBalance(Base):
    __tablename__ = "batch_balances"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    batch_id = Column(String(140), nullable=False, index=True)
    item_code = Column(String(140), nullable=False, index=True)
    warehouse = Column(String(140), nullable=False, index=True)
    actual_qty = Column(Numeric(15, 4), default=0.0, nullable=False)
    company = Column(String(255), nullable=True, index=True)
    last_updated = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    __table_args__ = (
        UniqueConstraint("batch_id", "item_code", "warehouse", name="uq_batch_balance_item_wh"),
    )



class Integration(Base):
    __tablename__ = "integrations"
    __table_args__ = {"schema": "public"}

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(String, ForeignKey("companies.id", ondelete="CASCADE"), nullable=True, index=True)
    integration_name = Column(String(255), nullable=False, default="ERP Integration")
    base_url = Column(String(255), nullable=True)
    api_key = Column(String(255), nullable=True)
    api_secret = Column(String(255), nullable=True)
    webhook_secret = Column(String(255), nullable=True, unique=True, index=True)
    sync_direction = Column(String(50), default="2_way")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class IntegrationAuditLog(Base):
    __tablename__ = "integration_audit_logs"
    __table_args__ = {"schema": "public"}

    id = Column(BigInteger().with_variant(Integer, "sqlite"), primary_key=True, index=True)
    company_id = Column(String, nullable=True, index=True)
    integration_id = Column(Integer, ForeignKey("public.integrations.id", ondelete="SET NULL"), nullable=True)
    direction = Column(String(20), nullable=False)  # INBOUND, OUTBOUND
    entity_type = Column(String(50), default="Lead")
    erp_entity_id = Column(String(255), nullable=True)
    crm_entity_id = Column(String(255), nullable=True)
    status = Column(String(50), nullable=False)  # SUCCESS, FAILED, SKIPPED
    http_status_code = Column(Integer, nullable=True)
    error_message = Column(Text, nullable=True)
    payload_summary = Column(Text, nullable=True)
    ip_address = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)


class MaterialRequest(Base):
    __tablename__ = "material_requests"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    series = Column(String)
    transaction_date = Column(Date)
    purpose = Column(String)
    required_by = Column(Date)
    price_list = Column(String)
    status = Column(String, default="Draft")
    company = Column(String)
    terms = Column(String)
    terms_and_conditions_content = Column(Text)
    amended_from = Column(String, nullable=True)
    doc_status = Column(String, default="Draft")
    custom_fields = Column(JSON, nullable=True, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    items = relationship("MaterialRequestItem", back_populates="material_request", cascade="all, delete")

class MaterialRequestItem(Base):
    __tablename__ = "material_request_items"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    material_request_id = Column(String, ForeignKey("material_requests.id", ondelete="CASCADE"), nullable=False)
    item_code = Column(String, nullable=False)
    required_by = Column(Date, nullable=True)
    quantity = Column(Numeric(15, 4), default=1.0)
    source_warehouse = Column(String, nullable=True)
    target_warehouse = Column(String, nullable=True)
    customer = Column(String, nullable=True)
    uom = Column(String, nullable=True)
    row_idx = Column(Integer, default=0)
    material_request = relationship("MaterialRequest", back_populates="items")

class StockReconciliation(Base):
    __tablename__ = "stock_reconciliations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    series = Column(String, nullable=True)
    posting_date = Column(Date, nullable=False)
    posting_time = Column(String, nullable=True)
    edit_posting_date_and_time = Column(Boolean, default=False)
    company = Column(String, nullable=True)
    purpose = Column(String, nullable=False)
    default_warehouse = Column(String, nullable=True)
    difference_account = Column(String, nullable=True)
    cost_center = Column(String, nullable=True)
    project = Column(String, nullable=True)
    status = Column(String, default="Draft") # Draft, Submitted, Cancelled
    amended_from = Column(String, nullable=True)
    custom_fields = Column(JSON, nullable=True, default={})
    
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    items = relationship("StockReconciliationItem", back_populates="stock_reconciliation", cascade="all, delete-orphan")


class StockReconciliationItem(Base):
    __tablename__ = "stock_reconciliation_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    stock_reconciliation_id = Column(String, ForeignKey("stock_reconciliations.id", ondelete="CASCADE"), nullable=False)
    
    item_code = Column(String, nullable=False)
    warehouse = Column(String, nullable=False)
    system_qty = Column(Numeric(15, 4), default=0.0)
    actual_qty = Column(Numeric(15, 4), default=0.0)
    difference_qty = Column(Numeric(15, 4), default=0.0)
    valuation_rate = Column(Numeric(15, 4), default=0.0)
    amount = Column(Numeric(15, 2), default=0.0)
    uom = Column(String, nullable=True)
    batch_no = Column(String(140), nullable=True, index=True)
    serial_no = Column(Text, nullable=True)

    stock_reconciliation = relationship("StockReconciliation", back_populates="items")


class Notification(Base):
    __tablename__ = 'notifications'
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_email = Column(String, nullable=False, index=True)
    message = Column(String, nullable=False)
    link = Column(String, nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class CouponCode(Base):
    __tablename__ = "coupon_codes"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    coupon_name = Column(String, nullable=False)
    coupon_code = Column(String, unique=True, index=True, nullable=False)
    coupon_type = Column(String, nullable=False)
    discount_type = Column(String, nullable=False)
    discount_value = Column(Numeric(15, 2), nullable=False)
    min_order_amount = Column(Numeric(15, 2), default=0.0)
    max_discount_amount = Column(Numeric(15, 2), nullable=True)
    valid_from = Column(Date, nullable=True)
    valid_upto = Column(Date, nullable=True)
    maximum_use = Column(Integer, default=0)
    used_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class Role(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    role_name = Column(String(100), unique=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        CheckConstraint("LENGTH(TRIM(role_name)) > 0", name="chk_roles_role_name_not_empty"),
    )


# ==============================================================
# PICK LIST MODULE
# ==============================================================

class PickList(Base):
    __tablename__ = "pick_lists"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    naming_series = Column(String, default="STO-PICK-.YYYY.-", nullable=False)
    company = Column(String, nullable=False, index=True)
    purpose = Column(String, nullable=False, index=True)
    warehouse = Column(String, nullable=True)
    work_order = Column(String, nullable=True)
    material_request = Column(String, nullable=True)
    customer = Column(String, nullable=True)
    customer_name = Column(String, nullable=True)
    sales_order = Column(String, nullable=True)

    # Checkbox settings
    consider_rejected_warehouses = Column(Boolean, default=False, nullable=False)
    pick_manually = Column(Boolean, default=False, nullable=False)
    ignore_pricing_rule = Column(Boolean, default=False, nullable=False)
    scan_barcode = Column(String, nullable=True)
    scan_mode = Column(Boolean, default=False, nullable=False)
    prompt_qty = Column(Boolean, default=False, nullable=False)
    group_same_items = Column(Boolean, default=False, nullable=False)

    # Document Lifecycle
    status = Column(String, default="Draft", nullable=False, index=True)  # Draft, Submitted, Cancelled
    docstatus = Column(Integer, default=0, nullable=False)  # 0=Draft, 1=Submitted, 2=Cancelled
    amended_from = Column(String, nullable=True)

    # Audit fields
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Parent-child relationship
    items = relationship(
        "PickListItem",
        back_populates="pick_list",
        cascade="all, delete-orphan",
        order_by="PickListItem.row_number"
    )

    @property
    def series(self):
        return self.naming_series

    @series.setter
    def series(self, value):
        self.naming_series = value

    @property
    def doc_status(self):
        return self.status

    @doc_status.setter
    def doc_status(self, value):
        self.status = value


class PickListItem(Base):
    __tablename__ = "pick_list_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    pick_list_id = Column(
        String,
        ForeignKey("pick_lists.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    row_number = Column(Integer, default=1, nullable=False)
    item_code = Column(String, nullable=False, index=True)
    warehouse = Column(String, nullable=True)
    qty = Column(Numeric(15, 4), nullable=False)
    stock_uom = Column(String, nullable=True)
    qty_in_stock_uom = Column(Numeric(15, 4), nullable=True)
    picked_qty_in_stock_uom = Column(Numeric(15, 4), default=0.0, nullable=False)
    sales_order = Column(String, nullable=True)
    sales_order_item = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    pick_list = relationship("PickList", back_populates="items")

    @property
    def row_idx(self):
        return self.row_number

    @row_idx.setter
    def row_idx(self, value):
        self.row_number = value



class StockSettings(Base):
    __tablename__ = "stock_settings"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    item_naming_by = Column(String, default="item_code")
    default_warehouse = Column(String, nullable=True)
    default_item_group = Column(String, nullable=True)
    default_valuation_method = Column(String, default="FIFO")
    sample_retention_warehouse = Column(String, nullable=True)
    auto_insert_price_list_rate_if_missing = Column(Boolean, default=False)
    update_existing_price_list_rate = Column(Boolean, default=False)
    update_price_list_based_on = Column(String, default="Price List Rate")
    default_stock_uom = Column(String, default="Nos")
    allow_edit_stock_uom_qty_for_sales = Column(Boolean, default=False)
    allow_edit_stock_uom_qty_for_purchase = Column(Boolean, default=False)
    allow_edit_stock_uom_qty_for_stock_entry = Column(Boolean, default=False)
    allow_uom_with_conversion_rate_defined = Column(Boolean, default=True)
    allow_negative_stock = Column(Boolean, default=False)
    over_delivery_receipt_allowance = Column(Numeric, default=0)
    over_transfer_allowance = Column(Numeric, default=0)
    over_picking_allowance = Column(Numeric, default=0)
    role_allowed_to_over_deliver_receive = Column(String, nullable=True)
    show_barcode_field = Column(Boolean, default=True)
    clean_html_description_in_transactions = Column(Boolean, default=True)
    allow_internal_transfer_at_user_defined_rate = Column(Boolean, default=False)
    validate_material_transfer_warehouses = Column(Boolean, default=True)
    enable_serial_batch = Column(Boolean, default=True)
    pick_serial_batch_based_on = Column(String, default="FIFO")
    allow_existing_serial_no = Column(Boolean, default=True)
    use_serial_batch_fields = Column(Boolean, default=False)
    do_not_update_serial_batch_on_auto_bundle = Column(Boolean, default=False)
    set_serial_batch_bundle_naming_based_on_naming_series = Column(Boolean, default=False)
    have_default_naming_series_for_batch_id = Column(Boolean, default=False)
    use_inline_serial_batch_editor = Column(Boolean, default=True)
    disable_serial_batch_selector = Column(Boolean, default=False)
    allow_negative_stock_for_batch = Column(Boolean, default=False)
    do_not_use_batch_wise_valuation = Column(Boolean, default=False)
    auto_create_batch = Column(Boolean, default=False)
    batch_naming_series_prefix = Column(String, default="BATCH-")
    auto_create_serial_batch_bundle_for_outward = Column(Boolean, default=True)
    auto_reserve_serial_batch = Column(Boolean, default=False)
    auto_map_raw_materials_to_finished_goods = Column(Boolean, default=False)
    enable_stock_reservation = Column(Boolean, default=False)
    auto_reserve_stock = Column(Boolean, default=False)
    allow_partial_reservation = Column(Boolean, default=False)
    auto_reserve_stock_on_purchase = Column(Boolean, default=False)
    stock_reservation_validity_based_on = Column(String, default="Days")
    stock_reservation_validity_duration = Column(Integer, default=7)
    allow_quality_inspection_after_purchase_delivery = Column(Boolean, default=False)
    quality_inspection_rejected_action = Column(String, default="Stop")
    quality_inspection_not_submitted_action = Column(String, default="Stop")
    auto_create_material_request_on_reorder = Column(Boolean, default=False)
    notify_on_automatic_material_request = Column(Boolean, default=False)
    allow_material_transfer_from_delivery_note_to_sales_invoice = Column(Boolean, default=False)
    allow_material_transfer_from_purchase_receipt_to_purchase_invoice = Column("allow_material_transfer_from_purchase_receipt_to_purchase_invoi", Boolean, default=False)
    stock_frozen_upto = Column(Date, nullable=True)
    freeze_stock_older_than_days = Column(Integer, nullable=True)
    role_allowed_to_edit_frozen_stock = Column(String, nullable=True)
    role_allowed_to_create_edit_backdated_transactions = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=func.now())
    updated_at = Column(DateTime(timezone=True), default=func.now(), onupdate=func.now())



class LandedCostVoucher(Base):
    __tablename__ = "landed_cost_vouchers"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    series = Column(String, nullable=True)
    company = Column(String, nullable=True)
    posting_date = Column(Date, nullable=False)
    distribute_charges_based_on = Column(String, nullable=False) # "Qty" or "Amount"
    total_taxes_and_charges = Column(Numeric(15, 2), default=0.0)
    status = Column(String, default="Draft") # "Draft", "Submitted", "Cancelled"
    remarks = Column(Text, nullable=True)
    
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    purchase_receipts = relationship("LandedCostPurchaseReceipt", back_populates="landed_cost_voucher", cascade="all, delete-orphan")
    taxes_and_charges = relationship("LandedCostTaxesAndCharges", back_populates="landed_cost_voucher", cascade="all, delete-orphan")
    items = relationship("LandedCostItem", back_populates="landed_cost_voucher", cascade="all, delete-orphan")


class LandedCostPurchaseReceipt(Base):
    __tablename__ = "landed_cost_purchase_receipts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    parent_id = Column(String, ForeignKey("landed_cost_vouchers.id", ondelete="CASCADE"), nullable=False)
    receipt_document_type = Column(String, nullable=True)
    receipt_document = Column(String, nullable=False)
    supplier = Column(String, nullable=True)
    grand_total = Column(Numeric(15, 2), nullable=True)

    landed_cost_voucher = relationship("LandedCostVoucher", back_populates="purchase_receipts")


class LandedCostTaxesAndCharges(Base):
    __tablename__ = "landed_cost_taxes_and_charges"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    parent_id = Column(String, ForeignKey("landed_cost_vouchers.id", ondelete="CASCADE"), nullable=False)
    description = Column(String, nullable=True)
    amount = Column(Numeric(15, 2), nullable=False)

    landed_cost_voucher = relationship("LandedCostVoucher", back_populates="taxes_and_charges")


class LandedCostItem(Base):
    __tablename__ = "landed_cost_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    parent_id = Column(String, ForeignKey("landed_cost_vouchers.id", ondelete="CASCADE"), nullable=False)
    receipt_document = Column(String, nullable=False)
    item_code = Column(String, nullable=False)
    qty = Column(Numeric(15, 4), nullable=False)
    rate = Column(Numeric(15, 4), nullable=False)
    amount = Column(Numeric(15, 2), nullable=False)
    applicable_charges = Column(Numeric(15, 2), nullable=False)
    valuation_rate = Column(Numeric(15, 4), nullable=False)
    landed_cost_voucher = relationship("LandedCostVoucher", back_populates="items")







# ==============================================================
# BILL OF MATERIALS (BOM) MODULE
# ==============================================================

class BOM(Base):
    __tablename__ = "boms"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    naming_series = Column(String, default="BOM-.#####", nullable=False)

    # Production Item
    item = Column(String, ForeignKey("item_master.item_code", ondelete="RESTRICT"), nullable=False, index=True)
    item_name = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    uom = Column(String, nullable=True)
    company = Column(String, nullable=True, index=True)

    # Quantity
    quantity = Column(Numeric(15, 4), default=1.000, nullable=False)

    # Configuration Checkboxes
    is_active = Column(Boolean, default=True, nullable=False)
    is_default = Column(Boolean, default=False, nullable=False)
    allow_alternative_item = Column(Boolean, default=False, nullable=False)
    set_rate_of_sub_assembly_item_based_on_bom = Column(Boolean, default=False, nullable=False)

    # Project reference
    project = Column(String, nullable=True, index=True)

    # Cost Configuration
    rate_of_materials_based_on = Column(String, default="Valuation Rate", nullable=False)
    currency = Column(String, default="INR", nullable=False)

    # Operations Configuration
    with_operations = Column(Boolean, default=False, nullable=False)
    transfer_material_against = Column(String, default="Work Order", nullable=False)
    routing = Column(String, nullable=True)
    fg_based_operating_cost = Column(Boolean, default=False, nullable=False)
    operating_cost_per_bom_quantity = Column(Numeric(15, 4), default=0.0, nullable=False)

    # Scrap & Process Loss
    process_loss_percentage = Column(Numeric(10, 4), default=0.0, nullable=False)

    # Costing totals
    raw_material_cost = Column(Numeric(15, 4), default=0.0, nullable=False)
    operating_cost = Column(Numeric(15, 4), default=0.0, nullable=False)
    scrap_material_cost = Column(Numeric(15, 4), default=0.0, nullable=False)
    total_cost = Column(Numeric(15, 4), default=0.0, nullable=False)

    # More Info — Quality Inspection
    quality_inspection_required = Column(Boolean, default=True, nullable=False)
    quality_inspection_template = Column(String, nullable=True)

    # Website
    show_in_website = Column(Boolean, default=False, nullable=False)
    route = Column(Text, nullable=True)
    website_image = Column(String, nullable=True)
    show_items = Column(Boolean, default=False, nullable=True)
    website_description = Column(Text, nullable=True)

    # Document Lifecycle
    status = Column(String, default="Draft", nullable=False, index=True)  # Draft, Submitted, Cancelled
    docstatus = Column(Integer, default=0, nullable=False)  # 0=Draft, 1=Submitted, 2=Cancelled
    amended_from = Column(String, nullable=True)

    # Audit fields
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Parent-child relationships
    items = relationship(
        "BOMItem",
        back_populates="bom",
        cascade="all, delete-orphan",
        order_by="BOMItem.row_order"
    )
    operations = relationship(
        "BOMOperation",
        back_populates="bom",
        cascade="all, delete-orphan",
        order_by="BOMOperation.row_order"
    )
    scrap_items = relationship(
        "BOMScrapItem",
        back_populates="bom",
        cascade="all, delete-orphan",
        order_by="BOMScrapItem.row_order"
    )

    # Properties for flexibility
    @property
    def series(self):
        return self.naming_series

    @series.setter
    def series(self, value):
        self.naming_series = value

    @property
    def item_code(self):
        return self.item

    @item_code.setter
    def item_code(self, value):
        self.item = value

    @property
    def production_item(self):
        return self.item

    @production_item.setter
    def production_item(self, value):
        self.item = value

    @property
    def raw_materials(self):
        return self.items

    @property
    def doc_status(self):
        return self.status

    @doc_status.setter
    def doc_status(self, value):
        self.status = value


class BOMItem(Base):
    __tablename__ = "bom_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    bom_id = Column(
        String,
        ForeignKey("boms.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    row_order = Column(Integer, default=1, nullable=False)
    item_code = Column(String, nullable=False, index=True)
    item_name = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    quantity = Column(Numeric(15, 4), nullable=False)
    uom = Column(String, nullable=False)
    rate = Column(Numeric(15, 4), default=0.0, nullable=False)
    amount = Column(Numeric(15, 4), default=0.0, nullable=False)
    stock_uom = Column(String, nullable=True)
    conversion_factor = Column(Numeric(15, 4), default=1.0, nullable=False)
    stock_qty = Column(Numeric(15, 4), nullable=True)
    allow_alternative_item = Column(Boolean, default=False, nullable=False)
    bom_no = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    bom = relationship("BOM", back_populates="items")

    @property
    def row_index(self):
        return self.row_order

    @row_index.setter
    def row_index(self, value):
        self.row_order = value

    @property
    def qty(self):
        return self.quantity

    @qty.setter
    def qty(self, value):
        self.quantity = value


class BOMOperation(Base):
    __tablename__ = "bom_operations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    bom_id = Column(
        String,
        ForeignKey("boms.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    row_order = Column(Integer, default=1, nullable=False)
    operation = Column(String, nullable=False)
    workstation_type = Column(String, nullable=True)
    workstation = Column(String, nullable=True)
    operation_time = Column(Numeric(15, 4), nullable=False)  # in minutes
    fixed_time = Column(Boolean, default=False, nullable=False)
    hour_rate = Column(Numeric(15, 4), default=0.0, nullable=False)
    operating_cost = Column(Numeric(15, 4), default=0.0, nullable=False)
    batch_size = Column(Numeric(15, 4), default=1.0, nullable=False)
    description = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    bom = relationship("BOM", back_populates="operations")

    @property
    def row_index(self):
        return self.row_order

    @row_index.setter
    def row_index(self, value):
        self.row_order = value


class BOMScrapItem(Base):
    __tablename__ = "bom_scrap_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    bom_id = Column(
        String,
        ForeignKey("boms.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    row_order = Column(Integer, default=1, nullable=False)
    item_code = Column(String, nullable=False, index=True)
    item_name = Column(String, nullable=True)
    quantity = Column(Numeric(15, 4), nullable=False)
    uom = Column(String, nullable=True)
    rate = Column(Numeric(15, 4), default=0.0, nullable=False)
    amount = Column(Numeric(15, 4), default=0.0, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    bom = relationship("BOM", back_populates="scrap_items")

    @property
    def row_index(self):
        return self.row_order

    @row_index.setter
    def row_index(self, value):
        self.row_order = value

    @property
    def qty(self):
        return self.quantity

    @qty.setter
    def qty(self, value):
        self.quantity = value


# ==============================================================================
# UNIVERSAL NOTIFICATIONS & REMINDERS MODULE
# ==============================================================================

class UniversalNotificationReminder(Base):
    __tablename__ = "universal_notifications_reminders"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_email = Column(String, nullable=False, index=True)
    created_by_email = Column(String, nullable=True)

    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    type = Column(String, default="info")  # 'info', 'success', 'warning', 'error'
    priority = Column(String, default="medium")  # 'low', 'medium', 'high', 'urgent'
    status = Column(String, default="unread", index=True)  # 'unread', 'read', 'archived'

    # Unified Reminder Extensions
    is_reminder = Column(Boolean, default=False, index=True)
    reminder_at = Column(DateTime(timezone=True), nullable=True, index=True)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    snooze_until = Column(DateTime(timezone=True), nullable=True)
    snooze_count = Column(Integer, default=0)
    repeat_interval = Column(String, default="none")  # 'none', 'daily', 'weekly', 'monthly'
    triggered_at = Column(DateTime(timezone=True), nullable=True)

    # CRM DocType Association
    doctype = Column(String, nullable=True, index=True)
    record_id = Column(String, nullable=True)
    record_title = Column(String, nullable=True)
    link = Column(String, nullable=True)
    meta_data = Column("meta_data", JSON, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class UniversalNotificationPreference(Base):
    __tablename__ = "universal_notification_preferences"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_email = Column(String, unique=True, nullable=False, index=True)

    popup_position = Column(String, default="top-right")  # 'top-right','top-left','bottom-right','bottom-left','top-center','bottom-center'
    popup_duration = Column(Integer, default=6)  # seconds (0 for stay until dismissed)
    auto_dismiss = Column(Boolean, default=True)
    sound_enabled = Column(Boolean, default=True)
    desktop_notifications_enabled = Column(Boolean, default=False)

    notify_on_assignment = Column(Boolean, default=True)
    notify_on_status_change = Column(Boolean, default=True)
    notify_on_mentions = Column(Boolean, default=True)
    email_digest_enabled = Column(Boolean, default=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())



# ==============================================================================
# SHIPPING RULE MODULE MODELS
# ==============================================================================

class ShippingRule(Base):
    __tablename__ = "shipping_rules"
    __table_args__ = (
        UniqueConstraint("shipping_rule_label", "company_id", name="uq_shipping_rule_label_company"),
    )

    # Primary Key
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))

    # Basic Information
    shipping_rule_label = Column(String(255), nullable=False, index=True)
    shipping_rule_type = Column(String(50), nullable=False, default="Selling")  # Selling, Buying
    disabled = Column(Boolean, default=False, nullable=False)

    # Accounting
    company_id = Column(String, ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False, index=True)
    shipping_account_id = Column(String, ForeignKey("accounts.id", ondelete="RESTRICT"), nullable=False, index=True)

    # Accounting Dimensions
    cost_center_id = Column(Integer, ForeignKey("cost_centers_new.id", ondelete="RESTRICT"), nullable=False, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="SET NULL"), nullable=True, index=True)

    # Shipping Calculation
    calculate_based_on = Column(String(50), nullable=False, default="Fixed")  # Fixed, Net Total, Net Weight
    shipping_amount = Column(Numeric(15, 4), default=0.0, nullable=False)

    # Audit fields
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    company = relationship("Company", foreign_keys=[company_id])
    shipping_account = relationship("Account", foreign_keys=[shipping_account_id])
    cost_center = relationship("CostCenter", foreign_keys=[cost_center_id])
    project = relationship("DBProject", foreign_keys=[project_id])

    conditions = relationship(
        "ShippingRuleCondition",
        back_populates="shipping_rule",
        cascade="all, delete-orphan",
        order_by="ShippingRuleCondition.row_order"
    )
    countries = relationship(
        "ShippingRuleCountry",
        back_populates="shipping_rule",
        cascade="all, delete-orphan",
        order_by="ShippingRuleCountry.row_order"
    )

    @property
    def valid_for_countries(self):
        return self.countries

    @property
    def shipping_rule_conditions(self):
        return self.conditions


class ShippingRuleCondition(Base):
    __tablename__ = "shipping_rule_conditions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    shipping_rule_id = Column(
        String,
        ForeignKey("shipping_rules.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    from_value = Column(Numeric(15, 4), nullable=False, default=0.0)
    to_value = Column(Numeric(15, 4), nullable=True)
    shipping_amount = Column(Numeric(15, 4), nullable=False, default=0.0)
    row_order = Column(Integer, default=1, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    shipping_rule = relationship("ShippingRule", back_populates="conditions")


class ShippingRuleCountry(Base):
    __tablename__ = "shipping_rule_countries"
    __table_args__ = (
        UniqueConstraint("shipping_rule_id", "country_id", name="uq_shipping_rule_country_id"),
    )

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    shipping_rule_id = Column(
        String,
        ForeignKey("shipping_rules.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    country_id = Column(
        Integer,
        ForeignKey("public.country_master.id", ondelete="CASCADE"),
        nullable=True,
        index=True
    )
    country_name = Column(String(100), nullable=True)
    row_order = Column(Integer, default=1, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    shipping_rule = relationship("ShippingRule", back_populates="countries")
    country = relationship("CountryMaster", foreign_keys=[country_id])





# ==============================================================================
# INCOTERM MODULE MODELS
# ==============================================================================

class Incoterm(Base):
    __tablename__ = "incoterms"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    code = Column(String, unique=True, index=True, nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# ==============================================================================
# PDC (POST-DATED CHEQUE) MANAGEMENT MODELS
# ==============================================================================

class PDCEntry(Base):
    __tablename__ = "pdc_entries"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    pdc_number = Column(String(100), unique=True, index=True, nullable=False)
    pdc_type = Column(String(20), nullable=False, default="Received")  # Received | Issued
    company = Column(String(255), nullable=True)
    posting_date = Column(Date, nullable=False)
    cheque_date = Column(Date, nullable=False, index=True)
    status = Column(String(30), nullable=False, default="Draft", index=True)
    currency = Column(String(20), nullable=True, default="AED")

    # Party & Reference
    party_type = Column(String(30), nullable=False, default="Customer")  # Customer | Supplier
    party = Column(String(255), nullable=False)
    party_name = Column(String(255), nullable=True)
    reference_doctype = Column(String(60), nullable=True)  # Sales Invoice | Purchase Invoice
    reference_name = Column(String(120), nullable=True)

    # Cheque Details
    cheque_number = Column(String(120), nullable=False, index=True)
    bank_name = Column(String(255), nullable=True)
    bank_account = Column(String(255), nullable=True)
    cheque_amount = Column(Float, nullable=False, default=0.0)
    attachment = Column(Text, nullable=True)
    remarks = Column(Text, nullable=True)

    # Accounting
    pdc_account = Column(String(255), nullable=True)
    bank_ledger_account = Column(String(255), nullable=True)
    party_account = Column(String(255), nullable=True)
    journal_entry_id = Column(Integer, nullable=True)
    journal_entry_no = Column(String(120), nullable=True)
    clearance_journal_entry_id = Column(Integer, nullable=True)
    clearance_journal_entry_no = Column(String(120), nullable=True)
    reversal_journal_entry_id = Column(Integer, nullable=True)
    reversal_journal_entry_no = Column(String(120), nullable=True)
    accounting_status = Column(String(30), nullable=False, default="Pending")  # Pending | Posted | Cleared | Reversed
    payment_reference = Column(String(120), nullable=True)

    # Bounce / Cancel / Audit
    bounce_date = Column(Date, nullable=True)
    bounce_reason = Column(Text, nullable=True)
    cancel_reason = Column(Text, nullable=True)
    approved_by = Column(String(255), nullable=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)
    created_by = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# ==============================================================================
# [BRAND_DOCTYPE_EDIT] BRAND & BRAND DEFAULT MODELS
# ==============================================================================

class Brand(Base):
    __tablename__ = "brands"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    brand_name = Column(String(255), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    company_id = Column(String(100), nullable=True, index=True)
    user_id = Column(String(255), nullable=True)
    custom_fields = Column(JSON, default={})
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    brand_defaults = relationship(
        "BrandDefault",
        back_populates="brand",
        cascade="all, delete-orphan",
        order_by="BrandDefault.idx",
    )


class BrandDefault(Base):
    __tablename__ = "brand_defaults"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    brand_id = Column(Integer, ForeignKey("brands.id", ondelete="CASCADE"), nullable=False, index=True)
    idx = Column(Integer, nullable=False, default=1)

    company = Column(String(255), nullable=False)
    default_warehouse = Column(String(255), nullable=True)
    default_price_list = Column(String(255), nullable=True)
    default_discount_account = Column(String(255), nullable=True)
    default_inventory_account = Column(String(255), nullable=True)
    inventory_account_currency = Column(String(50), nullable=True)

    # Purchase Defaults
    buying_cost_center = Column(String(255), nullable=True)
    expense_account = Column(String(255), nullable=True)
    purchase_expense_account = Column(String(255), nullable=True)
    default_supplier = Column(String(255), nullable=True)
    default_provisional_account = Column(String(255), nullable=True)
    purchase_expense_contra_account = Column(String(255), nullable=True)

    # Sales Defaults
    selling_cost_center = Column(String(255), nullable=True)
    income_account = Column(String(255), nullable=True)

    # Cost of Goods Sold
    default_cogs_account = Column(String(255), nullable=True)

    custom_fields = Column(JSON, default={})

    brand = relationship("Brand", back_populates="brand_defaults")


class FileRecord(Base):
    __tablename__ = "files"

    id = Column(Integer, primary_key=True, index=True)
    file_name = Column(String(255), nullable=False)
    file_url = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=True)
    mime_type = Column(String(100), nullable=True)
    attached_to_doctype = Column(String(100), nullable=True)
    attached_to_name = Column(String(255), nullable=True)
    created_by = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

