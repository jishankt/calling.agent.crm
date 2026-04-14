from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date, datetime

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


class LeadCreate(LeadBase):
    pass


class LeadResponse(LeadBase):
    # 35-37: Database generated fields
    id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True