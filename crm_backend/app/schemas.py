from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict 
from typing import Optional
from datetime import date


# USER MNAGEMENT

class UserCreate(BaseModel):
    model_config = ConfigDict(extra='allow')
    email: EmailStr
    password: str
    firstName: str
    lastName: str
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
    role: str = "user"
    designation: Optional[str] = "Employee"
    employee_type: str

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
    roles: Optional[List[str]] = None  # ← add this
    employee_type: Optional[str] = None
    gender: Optional[str] = None
    birth_date: Optional[str] = None
    language: Optional[str] = None
    timezone: Optional[str] = None     

class UserResponse(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    role: str

    model_config = ConfigDict(from_attributes=True)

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
    lead_type: Optional[str] = None
    request_type: Optional[str] = None
    source: Optional[str] = None

    # Contact Information
    email: Optional[EmailStr] = None
    mobile_no: Optional[str] = None
    phone: Optional[str] = None
    phone_ext: Optional[str] = None
    whatsapp: Optional[str] = None
    website: Optional[str] = None

    # Organization
    organization_name: Optional[str] = None
    annual_revenue: Optional[str] = None
    territory: Optional[str] = None
    no_of_employees: Optional[str] = None
    industry: Optional[str] = None
    fax: Optional[str] = None
    market_segment: Optional[str] = None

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
    qualified_on: Optional[date] = None

    # Additional Information
    campaign_name: Optional[str] = None
    print_language: Optional[str] = "English"
    company: Optional[str] = None
    disabled: Optional[bool] = False
    unsubscribed: Optional[bool] = False
    blog_subscriber: Optional[bool] = False


class LeadCreate(LeadBase):
    pass


class LeadResponse(LeadBase):
    id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
        
        
       
# OPPORTUNITY

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal

class OpportunityBase(BaseModel):
    # --- Details Section ---
    series: Optional[str] = "CRM-OPP-.YYYY.-"
    opportunity_from: str  # Lead / Customer
    party: str            # The actual name
    status: Optional[str] = "Open"
    opportunity_type: Optional[str] = "Sales"
    source: Optional[str] = None
    opportunity_owner: Optional[str] = None
    
    # --- Sales Section ---
    title: str
    lead_id: Optional[str] = None
    stage: Optional[str] = "Prospecting"
    expected_closing_date: Optional[datetime] = None
    probability: Optional[float] = 0.0

    # --- Organization Section ---
    no_of_employees: Optional[str] = None
    annual_revenue: Optional[Decimal] = 0.0
    industry: Optional[str] = None
    market_segment: Optional[str] = None
    website: Optional[str] = None
    city: Optional[str] = None
    state_province: Optional[str] = None
    country: Optional[str] = "India"
    territory: Optional[str] = None

    # --- Opportunity Value Section ---
    currency: Optional[str] = "INR"
    exchange_rate: Optional[float] = 1.0
    opportunity_amount: Optional[Decimal] = 0.0
    base_opportunity_amount: Optional[Decimal] = 0.0

    # --- Metadata ---
    loss_reason: Optional[str] = None

class OpportunityCreate(OpportunityBase):
    pass

class OpportunityResponse(OpportunityBase):
    id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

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

class SalutationCreate(BaseModel):
    name: str

class SalutationResponse(BaseModel):
    id: int
    name: str
    created_at: Optional[datetime] = None 
    
    class Config:
        from_attributes = True
        
class SourceCreate(BaseModel):
    name: str
    description: Optional[str] = None  
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

class SourceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None  
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class SourceResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None 
    is_active: bool
    sort_order: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        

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


class CompanyResponse(CompanyBase):
    id: str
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
    symbol_on_right: Optional[bool] = False
    number_format: Optional[str] = None

class CurrencyCreate(CurrencyBase):
    pass

class CurrencyUpdate(BaseModel):
    currency_name: Optional[str] = None
    enabled: Optional[bool] = None
    fraction: Optional[str] = None
    fraction_units: Optional[int] = None
    smallest_fraction_value: Optional[float] = None
    symbol: Optional[str] = None
    symbol_on_right: Optional[bool] = None
    number_format: Optional[str] = None

class CurrencyResponse(CurrencyBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        
 # --- TERRITORY SCHEMAS ---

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
    parent_territory: Optional[str] = None
    is_group: Optional[bool] = False
    territory_manager: Optional[str] = None
    targets: Optional[list[TerritoryTargetCreate]] = []

class TerritoryUpdate(BaseModel):
    territory_name: Optional[str] = None
    parent_territory: Optional[str] = None
    is_group: Optional[bool] = None
    territory_manager: Optional[str] = None
    targets: Optional[list[TerritoryTargetCreate]] = None

class TerritoryResponse(BaseModel):
    id: int
    territory_name: str
    parent_territory: Optional[str] = None
    is_group: bool
    territory_manager: Optional[str] = None
    targets: Optional[list[TerritoryTargetResponse]] = []
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        
# Market Segment Schemas
class MarketSegmentCreate(BaseModel):
    name: str
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

class MarketSegmentUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class MarketSegmentResponse(BaseModel):
    id: int
    name: str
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

class CampaignCreate(CampaignBase):
    pass

class CampaignResponse(CampaignBase):
    id: int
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
class LeadEventCreate(BaseModel):
    category: Optional[str] = "Event"
    summary: str
    description: Optional[str] = None
    date: str  # Change from datetime to str to accept the frontend format
    timezone: Optional[str] = "Asia/Kolkata"
    assigned_to: Optional[str] = None
    attachments: Optional[str] = None
    is_public: Optional[bool] = False

class LeadEventUpdate(BaseModel):
    category: Optional[str] = None
    summary: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None  # Change to str
    timezone: Optional[str] = None
    assigned_to: Optional[str] = None
    attachments: Optional[str] = None
    is_public: Optional[bool] = None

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
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True
        

from uuid import UUID

class NoteCreate(BaseModel):
    content: str

class NoteResponse(BaseModel):
    id: UUID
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
    user_id: int
    company_name: str
    location: str
    business_model: str
    current_workflow: str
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

    class Config:
        from_attributes = True  

class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class GoogleLoginRequest(BaseModel):
    email: EmailStr