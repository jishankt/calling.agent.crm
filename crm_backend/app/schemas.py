from pydantic import BaseModel, EmailStr
from typing import Optional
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
    designation: Optional[str] = None
    role: Optional[str] = None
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
    # 1-8: Basic Info
    salutation: Optional[str] = "Mr."
    first_name: str
    last_name: Optional[str] = None
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    title: Optional[str] = None
    phone1: Optional[str] = None
    phone2: Optional[str] = None
    
    # 9-15: Work Info
    designation: Optional[str] = None
    department: Optional[str] = None
    company: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None
    fax: Optional[str] = None
    address: Optional[str] = None
    
    # 16-19: Geography
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = "India"
    pincode: Optional[str] = None
    
    # 20-23: Deal Details
    deal_value: Optional[float] = 0.0
    currency: Optional[str] = "INR"
    rating: Optional[str] = "Warm"
    expected_close: Optional[date] = None
    
    # 24-25: Company Stats
    employee_count: Optional[str] = None
    annual_revenue: Optional[str] = None
    
    # 26-31: CRM Metrics
    lead_score: Optional[int] = 0
    source: Optional[str] = None
    status: Optional[str] = "New"
    tags: Optional[str] = None
    notes: Optional[str] = None
    assigned_to: Optional[int] = None # ForeignKey
    
    # 32-34: Preferences
    is_subscribed: bool = True
    do_not_call: bool = False
    email_opt_out: bool = False
    middle_name: Optional[str] = None
    gender : Optional[str] = None
    whatsapp : Optional[str] = None
    phone_ext : Optional[str] = None
    territory : Optional[str] = None
    market_segment : Optional[str] = None
    lead_type: Optional[str] = None
    request_type : Optional[str] = None


class LeadCreate(LeadBase):
    pass


class LeadResponse(LeadBase):
    # 35-37: Database generated fields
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