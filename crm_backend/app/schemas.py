from enum import Enum
from pydantic import field_validator
from pydantic import model_validator
from pydantic import Field
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any, Union, Dict, Literal
import datetime as dt
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict 
from typing import Optional
from datetime import date

from pydantic import BaseModel
from typing import List, Optional


# USER MNAGEMENT

class GCalStatusResponse(BaseModel):
    is_connected: bool
    gcal_email: Optional[str] = None

class GCalConnectRequest(BaseModel):
    code: str
    redirect_uri: Optional[str] = "postmessage"

class GCalEventCreateRequest(BaseModel):
    summary: str
    description: Optional[str] = None
    category: Optional[str] = "Event"
    start_time: str
    end_time: str
    timezone: Optional[str] = "Asia/Kolkata"

from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List
from datetime import date

class UserCreate(BaseModel):
    model_config = ConfigDict(extra='allow')
    email: EmailStr
    password: str
    firstName: str
    lastName: Optional[str] = None
    middleName: Optional[str] = None
    language: Optional[str] = "English"
    timezone: Optional[str] = "Asia/Kolkata"
    gender: Optional[str] = None
    phone: Optional[str] = None
    mobile: str
    birthDate: Optional[date] = None
    location: Optional[str] = None
    country: Optional[str] = None
    temp_password: Optional[str] = None
    role: Optional[str] = None
    roles: Optional[List[str]] = None
    designation: Optional[str] = "Employee"
    employee_type: str
    
    company_id: Optional[str] = None
    assigned_to: Optional[str] = None

class UserUpdate(BaseModel):
    model_config = ConfigDict(extra='allow')
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    middleName: Optional[str] = None
    email: Optional[EmailStr] = None
    mobile: Optional[str] = None
    location: Optional[str] = None
    country: Optional[str] = None
    designation: Optional[str] = None
    role: Optional[str] = None
    roles: Optional[List[str]] = None  
    employee_type: Optional[str] = None
    gender: Optional[str] = None
    birth_date: Optional[str] = None
    assigned_to: Optional[str] = None
    language: Optional[str] = None
    timezone: Optional[str] = None
    app_password: Optional[str] = None
    company_id: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: Optional[str] = None
    role: str
    company_id: Optional[str] = None
    company: Optional["CompanyResponse"] = None 
    model_config = ConfigDict(from_attributes=True)
    designation: Optional[str]
    position: Optional[str]
    assigned_to: Optional[str] = None

class LeadBase(BaseModel):
    # Main Information
    series: Optional[str] = "CRM-LEAD-.YYYY.-"
    salutation: Optional[str] = None
    first_name: str
    middle_name: Optional[str] = None
    last_name: Optional[str] = None
    full_name: Optional[str] = None
    gender: Optional[str] = None
    status: Optional[str] = "Lead"
    job_title: Optional[str] = None
    lead_owner: Optional[str] = None
    assigned_to: Optional[str] = None
    lead_type: Optional[str] = None
    request_type: Optional[str] = None
    source: Optional[str] = None
    lead_category: Optional[str] = None
    disposition: Optional[str] = None
    date: Optional[dt.date] = None
    next_follow_up: Optional[dt.date] = None
    estimated_value: Optional[float] = None
    
    # ERP Tracking
    erp_lead_id: Optional[str] = None
    is_from_erp: Optional[bool] = False


    # Contact Information
    email: Optional[EmailStr] = None
    mobile_no: Optional[str] = None
    phone: Optional[str] = None
    phone_ext: Optional[str] = None
    whatsapp: Optional[str] = None
    website: Optional[str] = None
    primary_contact: Optional[str] = None
    image: Optional[str] = None
    country_code: Optional[str] = None
    whatsapp_code: Optional[str] = None
    primary_contact_code: Optional[str] = None
    primary_contact_number: Optional[str] = None

    # Organization
    organization_name: Optional[str] = None
    annual_revenue: Optional[str] = None
    territory: Optional[str] = None
    no_of_employees: Optional[str] = None
    industry: Optional[str] = None
    fax: Optional[str] = None
    market_segment: Optional[str] = None
    currency: Optional[str] = None

    # Address
    city: Optional[str] = None
    state_province: Optional[str] = None
    country: Optional[str] = "India"
    address_line_1: Optional[str] = None
    address_line_2: Optional[str] = None
    landmark: Optional[str] = None
    postal_code: Optional[str] = None
    address_type: Optional[str] = "Office"
    
    # Qualification
    qualification_status: Optional[str] = "Unqualified"
    qualified_by: Optional[str] = None
    qualified_on: Optional[dt.date] = None

    # Additional Information
    campaign_name: Optional[str] = None
    print_language: Optional[str] = "English"
    company: Optional[str] = None
    disabled: Optional[bool] = False
    unsubscribed: Optional[bool] = False
    blog_subscriber: Optional[bool] = False
    custom_fields: Optional[dict] = {}
    sales_stage: Optional[str] = None
    probability: Optional[int] = 0

class LeadCreate(LeadBase):
    pass


class LeadResponse(LeadBase):
    id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class LeadStatusUpdate(BaseModel):  
    status: str

class LeadTagCreate(BaseModel):
    tag_name: str
    color: Optional[str] = "#099268"

class LeadTagResponse(BaseModel):
    id: int
    lead_id: str
    tag_name: str
    color: Optional[str] = None
    created_by: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class SendEmailRequest(BaseModel):
    to: EmailStr
    subject: str
    body: str
        
        
       
# OPPORTUNITY

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date
from decimal import Decimal

# OPPORTUNITY


from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime, date
from decimal import Decimal

# --- 1. Address Schema ---
class OpportunityAddressResponse(BaseModel):
    id: str
    address_title: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    address_type: Optional[str] = None
    address_line1: Optional[str] = None
    address_line2: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None
    email_id: Optional[str] = None
    phone: Optional[str] = None
    fax: Optional[str] = None
    tax_category: Optional[str] = None
    county: Optional[str] = None
    emirate: Optional[str] = None
    is_primary_address: Optional[bool] = False
    is_shipping_address: Optional[bool] = False

    class Config:
        from_attributes = True


class OpportunityItemBase(BaseModel):
    item_code: str
    description: Optional[str] = None
    qty: float = 0.0
    rate: float = 0.0
    amount: float = 0.0

class OpportunityItemCreate(OpportunityItemBase):
    pass

class OpportunityItemResponse(OpportunityItemBase):
    id: str
    opportunity_id: str

    class Config:
        from_attributes = True

# --- 3. Main Opportunity Schema ---
class OpportunityBase(BaseModel):
    lead_id: Optional[str] = None
    
    # 1. Opportunity Details
    series: str
    opportunity_from: str
    lead_name: str
    title: str
    company: str
    status: Optional[str] = "Open"
    contact_person: Optional[str] = None
    job_title: Optional[str] = None             
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    primary_contact_number: Optional[str] = None 
    alternative_number: Optional[str] = None     
    whatsapp: Optional[str] = None              

    # 2. Deal Information
    territory: Optional[str] = None
    currency: Optional[str] = "INR"
    probability: Optional[float] = 50.0
    deal_value: Optional[Decimal] = Field(default=Decimal('0.0'))
    closing_date: date

    # 3. Source & Assignment
    source: Optional[str] = None
    opportunity_type: Optional[str] = None
    opportunity_owner: Optional[str] = None
    assigned_to: Optional[str] = None

    # 4. Organization Details
    no_of_employees: Optional[str] = None
    industry: Optional[str] = None
    annual_revenue: Optional[Decimal] = Field(default=Decimal('0.0'))
    market_segment: Optional[str] = None
    website: Optional[str] = None
    city: Optional[str] = None
    state_province: Optional[str] = None
    country: Optional[str] = None

    # 5. Additional Information
    stage: Optional[str] = None
    print_language: Optional[str] = None
    opportunity_date: Optional[date] = None
    tags: Optional[str] = None
    custom_fields: Optional[dict] = {}                  

class OpportunityCreate(OpportunityBase):
    addresses: List[dict] = []  
    items: List[dict] = []

class OpportunityResponse(OpportunityBase):
    id: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    addresses: List[OpportunityAddressResponse] = []
    items: List[OpportunityItemResponse] = []  
    class Config:
        from_attributes = True

        
# forgot password

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPassword(BaseModel):
    token: str
    new_password: str
    
    
class GenderBase(BaseModel):
    name: str
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

class GenderCreate(GenderBase):
    pass

class GenderUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class GenderResponse(GenderBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class SalutationBase(BaseModel):
    name: str
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

class SalutationCreate(SalutationBase):
    pass

class SalutationUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class SalutationResponse(SalutationBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class SupplierBase(BaseModel):
    supplier_name: str


class SupplierCreate(SupplierBase):
    pass


class SupplierUpdate(SupplierBase):
    pass


class SupplierResponse(SupplierBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SourceCreate(BaseModel):
    name: str
    description: Optional[str] = None  
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0
    image: Optional[str] = None

class SourceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None  
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None
    image: Optional[str] = None

class SourceResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None 
    is_active: bool
    sort_order: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    image: Optional[str] = None
    
    class Config:
        from_attributes = True
        

from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime

class CompanyBase(BaseModel):
    company_name: str
    abbr: str
    default_currency: str
    country: Optional[str] = "India"
    is_group: Optional[bool] = False
    default_holiday_list: Optional[str] = None
    default_letter_head: Optional[str] = None
    tax_id: Optional[str] = None
    domain: Optional[str] = None
    date_of_establishment: Optional[date] = None
    parent_company_id: Optional[str] = None
    registration_details: Optional[str] = None
    allow_lead_distribution: Optional[bool] = False
    lead_distribution_type: Optional[str] = None
    
    company_size: Optional[str] = None
    industry: Optional[str] = None
    business_model: Optional[str] = None
    company_website: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None


class CompanyCreate(CompanyBase):
    pass


class CompanyUpdate(BaseModel):
    company_name: Optional[str] = None
    abbr: Optional[str] = None
    default_currency: Optional[str] = None
    country: Optional[str] = None
    is_group: Optional[bool] = None
    default_holiday_list: Optional[str] = None
    default_letter_head: Optional[str] = None
    tax_id: Optional[str] = None
    domain: Optional[str] = None
    date_of_establishment: Optional[date] = None
    parent_company_id: Optional[str] = None
    registration_details: Optional[str] = None
    
    company_size: Optional[str] = None
    industry: Optional[str] = None
    business_model: Optional[str] = None
    company_website: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None


class CompanyResponse(CompanyBase):
    id: str
    owner_id: Optional[int] = None 
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
        

# --- COUNTRY SCHEMAS ---
class CountryBase(BaseModel):
    country_name: str
    date_format: Optional[str] = "dd-mm-yyyy"
    time_format: Optional[str] = "HH:mm:ss"
    time_zones: Optional[str] = None
    code: Optional[str] = None
    phone_code: Optional[str] = None  

class CountryCreate(CountryBase):
    pass

class CountryUpdate(BaseModel):
    country_name: Optional[str] = None
    date_format: Optional[str] = None
    time_format: Optional[str] = None
    time_zones: Optional[str] = None
    code: Optional[str] = None
    phone_code: Optional[str] = None  

class CountryResponse(CountryBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)
        
              
# --- CURRENCY SCHEMAS ---
class CurrencyBase(BaseModel):
    currency_name: str
    enabled: Optional[bool] = True
    fraction: Optional[str] = None
    fraction_units: Optional[int] = None
    smallest_fraction_value: Optional[float] = None
    symbol: Optional[str] = None
    symbol_logo: Optional[str] = None
    symbol_on_right: Optional[bool] = False
    number_format: Optional[str] = None
    exchange_rate: Optional[float] = None
    rate_source: Optional[str] = None
    last_rate_sync: Optional[datetime] = None
    iso_numeric_code: Optional[str] = None
    country: Optional[str] = None
    decimal_places: Optional[int] = 2
    supported_payment_methods: Optional[str] = None
    rounding_rule: Optional[str] = None
    fx_settlement_buffer: Optional[float] = None
    default_clearing_account: Optional[str] = None

class CurrencyCreate(CurrencyBase):
    pass

class CurrencyUpdate(BaseModel):
    currency_name: Optional[str] = None
    enabled: Optional[bool] = None
    fraction: Optional[str] = None
    fraction_units: Optional[int] = None
    smallest_fraction_value: Optional[float] = None
    symbol: Optional[str] = None
    symbol_logo: Optional[str] = None
    symbol_on_right: Optional[bool] = None
    number_format: Optional[str] = None
    exchange_rate: Optional[float] = None
    rate_source: Optional[str] = None
    last_rate_sync: Optional[datetime] = None
    iso_numeric_code: Optional[str] = None
    country: Optional[str] = None
    decimal_places: Optional[int] = None
    supported_payment_methods: Optional[str] = None
    rounding_rule: Optional[str] = None
    fx_settlement_buffer: Optional[float] = None
    default_clearing_account: Optional[str] = None

class ForexOverrideRequest(BaseModel):
    currency: str
    base_currency: Optional[str] = "AED"
    new_rate: float
    voucher_type: Optional[str] = None
    voucher_name: Optional[str] = None
    remarks: Optional[str] = None
    update_master: Optional[bool] = True

class ForexExchangeRateLogResponse(BaseModel):
    id: int
    timestamp: datetime
    user_email: Optional[str] = None
    currency: str
    base_currency: str
    previous_rate: Optional[float] = None
    new_rate: float
    source_trigger: str
    voucher_type: Optional[str] = None
    voucher_name: Optional[str] = None
    remarks: Optional[str] = None

    class Config:
        from_attributes = True

class CurrencyResponse(CurrencyBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        
 # --- TERRITORY & GEOGRAPHY SCHEMAS ---

TerritoryTypeEnum = Literal[
    "Geographical Region",
    "Country",
    "Administrative Area",
    "Multiple Countries",
    "Custom Territory",
]


class CountrySummaryResponse(BaseModel):
    id: int
    country_name: str
    code: Optional[str] = None

    class Config:
        from_attributes = True


class RegionCountryInput(BaseModel):
    country_id: int
    is_active: Optional[bool] = True
    remarks: Optional[str] = None


class RegionCountryResponse(BaseModel):
    id: int
    region_id: int
    country_id: int
    country_name: str
    country_code: Optional[str] = None
    is_active: bool = True
    remarks: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class RegionCreate(BaseModel):
    region_name: str
    region_code: Optional[str] = None
    parent_region_id: Optional[int] = None
    description: Optional[str] = None
    is_active: Optional[bool] = True
    country_ids: Optional[List[int]] = None
    countries: Optional[List[RegionCountryInput]] = None


class RegionUpdate(BaseModel):
    region_name: Optional[str] = None
    region_code: Optional[str] = None
    parent_region_id: Optional[int] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    country_ids: Optional[List[int]] = None
    countries: Optional[List[RegionCountryInput]] = None


class RegionResponse(BaseModel):
    id: int
    region_name: str
    region_code: Optional[str] = None
    parent_region_id: Optional[int] = None
    parent_region_name: Optional[str] = None
    description: Optional[str] = None
    is_active: bool = True
    country_ids: List[int] = []
    countries: List[RegionCountryResponse] = []
    country_count: int = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AdministrativeDivisionCreate(BaseModel):
    country_id: int
    parent_division_id: Optional[int] = None
    administrative_level: int = 1
    level_label: Optional[str] = None
    official_code: Optional[str] = None
    official_name: str
    data_source: Optional[str] = None
    effective_from: Optional[date] = None
    effective_to: Optional[date] = None
    is_active: Optional[bool] = True


class AdministrativeDivisionUpdate(BaseModel):
    country_id: Optional[int] = None
    parent_division_id: Optional[int] = None
    administrative_level: Optional[int] = None
    level_label: Optional[str] = None
    official_code: Optional[str] = None
    official_name: Optional[str] = None
    data_source: Optional[str] = None
    effective_from: Optional[date] = None
    effective_to: Optional[date] = None
    is_active: Optional[bool] = None


class AdministrativeDivisionResponse(BaseModel):
    id: int
    country_id: int
    country_name: Optional[str] = None
    country_code: Optional[str] = None
    parent_division_id: Optional[int] = None
    parent_division_name: Optional[str] = None
    administrative_level: int
    level_label: Optional[str] = None
    official_code: Optional[str] = None
    official_name: str
    data_source: Optional[str] = None
    effective_from: Optional[date] = None
    effective_to: Optional[date] = None
    is_active: bool = True
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TerritoryCountryInput(BaseModel):
    country_id: int
    remarks: Optional[str] = None


class TerritoryCountryResponse(BaseModel):
    id: int
    territory_id: int
    country_id: int
    country_name: str
    country_code: Optional[str] = None
    remarks: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TerritoryTargetCreate(BaseModel):
    item_group: Optional[str] = None
    fiscal_year: str
    target_qty: Optional[float] = 0
    target_amount: Optional[Decimal] = 0
    target_distribution: Optional[str] = None

class TerritoryTargetResponse(BaseModel):
    id: int
    territory_id: int
    item_group: Optional[str] = None
    fiscal_year: str
    target_qty: float
    target_amount: float
    target_distribution: Optional[str] = None
    
    class Config:
        from_attributes = True

class TerritoryCreate(BaseModel):
    territory_name: str
    territory_type: TerritoryTypeEnum
    territory_code: Optional[str] = None
    description: Optional[str] = None
    parent_territory_id: Optional[int] = None
    parent_territory: Optional[str] = None
    region_id: Optional[int] = None
    country_id: Optional[int] = None
    administrative_division_id: Optional[int] = None
    country_ids: Optional[List[int]] = None
    countries: Optional[List[TerritoryCountryInput]] = None
    is_group: Optional[bool] = False
    is_active: Optional[bool] = True
    effective_from: Optional[date] = None
    effective_to: Optional[date] = None
    territory_manager: Optional[str] = None
    country: Optional[str] = None
    targets: Optional[list[TerritoryTargetCreate]] = []
    custom_fields: Optional[Dict[str, Any]] = {}

class TerritoryUpdate(BaseModel):
    territory_name: Optional[str] = None
    territory_type: Optional[TerritoryTypeEnum] = None
    territory_code: Optional[str] = None
    description: Optional[str] = None
    parent_territory_id: Optional[int] = None
    parent_territory: Optional[str] = None
    region_id: Optional[int] = None
    country_id: Optional[int] = None
    administrative_division_id: Optional[int] = None
    country_ids: Optional[List[int]] = None
    countries: Optional[List[TerritoryCountryInput]] = None
    is_group: Optional[bool] = None
    is_active: Optional[bool] = None
    effective_from: Optional[date] = None
    effective_to: Optional[date] = None
    territory_manager: Optional[str] = None
    country: Optional[str] = None
    targets: Optional[list[TerritoryTargetCreate]] = None
    custom_fields: Optional[Dict[str, Any]] = None

class TerritoryResponse(BaseModel):
    id: int
    territory_name: str
    territory_code: Optional[str] = None
    description: Optional[str] = None
    territory_type: str
    parent_territory: Optional[str] = None
    parent_territory_id: Optional[int] = None
    parent_territory_name: Optional[str] = None
    region_id: Optional[int] = None
    region_name: Optional[str] = None
    country_id: Optional[int] = None
    country_name: Optional[str] = None
    country_code: Optional[str] = None
    administrative_division_id: Optional[int] = None
    administrative_division_name: Optional[str] = None
    administrative_level: Optional[int] = None
    is_group: bool
    is_active: bool = True
    is_leaf: bool = True
    effective_from: Optional[date] = None
    effective_to: Optional[date] = None
    territory_manager: Optional[str] = None
    country: Optional[str] = None
    country_ids: List[int] = []
    countries: List[TerritoryCountryResponse] = []
    targets: Optional[list[TerritoryTargetResponse]] = []
    custom_fields: Optional[Dict[str, Any]] = {}
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        
# Market Segment Schemas
class MarketSegmentCreate(BaseModel):
    name: str
    project: Optional[str] = None
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

class MarketSegmentUpdate(BaseModel):
    name: Optional[str] = None
    project: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class MarketSegmentResponse(BaseModel):
    id: int
    name: str
    project: Optional[str] = None
    is_active: bool
    sort_order: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True   
        

class IndustryBase(BaseModel):
    industry_name: str

class IndustryCreate(IndustryBase):
    pass

class IndustryResponse(IndustryBase):
    id: int

    class Config:
        from_attributes = True    

class CampaignBase(BaseModel):
    campaign_name: str
    description: Optional[str] = None
    status: Optional[str] = "Active"
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)

class CampaignCreate(CampaignBase):
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)

class CampaignResponse(CampaignBase):
    id: int
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)
    created_at: datetime

    class Config:
        from_attributes = True
        
class LeadTaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[str] = None    
    assigned_to: Optional[str] = None
    status: Optional[str] = "Pending"
    attachments: Optional[str] = None
    timezone: Optional[str] = "Asia/Kolkata"

class LeadTaskResponse(BaseModel):
    id: int
    lead_id: str
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None 
    assigned_to: Optional[str] = None
    status: Optional[str] = "Pending"
    attachments: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# Event Schemas
class DocumentPermissionBase(BaseModel):
    user_id: int
    user_email: str
    can_read: bool = True
    can_write: bool = False
    can_submit: bool = False
    can_share: bool = False

class DocumentPermissionCreate(DocumentPermissionBase):
    pass

class DocumentPermissionUpdate(BaseModel):
    can_read: Optional[bool] = None
    can_write: Optional[bool] = None
    can_submit: Optional[bool] = None
    can_share: Optional[bool] = None

class DocumentPermissionResponse(DocumentPermissionBase):
    id: int
    doc_type: str
    doc_id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class LeadEventCreate(BaseModel):
    category: Optional[str] = "Event"
    summary: str
    description: Optional[str] = None
    date: str  # Change from datetime to str to accept the frontend format
    timezone: Optional[str] = "Asia/Kolkata"
    assigned_to: Optional[str] = None
    attachments: Optional[str] = None
    is_public: Optional[bool] = False
    google_event_id: Optional[str] = None

class LeadEventUpdate(BaseModel):
    category: Optional[str] = None
    summary: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None  # Change to str
    timezone: Optional[str] = None
    assigned_to: Optional[str] = None
    attachments: Optional[str] = None
    is_public: Optional[bool] = None
    google_event_id: Optional[str] = None

class LeadEventResponse(BaseModel):
    id: int
    lead_id: str
    category: Optional[str] = None
    summary: str
    description: Optional[str] = None
    date: Optional[datetime] = None  # ✅ Change from str to datetime
    timezone: Optional[str] = None
    assigned_to: Optional[str] = None
    attachments: Optional[str] = None
    is_public: Optional[bool] = False
    google_event_id: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        

from uuid import UUID

class NoteCreate(BaseModel):
    subject: Optional[str] = None
    content: str

class NoteResponse(BaseModel):
    id: UUID
    subject: Optional[str] = None
    content: str
    parent_type: str
    parent_id: str
    user_email: str
    created_at: datetime

    class Config:
        from_attributes = True
        
class StateBase(BaseModel):
    state_name: str
    country_id: int

class StateCreate(BaseModel):
    state_name: str
    country_id: int

class StateResponse(StateBase):
    id: str

    class Config:
        from_attributes = True

from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional

class EmailCheckRequest(BaseModel):
    email: EmailStr

class OnboardingComplete(BaseModel):
    email: str
    user_id: Optional[int] = None
    company_name: str
    location: str
    designation: Optional[str] = None
    business_model: str 
    current_workflow: Optional[str] = None
    team_structure: Optional[str] = None
    company_website: Optional[str] = None
    mobile: str
    company_size: str
    industry: str
    position: str
    primary_goal: str
    
    # Default values required by the model
    first_name: str = "User"
    last_name: Optional[str] = ""
    password: str = "defaultPassword123"
    employee_type: str = "Full-time"  
    role: Optional[str] = "admin"
    model_config = ConfigDict(from_attributes=True, extra='ignore')
class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class GoogleLoginRequest(BaseModel):
    code: str
    redirect_uri: Optional[str] = "postmessage"

ALLOWED_FIELD_TYPES = {
    "Data", "Select", "Date", "Check", "Checkbox", "Int", "Float", "Text", "Text Editor", "Link", "Currency", "Datetime"
}

class CustomFieldCreate(BaseModel):
    doctype: str
    section: str
    label: str
    fieldname: str
    fieldtype: str
    options: Optional[str] = None
    idx: Optional[int] = 0
    company_id: Optional[str] = None

    @field_validator("doctype")
    @classmethod
    def validate_doctype(cls, v: str) -> str:
        v_clean = v.strip()
        if not v_clean:
            raise ValueError("DocType cannot be empty")
        if len(v_clean) > 140:
            raise ValueError("DocType must be at most 140 characters")
        return v_clean

    @field_validator("fieldname")
    @classmethod
    def validate_fieldname(cls, v: str) -> str:
        v_clean = v.strip()
        if not v_clean:
            raise ValueError("Fieldname cannot be empty")
        if len(v_clean) > 140:
            raise ValueError("Fieldname must be at most 140 characters")
        if not re.match(r'^[a-zA-Z0-9_]+$', v_clean):
            raise ValueError("Fieldname must only contain letters, numbers, and underscores")
        return v_clean

    @field_validator("fieldtype")
    @classmethod
    def validate_fieldtype(cls, v: str) -> str:
        v_clean = v.strip()
        matched = next((ft for ft in ALLOWED_FIELD_TYPES if ft.lower() == v_clean.lower()), None)
        if not matched:
            raise ValueError(f"Invalid fieldtype '{v}'. Allowed types: {', '.join(sorted(ALLOWED_FIELD_TYPES))}")
        return matched

    @field_validator("idx")
    @classmethod
    def validate_idx(cls, v: Optional[int]) -> int:
        if v is None or v < 0:
            return 0
        return v

    @model_validator(mode='after')
    def validate_select_options(self) -> 'CustomFieldCreate':
        if self.fieldtype == 'Select' and not self.doctype.endswith('_form_layout'):
            if not self.options or not self.options.strip():
                raise ValueError("Options must be provided for 'Select' fieldtype.")
        return self

class FormLayoutCreate(BaseModel):
    doctype: str
    layout_json: Any
    company_id: Optional[str] = None

class ClientScriptBase(BaseModel):
    name: str
    dt: str
    script_type: Optional[str] = "DocType Event"
    script: str
    enabled: Optional[bool] = True
    view: Optional[str] = "Form"
    description: Optional[str] = None
    idx: Optional[int] = 0
    company_id: Optional[str] = None

class ClientScriptCreate(ClientScriptBase):
    pass

class ClientScriptUpdate(BaseModel):
    name: Optional[str] = None
    dt: Optional[str] = None
    script_type: Optional[str] = None
    script: Optional[str] = None
    enabled: Optional[bool] = None
    view: Optional[str] = None
    description: Optional[str] = None
    idx: Optional[int] = None

class ClientScriptResponse(ClientScriptBase):
    id: int
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

class CustomFieldUpdate(BaseModel):
    doctype: Optional[str] = None
    section: Optional[str] = None
    label: Optional[str] = None
    fieldname: Optional[str] = None
    fieldtype: Optional[str] = None
    options: Optional[str] = None
    required: Optional[bool] = None
    read_only: Optional[bool] = None
    hidden: Optional[bool] = None
    idx: Optional[int] = None
    custom_column: Optional[str] = None

    @field_validator("fieldtype")
    @classmethod
    def validate_fieldtype(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        v_clean = v.strip()
        matched = next((ft for ft in ALLOWED_FIELD_TYPES if ft.lower() == v_clean.lower()), None)
        if not matched:
            raise ValueError(f"Invalid fieldtype '{v}'. Allowed types: {', '.join(sorted(ALLOWED_FIELD_TYPES))}")
        return matched

class OpportunityTypeBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

class OpportunityTypeCreate(OpportunityTypeBase):
    pass

class OpportunityTypeUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class OpportunityTypeResponse(OpportunityTypeBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# Sales Stage Schemas
class SalesStageBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0
    points: Optional[int] = 0      # SalesStageBase
    points: Optional[int] = None   # SalesStageUpdate

class SalesStageCreate(SalesStageBase):
    pass

class SalesStageUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None
    points: Optional[int] = 0      # SalesStageBase
    points: Optional[int] = None   # SalesStageUpdate

class SalesStageResponse(SalesStageBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True



# Customer Address Schemas
class CustomerAddressBase(BaseModel):
    address_type: Optional[str] = "Billing"
    address_title: Optional[str] = None
    building_name: Optional[str] = None
    street: Optional[str] = None
    area: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = "India"
    postal_code: Optional[str] = None
    landmark: Optional[str] = None
    is_billing_address: Optional[bool] = False
    is_shipping_address: Optional[bool] = False
    is_primary_address: Optional[bool] = False
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class CustomerAddressCreate(CustomerAddressBase):
    pass

class CustomerAddressResponse(CustomerAddressBase):
    id: str
    customer_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Customer Contact Schemas
class CustomerContactBase(BaseModel):
    salutation: Optional[str] = None
    first_name: str
    middle_name: Optional[str] = None
    last_name: Optional[str] = None
    designation: Optional[str] = None
    department: Optional[str] = None
    email_id: Optional[str] = None
    mobile_no: Optional[str] = None
    phone_no: Optional[str] = None
    whatsapp_no: Optional[str] = None
    is_primary_contact: Optional[bool] = False
    is_billing_contact: Optional[bool] = False
    is_technical_contact: Optional[bool] = False
    status: Optional[str] = "Active"

class CustomerContactCreate(CustomerContactBase):
    pass

class CustomerContactResponse(CustomerContactBase):
    id: str
    customer_id: str
    full_name: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Customer Document Schemas
class CustomerDocumentBase(BaseModel):
    document_type: str
    document_number: Optional[str] = None
    issuing_authority: Optional[str] = None
    issue_date: Optional[date] = None
    expiry_date: Optional[date] = None
    attachment: Optional[str] = None
    verification_status: Optional[str] = "Pending"
    rejection_reason: Optional[str] = None

class CustomerDocumentCreate(CustomerDocumentBase):
    pass

class CustomerDocumentResponse(CustomerDocumentBase):
    id: str
    customer_id: str
    verified_by: Optional[str] = None
    verification_date: Optional[datetime] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Customer Bank Account Schemas
class CustomerBankAccountBase(BaseModel):
    bank_name: str
    branch_name: Optional[str] = None
    account_name: str
    account_number: str
    iban: Optional[str] = None
    swift_code: Optional[str] = None
    currency: Optional[str] = "INR"
    is_primary_account: Optional[bool] = False

class CustomerBankAccountCreate(CustomerBankAccountBase):
    pass

class CustomerBankAccountResponse(CustomerBankAccountBase):
    id: str
    customer_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Main Customer Schemas
class CustomerBase(BaseModel):
    lead_id: Optional[str] = None
    customer_name: str
    customer_type: Optional[str] = None
    customer_group: Optional[str] = None
    territory: Optional[str] = None
    country: Optional[str] = "India"
    status: Optional[str] = None
    industry: Optional[str] = None
    market_segment: Optional[str] = None
    salutation: Optional[str] = None
    first_name: Optional[str] = None
    middle_name: Optional[str] = None
    last_name: Optional[str] = None
    gender: Optional[str] = None
    email_id: Optional[str] = None
    mobile_no: Optional[str] = None
    primary_contact_number: Optional[str] = None
    phone_no: Optional[str] = None
    whatsapp_no: Optional[str] = None
    website: Optional[str] = None
    tax_registration_no: Optional[str] = None
    tax_category: Optional[str] = None
    trade_license_no: Optional[str] = None
    trade_license_issued: Optional[date] = None
    trade_license_expiry: Optional[date] = None
    lead_source: Optional[str] = None
    sales_person: Optional[str] = None
    account_manager: Optional[str] = None
    currency: Optional[str] = None
    credit_limit: Optional[Decimal] = None
    credit_used: Optional[Decimal] = None
    credit_available: Optional[Decimal] = None
    payment_terms: Optional[str] = None
    price_list: Optional[str] = None
    tax_template: Optional[str] = None
    is_tax_payer: Optional[bool] = None
    loyalty_program: Optional[str] = None
    loyalty_tier: Optional[str] = None
    campaign: Optional[str] = None
    sales_stage: Optional[str] = None
    customer_category: Optional[str] = None
    annual_revenue: Optional[Decimal] = None
    employee_count: Optional[int] = None
    freeze_reason: Optional[str] = None
    notes: Optional[str] = None
    tags: Optional[str] = None
    is_frozen: Optional[bool] = None
    is_blacklisted: Optional[bool] = None
    is_internal_customer: Optional[bool] = None
    disabled: Optional[bool] = None
    custom_fields: Optional[dict] = {}
    
class CustomerCreate(CustomerBase):
    currency: str = Field(..., min_length=1)
    auto_create_price_list: Optional[bool] = True
    addresses: Optional[List[CustomerAddressCreate]] = []
    contacts: Optional[List[CustomerContactCreate]] = []
    documents: Optional[List[CustomerDocumentCreate]] = []
    bank_accounts: Optional[List[CustomerBankAccountCreate]] = []

class CustomerUpdate(BaseModel):
    customer_name: Optional[str] = None
    customer_type: Optional[str] = None
    customer_group: Optional[str] = None
    territory: Optional[str] = None
    country: Optional[str] = None
    industry: Optional[str] = None
    market_segment: Optional[str] = None
    salutation: Optional[str] = None
    first_name: Optional[str] = None
    middle_name: Optional[str] = None
    last_name: Optional[str] = None
    gender: Optional[str] = None
    email_id: Optional[str] = None
    mobile_no: Optional[str] = None
    phone_no: Optional[str] = None
    whatsapp_no: Optional[str] = None
    website: Optional[str] = None
    tax_registration_no: Optional[str] = None
    tax_category: Optional[str] = None
    trade_license_no: Optional[str] = None
    trade_license_expiry: Optional[date] = None
    lead_source: Optional[str] = None
    sales_person: Optional[str] = None
    account_manager: Optional[str] = None
    currency: Optional[str] = None
    credit_limit: Optional[Decimal] = None
    payment_terms: Optional[str] = None
    price_list: Optional[str] = None
    tax_template: Optional[str] = None
    is_tax_payer: Optional[bool] = None
    loyalty_program: Optional[str] = None
    loyalty_tier: Optional[str] = None
    campaign: Optional[str] = None
    sales_stage: Optional[str] = None
    customer_category: Optional[str] = None
    annual_revenue: Optional[Decimal] = None
    employee_count: Optional[int] = None
    freeze_reason: Optional[str] = None
    notes: Optional[str] = None
    tags: Optional[str] = None
    is_frozen: Optional[bool] = None
    is_blacklisted: Optional[bool] = None
    is_internal_customer: Optional[bool] = None
    disabled: Optional[bool] = None
    custom_fields: Optional[dict] = None

    addresses: Optional[List[CustomerAddressCreate]] = None
    contacts: Optional[List[CustomerContactCreate]] = None
    documents: Optional[List[CustomerDocumentCreate]] = None
    bank_accounts: Optional[List[CustomerBankAccountCreate]] = None

class CustomerResponse(CustomerBase):
    id: str
    customer_code: str
    customer_since: datetime
    full_name: Optional[str] = None
    status: str
    kyc_status: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    updated_by: Optional[str] = None
    addresses: List[CustomerAddressResponse] = []
    contacts: List[CustomerContactResponse] = []
    documents: List[CustomerDocumentResponse] = []
    bank_accounts: List[CustomerBankAccountResponse] = []
    
    class Config:
        from_attributes = True

# Customer Dashboard Data Schema
class CustomerDashboardData(BaseModel):
    total_sales: float
    outstanding_amount: float
    last_invoice_date: Optional[datetime]
    last_invoice_amount: float
    open_orders_count: int
    open_orders_amount: float
    payment_delay_days: int
    credit_used_percentage: float
    loyalty_points: int

class CustomerGroupCreditLimitBase(BaseModel):
    company_id: str
    credit_limit: Optional[Decimal] = 0.00
    bypass_credit_limit_check: Optional[bool] = False

class CustomerGroupCreditLimitCreate(CustomerGroupCreditLimitBase):
    pass

class CustomerGroupCreditLimitResponse(CustomerGroupCreditLimitBase):
    id: int
    group_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class CustomerGroupBase(BaseModel):
    group_name: str
    parent_group_id: Optional[int] = None
    is_group: Optional[bool] = False
    default_price_list: Optional[str] = None
    default_payment_terms: Optional[str] = None

class CustomerGroupCreate(CustomerGroupBase):
    credit_limits: Optional[List[CustomerGroupCreditLimitCreate]] = []

class CustomerGroupUpdate(BaseModel):
    group_name: Optional[str] = None
    parent_group_id: Optional[int] = None
    is_group: Optional[bool] = None
    default_price_list: Optional[str] = None
    default_payment_terms: Optional[str] = None
    credit_limits: Optional[List[CustomerGroupCreditLimitCreate]] = None

class CustomerGroupResponse(CustomerGroupBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    credit_limits: List[CustomerGroupCreditLimitResponse] = []
    
    # Helper to show hierarchy
    parent_group_name: Optional[str] = None
    children: List[int] = []  # IDs of child groups

    model_config = ConfigDict(from_attributes=True)


class PriceListItemBase(BaseModel):
    item: Optional[str] = None
    price: Optional[float] = None
    proposed_percentage: Optional[float] = None
    actual_price: Optional[float] = None
    suggested_price: Optional[float] = None
    margin: Optional[str] = None
    price_history: Optional[str] = None

class PriceListItemCreate(PriceListItemBase):
    pass

class PriceListItemResponse(PriceListItemBase):
    id: int
    price_list_id: int
    model_config = ConfigDict(from_attributes=True)

class PriceListBase(BaseModel):
    price_list_name: str
    currency: Optional[str] = "INR"
    is_default: Optional[bool] = False
    is_group: Optional[bool] = False
    parent_price_list_id: Optional[int] = None
    description: Optional[str] = None
    enabled: Optional[bool] = True
    buying: Optional[bool] = False
    selling: Optional[bool] = False
    price_not_uom_dependent: Optional[bool] = False
    applicable_for_countries: Optional[List[str]] = []
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)

class PriceListCreate(PriceListBase):
    items: Optional[List[PriceListItemCreate]] = []

class PriceListUpdate(PriceListBase):
    items: Optional[List[PriceListItemCreate]] = []

class PriceListResponse(PriceListBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    items: Optional[List[PriceListItemResponse]] = []
    
    class Config:
        from_attributes = True

class TaxCategoryBase(BaseModel):
    title: str
    description: Optional[str] = None
    is_active: Optional[bool] = True

class TaxCategoryCreate(TaxCategoryBase):
    pass

class TaxCategoryUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class TaxCategoryResponse(TaxCategoryBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    
    class Config:
        from_attributes = True

class TaxTemplateBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: Optional[bool] = True

class TaxTemplateCreate(TaxTemplateBase):
    pass

class TaxTemplateUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class TaxTemplateResponse(TaxTemplateBase):
    id: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    
    class Config:
        from_attributes = True

class AccountMapping(BaseModel):
    company_id: Optional[str] = None
    company_name: Optional[str] = None
    account_name: Optional[str] = None


class ModeOfPaymentCreate(BaseModel):
    mode_name: str
    type: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = True
    account_mappings: Optional[List[AccountMapping]] = []
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)


class ModeOfPaymentUpdate(BaseModel):
    mode_name: Optional[str] = None
    type: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    account_mappings: Optional[List[AccountMapping]] = None
    custom_fields: Optional[Dict[str, Any]] = None


class ModeOfPaymentResponse(BaseModel):
    id: int
    mode_name: str
    type: Optional[str] = None
    description: Optional[str] = None
    is_active: bool
    account_mappings: Optional[List[AccountMapping]] = []
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class PaymentTermBase(BaseModel):
    term_name: str = Field(..., max_length=100)
    invoice_portion: Optional[Decimal] = Field(default=100.00, ge=0, le=100)
    due_date_based_on: Optional[str] = "Days after invoice date"
    credit_days: Optional[int] = Field(default=0, ge=0)
    mode_of_payment_id: Optional[int] = None
    
    # Discount Settings
    discount_type: Optional[str] = "percentage"  # "percentage" or "amount"
    discount_value: Optional[Decimal] = Field(default=0.00, ge=0)
    
    description: Optional[str] = None
    is_active: Optional[bool] = True


class PaymentTermCreate(PaymentTermBase):
    pass


class PaymentTermUpdate(BaseModel):
    term_name: Optional[str] = None
    invoice_portion: Optional[Decimal] = Field(None, ge=0, le=100)
    due_date_based_on: Optional[str] = None
    credit_days: Optional[int] = Field(None, ge=0)
    mode_of_payment_id: Optional[int] = None
    discount_type: Optional[str] = None
    discount_value: Optional[Decimal] = Field(None, ge=0)
    description: Optional[str] = None
    is_active: Optional[bool] = None


class PaymentTermResponse(PaymentTermBase):
    id: int
    created_at: datetime
    updated_at: datetime
    mode_of_payment: Optional[ModeOfPaymentResponse] = None  # Change from dict to ModeOfPaymentResponse
    
    model_config = ConfigDict(from_attributes=True)

# ==================== PAYMENT TERMS TEMPLATE SCHEMAS ====================

class PaymentTermsTemplateRowBase(BaseModel):
    payment_term_id: int
    invoice_portion: Decimal = Field(..., ge=0, le=100, description="Percentage of total invoice (must sum to 100%)")


class PaymentTermsTemplateRowCreate(PaymentTermsTemplateRowBase):
    pass


class PaymentTermsTemplateRowResponse(PaymentTermsTemplateRowBase):
    id: int
    idx: int
    payment_term: Optional[PaymentTermResponse] = None  # Full payment term details
    
    model_config = ConfigDict(from_attributes=True)


class PaymentTermsTemplateBase(BaseModel):
    template_name: str = Field(..., max_length=100, description="Name of the payment template")
    allocate_payment_based_on_terms: Optional[bool] = Field(default=False, description="Allocate payments according to terms")
    description: Optional[str] = None
    is_active: Optional[bool] = True


class PaymentTermsTemplateCreate(PaymentTermsTemplateBase):
    rows: List[PaymentTermsTemplateRowCreate] = Field(..., min_length=1, description="At least one payment term row")


class PaymentTermsTemplateUpdate(BaseModel):
    template_name: Optional[str] = Field(None, max_length=100)
    allocate_payment_based_on_terms: Optional[bool] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    rows: Optional[List[PaymentTermsTemplateRowCreate]] = None


class PaymentTermsTemplateResponse(PaymentTermsTemplateBase):
    id: int
    rows: List[PaymentTermsTemplateRowResponse] = []
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


# ==================== VALIDATION HELPER ====================

class PortionValidationResponse(BaseModel):
    total: float
    is_valid: bool
    remaining: float
    excess: float

class AddressLinkBase(BaseModel):
    link_doctype: str               # e.g. "Customer", "Lead", "Contact"
    link_name:    str               # e.g. "CUST-0001"
    link_title:   Optional[str] = None  # read-only display label
 
 
class AddressLinkCreate(AddressLinkBase):
    pass
 
 
class AddressLinkResponse(AddressLinkBase):
    id:         int
    address_id: str
    created_at: datetime
 
    model_config = ConfigDict(from_attributes=True)
 
 
# ══════════════════════════════════════════════
#  ADDRESS BASE
# ══════════════════════════════════════════════
 
class AddressBase(BaseModel):
    # Core
    address_title:  Optional[str] = None
    address_type:   Optional[str] = "Billing"   # Billing/Shipping/Office/Personal/Plant/Postal/Shop/Subsidiary/Warehouse/Current/Permanent/Other
 
    # Address lines
    address_line1:  str                          # required
    address_line2:  Optional[str] = None
    city:           str                          # required
    county:         Optional[str] = None         # District / County
    state:          Optional[str] = None         # State / Province
    emirate:        Optional[str] = None         # UAE-specific
    country:        Optional[str] = "India"      # required
    postal_code:    Optional[str] = None
 
    # Contact info
    email_id:       Optional[str] = None
    phone:          Optional[str] = None
    fax:            Optional[str] = None
 
    # Tax
    tax_category:   Optional[str] = None
 
    # Flags
    is_primary_address:   Optional[bool] = False
    is_shipping_address:  Optional[bool] = False
    is_company_address:   Optional[bool] = False
    disabled:             Optional[bool] = False
    custom_fields:        Optional[Dict[str, Any]] = Field(default_factory=dict)
 
 
# ══════════════════════════════════════════════
#  CREATE
# ══════════════════════════════════════════════
 
class AddressCreate(AddressBase):
    links: Optional[List[AddressLinkCreate]] = []
 
 
# ══════════════════════════════════════════════
#  UPDATE  (all fields optional)
# ══════════════════════════════════════════════
 
class AddressUpdate(BaseModel):
    address_title:  Optional[str] = None
    address_type:   Optional[str] = None
    address_line1:  Optional[str] = None
    address_line2:  Optional[str] = None
    city:           Optional[str] = None
    county:         Optional[str] = None
    state:          Optional[str] = None
    emirate:        Optional[str] = None
    country:        Optional[str] = None
    postal_code:    Optional[str] = None
    email_id:       Optional[str] = None
    phone:          Optional[str] = None
    fax:            Optional[str] = None
    tax_category:   Optional[str] = None
    is_primary_address:   Optional[bool] = None
    is_shipping_address:  Optional[bool] = None
    is_company_address:   Optional[bool] = None
    disabled:             Optional[bool] = None
    custom_fields:        Optional[Dict[str, Any]] = None
    links:          Optional[List[AddressLinkCreate]] = None
 
 
# ══════════════════════════════════════════════
#  RESPONSE
# ══════════════════════════════════════════════
 
class AddressResponse(AddressBase):
    id:         str
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    links:      List[AddressLinkResponse] = []
 
    model_config = ConfigDict(from_attributes=True)
 
 
# ══════════════════════════════════════════════
#  HELPER — fetch addresses by entity
#  Used in GET /addresses?link_doctype=Customer&link_name=CUST-001
# ══════════════════════════════════════════════
 
class AddressFilterParams(BaseModel):
    link_doctype: Optional[str] = None     # filter by entity type
    link_name:    Optional[str] = None     # filter by entity id/name
    address_type: Optional[str] = None     # Billing / Shipping / etc.
    disabled:     Optional[bool] = False

class RootType(str, Enum):
    asset     = "Asset"
    liability = "Liability"
    income    = "Income"
    expense   = "Expense"
    equity    = "Equity"

class ReportType(str, Enum):
    balance_sheet    = "Balance Sheet"
    profit_and_loss  = "Profit and Loss"

ACCOUNT_TYPE_OPTIONS = [
    "Accumulated Depreciation", "Asset Received But Not Billed", "Bank", "Cash",
    "Chargeable", "Capital Work in Progress", "Cost of Goods Sold", "Current Asset",
    "Current Liability", "Depreciation", "Direct Expense", "Direct Income", "Equity",
    "Expense Account", "Expenses Included In Asset Valuation", "Expenses Included In Valuation",
    "Fixed Asset", "Income Account", "Indirect Expense", "Indirect Income", "Liability",
    "Payable", "Receivable", "Round Off", "Stock", "Stock Adjustment",
    "Stock Received But Not Billed", "Stock Delivered But Not Billed",
    "Service Received But Not Billed", "Tax", "Temporary"
]

class AccountBase(BaseModel):
    account_name:     str
    account_number:   Optional[str]  = None
    is_group:         Optional[bool] = False
    disabled:         Optional[bool] = False
    company:          str
    parent_account:   Optional[str]  = None
    root_type:        Optional[RootType] = None
    report_type:      Optional[ReportType] = None
    account_type:     Optional[str]  = None
    account_category: Optional[str]  = None
    account_currency: Optional[str]  = None
    tax_rate:         Optional[float] = None
    freeze_account:   Optional[str]  = "No"
    balance_must_be:  Optional[str]  = None
    include_in_gross: Optional[bool] = False
    custom_fields:    Optional[Dict[str, Any]] = Field(default_factory=dict)

    @field_validator("account_type")
    @classmethod
    def validate_account_type(cls, v):
        if v and v not in ACCOUNT_TYPE_OPTIONS:
            raise ValueError(f"Invalid account_type: {v}")
        return v

    @field_validator("balance_must_be")
    @classmethod
    def validate_balance_must_be(cls, v):
        if v and v not in ("Debit", "Credit"):
            raise ValueError("balance_must_be must be Debit or Credit")
        return v

    @model_validator(mode="after")
    def set_report_type(self):
        if self.root_type and not self.report_type:
            if self.root_type in (RootType.asset, RootType.liability, RootType.equity):
                self.report_type = ReportType.balance_sheet
            else:
                self.report_type = ReportType.profit_and_loss
        return self

    @model_validator(mode="after")
    def validate_group_rules(self):
        # Only enforce on create/update schemas, not on response serialization of existing DB rows
        return self


class AccountCreate(AccountBase):
    pass


class AccountUpdate(BaseModel):
    account_name:     Optional[str]  = None
    account_number:   Optional[str]  = None
    is_group:         Optional[bool] = None
    disabled:         Optional[bool] = None
    company:          Optional[str]  = None
    parent_account:   Optional[str]  = None
    root_type:        Optional[RootType] = None
    report_type:      Optional[ReportType] = None
    account_type:     Optional[str]  = None
    account_category: Optional[str]  = None
    account_currency: Optional[str]  = None
    tax_rate:         Optional[float] = None
    freeze_account:   Optional[str]  = None
    balance_must_be:  Optional[str]  = None
    include_in_gross: Optional[bool] = None
    custom_fields:    Optional[Dict[str, Any]] = None


class AccountResponse(AccountBase):
    id:         str
    lft:        Optional[int] = None
    rgt:        Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[str]      = None

    model_config = ConfigDict(from_attributes=True)


class AccountTreeResponse(AccountResponse):
    children: List["AccountTreeResponse"] = []
    model_config = ConfigDict(from_attributes=True)

AccountTreeResponse.model_rebuild()
class WarehouseTypeCreate(BaseModel):
    warehouse_type_name: str
    description:         Optional[str] = None

class WarehouseTypeUpdate(BaseModel):
    warehouse_type_name: Optional[str] = None
    description:         Optional[str] = None

class WarehouseTypeResponse(BaseModel):
    id:                  str
    warehouse_type_name: str
    description:         Optional[str] = None
    created_at:          Optional[datetime] = None
    updated_at:          Optional[datetime] = None

    class Config:
        from_attributes = True

class WarehouseCreate(BaseModel):
    warehouse_name:   str
    company:          str
    is_group:         bool = False
    disabled:         bool = False
    is_rejected_warehouse: bool = False
    account:          Optional[str] = None
    parent_warehouse: Optional[str] = None
    warehouse_type:   Optional[str] = None
    default_in_transit_warehouse: Optional[str] = None
    customer:         Optional[str] = None
    email_id:         Optional[str] = None
    phone_no:         Optional[str] = None
    mobile_no:        Optional[str] = None
    address_line_1:   Optional[str] = None
    address_line_2:   Optional[str] = None
    city:             Optional[str] = None
    state:            Optional[str] = None
    pin:              Optional[str] = None
    custom_fields:    Optional[Dict[str, Any]] = None

class WarehouseUpdate(BaseModel):
    warehouse_name:   Optional[str] = None
    company:          Optional[str] = None
    is_group:         Optional[bool] = None
    disabled:         Optional[bool] = None
    is_rejected_warehouse: Optional[bool] = None
    account:          Optional[str] = None
    parent_warehouse: Optional[str] = None
    warehouse_type:   Optional[str] = None
    default_in_transit_warehouse: Optional[str] = None
    customer:         Optional[str] = None
    email_id:         Optional[str] = None
    phone_no:         Optional[str] = None
    mobile_no:        Optional[str] = None
    address_line_1:   Optional[str] = None
    address_line_2:   Optional[str] = None
    city:             Optional[str] = None
    state:            Optional[str] = None
    pin:              Optional[str] = None
    custom_fields:    Optional[Dict[str, Any]] = None

class WarehouseResponse(BaseModel):
    id:               str
    warehouse_name:   str
    company:          str
    is_group:         bool
    disabled:         bool
    is_rejected_warehouse: bool
    account:          Optional[str] = None
    parent_warehouse: Optional[str] = None
    warehouse_type:   Optional[str] = None
    default_in_transit_warehouse: Optional[str] = None
    customer:         Optional[str] = None
    email_id:         Optional[str] = None
    phone_no:         Optional[str] = None
    mobile_no:        Optional[str] = None
    address_line_1:   Optional[str] = None
    address_line_2:   Optional[str] = None
    city:             Optional[str] = None
    state:            Optional[str] = None
    pin:              Optional[str] = None
    custom_fields:    Optional[Dict[str, Any]] = Field(default_factory=dict)
    lft:              Optional[int] = None
    rgt:              Optional[int] = None
    created_at:       Optional[datetime] = None  # Change to datetime
    updated_at:       Optional[datetime] = None  # Change to datetime

    class Config:
        from_attributes = True

from pydantic import BaseModel, EmailStr
from typing import List, Optional

#from pydantic import BaseModel, EmailStr
from typing import List, Optional

# --- 1. SCHEMA FOR INCOMING DATA (CREATING) ---
class AddressCreateSchema(BaseModel):
    address_title: str
    address_type: str  # e.g., "Office", "Billing", "Shipping", "Warehouse"
    address_line1: str
    address_line2: Optional[str] = None
    city: str
    state: Optional[str] = None
    postal_code: str
    country: str
    email_id: Optional[EmailStr] = None
    phone: Optional[str] = None
    is_your_billing: bool = False
    is_your_shipping: bool = False


# --- 2. SCHEMA FOR INDIVIDUAL RETURN DATA (READING SINGLE ITEMS) ---
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Literal

# Enforce your exact 12 address type selection array options
AllowedAddressTypes = Literal[
    "Billing", 
    "AShipping", 
    "Office", 
    "Personal", 
    "Plant", 
    "Postal", 
    "Shop", 
    "Subsidiary", 
    "warehouse", 
    "current", 
    "permananet", 
    "other"
]


class AddressResponseSchema(AddressCreateSchema):
    id: int # 🌿 That's it! It automatically inherits all 11 other fields from above.

    class Config:
        from_attributes = True # Allows SQLAlchemy object parsing mappings

class AddressListResponseSchema(BaseModel):
    total_records: int
    data: List[AddressResponseSchema]

class AddressUpdateSchema(BaseModel):
    address_line1: str
    address_line2: Optional[str] = None
    city: str
    state: Optional[str] = None
    postal_code: str
    country: str
    email_id: Optional[EmailStr] = None
    phone: Optional[str] = None
    is_your_billing: bool = False
    is_your_shipping: bool = False

class ContactStatus(str, Enum):
    PASSIVE = "Passive"
    OPEN = "Open"
    REPLIED = "Replied"

class ContactGender(str, Enum):
    MALE = "Male"
    FEMALE = "Female"
    OTHER = "Other"
    NOT_SPECIFIED = "Prefer not to say"

# Child 1 Schema
class ContactPhoneBase(BaseModel):
    phone_type: str
    phone_number: str

class ContactPhoneResponse(ContactPhoneBase):
    id: int
    class Config:
        from_attributes = True

# Child 2 Schema
class ContactSocialBase(BaseModel):
    platform: str
    profile_url: str

class ContactSocialResponse(ContactSocialBase):
    id: int
    class Config:
        from_attributes = True

# Parent Base Schema
class ContactBaseSchema(BaseModel):
    first_name: str = Field(..., max_length=100)
    middle_name: Optional[str] = Field(None, max_length=100)
    last_name: str = Field(..., max_length=100)
    email_address: EmailStr
    designation: Optional[str] = Field(None, max_length=150)
    gender: Optional[str] = None
    status: ContactStatus = ContactStatus.OPEN
    company_name: Optional[str] = Field(None, max_length=200)
    address_id: Optional[str] = None
    supplier_id: Optional[int] = None

# Creation Payload Schema (Accepts arrays of child inputs)
class ContactCreateSchema(ContactBaseSchema):
    phone_numbers: List[ContactPhoneBase] = []
    social_links: List[ContactSocialBase] = []

# Response Serialization Schema (Returns populated nested arrays)
class ContactResponseSchema(ContactBaseSchema):
    id: int
    phone_numbers: List[ContactPhoneResponse] = []
    social_links: List[ContactSocialResponse] = []

    class Config:
        from_attributes = True

class ContactListResponseSchema(BaseModel):
    total_records: int
    data: List[ContactResponseSchema]

# ══════════════════════════════════════════════════════════════
#  ITEM GROUP
# ══════════════════════════════════════════════════════════════
 
class ItemGroupBase(BaseModel):
    name:            str
    description:     Optional[str]  = None
    image:           Optional[str]  = None
    is_group:        Optional[bool] = False
    is_active:       Optional[bool] = True
    parent_group_id: Optional[str]  = None
    custom_fields:   Optional[Dict[str, Any]] = None

class ItemGroupDefaultBase(BaseModel):
    company_id:    Optional[str] = None
    warehouse_id:  Optional[str] = None
    price_list_id: Optional[int] = None

    @field_validator("price_list_id", mode="before")
    @classmethod
    def empty_string_to_none(cls, v):
        if v == "" or v == 0:
            return None
        return v

class ItemGroupTaxBase(BaseModel):
    item_tax_template_id: Optional[str]   = None
    tax_category:         Optional[str]   = None
    valid_from:           Optional[str]   = None
    min_net_rate:         Optional[float] = None
    max_net_rate:         Optional[float] = None

 
 
class ItemGroupCreate(ItemGroupBase):
    defaults: Optional[List[ItemGroupDefaultBase]] = []
    taxes:    Optional[List[ItemGroupTaxBase]]     = []
 
 
class ItemGroupUpdate(BaseModel):
    name:            Optional[str]  = None
    description:     Optional[str]  = None
    image:           Optional[str]  = None
    is_group:        Optional[bool] = None
    is_active:       Optional[bool] = None
    parent_group_id: Optional[str]  = None
    custom_fields:   Optional[Dict[str, Any]] = None
    defaults:        Optional[List[ItemGroupDefaultBase]] = None
    taxes:           Optional[List[ItemGroupTaxBase]]     = None

class ItemGroupDefaultResponse(ItemGroupDefaultBase):
    id: int
    model_config = ConfigDict(from_attributes=True)



class ItemGroupTaxResponse(ItemGroupTaxBase):
    id: int
    model_config = ConfigDict(from_attributes=True)
 
 
class ItemGroupResponse(ItemGroupBase):
    id:         str
    created_at: datetime
    updated_at: Optional[datetime] = None
    created_by: Optional[str]      = None
    defaults:   List[ItemGroupDefaultResponse] = []
    taxes:      List[ItemGroupTaxResponse]     = []

    model_config = ConfigDict(from_attributes=True)
 
 
class ItemGroupTreeResponse(ItemGroupResponse):
    """Recursive tree node — used for the item group tree endpoint."""
    children: List["ItemGroupTreeResponse"] = []
 
    model_config = ConfigDict(from_attributes=True)
 
ItemGroupTreeResponse.model_rebuild()
 
 
# ══════════════════════════════════════════════════════════════
#  ITEM BARCODE  (child table)
# ══════════════════════════════════════════════════════════════
 
class ItemBarcodeBase(BaseModel):
    barcode:      str
    barcode_type: Optional[str] = None
    uom:          Optional[str] = None
    is_active:    Optional[bool] = True


class ItemBarcodeResponse(ItemBarcodeBase):
    id:         int
    item_code:  str
    uom_id:     Optional[str] = None
    uom_name:   Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ItemBarcodeLookupResponse(BaseModel):
    barcode:           str
    item_code:         str
    item_name:         str
    uom_id:            Optional[str] = None
    uom_name:          Optional[str] = None
    barcode_type:      Optional[str] = None
    source:            Optional[str] = None
    conversion_factor: Optional[float] = None
    standard_rate:     Optional[float] = None
    selling_price:     Optional[float] = None
    purchase_price:    Optional[float] = None


class BarcodeTypeInfo(BaseModel):
    type:            str
    name:            str
    can_generate:    bool
    is_numeric_only: bool
    description:     str


class BarcodeGenerateRequest(BaseModel):
    barcode_type: str = "CODE128"
    item_code:    Optional[str] = None


class BarcodeGenerateResponse(BaseModel):
    barcode:      str
    barcode_type: str


# ── Item child-table input schemas (used by Create / Update) ──

class ItemUOMConversionInput(BaseModel):
    uom_id:            str
    conversion_factor: float = 1.0
    is_default_purchase: Optional[bool] = False
    is_default_sales:    Optional[bool] = False

class ItemAutoReorderInput(BaseModel):
    warehouse:              Optional[str] = None
    request_for:            Optional[str] = None
    reorder_level:          Optional[float] = 0.0
    reorder_qty:            Optional[float] = 0.0
    material_request_type:  Optional[str] = "Purchase"

class ItemSupplierInput(BaseModel):
    supplier:            Optional[str] = None
    supplier_item_code:  Optional[str] = None
    lead_time:           Optional[int] = 0
    purchase_uom:        Optional[str] = None
    rate:                Optional[float] = 0.0

class ItemCustomerInput(BaseModel):
    customer:        Optional[str] = None
    customer_group:  Optional[str] = None
    ref_code:        Optional[str] = None

class ItemPriceListInput(BaseModel):
    price_list:  Optional[str] = None
    currency:    Optional[str] = "USD"
    rate:        Optional[float] = 0.0
    valid_from:  Optional[date] = None
    valid_to:    Optional[date] = None

class ItemTaxMappingInput(BaseModel):
    item_tax_template: Optional[str] = None
    tax_category:      Optional[str] = None
    valid_from:        Optional[date] = None
    valid_to:          Optional[date] = None
    min_net_rate:      Optional[float] = 0.0
    max_net_rate:      Optional[float] = 0.0

class ItemCompanyDefaultInput(BaseModel):
    company:            Optional[str] = None
    default_warehouse:  Optional[str] = None
    default_price_list: Optional[str] = None
    income_account:     Optional[str] = None
    expense_account:    Optional[str] = None

class ItemVariantAttributeInput(BaseModel):
    attribute: Optional[str] = None
    value:     Optional[str] = None

class ItemAttributeInput(BaseModel):
    attribute: Optional[str] = None
    value:     Optional[str] = None


# ── Item Master Create / Update / Response ────────────────────

class ItemMasterCreate(BaseModel):
    # Identity
    item_code:      str
    item_name:      str
    alternate_name: Optional[str] = None
    description:    Optional[str] = None
    image:          Optional[str] = None
    brand:          Optional[str] = None
    model_number:   Optional[str] = None
    barcode:        Optional[str] = None
    barcode_type:   Optional[str] = None
    hsn_sac_code:   Optional[str] = None
    sku:            Optional[str] = None
    tags:           Optional[str] = None
    qr_code:        Optional[str] = None
    status:         Optional[str] = "Active"
    has_variants:   Optional[bool] = False
    variant_of:     Optional[str] = None

    # Classification
    is_stock_item:         Optional[bool] = True
    is_service_item:       Optional[bool] = False
    is_sales_item:         Optional[bool] = True
    is_purchase_item:      Optional[bool] = True
    is_fixed_asset:        Optional[bool] = False
    is_asset_item:         Optional[bool] = False
    is_manufactured_item:  Optional[bool] = False
    is_subcontracted_item: Optional[bool] = False
    disabled:              Optional[bool] = False
    maintain_stock:        Optional[bool] = True

    # Item Group
    item_group_id: str

    # UOM links
    stock_uom_id:         str
    purchase_uom_id:      Optional[str] = None
    sales_uom_id:         Optional[str] = None
    manufacturing_uom_id: Optional[str] = None
    production_uom_id:    Optional[str] = None
    weight_uom_id:        Optional[str] = None

    allow_fractional_qty:  Optional[bool] = False
    decimal_precision:     Optional[int] = 2

    # Stock / Batch / Serial
    has_batch_no:         Optional[bool] = False
    has_serial_no:        Optional[bool] = False
    has_expiry_date:      Optional[bool] = False
    shelf_life_in_days:   Optional[int] = None
    warranty_tracking:    Optional[bool] = False
    warranty_period:      Optional[int] = None
    warranty_days:        Optional[int] = None
    valuation_method:     Optional[str] = None
    allow_negative_stock: Optional[bool] = False

    # Inventory
    reorder_level:  Optional[float] = 0.0
    reorder_qty:    Optional[float] = 0.0
    safety_stock:   Optional[float] = 0.0
    lead_time_days: Optional[int] = 0
    opening_stock:  Optional[float] = 0.0
    valuation_rate: Optional[float] = 0.0
    default_warehouse:          Optional[str] = None
    default_purchase_warehouse: Optional[str] = None
    default_sales_warehouse:    Optional[str] = None
    transit_warehouse:          Optional[str] = None

    # Purchasing
    preferred_supplier:         Optional[str] = None
    min_order_qty:              Optional[float] = 0.0
    max_order_qty:              Optional[float] = 0.0
    purchase_lead_time:         Optional[int] = 0
    last_purchase_rate:         Optional[float] = 0.0
    allow_purchase:             Optional[bool] = True
    is_customer_provided_item:  Optional[bool] = False
    delivered_by_supplier:      Optional[bool] = False
    country_of_origin:          Optional[str] = None

    # Sales
    standard_rate:     Optional[float] = 0.0
    selling_price:     Optional[float] = 0.0
    min_selling_price: Optional[float] = 0.0
    max_discount:      Optional[float] = 0.0
    grant_commission:  Optional[bool] = False
    allow_sales:       Optional[bool] = True

    # Price Management
    purchase_price:    Optional[float] = 0.0
    wholesale_price:   Optional[float] = 0.0
    retail_price:      Optional[float] = 0.0
    distributor_price: Optional[float] = 0.0
    currency:          Optional[str] = "USD"

    # Tax
    tax_category:    Optional[str] = None
    tax_code:        Optional[str] = None
    gst_rate:        Optional[float] = 0.0
    cgst:            Optional[float] = 0.0
    sgst:            Optional[float] = 0.0
    igst:            Optional[float] = 0.0
    is_zero_rated:   Optional[bool] = False
    is_exempt:       Optional[bool] = False
    allow_alternative_item:        Optional[bool] = False
    default_material_request_type: Optional[str] = "Purchase"

    # Manufacturing
    default_bom:       Optional[str] = None
    routing:           Optional[str] = None
    scrap_percentage:  Optional[float] = 0.0
    yield_percentage:  Optional[float] = 0.0
    make_to_stock:     Optional[bool] = False
    make_to_order:     Optional[bool] = False
    include_item_in_manufacturing:       Optional[bool] = True
    supply_raw_materials_for_purchase:   Optional[bool] = False

    # Quality
    quality_inspection_required: Optional[bool] = False
    incoming_inspection:         Optional[bool] = False
    outgoing_inspection:         Optional[bool] = False

    # Physical / Packaging
    weight_per_unit:  Optional[float] = None
    length:           Optional[float] = None
    width:            Optional[float] = None
    height:           Optional[float] = None
    volume:           Optional[float] = None
    net_weight:       Optional[float] = None
    gross_weight:     Optional[float] = None
    pack_size:        Optional[str] = None
    units_per_box:    Optional[int] = 0
    units_per_carton: Optional[int] = 0
    pallet_quantity:  Optional[int] = 0

    # Accounting
    income_account:    Optional[str] = None
    expense_account:   Optional[str] = None
    inventory_account: Optional[str] = None
    cost_center:       Optional[str] = None
    standard_cost:     Optional[float] = 0.0
    enable_deferred_expense: Optional[bool] = False
    enable_deferred_revenue: Optional[bool] = False

    # Variants
    has_variants:     Optional[bool] = False
    variant_of:       Optional[str] = None
    variant_based_on: Optional[str] = "Item Attribute"
    manufacturer:     Optional[str] = None

    # End of Life
    end_of_life: Optional[datetime] = None

    # Child tables
    barcodes:            Optional[List[ItemBarcodeBase]] = []
    uom_conversions:     Optional[List[ItemUOMConversionInput]] = []
    auto_reorder:        Optional[List[ItemAutoReorderInput]] = []
    supplier_items:      Optional[List[ItemSupplierInput]] = []
    customer_items:      Optional[List[ItemCustomerInput]] = []
    price_list_items:    Optional[List[ItemPriceListInput]] = []
    tax_mappings:        Optional[List[ItemTaxMappingInput]] = []
    company_defaults:    Optional[List[ItemCompanyDefaultInput]] = []
    variant_attributes:  Optional[List[ItemVariantAttributeInput]] = []
    item_attributes:     Optional[List[ItemAttributeInput]] = []


class ItemMasterUpdate(BaseModel):
    """All fields optional for partial update."""
    item_name:      Optional[str] = None
    alternate_name: Optional[str] = None
    description:    Optional[str] = None
    image:          Optional[str] = None
    brand:          Optional[str] = None
    model_number:   Optional[str] = None
    barcode:        Optional[str] = None
    barcode_type:   Optional[str] = None
    hsn_sac_code:   Optional[str] = None
    sku:            Optional[str] = None
    tags:           Optional[str] = None
    qr_code:        Optional[str] = None
    status:         Optional[str] = None
    has_variants:   Optional[bool] = None
    variant_of:     Optional[str] = None

    is_stock_item:         Optional[bool] = None
    is_service_item:       Optional[bool] = None
    is_sales_item:         Optional[bool] = None
    is_purchase_item:      Optional[bool] = None
    is_fixed_asset:        Optional[bool] = None
    is_asset_item:         Optional[bool] = None
    is_manufactured_item:  Optional[bool] = None
    is_subcontracted_item: Optional[bool] = None
    disabled:              Optional[bool] = None
    maintain_stock:        Optional[bool] = None

    item_group_id: Optional[str] = None

    stock_uom_id:         Optional[str] = None
    purchase_uom_id:      Optional[str] = None
    sales_uom_id:         Optional[str] = None
    manufacturing_uom_id: Optional[str] = None
    production_uom_id:    Optional[str] = None
    weight_uom_id:        Optional[str] = None

    allow_fractional_qty:  Optional[bool] = None
    decimal_precision:     Optional[int] = None

    has_batch_no:         Optional[bool] = None
    has_serial_no:        Optional[bool] = None
    has_expiry_date:      Optional[bool] = None
    shelf_life_in_days:   Optional[int] = None
    warranty_tracking:    Optional[bool] = None
    warranty_period:      Optional[int] = None
    warranty_days:        Optional[int] = None
    valuation_method:     Optional[str] = None
    allow_negative_stock: Optional[bool] = None

    reorder_level:  Optional[float] = None
    reorder_qty:    Optional[float] = None
    safety_stock:   Optional[float] = None
    lead_time_days: Optional[int] = None
    opening_stock:  Optional[float] = None
    valuation_rate: Optional[float] = None
    default_warehouse:          Optional[str] = None
    default_purchase_warehouse: Optional[str] = None
    default_sales_warehouse:    Optional[str] = None
    transit_warehouse:          Optional[str] = None

    preferred_supplier:         Optional[str] = None
    min_order_qty:              Optional[float] = None
    max_order_qty:              Optional[float] = None
    purchase_lead_time:         Optional[int] = None
    last_purchase_rate:         Optional[float] = None
    allow_purchase:             Optional[bool] = None
    is_customer_provided_item:  Optional[bool] = None
    delivered_by_supplier:      Optional[bool] = None
    country_of_origin:          Optional[str] = None

    standard_rate:     Optional[float] = None
    selling_price:     Optional[float] = None
    min_selling_price: Optional[float] = None
    max_discount:      Optional[float] = None
    grant_commission:  Optional[bool] = None
    allow_sales:       Optional[bool] = None

    purchase_price:    Optional[float] = None
    wholesale_price:   Optional[float] = None
    retail_price:      Optional[float] = None
    distributor_price: Optional[float] = None
    currency:          Optional[str] = None

    tax_category:    Optional[str] = None
    tax_code:        Optional[str] = None
    gst_rate:        Optional[float] = None
    cgst:            Optional[float] = None
    sgst:            Optional[float] = None
    igst:            Optional[float] = None
    is_zero_rated:   Optional[bool] = None
    is_exempt:       Optional[bool] = None
    allow_alternative_item:        Optional[bool] = None
    default_material_request_type: Optional[str] = None

    default_bom:       Optional[str] = None
    routing:           Optional[str] = None
    scrap_percentage:  Optional[float] = None
    yield_percentage:  Optional[float] = None
    make_to_stock:     Optional[bool] = None
    make_to_order:     Optional[bool] = None
    include_item_in_manufacturing:       Optional[bool] = None
    supply_raw_materials_for_purchase:   Optional[bool] = None

    quality_inspection_required: Optional[bool] = None
    incoming_inspection:         Optional[bool] = None
    outgoing_inspection:         Optional[bool] = None

    weight_per_unit:  Optional[float] = None
    length:           Optional[float] = None
    width:            Optional[float] = None
    height:           Optional[float] = None
    volume:           Optional[float] = None
    net_weight:       Optional[float] = None
    gross_weight:     Optional[float] = None
    pack_size:        Optional[str] = None
    units_per_box:    Optional[int] = None
    units_per_carton: Optional[int] = None
    pallet_quantity:  Optional[int] = None

    income_account:    Optional[str] = None
    expense_account:   Optional[str] = None
    inventory_account: Optional[str] = None
    cost_center:       Optional[str] = None
    standard_cost:     Optional[float] = None
    enable_deferred_expense: Optional[bool] = None
    enable_deferred_revenue: Optional[bool] = None

    has_variants:     Optional[bool] = None
    variant_of:       Optional[str] = None
    variant_based_on: Optional[str] = None
    manufacturer:     Optional[str] = None

    end_of_life: Optional[datetime] = None

    # Child tables
    barcodes:            Optional[List[ItemBarcodeBase]] = None
    uom_conversions:     Optional[List[ItemUOMConversionInput]] = None
    auto_reorder:        Optional[List[ItemAutoReorderInput]] = None
    supplier_items:      Optional[List[ItemSupplierInput]] = None
    customer_items:      Optional[List[ItemCustomerInput]] = None
    price_list_items:    Optional[List[ItemPriceListInput]] = None
    tax_mappings:        Optional[List[ItemTaxMappingInput]] = None
    company_defaults:    Optional[List[ItemCompanyDefaultInput]] = None
    variant_attributes:  Optional[List[ItemVariantAttributeInput]] = None
    item_attributes:     Optional[List[ItemAttributeInput]] = None


class ItemMasterResponse(BaseModel):
    """Returned by GET/POST/PUT endpoints — mirrors _enrich_item() dict."""
    model_config = ConfigDict(from_attributes=True)

    item_code:      str
    item_name:      str
    alternate_name: Optional[str] = None
    description:    Optional[str] = None
    image:          Optional[str] = None
    brand:          Optional[str] = None
    model_number:   Optional[str] = None
    barcode:        Optional[str] = None
    barcode_type:   Optional[str] = None
    hsn_sac_code:   Optional[str] = None
    sku:            Optional[str] = None
    tags:           Optional[str] = None
    qr_code:        Optional[str] = None
    status:         Optional[str] = None
    has_variants:   Optional[bool] = None
    variant_of:     Optional[str] = None

    is_stock_item:    Optional[bool] = None
    is_service_item:  Optional[bool] = None
    is_sales_item:    Optional[bool] = None
    is_purchase_item: Optional[bool] = None
    is_fixed_asset:   Optional[bool] = None
    is_asset_item:    Optional[bool] = None
    is_manufactured_item:  Optional[bool] = None
    is_subcontracted_item: Optional[bool] = None
    disabled:         Optional[bool] = None
    maintain_stock:   Optional[bool] = None

    item_group_id:   Optional[str] = None
    item_group_name: Optional[str] = None

    stock_uom_id:         Optional[str] = None
    stock_uom_name:       Optional[str] = None
    purchase_uom_id:      Optional[str] = None
    purchase_uom_name:    Optional[str] = None
    sales_uom_id:         Optional[str] = None
    sales_uom_name:       Optional[str] = None
    manufacturing_uom_id: Optional[str] = None
    manufacturing_uom_name: Optional[str] = None
    production_uom_id:    Optional[str] = None
    production_uom_name:  Optional[str] = None
    weight_uom_id:        Optional[str] = None
    weight_uom_name:      Optional[str] = None

    allow_fractional_qty:  Optional[bool] = None
    decimal_precision:     Optional[int] = None

    has_batch_no:         Optional[bool] = None
    has_serial_no:        Optional[bool] = None
    has_expiry_date:      Optional[bool] = None
    shelf_life_in_days:   Optional[int] = None
    warranty_tracking:    Optional[bool] = None
    warranty_period:      Optional[int] = None
    warranty_days:        Optional[int] = None
    valuation_method:     Optional[str] = None
    allow_negative_stock: Optional[bool] = None

    reorder_level:  Optional[float] = None
    reorder_qty:    Optional[float] = None
    safety_stock:   Optional[float] = None
    lead_time_days: Optional[int] = None
    opening_stock:  Optional[float] = None
    valuation_rate: Optional[float] = None
    default_warehouse:          Optional[str] = None
    default_warehouse_name:     Optional[str] = None
    default_purchase_warehouse: Optional[str] = None
    default_purchase_warehouse_name: Optional[str] = None
    default_sales_warehouse:    Optional[str] = None
    default_sales_warehouse_name: Optional[str] = None
    transit_warehouse:          Optional[str] = None
    transit_warehouse_name:     Optional[str] = None

    preferred_supplier:         Optional[str] = None
    min_order_qty:              Optional[float] = None
    max_order_qty:              Optional[float] = None
    purchase_lead_time:         Optional[int] = None
    last_purchase_rate:         Optional[float] = None
    allow_purchase:             Optional[bool] = None
    is_customer_provided_item:  Optional[bool] = None
    delivered_by_supplier:      Optional[bool] = None
    country_of_origin:          Optional[str] = None

    standard_rate:     Optional[float] = None
    standard_selling_rate: Optional[float] = None
    selling_price:     Optional[float] = None
    min_selling_price: Optional[float] = None
    max_discount:      Optional[float] = None
    grant_commission:  Optional[bool] = None
    allow_sales:       Optional[bool] = None

    purchase_price:    Optional[float] = None
    wholesale_price:   Optional[float] = None
    retail_price:      Optional[float] = None
    distributor_price: Optional[float] = None
    currency:          Optional[str] = None

    tax_category_id:   Optional[int] = None
    tax_category:      Optional[str] = None
    tax_code:          Optional[str] = None
    gst_rate:          Optional[float] = None
    cgst:              Optional[float] = None
    sgst:              Optional[float] = None
    igst:              Optional[float] = None
    is_zero_rated:     Optional[bool] = None
    is_exempt:         Optional[bool] = None
    allow_alternative_item:        Optional[bool] = None
    default_material_request_type: Optional[str] = None

    default_bom:       Optional[str] = None
    routing:           Optional[str] = None
    scrap_percentage:  Optional[float] = None
    yield_percentage:  Optional[float] = None
    make_to_stock:     Optional[bool] = None
    make_to_order:     Optional[bool] = None
    include_item_in_manufacturing:       Optional[bool] = None
    supply_raw_materials_for_purchase:   Optional[bool] = None

    quality_inspection_required: Optional[bool] = None
    incoming_inspection:         Optional[bool] = None
    outgoing_inspection:         Optional[bool] = None

    weight_per_unit:  Optional[float] = None
    length:           Optional[float] = None
    width:            Optional[float] = None
    height:           Optional[float] = None
    volume:           Optional[float] = None
    net_weight:       Optional[float] = None
    gross_weight:     Optional[float] = None
    pack_size:        Optional[str] = None
    units_per_box:    Optional[int] = None
    units_per_carton: Optional[int] = None
    pallet_quantity:  Optional[int] = None

    income_account:      Optional[str] = None
    income_account_name: Optional[str] = None
    expense_account:     Optional[str] = None
    expense_account_name: Optional[str] = None
    inventory_account:   Optional[str] = None
    inventory_account_name: Optional[str] = None
    cost_center:         Optional[str] = None
    standard_cost:       Optional[float] = None
    enable_deferred_expense: Optional[bool] = None
    enable_deferred_revenue: Optional[bool] = None

    has_variants:     Optional[bool] = None
    variant_of:       Optional[str] = None
    variant_based_on: Optional[str] = None
    manufacturer:     Optional[str] = None

    end_of_life:  Optional[datetime] = None
    shelf_life:   Optional[int] = None

    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    updated_by: Optional[str] = None

    # Child tables (enriched dicts from _enrich_item)
    barcodes:            Optional[List[dict]] = []
    uom_conversions:     Optional[List[dict]] = []
    auto_reorder:        Optional[List[dict]] = []
    supplier_items:      Optional[List[dict]] = []
    customer_items:      Optional[List[dict]] = []
    price_list_items:    Optional[List[dict]] = []
    tax_mappings:        Optional[List[dict]] = []
    company_defaults:    Optional[List[dict]] = []
    variant_attributes:  Optional[List[dict]] = []
    item_attributes:     Optional[List[dict]] = []


class ItemMasterListResponse(BaseModel):
    """Lightweight response for list endpoint."""
    model_config = ConfigDict(from_attributes=True)

    item_code:       str
    item_name:       str
    image:           Optional[str] = None
    brand:           Optional[str] = None
    status:          Optional[str] = None
    disabled:        Optional[bool] = None
    is_stock_item:   Optional[bool] = None
    is_sales_item:   Optional[bool] = None
    is_purchase_item: Optional[bool] = None
    is_fixed_asset:  Optional[bool] = None
    has_variants:    Optional[bool] = None
    item_group_id:   Optional[str] = None
    item_group_name: Optional[str] = None
    stock_uom_id:    Optional[str] = None
    stock_uom_name:  Optional[str] = None
    standard_rate:   Optional[float] = None
    valuation_rate:  Optional[float] = None
    selling_price:   Optional[float] = None
    created_at:      Optional[datetime] = None


class ItemVariantSummary(BaseModel):
    """Lightweight variant info for template's variant list."""
    model_config = ConfigDict(from_attributes=True)

    item_code:  str
    item_name:  str
    status:     Optional[str] = None
    disabled:   Optional[bool] = None
    image:      Optional[str] = None


class ChangeStockUOMRequest(BaseModel):
    new_stock_uom_id: str


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    assigned_to: Optional[str] = None
    assigned_group: Optional[str] = None
    priority: str = "Medium"
    status: str = "Open"

class TaskCreate(TaskBase):
    lead_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    customer_id: Optional[str] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    assigned_to: Optional[str] = None
    assigned_group: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None

class TaskResponse(TaskBase):
    id: str
    lead_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    customer_id: Optional[str] = None
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Todo Schema (for your endpoint)
class TodoCreate(BaseModel):
    assigned_to: str
    assigned_group: Optional[str] = None
    due_date: Optional[date] = None
    priority: str = "Medium"
    comment: Optional[str] = None

# QUOTATION SCHEMAS


from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import date

# Child Schemas
class ItemSchema(BaseModel):
    item_code: str
    item_name: Optional[str] = None
    uom: Optional[str] = None
    stock_uom: Optional[str] = None
    conversion_factor: Optional[float] = 1.0
    warehouse: Optional[str] = None
    delivery_warehouse: Optional[str] = None
    valuation_rate: Optional[float] = None
    qty: float = 0.0
    quantity: Optional[float] = None
    rate: float = 0.0
    amount: float = 0.0
    batch_no: Optional[str] = None
    serial_no: Optional[str] = None
    serial_and_batch_bundle: Optional[str] = None
    manufacturing_date: Optional[Union[date, str]] = None
    expiry_date: Optional[Union[date, str]] = None



class ItemAttributeValueBase(BaseModel):
    value: str
    abbreviation: Optional[str] = None
    is_active: Optional[bool] = True

class ItemAttributeCreate(BaseModel):
    attribute_name: str
    description: Optional[str] = None
    is_numeric: Optional[bool] = False
    is_active: Optional[bool] = True
    values: Optional[List[ItemAttributeValueBase]] = []

class ItemAttributeUpdate(BaseModel):
    attribute_name: Optional[str] = None
    description: Optional[str] = None
    is_numeric: Optional[bool] = None
    is_active: Optional[bool] = None
    values: Optional[List[ItemAttributeValueBase]] = None

class ItemAttributeResponse(BaseModel):
    id: str
    attribute_name: str
    description: Optional[str] = None
    is_numeric: Optional[bool] = False
    is_active: Optional[bool] = True
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    created_by: Optional[str] = None
    values: Optional[List[ItemAttributeValueBase]] = []

    model_config = ConfigDict(from_attributes=True)

class TaxSchema(BaseModel):
    type: str
    account_head: str
    tax_rate: float
    net_amount: Optional[float] = 0.0
    amount: float
    total: float

class PaymentScheduleSchema(BaseModel):
    payment_term: str
    description: Optional[str] = None
    due_date: Optional[date] = None
    invoice_portion: Optional[str] = None
    payment_amount: float

# Nested Object Schemas
class TotalsSchema(BaseModel):
    total_qty: float
    net_total: float
    total_taxes: float
    grand_total: float
    in_words: Optional[str] = None

class TermsDataSchema(BaseModel):
    payment_terms_template: Optional[str] = None
    terms: Optional[str] = None
    term_details: Optional[str] = None

class MoreInfoDataSchema(BaseModel):
    auto_repeat: Optional[str] = None
    letter_head: Optional[str] = None
    print_heading: Optional[str] = None
    group_same_items: bool = False
    print_language: str = "English"
    lost_reasons: Optional[str] = None
    competitors: Optional[str] = None
    source: Optional[str] = None
    campaign: Optional[str] = None
    medium: Optional[str] = None
    content: Optional[str] = None
    status: str = "Draft"
    opportunity: Optional[str] = None
    territory: Optional[str] = None
    market_segment: Optional[str] = None
    supplier_quotation: Optional[str] = None


class QuotationCreate(BaseModel):
    quotation_owner: Optional[str] = None
    assigned_to: Optional[str] = None
    tags: Optional[str] = None
    # Header fields
    series: str
    date: date
    order_type: str
    quotation_to: str
    valid_till: Optional[str] = None
    customer: str
    scan_barcode: Optional[str] = None
    tax_category: Optional[str] = None
    shipping_rule: Optional[str] = None
    incoterm: Optional[str] = None
    tax_template: Optional[str] = None
    disable_rounded_total: bool = False
    amended_from: Optional[int] = None
    
    # --- NEWLY ADDED FIELDS ---
    currency: Optional[str] = None
    price_list: Optional[str] = None
    exchange_rate: Optional[float] = 1.0
    ignore_pricing_rule: bool = False

    # Additional Discount
    apply_additional_discount_on: Optional[str] = "Grand Total"
    additional_discount_percentage: Optional[float] = None
    additional_discount_amount: Optional[float] = None
    coupon_code: Optional[str] = None
    referral_sales_partner: Optional[str] = None
    
    addresses: Optional[List[dict]] = None

    # Nested JSON Objects
    totals: TotalsSchema
    termsData: TermsDataSchema
    moreInfoData: MoreInfoDataSchema

    # Arrays (Child Tables)
    items: List[ItemSchema]
    taxes: List[TaxSchema]
    paymentSchedules: List[PaymentScheduleSchema]
    custom_fields: Optional[dict] = {}


class QuotationResponse(BaseModel):
    id: int
    custom_fields: Optional[dict] = {}
    quotation_owner: Optional[str] = None
    assigned_to: Optional[str] = None
    tags: Optional[str] = None
    
    # Header fields
    series: str
    date: date
    order_type: str
    quotation_to: str
    valid_till: Optional[date] = None
    customer: str
    scan_barcode: Optional[str] = None
    tax_category: Optional[str] = None
    shipping_rule: Optional[str] = None
    incoterm: Optional[str] = None
    tax_template: Optional[str] = None
    disable_rounded_total: bool = False
    
    # --- NEWLY ADDED FIELDS ---
    currency: Optional[str] = None
    price_list: Optional[str] = None
    exchange_rate: Optional[float] = 1.0
    ignore_pricing_rule: bool = False

    # Additional Discount
    apply_additional_discount_on: Optional[str] = "Grand Total"
    additional_discount_percentage: Optional[float] = None
    additional_discount_amount: Optional[float] = None
    coupon_code: Optional[str] = None
    referral_sales_partner: Optional[str] = None

    # Totals (Flattened to match DB & React frontend)
    total_qty: Optional[float] = 0.0
    net_total: Optional[float] = 0.0
    total_taxes: Optional[float] = 0.0
    grand_total: Optional[float] = 0.0
    in_words: Optional[str] = None

    # Terms (Flattened)
    payment_terms_template: Optional[str] = None
    terms: Optional[str] = None
    term_details: Optional[str] = None

    # More Info (Flattened)
    auto_repeat: Optional[str] = None
    letter_head: Optional[str] = None
    print_heading: Optional[str] = None
    group_same_items: Optional[bool] = False
    print_language: Optional[str] = "English"
    lost_reasons: Optional[str] = None
    competitors: Optional[str] = None
    source: Optional[str] = None
    campaign: Optional[str] = None
    medium: Optional[str] = None
    content: Optional[str] = None
    status: Optional[str] = "Draft"
    docstatus: Optional[int] = 0
    amended_from: Optional[int] = None
    opportunity: Optional[str] = None
    territory: Optional[str] = None
    market_segment: Optional[str] = None
    supplier_quotation: Optional[str] = None

    # Child Arrays
    items: List[ItemSchema] = []
    taxes: List[TaxSchema] = []
    payment_schedules: List[PaymentScheduleSchema] = []

    class Config:
        from_attributes = True

# ══════════════════════════════════════════════════════════════
#  UOM BARCODE
# ══════════════════════════════════════════════════════════════
 
class UOMBarcodeBase(BaseModel):
    barcode:      str
    barcode_type: Optional[str] = None
    is_active:    Optional[bool] = True
 
 
class UOMBarcodeCreate(UOMBarcodeBase):
    pass
 
 
class UOMBarcodeResponse(UOMBarcodeBase):
    id:         int
    uom_id:     str
    created_at: datetime
 
    model_config = ConfigDict(from_attributes=True)
 
 
# ══════════════════════════════════════════════════════════════
#  UOM CONVERSION  (global)
# ══════════════════════════════════════════════════════════════
 
class UOMConversionBase(BaseModel):
    from_uom_id:       str
    to_uom_id:         str
    conversion_factor: float
    is_active:         Optional[bool] = True
    is_density_dependent: Optional[bool] = False
 
    @field_validator("conversion_factor")
    @classmethod
    def factor_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError("conversion_factor must be greater than zero")
        return v
 
    @model_validator(mode="after")
    def no_self_conversion(self):
        if self.from_uom_id == self.to_uom_id:
            raise ValueError("from_uom and to_uom cannot be the same")
        return self
 
 
class UOMConversionCreate(UOMConversionBase):
    pass
 
 
class UOMConversionUpdate(BaseModel):
    conversion_factor: Optional[float] = None
    is_active:         Optional[bool]  = None
    is_density_dependent: Optional[bool] = None
 
    @field_validator("conversion_factor")
    @classmethod
    def factor_positive(cls, v):
        if v is not None and v <= 0:
            raise ValueError("conversion_factor must be greater than zero")
        return v
 
 
class UOMConversionResponse(UOMConversionBase):
    id:           int
    from_uom_name: Optional[str] = None   # populated in endpoint
    to_uom_name:   Optional[str] = None
    created_at:   datetime
    updated_at:   Optional[datetime] = None
 
    model_config = ConfigDict(from_attributes=True)
 
 
# ══════════════════════════════════════════════════════════════
#  UOM MASTER
# ══════════════════════════════════════════════════════════════
 
class UOMMasterBase(BaseModel):
    uom_name:       str
    uom_short_name: Optional[str] = None
    uom_code:       Optional[str] = None
    description:    Optional[str] = None
    is_active:      Optional[bool] = True
    uom_type:       Optional[str] = None   # Count / Weight / Volume / Length / Time / Packaging
 
    # Classification
    is_inventory_uom: Optional[bool] = False
    is_packaging_uom: Optional[bool] = False
    is_weight_uom:    Optional[bool] = False
    is_volume_uom:    Optional[bool] = False
    is_sales_uom:     Optional[bool] = False
    is_purchase_uom:  Optional[bool] = False
 
    # Decimal control
    allow_fraction:    Optional[bool] = True
    decimal_precision: Optional[int]  = 2
 
    # Hierarchy
    packaging_level: Optional[int] = 0
    custom_fields:   Optional[Dict[str, Any]] = None
 
 
class UOMConversionCreateNested(BaseModel):
    to_uom_id:         str
    conversion_factor: float
    is_active:         Optional[bool] = True
    is_density_dependent: Optional[bool] = False

    @field_validator("conversion_factor")
    @classmethod
    def factor_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError("conversion_factor must be greater than zero")
        return v

class UOMMasterCreate(UOMMasterBase):
    barcodes:    Optional[List[UOMBarcodeCreate]]    = []
    conversions: Optional[List[UOMConversionCreateNested]] = []
 
 
class UOMMasterUpdate(BaseModel):
    uom_name:         Optional[str]  = None
    uom_short_name:   Optional[str]  = None
    uom_code:         Optional[str]  = None
    description:      Optional[str]  = None
    is_active:        Optional[bool] = None
    uom_type:         Optional[str]  = None
    is_inventory_uom: Optional[bool] = None
    is_packaging_uom: Optional[bool] = None
    is_weight_uom:    Optional[bool] = None
    is_volume_uom:    Optional[bool] = None
    is_sales_uom:     Optional[bool] = None
    is_purchase_uom:  Optional[bool] = None
    allow_fraction:   Optional[bool] = None
    decimal_precision:Optional[int]  = None
    packaging_level:  Optional[int]  = None
    barcodes:         Optional[List[UOMBarcodeCreate]] = None
    custom_fields:    Optional[Dict[str, Any]] = None
 
 
class UOMMasterResponse(UOMMasterBase):
    id:          str
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)
    created_at:  datetime
    updated_at:  Optional[datetime] = None
    created_by:  Optional[str]      = None
    barcodes:    List[UOMBarcodeResponse]    = []
    conversions: List[UOMConversionResponse] = []

    @field_validator("custom_fields", mode="before")
    @classmethod
    def coerce_custom_fields(cls, v):
        return v if isinstance(v, dict) else {}
 
    model_config = ConfigDict(from_attributes=True)
 
 
# ══════════════════════════════════════════════════════════════
#  ITEM UOM CONVERSION  (child table)
# ══════════════════════════════════════════════════════════════
 
class ItemUOMConversionBase(BaseModel):
    uom_id:            str
    conversion_factor: float
 
    is_default_purchase_uom: Optional[bool] = False
    is_default_sales_uom:    Optional[bool] = False
    is_default_stock_uom:    Optional[bool] = False
 
    packaging_level:  Optional[int]   = 0
    weight_per_unit:  Optional[float] = None
    volume_per_unit:  Optional[float] = None
    weight_uom_id:    Optional[str]   = None
    volume_uom_id:    Optional[str]   = None
    barcode:          Optional[str]   = None
    is_active:        Optional[bool]  = True
 
    @field_validator("conversion_factor")
    @classmethod
    def factor_positive(cls, v):
        if v <= 0:
            raise ValueError("conversion_factor must be greater than zero")
        return v
 
 
class ItemUOMConversionCreate(ItemUOMConversionBase):
    pass
 
 
class ItemUOMConversionUpdate(BaseModel):
    conversion_factor:       Optional[float] = None
    is_default_purchase_uom: Optional[bool]  = None
    is_default_sales_uom:    Optional[bool]  = None
    is_default_stock_uom:    Optional[bool]  = None
    packaging_level:         Optional[int]   = None
    weight_per_unit:         Optional[float] = None
    volume_per_unit:         Optional[float] = None
    weight_uom_id:           Optional[str]   = None
    volume_uom_id:           Optional[str]   = None
    barcode:                 Optional[str]   = None
    is_active:               Optional[bool]  = None
 
 
class ItemUOMConversionResponse(ItemUOMConversionBase):
    id:         int
    item_id:    str
    uom_name:   Optional[str] = None    # populated in endpoint
    created_at: datetime
    updated_at: Optional[datetime] = None
 
    model_config = ConfigDict(from_attributes=True)
 
 
# ══════════════════════════════════════════════════════════════
#  UOM SETTINGS
# ══════════════════════════════════════════════════════════════
 
class UOMSettingsSchema(BaseModel):
    allow_fractional_qty:        Optional[bool] = True
    enable_auto_conversion:      Optional[bool] = True
    enable_packaging_hierarchy:  Optional[bool] = True
    restrict_invalid_conversion: Optional[bool] = True
    enable_barcode_uom:          Optional[bool] = True
    default_decimal_precision:   Optional[int]  = 2
 
 
class UOMSettingsResponse(UOMSettingsSchema):
    id:         int
    updated_at: Optional[datetime] = None
    updated_by: Optional[str]      = None
 
    model_config = ConfigDict(from_attributes=True)
 
 
# ══════════════════════════════════════════════════════════════
#  CONVERSION CALCULATOR  (utility request / response)
# ══════════════════════════════════════════════════════════════
 
class ConvertQtyRequest(BaseModel):
    """
    Ask the system: "How many <to_uom> is <qty> <from_uom>?"
    Optionally pass item_id to use item-specific rules.
    """
    qty:         float
    from_uom_id: str
    to_uom_id:   str
    item_id:     Optional[str] = None   # item-specific override
 
 
class ConvertQtyResponse(BaseModel):
    qty:              float
    from_uom_id:      str
    from_uom_name:    str
    to_uom_id:        str
    to_uom_name:      str
    converted_qty:    float
    conversion_factor: float
    item_id:          Optional[str] = None
 
 
# ══════════════════════════════════════════════════════════════
#  BARCODE LOOKUP  (utility)
# ══════════════════════════════════════════════════════════════
 
class BarcodeLookupResponse(BaseModel):
    barcode:           str
    uom_id:            str
    uom_name:          str
    item_id:           Optional[str] = None   # set if found in item-level barcode
    conversion_factor: Optional[float] = None
    barcode_type:      Optional[str] = None
    source:            Optional[str] = None

import re
from datetime import date, datetime
from typing import List, Optional
from decimal import Decimal
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator
from app.models import SupplierStatus, CommMethod

class SupplierDocumentCreate(BaseModel):
    document_type: str = Field(..., max_length=100)
    document_number: str = Field(..., max_length=100)
    expiry_date: Optional[date] = None
    attachment_url: str = Field(..., max_length=512)

class SupplierDocumentResponse(SupplierDocumentCreate):
    id: int
    verification_status: str
    verified_by: Optional[str] = None
    verification_date: Optional[datetime] = None
    class Config:
        from_attributes = True

class SupplierAccountBase(BaseModel):
    company: str = Field(..., max_length=255)
    default_account: Optional[str] = Field(None, max_length=150)
    advance_account: Optional[str] = Field(None, max_length=150)

class SupplierAccountCreate(SupplierAccountBase):
    pass

class SupplierAccountResponse(SupplierAccountBase):
    id: int
    supplier_id: int
    class Config:
        from_attributes = True

class SupplierBaseSchema(BaseModel):
    supplier_owner: Optional[str] = None
    supplier_name: str = Field(..., max_length=255)
    legal_name: str = Field(..., max_length=255)
    naming_series: Optional[str] = Field(default="SUP-.YYYY.-.#####", description="Naming Series must be selected")
    supplier_type: str = Field(..., max_length=50) 
    supplier_group: str = Field(..., max_length=100)
    territory_id: Optional[int] = None
    supplier_since: Optional[date] = None
    assigned_buyer: Optional[str] = Field(None, max_length=100)
    
    primary_contact: str = Field(..., max_length=255)
    designation: Optional[str] = Field(None, max_length=100)
    mobile_number: str = Field(..., max_length=30)
    alt_number: Optional[str] = Field(None, max_length=30)
    email: EmailStr
    whatsapp: Optional[str] = Field(None, max_length=30)
    website: Optional[str] = Field(None, max_length=255)
    pref_communication: CommMethod = CommMethod.EMAIL
    
    trn_vat_number: Optional[str] = Field(None, max_length=50)
    trade_license_no: Optional[str] = Field(None, max_length=100)
    trade_license_expiry: Optional[date] = None
    company_reg_no: Optional[str] = Field(None, max_length=100)
    tax_category: Optional[str] = Field(None, max_length=100)
    customs_code: Optional[str] = Field(None, max_length=50)
    
    currency: Optional[str] = Field("INR", max_length=10)
    payment_terms: Optional[str] = Field(None, max_length=100)
    payment_terms_template_id: Optional[int] = None
    credit_days: int = Field(0, ge=0)
    credit_limit: Decimal = Field(Decimal("0.00"), ge=0)
    purchase_category: Optional[str] = Field(None, max_length=100)
    lead_time_days: int = Field(0, ge=0)
    moq: Decimal = Field(Decimal("0.00"), ge=0)
    
    is_frozen: bool = False
    is_disabled: bool = False
    allow_purchase_invoice_without_po: bool = False
    allow_purchase_invoice_without_pr: bool = False
    block_supplier: bool = False
    freeze_reason: Optional[str] = None
    internal_notes: Optional[str] = None
    custom_fields: Optional[dict] = {}

    @field_validator('mobile_number')
    def validate_mobile_format(cls, v):
        pattern = r"^\+?[1-9]\d{1,14}$"
        if not re.match(pattern, v.strip()):
            raise ValueError("Mobile number must match global E.164 international standard format.")
        return v.strip()

    @model_validator(mode='after')
    def enforce_onboarding_rules(self) -> 'SupplierBaseSchema':
        if self.supplier_type.lower() == "company" and not self.trn_vat_number:
            raise ValueError("TRN / VAT string index field parameter is strictly mandatory for corporate company profiles.")
        if self.is_frozen and (not self.freeze_reason or not self.freeze_reason.strip()):
            raise ValueError("An explicit textual freeze_reason justification is mandatory if freeze status is true.")
        return self

# Input request schema mapped directly to client POST workflows
class SupplierCreateSchema(SupplierBaseSchema):
    supplier_code: Optional[str] = None
    addresses: List[AddressCreate] = [] # References your shared Address core schema
    documents: List[SupplierDocumentCreate] = []
    accounts: List[SupplierAccountCreate] = []

class SupplierResponseSchema(SupplierBaseSchema):
    id: int
    supplier_code: str
    status: SupplierStatus
    addresses: List[AddressResponse] = [] # References your shared Address return parameters schema
    documents: List[SupplierDocumentResponse] = []
    accounts: List[SupplierAccountResponse] = []
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True

class SupplierListResponseSchema(BaseModel):
    total_records: int
    data: List[SupplierResponseSchema]


class SupplierGroupBaseSchema(BaseModel):
    supplier_group_name: str = Field(..., max_length=100, min_length=2)
    parent_supplier_group: Optional[str] = None
    is_group: Optional[bool] = False
    default_payment_terms: Optional[str] = Field(None, max_length=150)
    custom_fields: Optional[Dict[str, Any]] = None

class SupplierGroupCreateSchema(SupplierGroupBaseSchema):
    pass

class SupplierGroupUpdateSchema(BaseModel):
    supplier_group_name: Optional[str] = None
    parent_supplier_group: Optional[str] = None
    is_group: Optional[bool] = None
    default_payment_terms: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None

class SupplierGroupResponseSchema(SupplierGroupBaseSchema):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SupplierGroupListResponseSchema(BaseModel):
    total_records: int
    data: List[SupplierGroupResponseSchema]

    class Config:
        from_attributes = True


class CostCenterBase(BaseModel):
    cost_center_name: str
    cost_center_number: Optional[str] = None
    parent_cost_center_id: Optional[int] = None
    company_id: str 
    is_group: bool = False
    disabled: bool = False
    custom_fields: Optional[Dict[str, Any]] = None
# Schema for creating a new Cost Center
class CostCenterCreate(CostCenterBase):
    pass


# Schema for updating a Cost Center
class CostCenterUpdate(BaseModel):
    cost_center_name: Optional[str] = None
    cost_center_number: Optional[str] = None
    parent_cost_center_id: Optional[int] = None
    company_id: Optional[str] = None
    is_group: Optional[bool] = None
    disabled: Optional[bool] = None
    custom_fields: Optional[Dict[str, Any]] = None

# Schema for returning a Cost Center (includes children for tree structure)
class CostCenterResponse(CostCenterBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    children: List["CostCenterResponse"] = []  # For hierarchical display

    model_config = ConfigDict(from_attributes=True)

# Update the forward reference for the List response
CostCenterResponse.model_rebuild()





# SALES ORDER 

# --- SalesPerson Schemas ---


class SalesTeamSchema(BaseModel):
    sales_person: str
    contribution: float = 0.0
    contribution_net_total: float = 0.0
    commission_rate: float = 0.0
    incentives: float = 0.0

# --- Main Form Schema ---
class SalesOrderCreate(BaseModel):
    lead_id: Optional[str] = None
    assigned_to: Optional[str] = None
    tags: Optional[str] = None
    customer: str
    delivery_date: Optional[date] = None
    order_type: Optional[str] = None
    current_date: date
    series: Optional[str] = None
    cost_center: Optional[str] = None
    project: Optional[str] = None
    currency: Optional[str] = ""
    price_list: Optional[str] = None
    mode_of_payment: Optional[str] = None
    tax_category: Optional[str] = None
    sales_taxes_template: Optional[str] = None
    quotation_id: Optional[int] = None
    
    # Totals
    total_quantity: Optional[float] = 0.0
    subtotal: Optional[float] = 0.0
    total_taxes: Optional[float] = 0.0
    net_total: Optional[float] = 0.0
    grand_total: Optional[float] = 0.0
    advance_paid: Optional[float] = 0.0
    additional_discount_amount: Optional[float] = 0.0
    additional_discount_percent: Optional[float] = 0.0
    additional_discount_on: Optional[str] = ""
    coupon_code: Optional[str] = None
    coupon_discount_amount: Optional[float] = 0.0


    # Address and Contact fields
    customer_address: Optional[str] = None
    contact_person: Optional[str] = None
    territory: Optional[str] = None
    shipping_address_name: Optional[str] = None
    dispatch_address_name: Optional[str] = None
    customer_gstin: Optional[str] = None
    company_address_name: Optional[str] = None
    company_contact_person: Optional[str] = None
    company_trn: Optional[str] = None
    company_address_display: Optional[str] = None

    
    # Missing optional fields
    payment_terms: Optional[str] = None
    delivery_terms: Optional[str] = None
    tc_name: Optional[str] = None
    tc_details: Optional[str] = None
    source: Optional[str] = None
    campaign: Optional[str] = None
    inter_company_order_reference: Optional[str] = None
    company: Optional[str] = None
    amended_from: Optional[str] = None
    sales_partner: Optional[str] = None
    commission_rate: Optional[float] = 0.0
    total_commission: Optional[float] = 0.0
    letter_head: Optional[str] = None
    group_same_items: Optional[bool] = False
    doc_status: Optional[str] = "Draft"
    custom_fields: Optional[dict] = {}

    
    # Nested Arrays
    items: List[ItemSchema]
    sales_taxes: List[TaxSchema]
    sales_team: Optional[List[SalesTeamSchema]] = []
    payment_schedule: Optional[List[PaymentScheduleSchema]] = []
class SalesOrder(SalesOrderCreate):
    id: int
    has_delivery_note: Optional[bool] = False
    has_sales_invoice: Optional[bool] = False

    class Config:
        from_attributes = True



# PROJECT



from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import date, time

class ProjectUserBase(BaseModel):
    user: str = Field(..., example="user@company.com")
    fullName: Optional[str] = Field(None, alias="fullName")
    viewAttachments: bool = Field(False, alias="viewAttachments")

    class Config:
        populate_by_name = True
        from_attributes = True

class ProjectCreate(BaseModel):
    series: str
    fromTemplate: Optional[str] = None
    projectName: str
    expectedStartDate: Optional[date] = None
    status: str = "Open"
    expectedEndDate: Optional[date] = None
    projectType: Optional[str] = None
    priority: str = "Medium"
    isActive: str = "Yes"
    department: Optional[str] = None
    percentCompleteMethod: str = "Task Completion"
    
    # Customer Details
    customer: Optional[str] = None
    salesOrder: Optional[str] = None
    
    # Users Table array
    users: List[ProjectUserBase] = []
    
    # Text Editor
    notes: Optional[str] = None
    
    # Costing
    estimatedCost: Optional[float] = None
    defaultCostCenter: Optional[str] = None
    company: str
    
    # Monitor Progress Conditional Fields
    collectProgress: bool = False
    holidayList: Optional[str] = None
    frequencyToCollectProgress: Optional[str] = "Hourly"
    fromTime: Optional[time] = None
    toTime: Optional[time] = None
    subject: Optional[str] = None
    message: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)

    class Config:
        populate_by_name = True



# COST CENTER DEFINED ABOVE


# PROJECT TEMPLATE



# --- Child DOCTYPE Schemas ---
class ProjectTemplateTaskBase(BaseModel):
    task: str
    subject: Optional[str] = None

class ProjectTemplateTaskCreate(ProjectTemplateTaskBase):
    pass

class ProjectTemplateTaskResponse(ProjectTemplateTaskBase):
    id: int
    project_template_id: int

    class Config:
        from_attributes = True

# --- Parent DOCTYPE Schemas ---
class ProjectTemplateBase(BaseModel):
    name: str
    project_type: Optional[str] = None

class ProjectTemplateCreate(ProjectTemplateBase):
    # This enforces that the incoming JSON has a key named exactly 'tasks'
    tasks: List[ProjectTemplateTaskCreate] = []

class ProjectTemplateResponse(ProjectTemplateBase):
    id: int
    created_at: Optional[datetime] = None
    tasks: List[ProjectTemplateTaskResponse] = []

    class Config:
        from_attributes = True


# TERMS AND CONDITIONS


from pydantic import BaseModel, Field, ConfigDict, field_validator
from datetime import datetime
from typing import Optional

class TermsBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    terms_and_conditions: str = Field(..., min_length=1)
    company: str = Field(default="", max_length=255)

class TermsCreate(TermsBase):
    pass

class TermsUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    terms_and_conditions: Optional[str] = Field(None, min_length=1)
    company: Optional[str] = Field(None, max_length=255)

class TermsResponse(BaseModel):
    id: int
    title: str
    terms_and_conditions: str
    company: str
    created_at: datetime
    updated_at: datetime

    @field_validator('terms_and_conditions', mode='before')
    @classmethod
    def map_terms_text(cls, v):
        return v

    model_config = ConfigDict(from_attributes=True)





# SALES TAXES TEMPLATE SCHEMAS


class TaxTemplateDetailSchema(BaseModel):
    type: str
    account_head: str
    tax_rate: float = 0.0
    amount: float = 0.0
    total: float = 0.0

class SalesTaxesTemplateCreate(BaseModel):
    title: str
    company: str
    is_default: bool = False
    disabled: bool = False
    is_inter_state: bool = False
    tax_category: Optional[str] = None
    taxes: List[TaxTemplateDetailSchema]

class PurchaseTaxesTemplateCreate(BaseModel):
    title: str
    company: str
    is_default: bool = False
    disabled: bool = False
    is_inter_state: bool = False
    tax_category: Optional[str] = None
    taxes: List[TaxTemplateDetailSchema]




# app/schemas.py
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

# --- INDIVIDUAL CHILD GRID ROW SCHEMAS ---
class PrintPhoneRow(BaseModel):
    phone_type: str
    phone_number: str

    class Config:
        from_attributes = True

class PrintSocialRow(BaseModel):
    platform: str
    profile_url: str

    class Config:
        from_attributes = True

class PrintAddressRow(BaseModel):
    address_title: str
    address_type: str
    address_line1: str
    city: str
    country: str

    class Config:
        from_attributes = True

# --- GLOBAL UNIVERSAL PRINT RESPONSE SCHEMA ---
class UniversalPrintResponseSchema(BaseModel):
    id: int
    
    # Captures all baseline scalar columns dynamically (strings, integers, dates)
    # e.g., {"supplier_name": "Kyle Solutions", "currency": "INR"}
    fields: Dict[str, Any] 
    
    # Explicitly maps child array structural data tables if attached to the record
    phone_numbers: Optional[List[PrintPhoneRow]] = []
    social_links: Optional[List[PrintSocialRow]] = []
    addresses: Optional[List[PrintAddressRow]] = []

    class Config:
        from_attributes = True

    
# PROJECT TYPE

from pydantic import BaseModel, ConfigDict
from typing import Optional

class ProjectTypeBase(BaseModel):
    # CRITICAL: Exact field match
    project_type: str
    description: Optional[str] = None

class ProjectTypeCreate(ProjectTypeBase):
    pass

class ProjectTypeResponse(ProjectTypeBase):
    id: int

    # Allows Pydantic to read data from SQLAlchemy ORM models
    model_config = ConfigDict(from_attributes=True)


# DEPARTMENT SCHEMAS

from pydantic import BaseModel
from typing import List, Optional

# Base Schema for all Approvers
class ApproverBase(BaseModel):
    approver: str

class ApproverResponse(ApproverBase):
    id: int
    
    class Config:
        from_attributes = True

# Department Schemas
class DepartmentBase(BaseModel):
    department_name: str
    company: str
    parent_department: Optional[str] = None
    is_group: bool = False
    disabled: bool = False
    payroll_cost_center: Optional[str] = None
    leave_block_list: Optional[str] = None

class DepartmentCreate(DepartmentBase):
    shift_request_approvers: List[ApproverBase] = []
    leave_approvers: List[ApproverBase] = []
    expense_approvers: List[ApproverBase] = []

class DepartmentResponse(DepartmentBase):
    id: int
    shift_request_approvers: List[ApproverResponse] = []
    leave_approvers: List[ApproverResponse] = []
    expense_approvers: List[ApproverResponse] = []

    class Config:
        from_attributes = True


# LEAVE BLOCK LIST SCHEMAS

from pydantic import BaseModel
from typing import List, Optional

# --- Child Schemas ---
class LeaveBlockListDateBase(BaseModel):
    block_date: str
    reason: str

class LeaveBlockListDateResponse(LeaveBlockListDateBase):
    id: int
    class Config:
        from_attributes = True

class LeaveBlockListAllowedBase(BaseModel):
    allow_user: str

class LeaveBlockListAllowedResponse(LeaveBlockListAllowedBase):
    id: int
    class Config:
        from_attributes = True

# --- Parent Schemas ---
class LeaveBlockListBase(BaseModel):
    leave_block_list_name: str
    leave_type: Optional[str] = None
    company: str = ""
    applies_to_company: bool = False

class LeaveBlockListCreate(LeaveBlockListBase):
    leave_block_list_dates: List[LeaveBlockListDateBase] = []
    leave_block_list_allowed: List[LeaveBlockListAllowedBase] = []

class LeaveBlockListResponse(LeaveBlockListBase):
    id: int
    leave_block_list_dates: List[LeaveBlockListDateResponse] = []
    leave_block_list_allowed: List[LeaveBlockListAllowedResponse] = []
    
    class Config:
        from_attributes = True


from pydantic import BaseModel
from typing import Optional
from datetime import date

class ItemTableDetailsBase(BaseModel):
    # Basic Item Info
    item_code: str
    item_name: str
    description: Optional[str] = None
    hsn_sac: Optional[str] = None
    
    # Quantity, Rate & Calculations
    quantity: float = 0.0
    rate: float = 0.0
    amount: float = 0.0 # This serves as the 'total' or 'amount'
    tax: float = 0.0 # Represents item_tax_template or percentage
    discount: float = 0.0 # Represents distributed_discount_amount
    total: float = 0.0 # Final calculation
    
    # Advanced ERP/Detailed Fields
    delivery_date: date
    ensure_delivery_serial_no: bool = False
    additional_notes: Optional[str] = None
    
    uom: str
    stock_uom: Optional[str] = "Nos"
    uom_conversion_factor: float = 1.0
    qty_as_per_stock_uom: float = 0.0
    
    price_list_rate: float = 0.0
    rate_of_stock_uom: float = 0.0
    is_free_item: bool = False
    grant_commission: bool = False
    item_tax_template: Optional[str] = None
    minimum_price: float = 0.0
    maximum_price: float = 0.0
    
    billed_amt: float = 0.0
    valuation_rate: float = 0.0
    cross_profit: float = 0.0
    
    supplier_delivers_to_customer: bool = False
    supplier: Optional[str] = None
    
    weight_per_unit: float = 0.0
    weight_uom: Optional[str] = None
    total_weight: float = 0.0
    
    delivery_warehouse: Optional[str] = None
    against_blanket_order: bool = False
    
    qty_warehouse: float = 0.0
    qty_company: float = 0.0
    
    bom_no: Optional[str] = None
    
    projected_qty: float = 0.0
    work_order_qty: float = 0.0
    ordered_qty: float = 0.0
    delivered_qty: float = 0.0
    production_plan_qty: float = 0.0
    picked_qty: float = 0.0
    
    shopping_cart_notes: Optional[str] = None
    page_break: bool = False
    
    material_request: Optional[str] = None
    material_request_item: Optional[str] = None
    
    cost_center: Optional[str] = "Main - KT"
    project: Optional[str] = None

    # Serial and Batch Tracking
    batch_no: Optional[str] = None
    serial_no: Optional[str] = None
    serial_and_batch_bundle: Optional[str] = None
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None


class ItemTableDetailsCreate(ItemTableDetailsBase):
    sales_order_id: Optional[int] = None

class ItemTableDetailsUpdate(ItemTableDetailsBase):
    pass

class ItemTableDetailsResponse(ItemTableDetailsBase):
    id: int
    sales_order_id: Optional[int] = None
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import date

# --- Child Schemas ---
class SalesPersonTargetBase(BaseModel):
    item_group: str
    fiscal_year: str
    target_qty: float = 0
    target_amount: float = 0
    target_distribution: str

class SalesPersonTargetCreate(SalesPersonTargetBase):
    pass

class SalesPersonTarget(SalesPersonTargetBase):
    id: int
    class Config:
        from_attributes = True


class SalesPersonMonthlyTargetBase(BaseModel):
    item_group: Optional[str] = None
    fiscal_year: Optional[str] = None
    target_qty: float = 0
    target_amount: float = 0
    from_date: Optional[date] = None

class SalesPersonMonthlyTargetCreate(SalesPersonMonthlyTargetBase):
    pass

class SalesPersonMonthlyTarget(SalesPersonMonthlyTargetBase):
    id: int
    class Config:
        from_attributes = True


class SalesPersonQuarterlyTargetBase(BaseModel):
    item_group: Optional[str] = None
    fiscal_year: Optional[str] = None
    target_qty: float = 0
    target_amount: float = 0
    quarter: Optional[str] = None

class SalesPersonQuarterlyTargetCreate(SalesPersonQuarterlyTargetBase):
    pass

class SalesPersonQuarterlyTarget(SalesPersonQuarterlyTargetBase):
    id: int
    class Config:
        from_attributes = True


# --- Main Sales Person Schema ---
class SalesPersonBase(BaseModel):
    sales_person_name: str
    employee_id: Optional[str] = None
    parent_sales_person_id: Optional[int] = None
    cost_centre: Optional[str] = None
    commission_rate: float = 0.0
    is_group: bool = False
    enabled: bool = True
    user_id: Optional[str] = None
    company_id: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = {}

class SalesPersonCreate(SalesPersonBase):
    sales_person_name: str = Field(..., min_length=1)
    parent_sales_person_name: Optional[str] = None
    targets: List[SalesPersonTargetCreate] = []
    monthly_targets: List[SalesPersonMonthlyTargetCreate] = []
    quarterly_targets: List[SalesPersonQuarterlyTargetCreate] = []

class SalesPerson(SalesPersonBase):
    id: int
    targets: List[SalesPersonTarget] = []
    monthly_targets: List[SalesPersonMonthlyTarget] = []
    quarterly_targets: List[SalesPersonQuarterlyTarget] = []
    
    class Config:
        from_attributes = True

        from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import date

# --- Child Schema ---
class FiscalYearCompanyBase(BaseModel):
    company: str

class FiscalYearCompanyCreate(FiscalYearCompanyBase):
    pass

class FiscalYearCompany(FiscalYearCompanyBase):
    id: int
    
    class Config:
        from_attributes = True


# --- Main Schema ---
class FiscalYearBase(BaseModel):
    year_name: str
    disabled: bool = False
    is_short_long_year: bool = False
    year_start_date: date
    year_end_date: date

class FiscalYearCreate(FiscalYearBase):
    companies: List[FiscalYearCompanyCreate] = []

class FiscalYear(FiscalYearBase):
    id: int
    companies: List[FiscalYearCompany] = []

    class Config:
        from_attributes = True


# SYSTEM SETTINGS SCHEMAS

class SystemSettingsBase(BaseModel):
    sender_email: str
    sender_name: str
    smtp_server: str
    smtp_port: int
    smtp_username: str
    smtp_password: str
    exchange_rate_api_key: Optional[str] = None

class SystemSettingsCreate(SystemSettingsBase):
    pass

class SystemSettingsUpdate(SystemSettingsBase):
    pass

class SystemSettingsResponse(SystemSettingsBase):
    id: int

    class Config:
        from_attributes = True

        # SALES INVOICE PAYMENT SCHEDULE

class SalesInvoicePaymentScheduleSchema(BaseModel):
    payment_term: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[Union[date, str]] = None
    invoice_portion: float = 0.0
    payment_amount: float = 0.0

    class Config:
        from_attributes = True

class SalesInvoiceTeamSchema(BaseModel):
    sales_person: Optional[str] = None
    contribution: float = 0.0
    contribution_net_total: float = 0.0
    commission_rate: float = 0.0
    incentives: float = 0.0

    class Config:
        from_attributes = True

class SalesInvoiceAdvanceSchema(BaseModel):
    reference_name: Optional[str] = None
    remarks: Optional[str] = None
    advance_amount: float = 0.0
    allocated_amount: float = 0.0
    difference_posting_date: Optional[Union[date, str]] = None

    class Config:
        from_attributes = True

class SalesInvoiceCreate(BaseModel):
    doc_status: Optional[str] = "Draft"
    assigned_to: Optional[str] = None
    tags: Optional[str] = None
    customer: str
    date: Union[date, str]
    posting_time: Optional[str] = None
    company_tax_id: Optional[str] = None
    edit_posting_date: Optional[bool] = False
    payment_due_date: Optional[Union[date, str]] = None
    against_issue: Optional[str] = None
    include_payment_pos: Optional[bool] = False
    is_return: Optional[bool] = False
    is_rate_adjustment: Optional[bool] = False
    discount_approval: Optional[str] = None
    series: Optional[str] = None
    sales_order: Optional[str] = None
    delivery_note: Optional[str] = None
    cost_center: Optional[str] = None
    project: Optional[str] = None
    currency: Optional[str] = None
    exchange_rate: Optional[float] = 1.0
    base_currency: Optional[str] = None
    base_amount: Optional[float] = 0.0
    debit_to: Optional[str] = None
    is_opening_entry: Optional[str] = "No"
    price_list: Optional[str] = None
    scan_barcode: Optional[str] = None
    update_stock: Optional[bool] = False
    total_quantity: Optional[float] = 0.0
    total_aed: Optional[float] = 0.0
    tax_category: Optional[str] = None
    shipping_rule: Optional[str] = None
    incoterm: Optional[str] = None
    sales_taxes_template: Optional[str] = None
    delivery_charges: Optional[float] = 0.0
    total_taxes: Optional[float] = 0.0
    grand_total: Optional[float] = 0.0
    rounding_adjustment: Optional[float] = 0.0
    use_default_cost_center: Optional[bool] = False
    redeem_loyalty_points: Optional[bool] = False
    loyalty_points: Optional[int] = 0
    loyalty_amount: Optional[float] = 0.0
    redemption_account: Optional[str] = None
    redemption_cost_center: Optional[str] = None
    rounded_total: Optional[float] = 0.0
    total_advance: Optional[float] = 0.0
    outstanding_amount: Optional[float] = 0.0
    apply_additional_discount_on: Optional[str] = None
    additional_discount_percentage: Optional[float] = 0.0
    is_cash_or_non_trade: Optional[bool] = False
    additional_discount_amount: Optional[float] = 0.0
    coupon_code: Optional[str] = None
    coupon_discount_amount: Optional[float] = 0.0
    payment_terms: Optional[str] = None
    tc_name: Optional[str] = None
    tc_details: Optional[str] = None
    letter_head: Optional[str] = None
    group_same_items: Optional[bool] = False
    
    customer_address: Optional[str] = None
    contact_person: Optional[str] = None
    territory: Optional[str] = None
    shipping_address_name: Optional[str] = None
    dispatch_address_name: Optional[str] = None
    customer_gstin: Optional[str] = None
    company_address_name: Optional[str] = None
    company_contact_person: Optional[str] = None
    company_trn: Optional[str] = None
    company_address_display: Optional[str] = None
    
    items: List[ItemSchema] = []
    sales_taxes: List[TaxSchema] = []
    payment_schedule: List[SalesInvoicePaymentScheduleSchema] = []
    sales_team: List[SalesInvoiceTeamSchema] = []
    advances: List[SalesInvoiceAdvanceSchema] = []
    addresses: Optional[List[dict]] = None
    custom_fields: Optional[dict] = {}
    

class SalesInvoice(SalesInvoiceCreate):
    id: int

    class Config:
        from_attributes = True

        # ──────────────────────────────────────────────────────────────
# DELIVERY NOTE SCHEMAS
# ──────────────────────────────────────────────────────────────

class DeliveryNoteItemSchema(BaseModel):
    item_code:   str
    item_name:   Optional[str] = None
    description: Optional[str] = None
    qty:         float = 0.0
    rate:        float = 0.0
    amount:      float = 0.0
    total:       float = 0.0
    uom:         Optional[str] = None
    batch_no:    Optional[str] = None
    serial_no:   Optional[str] = None
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None

    class Config:
        from_attributes = True


class DeliveryNoteTaxSchema(BaseModel):
    type:         str = ""
    account_head: str = ""
    tax_rate:     float = 0.0
    amount:       float = 0.0
    total:        float = 0.0

    class Config:
        from_attributes = True

class DeliveryNoteSalesTeamSchema(BaseModel):
    sales_person:           Optional[str] = None
    contribution:           float = 0.0
    contribution_net_total: float = 0.0
    commission_rate:        float = 0.0
    incentives:             float = 0.0

    class Config:
        from_attributes = True


class DeliveryNoteCreate(BaseModel):
    # Header
    series:       Optional[str] = None
    date:         Optional[Any] = None
    posting_time: Optional[str] = None
    is_return:    bool = False
    customer:     str
    sales_order:  Optional[str] = None

    # Accounting Dimensions
    cost_center: Optional[str] = None
    project:     Optional[str] = None

    # Currency & Price
    currency:   Optional[str] = ""
    exchange_rate: Optional[float] = 1.0
    base_currency: Optional[str] = ""
    base_amount: Optional[float] = 0.0
    price_list: Optional[str] = None

    # Tax
    tax_category:         Optional[str] = None
    sales_taxes_template: Optional[str] = None

    # Totals
    total_quantity:             float = 0.0
    subtotal:                   float = 0.0
    total_taxes:                float = 0.0
    net_total:                  float = 0.0
    grand_total:                float = 0.0
    additional_discount_amount:  float = 0.0
    additional_discount_percent: float = 0.0
    additional_discount_on:      Optional[str] = None
    coupon_code:                 Optional[str] = None
    coupon_discount_amount:      Optional[float] = 0.0

    # Address & Contact
    customer_address:       Optional[str] = None
    contact_person:         Optional[str] = None
    territory:              Optional[str] = None
    shipping_address_name:  Optional[str] = None
    dispatch_address_name:  Optional[str] = None
    customer_gstin:         Optional[str] = None
    company_address_name:    Optional[str] = None
    company_contact_person:  Optional[str] = None
    company_trn:             Optional[str] = None
    company_address_display: Optional[str] = None

    # Terms
    tc_name:    Optional[str] = None
    tc_details: Optional[str] = None

    # More Info
    source:                        Optional[str] = None
    campaign:                      Optional[str] = None
    inter_company_order_reference:  Optional[str] = None
    company:                       Optional[str] = None
    amended_from:                  Optional[str] = None
    letter_head:                   Optional[str] = None

    # Additional Fields
    assigned_to:                   Optional[str] = None
    set_source_warehouse:          Optional[str] = None
    tags:                          Optional[str] = None
    ignore_pricing_rule:           bool = False
    group_same_items:              bool = False

    doc_status: str = "Draft"
    custom_fields: Optional[Dict[str, Any]] = {}

    # Nested
    items:       List[DeliveryNoteItemSchema] = []
    sales_taxes: List[DeliveryNoteTaxSchema]  = []
    sales_team:  List[DeliveryNoteSalesTeamSchema] = []
    attachments: Optional[List[str]] = []



class DeliveryNote(DeliveryNoteCreate):
    id: int

    class Config:
        from_attributes = True
class SalesReturnItemSchema(BaseModel):
    item_code:   str
    item_name:   Optional[str] = None
    description: Optional[str] = None
    qty:         float = 0.0
    rate:        float = 0.0
    amount:      float = 0.0
    total:       float = 0.0
    uom:         Optional[str] = None

    class Config:
        from_attributes = True


class SalesReturnTaxSchema(BaseModel):
    type:         str = ""
    account_head: str = ""
    tax_rate:     float = 0.0
    amount:       float = 0.0
    total:        float = 0.0

    class Config:
        from_attributes = True

class SalesReturnSalesTeamSchema(BaseModel):
    sales_person:           Optional[str] = None
    contribution:           float = 0.0
    contribution_net_total: float = 0.0
    commission_rate:        float = 0.0
    incentives:             float = 0.0

    class Config:
        from_attributes = True


class SalesReturnCreate(BaseModel):
    # Header
    series:       Optional[str] = None
    date:         Optional[Any] = None
    posting_time: Optional[str] = None
    is_return:    bool = True
    customer:     str

    # Accounting Dimensions
    cost_center: Optional[str] = None
    project:     Optional[str] = None

    # Currency & Price
    currency:   Optional[str] = ""
    price_list: Optional[str] = None

    # Tax
    tax_category:         Optional[str] = None
    sales_taxes_template: Optional[str] = None

    # Totals
    total_quantity:             float = 0.0
    subtotal:                   float = 0.0
    total_taxes:                float = 0.0
    net_total:                  float = 0.0
    grand_total:                float = 0.0
    additional_discount_amount:  float = 0.0
    additional_discount_percent: float = 0.0
    additional_discount_on:      Optional[str] = None

    # Address & Contact
    customer_address:       Optional[str] = None
    contact_person:         Optional[str] = None
    territory:              Optional[str] = None
    shipping_address_name:  Optional[str] = None
    dispatch_address_name:  Optional[str] = None
    customer_gstin:         Optional[str] = None
    company_address_name:    Optional[str] = None
    company_contact_person:  Optional[str] = None
    company_trn:             Optional[str] = None
    company_address_display: Optional[str] = None

    # Terms
    tc_name:    Optional[str] = None
    tc_details: Optional[str] = None

    # More Info
    source:                        Optional[str] = None
    campaign:                      Optional[str] = None
    inter_company_order_reference:  Optional[str] = None
    company:                       Optional[str] = None
    amended_from:                  Optional[str] = None
    letter_head:                   Optional[str] = None

    # Additional Fields
    assigned_to:                   Optional[str] = None
    set_source_warehouse:          Optional[str] = None
    tags:                          Optional[str] = None
    ignore_pricing_rule:           bool = False
    group_same_items:              bool = False

    doc_status: str = "Draft"
    custom_fields: Optional[Dict[str, Any]] = {}

    # Nested
    items:       List[SalesReturnItemSchema] = []
    sales_taxes: List[SalesReturnTaxSchema]  = []
    sales_team:  List[SalesReturnSalesTeamSchema] = []
    attachments: Optional[List[str]] = []



class SalesReturn(SalesReturnCreate):
    id: int

    class Config:
        from_attributes = True

ALLOWED_PROPERTY_SETTERS = {
    "label", "hidden", "required", "read_only", "default_value", "placeholder", "options", "custom_column"
}

class PropertySetterBase(BaseModel):
    doctype: str
    fieldname: str
    property: str
    value: Optional[str] = None
    company_id: Optional[str] = None

    @model_validator(mode='before')
    @classmethod
    def handle_aliases(cls, data: Any) -> Any:
        if isinstance(data, dict):
            # Accept property_name as property if not provided
            if 'property' not in data and 'property_name' in data:
                data['property'] = data['property_name']
            # Accept property_value as value if not provided
            if 'value' not in data and 'property_value' in data:
                data['value'] = data['property_value']
        return data

    @field_validator("property")
    @classmethod
    def validate_property(cls, v: str) -> str:
        v_clean = v.strip().lower()
        if v_clean not in ALLOWED_PROPERTY_SETTERS:
            raise ValueError(f"Invalid property '{v}'. Allowed properties: {', '.join(sorted(ALLOWED_PROPERTY_SETTERS))}")
        return v_clean

class PropertySetterCreate(PropertySetterBase):
    pass

class PropertySetter(PropertySetterBase):
    id: int
    
    class Config:
        from_attributes = True

# ---------------------------------------------------------
# PURCHASE ORDER SCHEMAS
# ---------------------------------------------------------

class PurchaseOrderItemBase(BaseModel):
    item_code: Optional[str] = None
    qty: Optional[float] = 0.0
    uom: Optional[str] = None
    rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0

class PurchaseOrderItemCreate(PurchaseOrderItemBase):
    pass

class PurchaseOrderItem(PurchaseOrderItemBase):
    id: int
    purchase_order_id: int
    class Config:
        from_attributes = True

class PurchaseOrderTaxBase(BaseModel):
    type: Optional[str] = None
    account_head: Optional[str] = None
    tax_rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0
    total: Optional[float] = 0.0

class PurchaseOrderTaxCreate(PurchaseOrderTaxBase):
    pass

class PurchaseOrderTax(PurchaseOrderTaxBase):
    id: int
    purchase_order_id: int
    class Config:
        from_attributes = True

class PurchaseOrderPaymentScheduleBase(BaseModel):
    payment_term: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[dt.date] = None
    invoice_portion: Optional[float] = 0.0
    payment_amount: Optional[float] = 0.0

class PurchaseOrderPaymentScheduleCreate(PurchaseOrderPaymentScheduleBase):
    pass

class PurchaseOrderPaymentSchedule(PurchaseOrderPaymentScheduleBase):
    id: int
    purchase_order_id: int
    class Config:
        from_attributes = True

class PurchaseOrderBase(BaseModel):
    series: Optional[str] = None
    date: Optional[dt.date] = None
    posting_time: Optional[str] = None
    currency: Optional[str] = ""
    exchange_rate: Optional[float] = 1.0
    base_currency: Optional[str] = ""
    base_amount: Optional[float] = 0.0
    price_list: Optional[str] = ""
    supplier: Optional[str] = None
    required_by: Optional[dt.date] = None
    apply_tax_withholding_amount: Optional[bool] = False
    is_subcontracted: Optional[bool] = False
    cost_center: Optional[str] = None
    project: Optional[str] = None
    scan_barcode: Optional[str] = None
    set_target_warehouse: Optional[str] = None
    total_quantity: Optional[float] = 0.0
    total: Optional[float] = 0.0
    tax_category: Optional[str] = None
    shipping_rule: Optional[str] = None
    incoterm: Optional[str] = None
    purchase_taxes_and_charges_template: Optional[str] = None
    total_taxes_and_charges: Optional[float] = 0.0
    grand_total: Optional[float] = 0.0
    disable_rounded_total: Optional[bool] = True
    advance_paid: Optional[float] = 0.0
    payment_terms: Optional[str] = None
    tc_name: Optional[str] = None
    tc_details: Optional[str] = None
    permit_number: Optional[str] = None
    reverse_charge_applicable: Optional[str] = "N"
    reverse_charge_applicable_vat2: Optional[str] = "N"
    recoverable_standard_rated_expenses: Optional[str] = None
    net_total: Optional[float] = 0.0
    print_heading: Optional[str] = None
    print_language: Optional[str] = None
    from_date: Optional[dt.date] = None
    to_date: Optional[dt.date] = None
    is_internal_supplier: Optional[bool] = False
    status: Optional[str] = "Draft"
    amended_from: Optional[str] = None
    assigned_to: Optional[str] = None
    tags: Optional[str] = None
    custom_fields: Optional[dict] = {}

class PurchaseOrderCreate(PurchaseOrderBase):
    items: Optional[List[PurchaseOrderItemCreate]] = []
    taxes: Optional[List[PurchaseOrderTaxCreate]] = []
    payment_schedule: Optional[List[PurchaseOrderPaymentScheduleCreate]] = []
    addresses: Optional[List[dict]] = []

class PurchaseOrder(PurchaseOrderBase):
    id: int
    created_at: Optional[datetime] = None
    items: Optional[List[PurchaseOrderItem]] = []
    taxes: Optional[List[PurchaseOrderTax]] = []
    payment_schedule: Optional[List[PurchaseOrderPaymentSchedule]] = []
    addresses: Optional[List[AddressResponse]] = []
    
    class Config:
        from_attributes = True



class PaymentEntryTaxBase(BaseModel):
    type: str
    account_head: str
    tax_rate: float = 0.0
    amount: float = 0.0
    total: float = 0.0




class PaymentEntryTaxCreate(PaymentEntryTaxBase):
    pass




class PaymentEntryTax(PaymentEntryTaxBase):
    id: int
    payment_entry_id: int

    class Config():
        from_attributes = True




class PaymentEntryBase(BaseModel):
    series: str
    posting_date: date
    payment_type: str
    mode_of_payment: Optional[str] = None
    party_type: Optional[str] = None
    party: Optional[str] = None
    party_name: Optional[str] = None
    account_paid_from: Optional[str] = None
    account_paid_to: Optional[str] = None
    sales_taxes_template: Optional[str] = None
    purchase_taxes_template: Optional[str] = None
    apply_tax_withholding: bool = False
    amended_from: Optional[str] = None
    company_bank_account: Optional[str] = None
    party_bank_account: Optional[str] = None
    contact: Optional[str] = None
    party_balance: Optional[float] = 0.0
    account_currency_from: Optional[str] = None
    account_balance_from: Optional[float] = 0.0
    project: Optional[str] = None
    cost_center: Optional[str] = None
    docstatus: Optional[str] = 'Draft'
    sales_invoice_id: Optional[str] = None
    purchase_invoice_id: Optional[str] = None
    paid_amount: Optional[float] = 0.0
    received_amount: Optional[float] = 0.0
    exchange_rate: Optional[float] = 1.0
    paid_amount_in_company_currency: Optional[float] = 0.0
    custom_fields: Optional[Dict[str, Any]] = None


class PaymentEntryReferenceBase(BaseModel):
    reference_doctype: str
    reference_name: str
    allocated_amount: float = 0.0
    allocated_amount_in_company_currency: Optional[float] = 0.0
    exchange_rate: Optional[float] = 1.0


class PaymentEntryReferenceCreate(PaymentEntryReferenceBase):
    pass


class PaymentEntryReference(PaymentEntryReferenceBase):
    id: int
    payment_entry_id: int

    class Config():
        from_attributes = True




class PaymentEntryCreate(PaymentEntryBase):
    taxes: List[PaymentEntryTaxCreate] = []
    references: List[PaymentEntryReferenceCreate] = []




class PaymentEntry(PaymentEntryBase):
    id: int
    taxes: List[PaymentEntryTax] = []
    references: List[PaymentEntryReference] = []

    class Config():
        from_attributes = True




class BankAccountBase(BaseModel):
    account_name: str
    company_account: str
    company: Optional[str] = None
    bank: str
    account_type: Optional[str] = None
    account_subtype: Optional[str] = None
    disabled: bool = False
    is_default_account: bool = False
    is_company_account: bool = False
    iban: Optional[str] = None
    branch_code: Optional[str] = None
    bank_account_no: Optional[str] = None
    last_integration_date: Optional[date] = None




class BankAccountCreate(BankAccountBase):
    pass




class BankAccountUpdate(BankAccountBase):
    account_name: Optional[str] = None
    company_account: Optional[str] = None
    bank: Optional[str] = None




class BankAccountResponse(BankAccountBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config():
        orm_mode = True
        from_attributes = True




class BankTransactionMappingBase(BaseModel):
    field_in_bank_transaction: str
    column_in_bank_file: str




class BankTransactionMappingCreate(BankTransactionMappingBase):
    pass




class BankTransactionMappingResponse(BankTransactionMappingBase):
    id: int
    bank_id: int

    class Config():
        from_attributes = True
        orm_mode = True




class BankBase(BaseModel):
    bank_name: str
    website: Optional[str] = None
    swift_number: Optional[str] = None




class BankCreate(BankBase):
    transaction_mapping: List[BankTransactionMappingCreate] = []




class BankUpdate(BankBase):
    bank_name: Optional[str] = None
    transaction_mapping: Optional[List[BankTransactionMappingCreate]] = None




class BankResponse(BankBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    transaction_mappings: List[BankTransactionMappingResponse] = []

    class Config():
        from_attributes = True
        orm_mode = True




class BankAccountTypeBase(BaseModel):
    account_type: str




class BankAccountTypeCreate(BankAccountTypeBase):
    pass




class BankAccountTypeUpdate(BaseModel):
    account_type: Optional[str] = None




class BankAccountTypeResponse(BankAccountTypeBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config():
        from_attributes = True
        orm_mode = True




class BankAccountSubtypeBase(BaseModel):
    account_subtype: str




class BankAccountSubtypeCreate(BankAccountSubtypeBase):
    pass




class BankAccountSubtypeUpdate(BaseModel):
    account_subtype: Optional[str] = None




class BankAccountSubtypeResponse(BankAccountSubtypeBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config():
        from_attributes = True
        orm_mode = True




class EmployeeEducationalQualificationBase(BaseModel):
    school: Optional[str] = None
    qualification: Optional[str] = None
    level: Optional[str] = None
    year: Optional[str] = None

    class Config():
        orm_mode = True




class EmployeePreviousWorkExperienceBase(BaseModel):
    company: Optional[str] = None
    designation: Optional[str] = None
    salary: Optional[str] = None
    address: Optional[str] = None

    class Config():
        orm_mode = True




class EmployeeHistoryInCompanyBase(BaseModel):
    branch: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    from_date: Optional[date] = None
    to_date: Optional[date] = None

    class Config():
        orm_mode = True




class EmployeeBase(BaseModel):
    series: Optional[str] = 'HR-EMP-'
    first_name: str
    middle_name: Optional[str] = None
    last_name: Optional[str] = None
    gender: Optional[str] = None
    date_of_birth: Optional[date] = None
    salutation: Optional[str] = None
    status: Optional[str] = 'Active'
    user_id: Optional[str] = None
    company: Optional[str] = 'KEPLER TECH LLC'
    department: Optional[str] = None
    employment_type: Optional[str] = None
    designation: Optional[str] = None
    reports_to: Optional[str] = None
    branch: Optional[str] = None
    grade: Optional[str] = None
    date_of_joining: Optional[date] = None
    confirmation_date: Optional[date] = None
    notice_days: Optional[int] = None
    job_applicant: Optional[str] = None
    contract_end_date: Optional[date] = None
    date_of_retirement: Optional[date] = None
    offer_date: Optional[date] = None
    mobile: Optional[str] = None
    personal_email: Optional[str] = None
    prefered_contact_email: Optional[str] = None
    personal_mobile_number: Optional[str] = None
    company_email: Optional[str] = None
    unsubscribed: Optional[bool] = False
    reference_mobile_number: Optional[str] = None
    current_address: Optional[str] = None
    permanent_address: Optional[str] = None
    current_address_is: Optional[str] = None
    permanent_address_is: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_phone: Optional[str] = None
    relation: Optional[str] = None
    attendance_device_id: Optional[str] = None
    holiday_list: Optional[str] = None
    default_shift: Optional[str] = None
    expense_approver: Optional[str] = None
    leave_approver: Optional[str] = None
    shift_request_approver: Optional[str] = None
    ctc: Optional[float] = None
    salary_currency: Optional[str] = 'AED'
    salary_mode: Optional[str] = None
    employee_advance_account: Optional[str] = None
    payroll_cost_center: Optional[str] = None
    basic_salary: Optional[float] = None
    hra: Optional[float] = None
    ta: Optional[float] = None
    marital_status: Optional[str] = None
    blood_group: Optional[str] = None
    family_background: Optional[str] = None
    health_details: Optional[str] = None
    health_insurance_provider: Optional[str] = None
    passport_number: Optional[str] = None
    passport_date_of_issue: Optional[date] = None
    passport_valid_upto: Optional[date] = None
    passport_place_of_issue: Optional[str] = None
    visa_number: Optional[str] = None
    visa_start_date: Optional[date] = None
    visa_valid_upto: Optional[date] = None
    visa_issuing_department: Optional[str] = None
    labour_card_number: Optional[str] = None
    labour_card_starting_date: Optional[date] = None
    labour_card_valid_upto: Optional[date] = None
    labour_card_issuing_department: Optional[str] = None
    driving_licence_number: Optional[str] = None
    driving_licence_issue_date: Optional[date] = None
    driving_licence_expiry_date: Optional[date] = None
    driving_licence_place_of_issue: Optional[str] = None
    emirates_id: Optional[str] = None
    emirates_id_date_of_issue: Optional[date] = None
    emirates_id_valid_upto: Optional[date] = None
    emirates_id_department_of_issue: Optional[str] = None
    visa_attached: Optional[bool] = False
    emirates_id_attached: Optional[bool] = False
    labour_card_attached: Optional[bool] = False
    passport_attached: Optional[bool] = False
    driving_license_attached: Optional[bool] = False
    insurance_attached: Optional[bool] = False
    bio: Optional[str] = None
    educational_qualifications: Optional[List[EmployeeEducationalQualificationBase]] = []
    previous_work_experience: Optional[List[EmployeePreviousWorkExperienceBase]] = []
    history_in_company: Optional[List[EmployeeHistoryInCompanyBase]] = []
    resignation_letter_date: Optional[date] = None
    exit_interview_held_on: Optional[date] = None
    leave_encashed: Optional[str] = None
    relieving_date: Optional[date] = None
    new_workplace: Optional[str] = None
    reason_for_leaving: Optional[str] = None
    feedback: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)




class EmployeeCreate(EmployeeBase):
    pass




class EmployeeUpdate(EmployeeBase):
    first_name: Optional[str] = None




class EmployeeRead(EmployeeBase):
    id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config():
        orm_mode = True




class UserAreaMappingCreate(BaseModel):
    user_ids: list[int]
    region: Optional[str] = None
    countries: list[str]
    territories: list[str]




class UserAreaMappingResponse(BaseModel):
    id: int
    user_id: int
    region: Optional[str] = None
    countries: list[str] = []
    territories: list[str] = []
    created_at: datetime

    class Config():
        from_attributes = True

class LeadSettingsBase(BaseModel):
    allow_manual_status_change: bool = True

class LeadSettingsResponse(LeadSettingsBase):
    id: int
    allow_manual_status_change: bool = True
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config():
        from_attributes = True



class PaymentEntryTaxResponse(PaymentEntryTaxBase):
    id: int
    payment_entry_id: int
    class Config:
        from_attributes = True




# ---------------------------------------------------------
# PURCHASE RECEIPT SCHEMAS
# ---------------------------------------------------------

class PurchaseReceiptItemBase(BaseModel):
    item_code: Optional[str] = None
    qty: Optional[float] = 0.0
    uom: Optional[str] = None
    rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0
    batch_no: Optional[str] = None
    serial_no: Optional[str] = None
    expiry_date: Optional[date] = None
    manufacturing_date: Optional[date] = None
    auto_generate_serials: Optional[bool] = False
    warehouse: Optional[str] = None
    delivery_warehouse: Optional[str] = None

    @model_validator(mode="after")
    def sync_item_warehouse(self):
        wh = self.warehouse or self.delivery_warehouse
        if wh:
            self.warehouse = wh
            self.delivery_warehouse = wh
        return self

    @field_validator('expiry_date', 'manufacturing_date', mode='before')
    def empty_str_to_none_item(cls, v):
        if v == "" or (isinstance(v, str) and not v.strip()):
            return None
        return v

class PurchaseReceiptItemCreate(PurchaseReceiptItemBase):
    pass

class PurchaseReceiptItem(PurchaseReceiptItemBase):
    id: int
    purchase_receipt_id: int
    class Config:
        from_attributes = True

class PurchaseReceiptTaxBase(BaseModel):
    type: Optional[str] = None
    account_head: Optional[str] = None
    tax_rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0
    total: Optional[float] = 0.0

class PurchaseReceiptTaxCreate(PurchaseReceiptTaxBase):
    pass

class PurchaseReceiptTax(PurchaseReceiptTaxBase):
    id: int
    purchase_receipt_id: int
    class Config:
        from_attributes = True

class PurchaseReceiptPaymentScheduleBase(BaseModel):
    payment_term: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[date] = None
    invoice_portion: Optional[float] = 0.0
    payment_amount: Optional[float] = 0.0

    @field_validator('due_date', mode='before')
    def empty_str_to_none_ps(cls, v):
        if v == "" or (isinstance(v, str) and not v.strip()):
            return None
        return v

class PurchaseReceiptPaymentScheduleCreate(PurchaseReceiptPaymentScheduleBase):
    pass

class PurchaseReceiptPaymentSchedule(PurchaseReceiptPaymentScheduleBase):
    id: int
    purchase_receipt_id: int
    class Config:
        from_attributes = True

class PurchaseReceiptBase(BaseModel):
    series: Optional[str] = None
    date: Optional[dt.date] = None
    posting_time: Optional[str] = None
    currency: Optional[str] = ""
    exchange_rate: Optional[float] = 1.0
    base_currency: Optional[str] = ""
    base_amount: Optional[float] = 0.0
    price_list: Optional[str] = ""
    supplier: Optional[str] = None
    purchase_order: Optional[str] = None
    supplier_delivery_note: Optional[str] = None
    edit_posting_date_and_time: Optional[bool] = False
    required_by: Optional[dt.date] = None
    apply_tax_withholding_amount: Optional[bool] = False
    is_subcontracted: Optional[bool] = False
    cost_center: Optional[str] = None
    project: Optional[str] = None
    scan_barcode: Optional[str] = None
    set_target_warehouse: Optional[str] = None
    accepted_warehouse: Optional[str] = None
    rejected_warehouse: Optional[str] = None
    total_quantity: Optional[float] = 0.0
    total: Optional[float] = 0.0
    tax_category: Optional[str] = None
    shipping_rule: Optional[str] = None
    incoterm: Optional[str] = None
    purchase_taxes_and_charges_template: Optional[str] = None
    taxes_and_charges_added: Optional[float] = 0.0
    taxes_and_charges_deducted: Optional[float] = 0.0
    total_taxes_and_charges: Optional[float] = 0.0
    apply_additional_discount_on: Optional[str] = "Grand Total"
    additional_discount_percentage: Optional[float] = 0.0
    additional_discount_amount: Optional[float] = 0.0
    grand_total: Optional[float] = 0.0
    disable_rounded_total: Optional[bool] = True
    advance_paid: Optional[float] = 0.0
    payment_terms: Optional[str] = None
    tc_name: Optional[str] = None
    tc_details: Optional[str] = None
    permit_number: Optional[str] = None
    reverse_charge_applicable: Optional[str] = "N"
    reverse_charge_applicable_vat2: Optional[str] = "N"
    recoverable_standard_rated_expenses: Optional[str] = None
    print_heading: Optional[str] = None
    print_language: Optional[str] = None
    from_date: Optional[dt.date] = None
    to_date: Optional[dt.date] = None
    transporter_name: Optional[str] = None
    vehicle_number: Optional[str] = None
    vehicle_date: Optional[str] = None
    instructions: Optional[str] = None
    remarks: Optional[str] = None
    consumed_items: Optional[List[dict]] = []
    is_internal_supplier: Optional[bool] = False
    status: Optional[str] = "Draft"
    amended_from: Optional[str] = None
    assigned_to: Optional[str] = None
    tags: Optional[str] = None
    custom_fields: Optional[dict] = {}
    
    addresses: Optional[List['AddressResponse']] = []

    @model_validator(mode="after")
    def sync_warehouses(self):
        wh = self.set_target_warehouse or self.accepted_warehouse
        if wh:
            self.set_target_warehouse = wh
            self.accepted_warehouse = wh
        return self

    @field_validator('date', 'required_by', 'from_date', 'to_date', mode='before')
    def empty_str_to_none_pr(cls, v):
        if v == "" or (isinstance(v, str) and not v.strip()):
            return None
        return v

class PurchaseReceiptCreate(PurchaseReceiptBase):
    items: List[PurchaseReceiptItemCreate] = []
    taxes: List[PurchaseReceiptTaxCreate] = []
    payment_schedule: List[PurchaseReceiptPaymentScheduleCreate] = []
    addresses: Optional[List[dict]] = []

# --- Journal Entry Schemas ---
class JournalEntryAccountBase(BaseModel):
    account: str
    party_type: Optional[str] = None
    party: Optional[str] = None
    debit: float = 0.0
    credit: float = 0.0

class JournalEntryAccountCreate(JournalEntryAccountBase):
    pass

class JournalEntryAccount(JournalEntryAccountBase):
    id: int
    journal_entry_id: int

    class Config:
        from_attributes = True

class JournalEntryBase(BaseModel):
    entry_type: str
    from_template: Optional[str] = None
    series: str
    company_id: Optional[str] = None
    posting_date: date
    reference_number: Optional[str] = None
    reference_date: Optional[date] = None
    multi_currency: bool = False
    user_remark: Optional[str] = None
    bill_no: Optional[str] = None
    bill_date: Optional[date] = None
    due_date: Optional[date] = None
    mode_of_payment: Optional[str] = None
    is_opening: Optional[str] = None
    status: str = "Draft"
    amended_from: Optional[str] = None
    payment_type: Optional[str] = None
    paid_from: Optional[str] = None
    paid_to: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = Field(default_factory=dict)

class JournalEntryCreate(JournalEntryBase):
    accounts: List[JournalEntryAccountCreate] = []

class JournalEntryUpdate(JournalEntryBase):
    accounts: List[JournalEntryAccountCreate] = []

class JournalEntry(JournalEntryBase):
    id: int
    accounts: List[JournalEntryAccount] = []

    class Config:
        from_attributes = True

# --- Journal Entry Template Schemas ---
class JournalEntryTemplateAccountBase(BaseModel):
    account: str

class JournalEntryTemplateAccountCreate(JournalEntryTemplateAccountBase):
    pass

class JournalEntryTemplateAccount(JournalEntryTemplateAccountBase):
    id: int
    template_id: int

    class Config:
        from_attributes = True

class JournalEntryTemplateBase(BaseModel):
    template_title: str
    company_id: str
    entry_type: str
    is_opening: str
    series: str
    multi_currency: bool = False

class JournalEntryTemplateCreate(JournalEntryTemplateBase):
    accounts: List[JournalEntryTemplateAccountCreate] = []

class JournalEntryTemplate(JournalEntryTemplateBase):
    id: int
    accounts: List[JournalEntryTemplateAccount] = []

    class Config:
        from_attributes = True

class PurchaseReceipt(PurchaseReceiptBase):
    id: int
    created_at: Optional[datetime] = None
    items: List[PurchaseReceiptItem] = []
    taxes: List[PurchaseReceiptTax] = []
    payment_schedule: List[PurchaseReceiptPaymentSchedule] = []
    addresses: Optional[List['AddressResponse']] = []

    class Config:
        from_attributes = True


# ==========================================
# Purchase Invoice Schemas
# ==========================================

class PurchaseInvoiceItemBase(BaseModel):
    item_code: Optional[str] = None
    qty: Optional[float] = 0.0
    uom: Optional[str] = None
    rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0

class PurchaseInvoiceItemCreate(PurchaseInvoiceItemBase):
    pass

class PurchaseInvoiceItem(PurchaseInvoiceItemBase):
    id: int
    purchase_invoice_id: int
    class Config:
        orm_mode = True

class PurchaseInvoiceTaxBase(BaseModel):
    type: Optional[str] = None
    account_head: Optional[str] = None
    tax_rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0
    total: Optional[float] = 0.0

class PurchaseInvoiceTaxCreate(PurchaseInvoiceTaxBase):
    pass

class PurchaseInvoiceTax(PurchaseInvoiceTaxBase):
    id: int
    purchase_invoice_id: int
    class Config:
        orm_mode = True

class PurchaseInvoicePaymentScheduleBase(BaseModel):
    payment_term: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[dt.date] = None
    invoice_portion: Optional[float] = 0.0
    payment_amount: Optional[float] = 0.0

class PurchaseInvoicePaymentScheduleCreate(PurchaseInvoicePaymentScheduleBase):
    pass

class PurchaseInvoicePaymentSchedule(PurchaseInvoicePaymentScheduleBase):
    id: int
    purchase_invoice_id: int
    class Config:
        orm_mode = True

class PurchaseInvoiceBase(BaseModel):
    series: str
    date: dt.date
    supplier: str
    purchase_order: Optional[str] = None
    posting_time: Optional[str] = None
    edit_posting_date_and_time: Optional[bool] = False
    due_date: Optional[dt.date] = None
    is_paid: Optional[bool] = False
    is_return: Optional[bool] = False
    apply_tax_withholding_amount: Optional[bool] = False
    
    tags: Optional[str] = None
    assigned_to: Optional[str] = None
    
    supplier_invoice_no: Optional[str] = None
    supplier_invoice_date: Optional[dt.date] = None
    
    cost_center: str
    project: Optional[str] = None
    
    currency: Optional[str] = ""
    exchange_rate: Optional[float] = 1.0
    base_currency: Optional[str] = ""
    base_amount: Optional[float] = 0.0
    price_list: Optional[str] = None
    use_transaction_date_exchange_rate: Optional[bool] = False
    ignore_pricing_rule: Optional[bool] = False
    
    update_stock: Optional[bool] = False
    is_subcontracted: Optional[bool] = False
    
    tax_category: Optional[str] = None
    shipping_rule: Optional[str] = None
    incoterm: Optional[str] = None
    purchase_taxes_and_charges_template: Optional[str] = None
    
    taxes_and_charges_added: Optional[float] = 0.0
    taxes_and_charges_deducted: Optional[float] = 0.0
    total_taxes_and_charges: Optional[float] = 0.0
    grand_total: Optional[float] = 0.0
    
    use_company_default_round_off_cost_center: Optional[bool] = False
    
    # More Info fields
    status: Optional[str] = "Draft"
    credit_to: Optional[str] = None
    is_opening_entry: Optional[str] = "No"
    
    # Address and Contact fields
    supplier_address: Optional[str] = None
    contact_person: Optional[str] = None
    territory: Optional[str] = None
    shipping_address_name: Optional[str] = None
    dispatch_address_name: Optional[str] = None
    supplier_gstin: Optional[str] = None
    company_address_name: Optional[str] = None
    company_contact_person: Optional[str] = None
    company_trn: Optional[str] = None
    company_address_display: Optional[str] = None
    
    addresses: Optional[List[Dict[str, Any]]] = None
    
    permit_number: Optional[str] = None
    print_heading: Optional[str] = None
    recoverable_standard_rated_expenses: Optional[float] = 0.0
    reverse_charge_applicable: Optional[str] = "N"
    
    gst_category: Optional[str] = None
    eligibility_for_itc: Optional[str] = "All Other ITC"
    invoice_copy: Optional[str] = "Original for Recipient"
    availed_itc_integrated_tax: Optional[float] = None
    availed_itc_central_tax: Optional[float] = None
    availed_itc_state_tax: Optional[float] = None
    availed_itc_cess: Optional[float] = None
    invoice_type: Optional[str] = "Regular"
    ecommerce_gstin: Optional[str] = None
    
    hold_invoice: Optional[bool] = False
    
    is_internal_supplier: Optional[bool] = False
    remarks: Optional[str] = None
    supplier_group: Optional[str] = None
    
    payment_terms: Optional[str] = None
    tc_name: Optional[str] = None
    tc_details: Optional[str] = None
    scan_barcode: Optional[str] = None
    total_advance: Optional[float] = 0.0
    apply_additional_discount_on: Optional[str] = "Grand Total"
    additional_discount_percentage: Optional[float] = 0.0
    additional_discount_amount: Optional[float] = 0.0
    set_advances_and_allocate_fifo: Optional[bool] = False
    write_off_amount: Optional[float] = 0.0
    advances: Optional[List[Dict[str, Any]]] = []
    print_language: Optional[str] = None
    instructions: Optional[str] = None
    reverse_charge_applicable_vat1: Optional[str] = "N"
    reverse_charge_applicable_vat2: Optional[str] = "N"
    custom_fields: Optional[Dict[str, Any]] = {}
    amended_from: Optional[str] = None

class PurchaseInvoiceCreate(PurchaseInvoiceBase):
    items: List[PurchaseInvoiceItemCreate] = []
    taxes: List[PurchaseInvoiceTaxCreate] = []
    payment_schedule: List[PurchaseInvoicePaymentScheduleCreate] = []
    addresses: Optional[List[dict]] = []

class PurchaseInvoice(PurchaseInvoiceBase):
    id: int
    items: List[PurchaseInvoiceItem] = []
    taxes: List[PurchaseInvoiceTax] = []
    payment_schedule: List[PurchaseInvoicePaymentSchedule] = []
    addresses: Optional[List[AddressResponse]] = []
    class Config:
        orm_mode = True

# ---------------------------------------------------------
# DELIVERY TRIP SCHEMAS
# ---------------------------------------------------------

class DeliveryTripStopBase(BaseModel):
    customer: Optional[str] = None
    address_name: Optional[str] = None
    locked: Optional[bool] = False
    delivery_note: Optional[str] = None
    estimated_arrival: Optional[str] = None

class DeliveryTripStopCreate(DeliveryTripStopBase):
    pass

class DeliveryTripStopResponse(DeliveryTripStopBase):
    id: int
    trip_id: int

    class Config:
        from_attributes = True

class DeliveryTripBase(BaseModel):
    series: Optional[str] = None
    company: Optional[str] = None
    driver: Optional[str] = None
    vehicle: Optional[str] = None
    driver_address: Optional[str] = None
    departure_time: Optional[str] = None
    initial_email_notification_sent: Optional[bool] = False
    status: Optional[str] = "Draft"
    amended_from: Optional[str] = None

class DeliveryTripCreate(DeliveryTripBase):
    stops: List[DeliveryTripStopCreate] = []

class DeliveryTripUpdate(DeliveryTripBase):
    stops: Optional[List[DeliveryTripStopCreate]] = None

class DeliveryTripResponse(DeliveryTripBase):
    id: int
    stops: List[DeliveryTripStopResponse] = []

    class Config:
        from_attributes = True


# ---------------------------------------------------------
# DRIVER SCHEMAS
# ---------------------------------------------------------

class DriverLicenseCategoryBase(BaseModel):
    driver_licence_class: Optional[str] = None
    description: Optional[str] = None
    issuing_date: Optional[str] = None
    expiry_date: Optional[str] = None

class DriverLicenseCategoryCreate(DriverLicenseCategoryBase):
    pass

class DriverLicenseCategoryResponse(DriverLicenseCategoryBase):
    id: int
    class Config:
        from_attributes = True

class DriverBase(BaseModel):
    series: Optional[str] = None
    full_name: str
    status: str = "Active"
    transporter: Optional[str] = None
    employee: Optional[str] = None
    cellphone_number: Optional[str] = None
    address: Optional[str] = None
    license_number: Optional[str] = None
    issuing_date: Optional[str] = None
    expiry_date: Optional[str] = None

class DriverCreate(DriverBase):
    categories: List[DriverLicenseCategoryCreate] = []

class DriverUpdate(DriverBase):
    categories: Optional[List[DriverLicenseCategoryCreate]] = None

class DriverResponse(DriverBase):
    id: int
    categories: List[DriverLicenseCategoryResponse] = []
    class Config:
        from_attributes = True

# ---------------------------------------------------------
# VEHICLE SCHEMAS
# ---------------------------------------------------------

class VehicleBase(BaseModel):
    license_plate: str
    make: str
    model: str
    owner_email: str
    odometer_value: str
    chassis_no: Optional[str] = None
    acquisition_date: Optional[str] = None
    vehicle_value: Optional[str] = None
    location: Optional[str] = None
    employee: Optional[str] = None
    insurance_company: Optional[str] = None
    insurance_start_date: Optional[str] = None
    policy_no: Optional[str] = None
    insurance_end_date: Optional[str] = None
    registration_number: Optional[str] = None
    registration_start_date: Optional[str] = None
    registration_end_date: Optional[str] = None
    authority: Optional[str] = None
    bank: Optional[str] = None
    loan_start_date: Optional[str] = None
    loan_amount: Optional[str] = None
    loan_end_date: Optional[str] = None
    fuel_type: str
    color: Optional[str] = None
    fuel_uom: str
    wheels: Optional[str] = None
    last_carbon_check: Optional[str] = None
    doors: Optional[str] = None

class VehicleCreate(VehicleBase):
    pass

class VehicleUpdate(VehicleBase):
    pass

class VehicleResponse(VehicleBase):
    id: int
    
    class Config:
        from_attributes = True

# SUPPLIER QUOTATION

class SupplierQuotationItemCreate(BaseModel):
    item_code: Optional[str] = None
    qty: Optional[float] = 0.0
    uom: Optional[str] = None
    rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0

class SupplierQuotationTaxCreate(BaseModel):
    type: Optional[str] = None
    account_head: Optional[str] = None
    tax_rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0
    total: Optional[float] = 0.0

class SupplierQuotationCreate(BaseModel):
    series: Optional[str] = None
    date: Optional[dt.date] = None
    valid_till: Optional[dt.date] = None
    quotation_number: Optional[str] = None
    status: Optional[str] = "Draft"
    amended_from: Optional[str] = None
    supplier: Optional[str] = None
    cost_center: Optional[str] = None
    project: Optional[str] = None
    supplier_address: Optional[str] = None
    customer_address: Optional[str] = None
    shipping_address_name: Optional[str] = None
    dispatch_address_name: Optional[str] = None
    currency: Optional[str] = ""
    price_list: Optional[str] = ""
    ignore_pricing_rule: Optional[bool] = False
    
    total_quantity: Optional[float] = 0.0
    total: Optional[float] = 0.0
    
    tax_category: Optional[str] = None
    shipping_rule: Optional[str] = None
    incoterm: Optional[str] = None
    purchase_taxes_and_charges_template: Optional[str] = None
    total_taxes_and_charges: Optional[float] = 0.0
    
    apply_additional_discount_on: Optional[str] = "Grand Total"
    additional_discount_percentage: Optional[float] = 0.0
    additional_discount_amount: Optional[float] = 0.0
    
    grand_total: Optional[float] = 0.0
    disable_rounded_total: Optional[bool] = True
    
    # Totals & Taxes
    subtotal: Optional[float] = 0.0
    net_total: Optional[float] = 0.0
    taxes_and_charges_added: Optional[float] = 0.0
    taxes_and_charges_deducted: Optional[float] = 0.0
    rounded_total: Optional[float] = 0.0
    rounding_adjustment: Optional[float] = 0.0
    advance_paid: Optional[float] = 0.0
    
    # More Info & Terms
    tc_name: Optional[str] = None
    tc_details: Optional[str] = None
    payment_terms: Optional[str] = None
    delivery_terms: Optional[str] = None
    coupon_code: Optional[str] = None
    source: Optional[str] = None
    campaign: Optional[str] = None
    inter_company_order_reference: Optional[str] = None
    company: Optional[str] = None
    amended_from: Optional[str] = None
    sales_partner: Optional[str] = None
    commission_rate: Optional[float] = 0.0
    total_commission: Optional[float] = 0.0
    mode_of_payment: Optional[str] = None
    
    # Printing Settings
    letter_head: Optional[str] = None
    group_same_items: Optional[bool] = False
    
    status: Optional[str] = "Draft"
    assigned_to: Optional[str] = None
    tags: Optional[str] = None
    
    items: List[SupplierQuotationItemCreate] = []
    taxes: List[SupplierQuotationTaxCreate] = []
    
    class Config:
        from_attributes = True

class SupplierQuotationResponse(SupplierQuotationCreate):
    id: int
    created_at: Optional[datetime] = None

# User Group


class UserGroupBase(BaseModel):
    name: str
    members: Optional[List[str]] = []

class UserGroupCreate(UserGroupBase):
    pass

class UserGroupUpdate(BaseModel):
    name: Optional[str] = None
    members: Optional[List[str]] = None

class UserGroupResponse(UserGroupBase):
    id: str
    model_config = ConfigDict(from_attributes=True)

class EstimationQuotationDetailBase(BaseModel):
    item: Optional[str] = None
    description: Optional[str] = None
    qty: float = 1.0
    rate: float = 0.0
    amount: float = 0.0

class EstimationQuotationDetailCreate(EstimationQuotationDetailBase):
    pass

class EstimationQuotationDetailResponse(EstimationQuotationDetailBase):
    id: int
    estimation_id: int
    model_config = ConfigDict(from_attributes=True)

class EstimationBase(BaseModel):
    estimation_id: str
    based_on: Optional[str] = None
    quotation_id: Optional[str] = None
    date: dt.date
    status: str = "Draft"

class EstimationCreate(EstimationBase):
    quotation_details: List[EstimationQuotationDetailCreate] = []

class EstimationUpdate(BaseModel):
    estimation_id: Optional[str] = None
    based_on: Optional[str] = None
    quotation_id: Optional[str] = None
    date: Optional[dt.date] = None
    status: Optional[str] = None
    quotation_details: Optional[List[EstimationQuotationDetailCreate]] = None

class EstimationResponse(EstimationBase):
    id: int
    created_at: datetime
    updated_at: datetime
    quotation_details: List[EstimationQuotationDetailResponse] = []
    model_config = ConfigDict(from_attributes=True)

class EstimationBasedOnBase(BaseModel):
    name: str

class EstimationBasedOnCreate(EstimationBasedOnBase):
    pass

class EstimationBasedOnResponse(EstimationBasedOnBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# --- REPORT DOCTYPE SCHEMAS --------------------------------------

class ReportRoleSchema(BaseModel):
    id: Optional[int] = None
    role: str

    class Config:
        from_attributes = True


class ReportFilterSchema(BaseModel):
    id: Optional[int] = None
    label: str
    fieldname: str
    fieldtype: str
    options: Optional[str] = None
    mandatory: Optional[bool] = False
    idx: Optional[int] = 0

    class Config:
        from_attributes = True


class ReportColumnSchema(BaseModel):
    id: Optional[int] = None
    label: str
    fieldname: str
    fieldtype: str
    width: Optional[str] = None
    idx: Optional[int] = 0

    class Config:
        from_attributes = True


class ReportCreate(BaseModel):
    report_name: str
    report_type: Optional[str] = "Report Builder"
    ref_doctype: str
    reference_report: Optional[str] = None
    is_standard: Optional[str] = "No"
    module: Optional[str] = None
    add_total_row: Optional[bool] = False
    disabled: Optional[bool] = False
    prepared_report: Optional[bool] = True
    add_translate_data: Optional[bool] = False
    timeout: Optional[int] = 1500
    assigned_to: Optional[str] = None
    tags: Optional[str] = None
    doc_status: Optional[str] = "Draft"
    roles: List[ReportRoleSchema] = []
    filters: List[ReportFilterSchema] = []
    columns: List[ReportColumnSchema] = []

    class Config:
        from_attributes = True


class ReportResponse(ReportCreate):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Exchange Rate Schemas ---

class ExchangeRateBase(BaseModel):
    from_currency: str
    to_currency: str
    rate: float
    rate_date: date
    source: Optional[str] = None

class ExchangeRateCreate(ExchangeRateBase):
    pass

class ExchangeRateUpdate(BaseModel):
    from_currency: Optional[str] = None
    to_currency: Optional[str] = None
    rate: Optional[float] = None
    rate_date: Optional[date] = None
    source: Optional[str] = None

class ExchangeRateResponse(ExchangeRateBase):
    id: int
    last_updated: Optional[datetime] = None

    class Config:
        from_attributes = True

# Dashboard Schemas
from pydantic import BaseModel
from typing import Optional, List, Any

class NumberCardBase(BaseModel):
    isStandard: Optional[bool] = False
    label: Optional[str] = None
    type: Optional[str] = None
    function: Optional[str] = None
    aggregateFunctionBasedOn: Optional[str] = None
    basedOn: Optional[str] = None
    documentType: Optional[str] = None
    isPublic: Optional[bool] = False
    currency: Optional[str] = None
    showFullNumber: Optional[bool] = False
    showPercentageStats: Optional[bool] = True
    statsTimeInterval: Optional[str] = None
    color: Optional[str] = None
    backgroundColor: Optional[str] = None
    reportName: Optional[str] = None
    field: Optional[str] = None

class NumberCardCreate(NumberCardBase):
    pass

class NumberCardUpdate(NumberCardBase):
    pass

class NumberCardResponse(NumberCardBase):
    id: int
    class Config:
        from_attributes = True

class DashboardChartBase(BaseModel):
    isStandard: Optional[bool] = False
    isPublic: Optional[bool] = False
    chartName: Optional[str] = None
    timespan: Optional[str] = None
    chartType: Optional[str] = None
    timeInterval: Optional[str] = None
    documentType: Optional[str] = None
    isTimeSeries: Optional[bool] = True
    timeSeriesBasedOn: Optional[str] = None
    type: Optional[str] = None
    showValuesOverChart: Optional[bool] = False
    color: Optional[str] = None
    valueBasedOn: Optional[str] = None
    groupByType: Optional[str] = None
    groupByBasedOn: Optional[str] = None
    numberOfGroups: Optional[int] = None
    chartSource: Optional[str] = None
    reportName: Optional[str] = None
    customOptions: Optional[str] = None

class DashboardChartCreate(DashboardChartBase):
    pass

class DashboardChartUpdate(DashboardChartBase):
    pass

class DashboardChartResponse(DashboardChartBase):
    id: int
    class Config:
        from_attributes = True

class CustomDashboardBase(BaseModel):
    dashboardName: Optional[str] = None
    isDefault: Optional[bool] = False
    isStandard: Optional[bool] = False
    charts: Optional[List[Any]] = []
    cards: Optional[List[Any]] = []

class CustomDashboardCreate(CustomDashboardBase):
    pass

class CustomDashboardUpdate(CustomDashboardBase):
    pass

class CustomDashboardResponse(CustomDashboardBase):
    id: int
    class Config:
        from_attributes = True

class EmailAccountBase(BaseModel):
    email_address: Optional[str] = None
    domain: Optional[str] = None
    company: Optional[str] = None
    service: Optional[str] = None
    email_account_name: Optional[str] = None
    method: Optional[str] = None
    password: Optional[str] = None
    awaiting_password: Optional[bool] = False
    use_different_email_id: Optional[bool] = False
    use_ascii_encoding: Optional[bool] = False
    enable_incoming: Optional[bool] = False
    create_contacts_from_incoming: Optional[bool] = False
    enable_automatic_linking: Optional[bool] = False
    notify_if_unreplied: Optional[bool] = False
    enable_outgoing: Optional[bool] = False
    # Additional frontend fields
    alternative_email_id: Optional[str] = None
    default_incoming: Optional[bool] = False
    use_imap: Optional[bool] = True
    incoming_use_ssl: Optional[bool] = False
    use_starttls: Optional[bool] = False
    email_sync_option: Optional[str] = "UNSEEN"
    initial_sync_count: Optional[str] = "250"
    incoming_server: Optional[str] = None
    incoming_port: Optional[str] = None
    attachment_limit: Optional[str] = None
    imap_folder: Optional[List[dict]] = []

    use_tls: Optional[bool] = False
    use_ssl: Optional[bool] = False
    outgoing_server: Optional[str] = None
    outgoing_port: Optional[str] = None
    default_outgoing: Optional[bool] = False
    always_use_sender_address: Optional[bool] = False
    always_use_sender_name: Optional[bool] = False

    add_signature: Optional[bool] = False
    enable_auto_reply: Optional[bool] = False

    send_unsubscribe_message: Optional[bool] = False
    track_email_status: Optional[bool] = False
    disable_smtp_server_auth: Optional[bool] = False
    always_bcc_address: Optional[str] = None
    signature: Optional[str] = None
    auto_reply: Optional[str] = None
    footer: Optional[str] = None

class EmailSendRequest(BaseModel):
    to_email: str
    subject: str
    body: str

class EmailAccountCreate(EmailAccountBase):
    email_address: str

class EmailAccountUpdate(EmailAccountBase):
    pass

class EmailAccountResponse(EmailAccountBase):
    id: int
    class Config:
        from_attributes = True

class EmailDomainBase(BaseModel):
    domain_name: str
    incoming_server: Optional[str] = None
    incoming_port: Optional[str] = None
    use_imap: Optional[bool] = False
    attachment_limit: Optional[str] = None
    incoming_use_ssl: Optional[bool] = False
    use_starttls: Optional[bool] = False
    outgoing_server: Optional[str] = None
    outgoing_port: Optional[str] = None
    use_tls: Optional[bool] = False
    outgoing_use_ssl: Optional[bool] = False
    append_emails_to_sent_folder: Optional[bool] = False

class EmailDomainCreate(EmailDomainBase):
    pass

class EmailDomainUpdate(EmailDomainBase):
    pass

class EmailDomainResponse(EmailDomainBase):
    id: str

    class Config:
        from_attributes = True

class DataImportBase(BaseModel):
    document_type: str
    import_type: str
    dont_send_emails: bool = True
    google_sheets_url: Optional[str] = None
    file_path: Optional[str] = None
    original_filename: Optional[str] = None
    status: str = "Pending"
    time_taken: Optional[str] = None
    field_mapping: Optional[dict] = None
    excel_headers: Optional[list] = None

class DataImportCreate(DataImportBase):
    pass

class DataImportUpdate(BaseModel):
    document_type: Optional[str] = None
    import_type: Optional[str] = None
    dont_send_emails: Optional[bool] = None
    google_sheets_url: Optional[str] = None
    file_path: Optional[str] = None
    original_filename: Optional[str] = None
    status: Optional[str] = None
    time_taken: Optional[str] = None

class ProcessDataImport(BaseModel):
    field_mapping: dict

class DataImportResponse(DataImportBase):
    id: int
    created_at: datetime
    company_id: Optional[str] = None

    class Config:
        from_attributes = True

class UserSectionPermissionBase(BaseModel):
    doctype: str
    section: str
    can_view: bool = True
    can_edit: bool = True

class UserSectionPermissionCreate(UserSectionPermissionBase):
    pass

class UserSectionPermissionResponse(UserSectionPermissionBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

class UserFieldPermissionBase(BaseModel):
    doctype: str
    field_name: str
    is_hidden: bool = False

class UserFieldPermissionCreate(UserFieldPermissionBase):
    pass

class UserFieldPermissionResponse(UserFieldPermissionBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

class BulkUserFieldPermissionRequest(BaseModel):
    doctype: str
    permissions: List[UserFieldPermissionBase]

class RoleFieldPermissionBase(BaseModel):
    doctype: str
    field_name: str
    can_view: bool = True
    can_edit: bool = True

class RoleFieldPermissionCreate(RoleFieldPermissionBase):
    pass

class RoleFieldPermissionResponse(RoleFieldPermissionBase):
    id: int
    role_name: str

    class Config:
        from_attributes = True


class BulkUserSectionPermissionRequest(BaseModel):
    doctype: str
    permissions: List[UserSectionPermissionBase]

class BulkRoleFieldPermissionRequest(BaseModel):
    doctype: str
    permissions: List[RoleFieldPermissionBase]

class ExportFilter(BaseModel):
    field: str
    operator: str
    value: str

class ExportTemplateRequest(BaseModel):
    document_type: str
    file_type: str  # "CSV" or "Excel"
    export_type: str  # "All Records", "5 Records", "Blank Template", "Filtered Records"
    fields: List[str]
    filters: Optional[List[ExportFilter]] = None

class StockEntryItemBase(BaseModel):
    item_code: str
    qty: float = 0.0
    uom: Optional[str] = None
    source_warehouse_id: Optional[str] = None
    target_warehouse_id: Optional[str] = None
    valuation_rate: float = 0.0
    amount: float = 0.0
    cost_center: Optional[str] = None
    batch_no: Optional[str] = None
    serial_no: Optional[str] = None
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None
    auto_generate_serials: Optional[bool] = False

class StockEntryItemCreate(StockEntryItemBase):
    pass

class StockEntryItemResponse(StockEntryItemBase):
    id: str
    stock_entry_id: str
    
    class Config:
        from_attributes = True

class StockEntryBase(BaseModel):
    series: Optional[str] = None
    entry_type: str
    posting_date: date
    posting_time: Optional[str] = None
    edit_posting_date_and_time: Optional[bool] = False
    company: Optional[str] = None
    status: Optional[str] = "Draft"
    update_stock: Optional[bool] = False
    is_opening: Optional[bool] = False
    inspection_required: Optional[bool] = False
    work_order: Optional[str] = None
    purchase_order: Optional[str] = None
    subcontracting_order: Optional[str] = None
    remarks: Optional[str] = None
    project: Optional[Union[str, int]] = None
    cost_center: Optional[Union[str, int]] = None
    add_to_transit: Optional[bool] = False
    amended_from: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None

class StockEntryCreate(StockEntryBase):
    items: List[StockEntryItemCreate]

class StockEntryUpdate(StockEntryBase):
    items: Optional[List[StockEntryItemCreate]] = None

class StockEntryResponse(StockEntryBase):
    id: str
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    custom_fields: Dict[str, Any] = Field(default_factory=dict)
    items: List[StockEntryItemResponse] = []

    class Config:
        from_attributes = True

class StockEntryTypeBase(BaseModel):
    name: str
    purpose: str

class StockEntryTypeCreate(StockEntryTypeBase):
    pass

class StockEntryTypeResponse(StockEntryTypeBase):
    id: str
    
    class Config:
        from_attributes = True



class StockEntryTypeUpdate(StockEntryTypeBase):
    pass



class IntegrationBase(BaseModel):
    integration_name: str
    company_id: Optional[str] = None
    base_url: Optional[str] = None
    api_key: Optional[str] = None
    api_secret: Optional[str] = None
    webhook_secret: Optional[str] = None
    webhook_url: Optional[str] = None
    sync_direction: Optional[str] = "2_way"
    is_active: Optional[bool] = True

class IntegrationCreate(IntegrationBase):
    pass

class IntegrationUpdate(BaseModel):
    integration_name: Optional[str] = None
    base_url: Optional[str] = None
    api_key: Optional[str] = None
    api_secret: Optional[str] = None
    sync_direction: Optional[str] = None
    is_active: Optional[bool] = None

class IntegrationResponse(IntegrationBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    class Config:
        from_attributes = True

class ERPNextTenantConfig(BaseModel):
    base_url: str
    api_key: str
    api_secret: Optional[str] = None
    sync_direction: Optional[str] = "2_way"
    is_active: Optional[bool] = True

class ERPNextTenantConfigResponse(BaseModel):
    id: Optional[int] = None
    company_id: Optional[str] = None
    integration_name: str = "ERPNext"
    base_url: Optional[str] = None
    api_key: Optional[str] = None
    api_secret: Optional[str] = None
    webhook_url: Optional[str] = None
    webhook_secret: Optional[str] = None
    sync_direction: Optional[str] = "2_way"
    is_active: Optional[bool] = True
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    class Config:
        from_attributes = True


class MaterialRequestItemBase(BaseModel):
    item_code: str
    required_by: Optional[date] = None
    quantity: float
    source_warehouse: Optional[str] = None
    target_warehouse: Optional[str] = None
    customer: Optional[str] = None
    uom: Optional[str] = None
    row_idx: Optional[int] = 0

class MaterialRequestItemCreate(MaterialRequestItemBase):
    pass

class MaterialRequestItemResponse(MaterialRequestItemBase):
    id: str
    material_request_id: str
    class Config:
        from_attributes = True

class MaterialRequestBase(BaseModel):
    series: str
    transaction_date: date
    purpose: str
    required_by: Optional[date] = None
    price_list: Optional[str] = None
    status: Optional[str] = "Draft"
    company: Optional[str] = None
    terms: Optional[str] = None
    terms_and_conditions_content: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = {}

class MaterialRequestCreate(MaterialRequestBase):
    items: List[MaterialRequestItemCreate]

class MaterialRequestUpdate(BaseModel):
    transaction_date: Optional[date] = None
    purpose: Optional[str] = None
    required_by: Optional[date] = None
    price_list: Optional[str] = None
    status: Optional[str] = None
    company: Optional[str] = None
    terms: Optional[str] = None
    terms_and_conditions_content: Optional[str] = None
    items: Optional[List[MaterialRequestItemCreate]] = None
    custom_fields: Optional[Dict[str, Any]] = None

class MaterialRequestResponse(MaterialRequestBase):
    id: str
    created_at: datetime
    items: List[MaterialRequestItemResponse]
    class Config:
        from_attributes = True


class StockReconciliationItemBase(BaseModel):
    item_code: str
    warehouse: str
    system_qty: float = 0.0
    actual_qty: float = 0.0
    difference_qty: float = 0.0
    valuation_rate: float = 0.0
    amount: float = 0.0
    uom: Optional[str] = None
    batch_no: Optional[str] = None
    serial_no: Optional[str] = None

class StockReconciliationItemCreate(StockReconciliationItemBase):
    pass

class StockReconciliationItemResponse(StockReconciliationItemBase):
    id: str
    stock_reconciliation_id: str
    
    class Config:
        from_attributes = True

class StockReconciliationBase(BaseModel):
    series: Optional[str] = None
    posting_date: date
    posting_time: Optional[str] = None
    edit_posting_date_and_time: Optional[bool] = False
    company: Optional[str] = None
    purpose: str
    default_warehouse: Optional[str] = None
    difference_account: Optional[str] = None
    cost_center: Optional[str] = None
    project: Optional[str] = None
    status: Optional[str] = "Draft"
    amended_from: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None

class StockReconciliationCreate(StockReconciliationBase):
    items: List[StockReconciliationItemCreate]

class StockReconciliationUpdate(StockReconciliationBase):
    items: Optional[List[StockReconciliationItemCreate]] = None

class StockReconciliationResponse(StockReconciliationBase):
    id: str
    custom_fields: Dict[str, Any] = Field(default_factory=dict)
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    items: List[StockReconciliationItemResponse] = []

    class Config:
        from_attributes = True

class NotificationBase(BaseModel):
    user_email: str
    message: str
    link: Optional[str] = None
    is_read: bool = False

class NotificationResponse(NotificationBase):
    id: str
    created_at: datetime
    class Config:
        from_attributes = True



class CouponCodeBase(BaseModel):
    coupon_name: str
    coupon_code: str
    coupon_type: str
    discount_type: str
    discount_value: float
    min_order_amount: Optional[float] = 0.0
    max_discount_amount: Optional[float] = None
    valid_from: Optional[date] = None
    valid_upto: Optional[date] = None
    maximum_use: Optional[int] = 0
    is_active: Optional[bool] = True

class CouponCodeCreate(CouponCodeBase):
    pass

class CouponCodeResponse(CouponCodeBase):
    id: str
    used_count: int
    created_at: datetime

    class Config:
        from_attributes = True

class ValidateCouponRequest(BaseModel):
    coupon_code: str
    order_amount: float


# ── Serial No Schemas ─────────────────────────────────────────
class SerialNoBase(BaseModel):
    serial_no: str
    item_code: str
    item_name: Optional[str] = None
    warehouse: Optional[str] = None
    status: Optional[str] = "Active"
    batch_no: Optional[str] = None
    company: Optional[str] = None
    purchase_document_type: Optional[str] = None
    purchase_document_no: Optional[str] = None
    delivery_document_type: Optional[str] = None
    delivery_document_no: Optional[str] = None
    warranty_expiry_date: Optional[date] = None
    description: Optional[str] = None


class SerialNoCreate(SerialNoBase):
    pass


class SerialNoUpdate(BaseModel):
    warehouse: Optional[str] = None
    status: Optional[str] = None
    batch_no: Optional[str] = None
    delivery_document_type: Optional[str] = None
    delivery_document_no: Optional[str] = None
    warranty_expiry_date: Optional[date] = None
    description: Optional[str] = None


class SerialNoResponse(SerialNoBase):
    id: str
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Batch Schemas ─────────────────────────────────────────────
class BatchBase(BaseModel):
    batch_id: str
    item_code: str
    item_name: Optional[str] = None
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None
    disabled: Optional[bool] = False
    company: Optional[str] = None
    supplier: Optional[str] = None
    supplier_batch_no: Optional[str] = None
    description: Optional[str] = None


class BatchCreate(BatchBase):
    pass


class BatchUpdate(BaseModel):
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None
    disabled: Optional[bool] = None
    supplier: Optional[str] = None
    supplier_batch_no: Optional[str] = None
    description: Optional[str] = None


class BatchResponse(BatchBase):
    id: str
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Batch Balance Schemas ─────────────────────────────────────
class BatchBalanceResponse(BaseModel):
    id: str
    batch_id: str
    item_code: str
    warehouse: str
    actual_qty: float = 0.0
    company: Optional[str] = None
    last_updated: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Role DocType Schemas ─────────────────────────────────────────
class RoleBase(BaseModel):
    role_name: str = Field(..., max_length=100, description="The unique name of the role")

    @field_validator("role_name")
    @classmethod
    def validate_role_name(cls, v: str) -> str:
        if v is None or not v.strip():
            raise ValueError("Role Name is required and cannot be empty or whitespace-only.")
        if len(v) > 100:
            raise ValueError("Role Name cannot exceed 100 characters.")
        return v


class RoleCreate(RoleBase):
    pass


class RoleUpdate(BaseModel):
    role_name: str = Field(..., max_length=100, description="The unique name of the role")

    @field_validator("role_name")
    @classmethod
    def validate_role_name(cls, v: str) -> str:
        if v is None or not v.strip():
            raise ValueError("Role Name is required and cannot be empty or whitespace-only.")
        if len(v) > 100:
            raise ValueError("Role Name cannot exceed 100 characters.")
        return v


class RoleResponse(BaseModel):
    id: int
    role_name: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True



# ==============================================================
# PICK LIST SCHEMAS
# ==============================================================

VALID_PICK_LIST_PURPOSES = {
    "Material Transfer for Manufacture",
    "Material Transfer",
    "Delivery"
}

class PickListItemBase(BaseModel):
    item_code: str
    warehouse: Optional[str] = None
    qty: float
    stock_uom: Optional[str] = None
    qty_in_stock_uom: Optional[float] = None
    picked_qty_in_stock_uom: Optional[float] = 0.0
    row_number: Optional[int] = 1
    sales_order: Optional[str] = None
    sales_order_item: Optional[str] = None

    @field_validator("item_code")
    def validate_item_code(cls, v):
        if not v or not str(v).strip():
            raise ValueError("Item Code is required and cannot be empty")
        return str(v).strip()

    @field_validator("qty")
    def validate_qty(cls, v):
        if v is None or v <= 0:
            raise ValueError("Quantity must be greater than zero")
        return v

    @field_validator("picked_qty_in_stock_uom")
    def validate_picked_qty(cls, v):
        if v is not None and v < 0:
            raise ValueError("Picked quantity in stock UOM cannot be negative")
        return v or 0.0

class PickListItemCreate(PickListItemBase):
    pass

class PickListItemUpdate(BaseModel):
    id: Optional[str] = None
    item_code: Optional[str] = None
    warehouse: Optional[str] = None
    qty: Optional[float] = None
    stock_uom: Optional[str] = None
    qty_in_stock_uom: Optional[float] = None
    picked_qty_in_stock_uom: Optional[float] = None
    row_number: Optional[int] = None
    sales_order: Optional[str] = None
    sales_order_item: Optional[str] = None

    @field_validator("item_code")
    def validate_item_code(cls, v):
        if v is not None and not str(v).strip():
            raise ValueError("Item Code cannot be empty")
        return str(v).strip() if v is not None else None

    @field_validator("qty")
    def validate_qty(cls, v):
        if v is not None and v <= 0:
            raise ValueError("Quantity must be greater than zero")
        return v

    @field_validator("picked_qty_in_stock_uom")
    def validate_picked_qty(cls, v):
        if v is not None and v < 0:
            raise ValueError("Picked quantity in stock UOM cannot be negative")
        return v

class PickListItemResponse(PickListItemBase):
    id: str
    pick_list_id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class PickListBase(BaseModel):
    naming_series: Optional[str] = "STO-PICK-.YYYY.-"
    company: str
    purpose: str
    warehouse: Optional[str] = None
    work_order: Optional[str] = None
    material_request: Optional[str] = None
    customer: Optional[str] = None
    customer_name: Optional[str] = None
    sales_order: Optional[str] = None
    consider_rejected_warehouses: Optional[bool] = False
    pick_manually: Optional[bool] = False
    ignore_pricing_rule: Optional[bool] = False
    scan_barcode: Optional[str] = None
    scan_mode: Optional[bool] = False
    prompt_qty: Optional[bool] = False
    group_same_items: Optional[bool] = False
    amended_from: Optional[str] = None

    @field_validator("company")
    def validate_company(cls, v):
        if not v or not str(v).strip():
            raise ValueError("Company is required and cannot be empty")
        return str(v).strip()

    @field_validator("purpose")
    def validate_purpose(cls, v):
        if not v or str(v).strip() not in VALID_PICK_LIST_PURPOSES:
            raise ValueError(
                f"Purpose must be one of: {', '.join(sorted(VALID_PICK_LIST_PURPOSES))}"
            )
        return str(v).strip()

class PickListCreate(PickListBase):
    items: List[PickListItemCreate]

    @field_validator("items")
    def validate_items(cls, v):
        if not v or len(v) == 0:
            raise ValueError("At least one item row is required to create a Pick List")
        return v

class PickListUpdate(BaseModel):
    naming_series: Optional[str] = None
    company: Optional[str] = None
    purpose: Optional[str] = None
    warehouse: Optional[str] = None
    work_order: Optional[str] = None
    material_request: Optional[str] = None
    customer: Optional[str] = None
    customer_name: Optional[str] = None
    sales_order: Optional[str] = None
    consider_rejected_warehouses: Optional[bool] = None
    pick_manually: Optional[bool] = None
    ignore_pricing_rule: Optional[bool] = None
    scan_barcode: Optional[str] = None
    scan_mode: Optional[bool] = None
    prompt_qty: Optional[bool] = None
    group_same_items: Optional[bool] = None
    amended_from: Optional[str] = None
    items: Optional[List[PickListItemCreate]] = None

    @field_validator("company")
    def validate_company(cls, v):
        if v is not None and not str(v).strip():
            raise ValueError("Company cannot be empty")
        return str(v).strip() if v is not None else None

    @field_validator("purpose")
    def validate_purpose(cls, v):
        if v is not None and str(v).strip() not in VALID_PICK_LIST_PURPOSES:
            raise ValueError(
                f"Purpose must be one of: {', '.join(sorted(VALID_PICK_LIST_PURPOSES))}"
            )
        return str(v).strip() if v is not None else None

    @field_validator("items")
    def validate_items(cls, v):
        if v is not None and len(v) == 0:
            raise ValueError("Items list cannot be empty when updating items")
        return v

class PickListResponse(PickListBase):
    id: str
    status: str
    docstatus: int
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    items: List[PickListItemResponse] = []

    class Config:
        from_attributes = True

class ItemLocationStock(BaseModel):
    item_code: str
    warehouse: str
    warehouse_name: Optional[str] = None
    actual_qty: float
    reserved_qty: float
    available_qty: float
    is_rejected_warehouse: bool = False

    class Config:
        from_attributes = True


class StockSettingsBase(BaseModel):
    item_naming_by: Optional[str] = "item_code"
    default_warehouse: Optional[str] = None
    default_item_group: Optional[str] = None
    default_valuation_method: Optional[str] = "FIFO"
    sample_retention_warehouse: Optional[str] = None
    auto_insert_price_list_rate_if_missing: Optional[bool] = False
    update_existing_price_list_rate: Optional[bool] = False
    update_price_list_based_on: Optional[str] = "Price List Rate"
    default_stock_uom: Optional[str] = "Nos"
    allow_edit_stock_uom_qty_for_sales: Optional[bool] = False
    allow_edit_stock_uom_qty_for_purchase: Optional[bool] = False
    allow_edit_stock_uom_qty_for_stock_entry: Optional[bool] = False
    allow_uom_with_conversion_rate_defined: Optional[bool] = True
    allow_negative_stock: Optional[bool] = False
    over_delivery_receipt_allowance: Optional[float] = Field(0, ge=0)
    over_transfer_allowance: Optional[float] = Field(0, ge=0)
    over_picking_allowance: Optional[float] = Field(0, ge=0)
    role_allowed_to_over_deliver_receive: Optional[str] = None
    show_barcode_field: Optional[bool] = True
    clean_html_description_in_transactions: Optional[bool] = True
    allow_internal_transfer_at_user_defined_rate: Optional[bool] = False
    validate_material_transfer_warehouses: Optional[bool] = True
    enable_serial_batch: Optional[bool] = True
    pick_serial_batch_based_on: Optional[str] = "FIFO"
    allow_existing_serial_no: Optional[bool] = True
    use_serial_batch_fields: Optional[bool] = False
    do_not_update_serial_batch_on_auto_bundle: Optional[bool] = False
    set_serial_batch_bundle_naming_based_on_naming_series: Optional[bool] = False
    have_default_naming_series_for_batch_id: Optional[bool] = False
    use_inline_serial_batch_editor: Optional[bool] = True
    disable_serial_batch_selector: Optional[bool] = False
    allow_negative_stock_for_batch: Optional[bool] = False
    do_not_use_batch_wise_valuation: Optional[bool] = False
    auto_create_batch: Optional[bool] = False
    batch_naming_series_prefix: Optional[str] = "BATCH-"
    auto_create_serial_batch_bundle_for_outward: Optional[bool] = True
    auto_reserve_serial_batch: Optional[bool] = False
    auto_map_raw_materials_to_finished_goods: Optional[bool] = False
    enable_stock_reservation: Optional[bool] = False
    auto_reserve_stock: Optional[bool] = False
    allow_partial_reservation: Optional[bool] = False
    auto_reserve_stock_on_purchase: Optional[bool] = False
    stock_reservation_validity_based_on: Optional[str] = "Days"
    stock_reservation_validity_duration: Optional[int] = Field(7, ge=0)
    allow_quality_inspection_after_purchase_delivery: Optional[bool] = False
    quality_inspection_rejected_action: Optional[Literal["Stop", "Warn"]] = "Stop"
    quality_inspection_not_submitted_action: Optional[Literal["Stop", "Warn"]] = "Stop"
    auto_create_material_request_on_reorder: Optional[bool] = False
    notify_on_automatic_material_request: Optional[bool] = False
    allow_material_transfer_from_delivery_note_to_sales_invoice: Optional[bool] = False
    allow_material_transfer_from_purchase_receipt_to_purchase_invoice: Optional[bool] = False
    stock_frozen_upto: Optional[date] = None
    freeze_stock_older_than_days: Optional[int] = Field(None, ge=0)
    role_allowed_to_edit_frozen_stock: Optional[str] = None
    role_allowed_to_create_edit_backdated_transactions: Optional[str] = None

    @field_validator('stock_frozen_upto', mode='before')
    @classmethod
    def parse_empty_date(cls, v):
        if v is None or v == "" or v == "null" or v == "None":
            return None
        if isinstance(v, str) and v.strip() in ("", "0001-01-01", "0000-00-00"):
            return None
        if isinstance(v, (dt.date, datetime)) and v <= dt.date(1, 1, 1):
            return None
        return v

class StockSettingsCreate(StockSettingsBase):
    pass

class StockSettingsUpdate(StockSettingsBase):
    pass

class StockSettingsResponse(StockSettingsBase):
    id: str
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)



class LandedCostPurchaseReceiptBase(BaseModel):
    receipt_document_type: Optional[str] = None
    receipt_document: str
    supplier: Optional[str] = None
    grand_total: Optional[float] = None

class LandedCostPurchaseReceiptCreate(LandedCostPurchaseReceiptBase):
    pass

class LandedCostPurchaseReceiptResponse(LandedCostPurchaseReceiptBase):
    id: str
    parent_id: str

    class Config:
        from_attributes = True

class LandedCostTaxesAndChargesBase(BaseModel):
    description: Optional[str] = None
    amount: float

class LandedCostTaxesAndChargesCreate(LandedCostTaxesAndChargesBase):
    pass

class LandedCostTaxesAndChargesResponse(LandedCostTaxesAndChargesBase):
    id: str
    parent_id: str

    class Config:
        from_attributes = True

class LandedCostItemBase(BaseModel):
    receipt_document: str
    item_code: str
    qty: float
    rate: float
    amount: float
    applicable_charges: float
    valuation_rate: float

class LandedCostItemCreate(LandedCostItemBase):
    pass

class LandedCostItemResponse(LandedCostItemBase):
    id: str
    parent_id: str

    class Config:
        from_attributes = True

class LandedCostVoucherBase(BaseModel):
    series: Optional[str] = None
    company: Optional[str] = None
    posting_date: date
    distribute_charges_based_on: str
    total_taxes_and_charges: float
    status: Optional[str] = "Draft"
    remarks: Optional[str] = None

class LandedCostVoucherCreate(LandedCostVoucherBase):
    purchase_receipts: List[LandedCostPurchaseReceiptCreate] = []
    taxes_and_charges: List[LandedCostTaxesAndChargesCreate] = []
    items: List[LandedCostItemCreate] = []

class LandedCostVoucherUpdate(BaseModel):
    series: Optional[str] = None
    company: Optional[str] = None
    posting_date: Optional[date] = None
    distribute_charges_based_on: Optional[str] = None
    total_taxes_and_charges: Optional[float] = None
    status: Optional[str] = None
    remarks: Optional[str] = None
    purchase_receipts: Optional[List[LandedCostPurchaseReceiptCreate]] = None
    taxes_and_charges: Optional[List[LandedCostTaxesAndChargesCreate]] = None
    items: Optional[List[LandedCostItemCreate]] = None

class LandedCostVoucherResponse(LandedCostVoucherBase):
    id: str
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    purchase_receipts: List[LandedCostPurchaseReceiptResponse] = []
    taxes_and_charges: List[LandedCostTaxesAndChargesResponse] = []
    items: List[LandedCostItemResponse] = []

    class Config:
        from_attributes = True

class LandedCostCalculateItemsRequest(BaseModel):
    distribute_charges_based_on: str
    taxes_and_charges: List[LandedCostTaxesAndChargesCreate] = []
    items: List[LandedCostItemCreate] = []
from pydantic import BaseModel, ConfigDict, Field, validator
from typing import Optional

from datetime import date, datetime

# ==============================================================
# BILL OF MATERIALS (BOM) SCHEMAS
# ==============================================================

VALID_BOM_STATUSES = {"Draft", "Submitted", "Cancelled"}
VALID_RATE_BASED_ON = {"Valuation Rate", "Last Purchase Rate", "Standard Rate", "Price List"}
VALID_TRANSFER_AGAINST = {"Work Order", "Job Card"}

# ── Raw Materials (BOM Items) ──

class BOMItemBase(BaseModel):
    item_code: Optional[str] = ""
    quantity: Optional[float] = 1.0
    uom: Optional[str] = "Nos"
    rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0
    row_order: Optional[int] = 1
    item_name: Optional[str] = None
    description: Optional[str] = None
    stock_uom: Optional[str] = None
    conversion_factor: Optional[float] = 1.0
    stock_qty: Optional[float] = None
    allow_alternative_item: Optional[bool] = False
    bom_no: Optional[str] = None

    @model_validator(mode="before")
    @classmethod
    def _map_item_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "quantity" not in data and "qty" in data:
                data["quantity"] = data["qty"]
            if "row_order" not in data:
                if "row_index" in data:
                    data["row_order"] = data["row_index"]
                elif "row_number" in data:
                    data["row_order"] = data["row_number"]
        return data

    @field_validator("item_code")
    def validate_item_code(cls, v):
        return str(v).strip() if v else ""

    @field_validator("quantity")
    def validate_quantity(cls, v):
        if v is None or v <= 0:
            return 1.0
        return v

    @field_validator("uom")
    def validate_uom(cls, v):
        return str(v).strip() if v else "Nos"

    @field_validator("rate")
    def validate_rate(cls, v):
        if v is not None and v < 0:
            raise ValueError("Raw material rate cannot be negative")
        return v or 0.0

    @field_validator("amount")
    def validate_amount(cls, v):
        if v is not None and v < 0:
            raise ValueError("Raw material amount cannot be negative")
        return v or 0.0


class BOMItemCreate(BOMItemBase):
    pass


class BOMItemUpdate(BaseModel):
    id: Optional[str] = None
    item_code: Optional[str] = None
    quantity: Optional[float] = None
    uom: Optional[str] = None
    rate: Optional[float] = None
    amount: Optional[float] = None
    row_order: Optional[int] = None
    item_name: Optional[str] = None
    description: Optional[str] = None
    stock_uom: Optional[str] = None
    conversion_factor: Optional[float] = None
    stock_qty: Optional[float] = None
    allow_alternative_item: Optional[bool] = None
    bom_no: Optional[str] = None

    @model_validator(mode="before")
    @classmethod
    def _map_update_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "quantity" not in data and "qty" in data:
                data["quantity"] = data["qty"]
            if "row_order" not in data:
                if "row_index" in data:
                    data["row_order"] = data["row_index"]
                elif "row_number" in data:
                    data["row_order"] = data["row_number"]
        return data


class BOMItemResponse(BOMItemBase):
    id: str
    bom_id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Operations ──

class BOMOperationBase(BaseModel):
    operation: Optional[str] = ""
    workstation_type: Optional[str] = None
    workstation: Optional[str] = None
    operation_time: Optional[float] = 0.0  # in minutes
    fixed_time: Optional[bool] = False
    hour_rate: Optional[float] = 0.0
    operating_cost: Optional[float] = 0.0
    batch_size: Optional[float] = 1.0
    description: Optional[str] = None
    row_order: Optional[int] = 1

    @model_validator(mode="before")
    @classmethod
    def _map_op_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "row_order" not in data:
                if "row_index" in data:
                    data["row_order"] = data["row_index"]
                elif "row_number" in data:
                    data["row_order"] = data["row_number"]
        return data

    @field_validator("operation")
    def validate_operation(cls, v):
        return str(v).strip() if v else ""

    @field_validator("operation_time")
    def validate_time(cls, v):
        if v is None or v < 0:
            return 0.0
        return v

    @field_validator("operating_cost", "hour_rate")
    def validate_costs(cls, v):
        if v is not None and v < 0:
            raise ValueError("Operation cost and hourly rate cannot be negative")
        return v or 0.0


class BOMOperationCreate(BOMOperationBase):
    pass


class BOMOperationUpdate(BaseModel):
    id: Optional[str] = None
    operation: Optional[str] = None
    workstation_type: Optional[str] = None
    workstation: Optional[str] = None
    operation_time: Optional[float] = None
    fixed_time: Optional[bool] = None
    hour_rate: Optional[float] = None
    operating_cost: Optional[float] = None
    batch_size: Optional[float] = None
    description: Optional[str] = None
    row_order: Optional[int] = None

    @model_validator(mode="before")
    @classmethod
    def _map_op_update_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "row_order" not in data:
                if "row_index" in data:
                    data["row_order"] = data["row_index"]
                elif "row_number" in data:
                    data["row_order"] = data["row_number"]
        return data


class BOMOperationResponse(BOMOperationBase):
    id: str
    bom_id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Scrap Items ──

class BOMScrapItemBase(BaseModel):
    item_code: Optional[str] = ""
    quantity: Optional[float] = 1.0
    rate: Optional[float] = 0.0
    amount: Optional[float] = 0.0
    item_name: Optional[str] = None
    uom: Optional[str] = None
    row_order: Optional[int] = 1

    @model_validator(mode="before")
    @classmethod
    def _map_scrap_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "quantity" not in data and "qty" in data:
                data["quantity"] = data["qty"]
            if "row_order" not in data:
                if "row_index" in data:
                    data["row_order"] = data["row_index"]
                elif "row_number" in data:
                    data["row_order"] = data["row_number"]
        return data

    @field_validator("item_code")
    def validate_item_code(cls, v):
        return str(v).strip() if v else ""

    @field_validator("quantity")
    def validate_qty(cls, v):
        if v is None or v <= 0:
            return 1.0
        return v

    @field_validator("rate", "amount")
    def validate_non_negative(cls, v):
        if v is not None and v < 0:
            raise ValueError("Scrap item rate and amount cannot be negative")
        return v or 0.0


class BOMScrapItemCreate(BOMScrapItemBase):
    pass


class BOMScrapItemUpdate(BaseModel):
    id: Optional[str] = None
    item_code: Optional[str] = None
    item_name: Optional[str] = None
    quantity: Optional[float] = None
    uom: Optional[str] = None
    rate: Optional[float] = None
    amount: Optional[float] = None
    row_order: Optional[int] = None

    @model_validator(mode="before")
    @classmethod
    def _map_scrap_update_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "quantity" not in data and "qty" in data:
                data["quantity"] = data["qty"]
            if "row_order" not in data:
                if "row_index" in data:
                    data["row_order"] = data["row_index"]
                elif "row_number" in data:
                    data["row_order"] = data["row_number"]
        return data


class BOMScrapItemResponse(BOMScrapItemBase):
    id: str
    bom_id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── BOM Parent ──

class BOMBase(BaseModel):
    item: Optional[str] = ""
    quantity: Optional[float] = 1.000
    company: Optional[str] = None
    item_name: Optional[str] = None
    description: Optional[str] = None
    uom: Optional[str] = None
    is_active: Optional[bool] = True
    is_default: Optional[bool] = False
    allow_alternative_item: Optional[bool] = False
    set_rate_of_sub_assembly_item_based_on_bom: Optional[bool] = False
    project: Optional[str] = None
    rate_of_materials_based_on: Optional[str] = "Valuation Rate"
    currency: Optional[str] = None
    with_operations: Optional[bool] = False
    transfer_material_against: Optional[str] = "Work Order"
    routing: Optional[str] = None
    fg_based_operating_cost: Optional[bool] = False
    operating_cost_per_bom_quantity: Optional[float] = 0.0
    process_loss_percentage: Optional[float] = 0.0
    quality_inspection_required: Optional[bool] = True
    quality_inspection_template: Optional[str] = None
    show_in_website: Optional[bool] = False
    route: Optional[str] = None
    website_image: Optional[str] = None
    show_items: Optional[bool] = False
    website_description: Optional[str] = None
    naming_series: Optional[str] = "BOM-.#####"
    amended_from: Optional[str] = None

    @model_validator(mode="before")
    @classmethod
    def _map_bom_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "item" not in data or not data["item"]:
                if data.get("production_item"):
                    data["item"] = data["production_item"]
                elif data.get("item_code"):
                    data["item"] = data["item_code"]
            if "quantity" not in data and "qty" in data:
                data["quantity"] = data["qty"]
            if "items" not in data and "raw_materials" in data:
                data["items"] = data["raw_materials"]
        return data

    @field_validator("item")
    def validate_item(cls, v):
        return str(v).strip() if v else ""

    @field_validator("quantity")
    def validate_quantity(cls, v):
        if v is None or v <= 0:
            return 1.0
        return v

    @field_validator("currency")
    def validate_currency(cls, v):
        if not v or not str(v).strip():
            return None
        return str(v).strip()

    @field_validator("process_loss_percentage")
    def validate_process_loss(cls, v):
        if v is not None and v < 0:
            return 0.0
        return v or 0.0


class BOMCreate(BOMBase):
    items: List[BOMItemCreate] = []
    operations: Optional[List[BOMOperationCreate]] = []
    scrap_items: Optional[List[BOMScrapItemCreate]] = []

    @field_validator("items")
    def validate_items(cls, v):
        if v is None:
            return []
        return v


class BOMUpdate(BaseModel):
    item: Optional[str] = None
    quantity: Optional[float] = None
    company: Optional[str] = None
    item_name: Optional[str] = None
    description: Optional[str] = None
    uom: Optional[str] = None
    is_active: Optional[bool] = None
    is_default: Optional[bool] = None
    allow_alternative_item: Optional[bool] = None
    set_rate_of_sub_assembly_item_based_on_bom: Optional[bool] = None
    project: Optional[str] = None
    rate_of_materials_based_on: Optional[str] = None
    currency: Optional[str] = None
    with_operations: Optional[bool] = None
    transfer_material_against: Optional[str] = None
    routing: Optional[str] = None
    fg_based_operating_cost: Optional[bool] = None
    operating_cost_per_bom_quantity: Optional[float] = None
    process_loss_percentage: Optional[float] = None
    quality_inspection_required: Optional[bool] = None
    quality_inspection_template: Optional[str] = None
    show_in_website: Optional[bool] = None
    route: Optional[str] = None
    website_image: Optional[str] = None
    show_items: Optional[bool] = None
    website_description: Optional[str] = None
    naming_series: Optional[str] = None
    amended_from: Optional[str] = None
    items: Optional[List[BOMItemCreate]] = None
    operations: Optional[List[BOMOperationCreate]] = None
    scrap_items: Optional[List[BOMScrapItemCreate]] = None

    @model_validator(mode="before")
    @classmethod
    def _map_update_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "item" not in data or not data["item"]:
                if data.get("production_item"):
                    data["item"] = data["production_item"]
                elif data.get("item_code"):
                    data["item"] = data["item_code"]
            if "quantity" not in data and "qty" in data:
                data["quantity"] = data["qty"]
            if "items" not in data and "raw_materials" in data:
                data["items"] = data["raw_materials"]
        return data


class BOMResponse(BOMBase):
    id: str
    status: str
    docstatus: int
    raw_material_cost: float = 0.0
    operating_cost: float = 0.0
    scrap_material_cost: float = 0.0
    total_cost: float = 0.0
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    items: List[BOMItemResponse] = []
    operations: List[BOMOperationResponse] = []
    scrap_items: List[BOMScrapItemResponse] = []

    class Config:
        from_attributes = True


# ==============================================================================
# UNIVERSAL NOTIFICATIONS & REMINDERS SCHEMAS
# ==============================================================================

class UniversalNotificationBase(BaseModel):
    title: str
    description: Optional[str] = None
    type: Optional[str] = "info"  # 'info', 'success', 'warning', 'error'
    priority: Optional[str] = "medium"  # 'low', 'medium', 'high', 'urgent'
    user_email: Optional[str] = None  # recipient user, default to current user if omitted
    is_reminder: Optional[bool] = False
    reminder_at: Optional[datetime] = None
    repeat_interval: Optional[str] = "none"  # 'none', 'daily', 'weekly', 'monthly'
    doctype: Optional[str] = None
    record_id: Optional[str] = None
    record_title: Optional[str] = None
    link: Optional[str] = None
    meta_data: Optional[Dict[str, Any]] = None


class UniversalNotificationCreate(UniversalNotificationBase):
    pass


class UniversalNotificationUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None  # 'unread', 'read', 'archived'
    is_reminder: Optional[bool] = None
    reminder_at: Optional[datetime] = None
    is_completed: Optional[bool] = None
    repeat_interval: Optional[str] = None
    doctype: Optional[str] = None
    record_id: Optional[str] = None
    record_title: Optional[str] = None
    link: Optional[str] = None
    meta_data: Optional[Dict[str, Any]] = None


class UniversalNotificationResponse(BaseModel):
    id: str
    user_email: str
    created_by_email: Optional[str] = None
    title: str
    description: Optional[str] = None
    type: str
    priority: str
    status: str
    is_reminder: bool
    reminder_at: Optional[datetime] = None
    is_completed: bool
    completed_at: Optional[datetime] = None
    snooze_until: Optional[datetime] = None
    snooze_count: int
    repeat_interval: str
    triggered_at: Optional[datetime] = None
    doctype: Optional[str] = None
    record_id: Optional[str] = None
    record_title: Optional[str] = None
    link: Optional[str] = None
    meta_data: Optional[Dict[str, Any]] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class UniversalReminderActionRequest(BaseModel):
    action: str  # 'complete', 'snooze', 'reopen'
    snooze_minutes: Optional[int] = 10  # default 10 minutes


class BatchNotificationActionRequest(BaseModel):
    action: str  # 'mark_read', 'mark_unread', 'archive', 'delete'
    ids: Optional[List[str]] = None  # if empty/None and action is mark_read, mark all unread as read


class UniversalNotificationPreferenceBase(BaseModel):
    popup_position: Optional[str] = "top-right"
    popup_duration: Optional[int] = 6
    auto_dismiss: Optional[bool] = True
    sound_enabled: Optional[bool] = True
    desktop_notifications_enabled: Optional[bool] = False
    notify_on_assignment: Optional[bool] = True
    notify_on_status_change: Optional[bool] = True
    notify_on_mentions: Optional[bool] = True
    email_digest_enabled: Optional[bool] = False


class UniversalNotificationPreferenceUpdate(UniversalNotificationPreferenceBase):
    pass


class UniversalNotificationPreferenceResponse(UniversalNotificationPreferenceBase):
    id: str
    user_email: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)





# ==============================================================================
# SHIPPING RULE SCHEMAS
# ==============================================================================

class ShippingRuleConditionBase(BaseModel):
    from_value: float = Field(default=0.0, ge=0.0, description="Condition lower bound")
    to_value: Optional[float] = Field(default=None, ge=0.0, description="Condition upper bound")
    shipping_amount: float = Field(default=0.0, ge=0.0, description="Shipping amount for this condition")
    row_order: Optional[int] = Field(default=1, ge=1)

    @model_validator(mode="after")
    def validate_range(self):
        if self.to_value is not None and self.to_value < self.from_value:
            raise ValueError(f"To Value ({self.to_value}) must be greater than or equal to From Value ({self.from_value})")
        return self


class ShippingRuleConditionCreate(ShippingRuleConditionBase):
    id: Optional[str] = None


class ShippingRuleConditionUpdate(BaseModel):
    id: Optional[str] = None
    from_value: Optional[float] = Field(default=None, ge=0.0)
    to_value: Optional[float] = Field(default=None, ge=0.0)
    shipping_amount: Optional[float] = Field(default=None, ge=0.0)
    row_order: Optional[int] = Field(default=None, ge=1)

    @model_validator(mode="after")
    def validate_range(self):
        if self.from_value is not None and self.to_value is not None and self.to_value < self.from_value:
            raise ValueError(f"To Value ({self.to_value}) must be greater than or equal to From Value ({self.from_value})")
        return self


class ShippingRuleConditionResponse(ShippingRuleConditionBase):
    id: str
    shipping_rule_id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ShippingRuleCountryBase(BaseModel):
    country_id: Optional[int] = None
    country_name: Optional[str] = None
    row_order: Optional[int] = Field(default=1, ge=1)


class ShippingRuleCountryCreate(ShippingRuleCountryBase):
    id: Optional[str] = None


class ShippingRuleCountryResponse(ShippingRuleCountryBase):
    id: str
    shipping_rule_id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ShippingRuleBase(BaseModel):
    shipping_rule_label: str = Field(..., min_length=1, max_length=255, description="Label for the shipping rule")
    shipping_rule_type: str = Field(default="Selling", description="Selling or Buying")
    disabled: bool = Field(default=False)
    company_id: str = Field(..., min_length=1, description="Company foreign key")
    shipping_account_id: str = Field(..., min_length=1, description="Account foreign key")
    cost_center_id: int = Field(..., description="Cost center foreign key")
    project_id: Optional[int] = Field(default=None, description="Project foreign key")
    calculate_based_on: str = Field(default="Fixed", description="Fixed, Net Total, or Net Weight")
    shipping_amount: float = Field(default=0.0, ge=0.0, description="Default shipping amount")

    @field_validator("shipping_rule_type")
    @classmethod
    def validate_rule_type(cls, v: str) -> str:
        valid_types = ["Selling", "Buying"]
        match = next((t for t in valid_types if t.lower() == v.strip().lower()), None)
        if not match:
            raise ValueError(f"Invalid shipping_rule_type '{v}'. Supported values are: {', '.join(valid_types)}")
        return match

    @field_validator("calculate_based_on")
    @classmethod
    def validate_calc_based_on(cls, v: str) -> str:
        valid_options = ["Fixed", "Net Total", "Net Weight"]
        match = next((o for o in valid_options if o.lower() == v.strip().lower()), None)
        if not match:
            raise ValueError(f"Invalid calculate_based_on '{v}'. Supported values are: {', '.join(valid_options)}")
        return match


class ShippingRuleCreate(ShippingRuleBase):
    conditions: Optional[List[ShippingRuleConditionCreate]] = Field(default_factory=list)
    countries: Optional[List[ShippingRuleCountryCreate]] = Field(default_factory=list)

    @model_validator(mode="before")
    @classmethod
    def _map_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "countries" not in data and "valid_for_countries" in data:
                data["countries"] = data["valid_for_countries"]
            if "conditions" not in data and "shipping_rule_conditions" in data:
                data["conditions"] = data["shipping_rule_conditions"]
        return data


class ShippingRuleUpdate(BaseModel):
    shipping_rule_label: Optional[str] = Field(default=None, min_length=1, max_length=255)
    shipping_rule_type: Optional[str] = None
    disabled: Optional[bool] = None
    company_id: Optional[str] = Field(default=None, min_length=1)
    shipping_account_id: Optional[str] = Field(default=None, min_length=1)
    cost_center_id: Optional[int] = None
    project_id: Optional[int] = None
    calculate_based_on: Optional[str] = None
    shipping_amount: Optional[float] = Field(default=None, ge=0.0)
    conditions: Optional[List[ShippingRuleConditionCreate]] = None
    countries: Optional[List[ShippingRuleCountryCreate]] = None

    @field_validator("shipping_rule_type")
    @classmethod
    def validate_rule_type(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        valid_types = ["Selling", "Buying"]
        match = next((t for t in valid_types if t.lower() == v.strip().lower()), None)
        if not match:
            raise ValueError(f"Invalid shipping_rule_type '{v}'. Supported values are: {', '.join(valid_types)}")
        return match

    @field_validator("calculate_based_on")
    @classmethod
    def validate_calc_based_on(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        valid_options = ["Fixed", "Net Total", "Net Weight"]
        match = next((o for o in valid_options if o.lower() == v.strip().lower()), None)
        if not match:
            raise ValueError(f"Invalid calculate_based_on '{v}'. Supported values are: {', '.join(valid_options)}")
        return match

    @model_validator(mode="before")
    @classmethod
    def _map_aliases(cls, data: Any):
        if isinstance(data, dict):
            if "countries" not in data and "valid_for_countries" in data:
                data["countries"] = data["valid_for_countries"]
            if "conditions" not in data and "shipping_rule_conditions" in data:
                data["conditions"] = data["shipping_rule_conditions"]
        return data


class ShippingRuleResponse(ShippingRuleBase):
    id: str
    company_name: Optional[str] = None
    shipping_account_name: Optional[str] = None
    cost_center_name: Optional[str] = None
    project_name: Optional[str] = None
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    conditions: List[ShippingRuleConditionResponse] = Field(default_factory=list)
    countries: List[ShippingRuleCountryResponse] = Field(default_factory=list)

    # Aliases for response
    valid_for_countries: Optional[List[ShippingRuleCountryResponse]] = None
    shipping_rule_conditions: Optional[List[ShippingRuleConditionResponse]] = None

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode="after")
    def sync_response_aliases(self):
        if not self.valid_for_countries:
            self.valid_for_countries = self.countries
        if not self.shipping_rule_conditions:
            self.shipping_rule_conditions = self.conditions
        return self


class ShippingRuleListResponse(BaseModel):
    total: int
    skip: int
    limit: int
    items: List[ShippingRuleResponse]

    model_config = ConfigDict(from_attributes=True)



# ==============================================================================
# INCOTERM SCHEMAS
# ==============================================================================

class IncotermBase(BaseModel):
    code: str
    title: str
    description: Optional[str] = None


class IncotermCreate(IncotermBase):
    @field_validator("code")
    @classmethod
    def validate_code(cls, v: str) -> str:
        if v is None or not str(v).strip():
            raise ValueError("Code is required and cannot be empty or whitespace only.")
        return str(v).strip()

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: str) -> str:
        if v is None or not str(v).strip():
            raise ValueError("Title is required and cannot be empty or whitespace only.")
        return str(v).strip()


class IncotermUpdate(BaseModel):
    code: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None

    @field_validator("code")
    @classmethod
    def validate_code(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            if not str(v).strip():
                raise ValueError("Code cannot be empty or whitespace only.")
            return str(v).strip()
        return v

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            if not str(v).strip():
                raise ValueError("Title cannot be empty or whitespace only.")
            return str(v).strip()
        return v


class IncotermResponse(IncotermBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# PDC (POST-DATED CHEQUE) MANAGEMENT SCHEMAS
# ==============================================================================

class PDCEntryBase(BaseModel):
    pdc_type: str = "Received"
    company: Optional[str] = None
    posting_date: date
    cheque_date: date
    currency: Optional[str] = "AED"
    party_type: str = "Customer"
    party: str
    party_name: Optional[str] = None
    reference_doctype: Optional[str] = None
    reference_name: Optional[str] = None
    cheque_number: str
    bank_name: Optional[str] = None
    bank_account: Optional[str] = None
    cheque_amount: float
    attachment: Optional[str] = None
    remarks: Optional[str] = None
    pdc_account: Optional[str] = None
    bank_ledger_account: Optional[str] = None
    party_account: Optional[str] = None
    payment_reference: Optional[str] = None


class PDCEntryCreate(PDCEntryBase):
    pass


class PDCEntryUpdate(BaseModel):
    pdc_type: Optional[str] = None
    company: Optional[str] = None
    posting_date: Optional[date] = None
    cheque_date: Optional[date] = None
    currency: Optional[str] = None
    party_type: Optional[str] = None
    party: Optional[str] = None
    party_name: Optional[str] = None
    reference_doctype: Optional[str] = None
    reference_name: Optional[str] = None
    cheque_number: Optional[str] = None
    bank_name: Optional[str] = None
    bank_account: Optional[str] = None
    cheque_amount: Optional[float] = None
    attachment: Optional[str] = None
    remarks: Optional[str] = None
    pdc_account: Optional[str] = None
    bank_ledger_account: Optional[str] = None
    party_account: Optional[str] = None
    payment_reference: Optional[str] = None


class PDCStatusTransition(BaseModel):
    target_status: str
    bounce_date: Optional[date] = None
    reason: Optional[str] = None


class PDCEntryResponse(PDCEntryBase):
    id: int
    pdc_number: str
    status: str
    journal_entry_id: Optional[int] = None
    journal_entry_no: Optional[str] = None
    clearance_journal_entry_id: Optional[int] = None
    clearance_journal_entry_no: Optional[str] = None
    reversal_journal_entry_id: Optional[int] = None
    reversal_journal_entry_no: Optional[str] = None
    accounting_status: str
    bounce_date: Optional[date] = None
    bounce_reason: Optional[str] = None
    cancel_reason: Optional[str] = None
    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# [BRAND_DOCTYPE_EDIT] BRAND & BRAND DEFAULT SCHEMAS
# ==============================================================================

class BrandDefaultBase(BaseModel):
    idx: int = 1
    company: str
    default_warehouse: Optional[str] = None
    default_price_list: Optional[str] = None
    default_discount_account: Optional[str] = None
    default_inventory_account: Optional[str] = None
    inventory_account_currency: Optional[str] = None
    buying_cost_center: Optional[str] = None
    expense_account: Optional[str] = None
    purchase_expense_account: Optional[str] = None
    default_supplier: Optional[str] = None
    default_provisional_account: Optional[str] = None
    purchase_expense_contra_account: Optional[str] = None
    selling_cost_center: Optional[str] = None
    income_account: Optional[str] = None
    default_cogs_account: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = {}


class BrandDefaultCreate(BrandDefaultBase):
    pass


class BrandDefaultResponse(BrandDefaultBase):
    id: int
    brand_id: int

    model_config = ConfigDict(from_attributes=True)


class BrandBase(BaseModel):
    brand_name: str
    description: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = {}


class BrandCreate(BrandBase):
    brand_defaults: List[BrandDefaultCreate] = []


class BrandUpdate(BaseModel):
    brand_name: Optional[str] = None
    description: Optional[str] = None
    custom_fields: Optional[Dict[str, Any]] = None
    brand_defaults: Optional[List[BrandDefaultCreate]] = None


class BrandResponse(BrandBase):
    id: int
    company_id: Optional[str] = None
    user_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    brand_defaults: List[BrandDefaultResponse] = []

    model_config = ConfigDict(from_attributes=True)


# ── User Permission DocType Schemas (ERPNext / Frappe) ───────────────────────
class UserPermissionBase(BaseModel):
    user: str = Field(..., min_length=1, max_length=255, description="User email or identifier")
    allow: str = Field(..., min_length=1, max_length=100, description="DocType to restrict (e.g. Company, Customer, Territory)")
    for_value: str = Field(..., min_length=1, max_length=255, description="Specific allowed record value/ID/name")
    is_default: bool = Field(default=False, description="Set as default value for this user and DocType")
    apply_to_all_doctypes: bool = Field(default=True, description="Apply restriction to all DocTypes linking to `allow`")
    applicable_for: Optional[str] = Field(default=None, max_length=100, description="Target DocType when apply_to_all_doctypes is False")
    hide_descendants: bool = Field(default=False, description="Hide child/descendant nodes for tree DocTypes")


class UserPermissionCreate(UserPermissionBase):
    pass


class UserPermissionUpdate(BaseModel):
    user: Optional[str] = Field(default=None, min_length=1, max_length=255)
    allow: Optional[str] = Field(default=None, min_length=1, max_length=100)
    for_value: Optional[str] = Field(default=None, min_length=1, max_length=255)
    is_default: Optional[bool] = None
    apply_to_all_doctypes: Optional[bool] = None
    applicable_for: Optional[str] = Field(default=None, max_length=100)
    hide_descendants: Optional[bool] = None


class UserPermissionBulkCreate(BaseModel):
    users: List[str] = Field(..., min_length=1)
    allow: str = Field(..., min_length=1, max_length=100)
    for_values: List[str] = Field(..., min_length=1)
    is_default: bool = False
    apply_to_all_doctypes: bool = True
    applicable_for: Optional[str] = None
    hide_descendants: bool = False


class UserPermissionResponse(UserPermissionBase):
    id: int
    owner: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ── Employee Footprint DocType Schemas ───────────────────────────────────────
class EmployeeFootprintResponse(BaseModel):
    id: int
    user_email: str
    user_name: Optional[str] = None
    session_id: Optional[str] = None
    doctype: str
    doc_id: Optional[str] = None
    activity_type: str
    description: Optional[str] = None
    http_method: Optional[str] = None
    endpoint: Optional[str] = None
    ip_address: Optional[str] = None
    status_code: Optional[int] = None
    activity_date: date
    activity_time: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class EmployeeFootprintDaySummary(BaseModel):
    date: str
    first_login: Optional[str] = None
    last_logout: Optional[str] = None
    total_activities: int
    counts_by_activity: Dict[str, int] = {}
    doctypes_touched: List[str] = []


# ── Batch DocType Schemas (ERPNext Stock) ────────────────────────────────────
class BatchBase(BaseModel):
    batch_id: str = Field(..., min_length=1, max_length=140)
    item_code: str = Field(..., min_length=1, max_length=140)
    item_name: Optional[str] = Field(default=None, max_length=255)
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None
    disabled: bool = False
    company: Optional[str] = Field(default=None, max_length=255)
    supplier: Optional[str] = Field(default=None, max_length=255)
    supplier_batch_no: Optional[str] = Field(default=None, max_length=140)
    stock_uom: Optional[str] = Field(default=None, max_length=100)
    use_batchwise_valuation: bool = False
    reference_doctype: Optional[str] = Field(default=None, max_length=100)
    reference_name: Optional[str] = Field(default=None, max_length=140)
    produced_qty: Optional[float] = 0.0
    description: Optional[str] = None


class BatchCreate(BatchBase):
    pass


class BatchUpdate(BaseModel):
    batch_id: Optional[str] = Field(default=None, min_length=1, max_length=140)
    item_code: Optional[str] = Field(default=None, min_length=1, max_length=140)
    item_name: Optional[str] = Field(default=None, max_length=255)
    manufacturing_date: Optional[date] = None
    expiry_date: Optional[date] = None
    disabled: Optional[bool] = None
    company: Optional[str] = Field(default=None, max_length=255)
    supplier: Optional[str] = Field(default=None, max_length=255)
    supplier_batch_no: Optional[str] = Field(default=None, max_length=140)
    stock_uom: Optional[str] = Field(default=None, max_length=100)
    use_batchwise_valuation: Optional[bool] = None
    reference_doctype: Optional[str] = Field(default=None, max_length=100)
    reference_name: Optional[str] = Field(default=None, max_length=140)
    produced_qty: Optional[float] = None
    description: Optional[str] = None


class BatchWarehouseBalance(BaseModel):
    warehouse: str
    actual_qty: float = 0.0


class BatchResponse(BatchBase):
    id: str
    batch_qty: float = 0.0
    warehouse_balances: List[BatchWarehouseBalance] = []
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
