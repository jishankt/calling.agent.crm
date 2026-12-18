# ==================== CUSTOMER ENDPOINTS ====================
from sqlalchemy import func
from typing import Optional
from typing import List
from app.utils import log_activity
from fastapi import HTTPException
from datetime import datetime
from fastapi import APIRouter
from app.permissions import has_permission, check_doc_permission, filter_query_by_owner
from app.auth import get_current_user
from app.database import get_db
from fastapi import Depends
from sqlalchemy.orm import Session, joinedload
from app.models import Customer, CustomerAddress, CustomerContact, CustomerDocument, CustomerBankAccount
from app.schemas import (
    CustomerCreate, CustomerUpdate, CustomerResponse,CustomerAddressResponse,CustomerContactResponse,
)
import re
from app.tax_rules_data import COMPREHENSIVE_TAX_RULES

def validate_tax_registration(tax_no: Optional[str], country: Optional[str]):
    if not tax_no or not tax_no.strip():
        return
    cleaned = tax_no.strip()
    c_key = (country or "India").strip().lower()
    rule = COMPREHENSIVE_TAX_RULES.get(c_key)
    if rule:
        if not re.match(rule["pattern"], cleaned, re.IGNORECASE):
            raise HTTPException(
                status_code=400,
                detail=f"Invalid {rule['label']} for {country or 'India'}. Expected {rule['digits_label']} ({rule['description']})."
            )
    else:
        # Standard international default format for other countries
        if len(cleaned) < 3 or len(cleaned) > 30:
            raise HTTPException(
                status_code=400, 
                detail="Tax registration number must be between 3 and 30 characters."
            )


router = APIRouter()
DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency', 'Customer', 'PriceList','CustomerGroup','ModeOfPayment','PaymentTerm','PaymentTermsTemplate'
    ]

# Helper function to generate customer code
def generate_customer_code(db: Session):
    """Generate customer code in format: CUST-YYYY-XXXXX"""
    current_year = datetime.now().year
    prefix = f"CUST-{current_year}-"
    
    last_customer = db.query(Customer).filter(
        Customer.customer_code.like(f"{prefix}%")
    ).order_by(Customer.customer_code.desc()).first()
    
    if last_customer and last_customer.customer_code:
        try:
            last_num = int(last_customer.customer_code.split("-")[-1])
            new_num = last_num + 1
        except:
            new_num = 1
    else:
        new_num = 1
    
    return f"{prefix}{str(new_num).zfill(5)}"

# Get customer metadata for dropdowns
@router.get("/api/customers/meta")
def get_customer_meta(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get customer metadata options for dropdowns"""
    user_email = current_user.get("email") or current_user.get("sub")
    if not has_permission(db, current_user["role"], "Customer", "read", current_user_email=user_email):
        raise HTTPException(403, "No permission to view customers")
    
    return {
        "customer_groups": ["All Customer Groups", "Premium", "Regular", "Wholesale", "Government", "International"],
        "territories": ["All Territories", "North", "South", "East", "West", "International"],
        "customer_types": ["Individual", "Company", "Government", "Non-Profit"],
        "salutations": ["Mr", "Mrs", "Ms", "Dr", "Prof", "Master", "Miss"],
        "tax_categories": ["GST", "VAT", "Income Tax", "None", "Service Tax"],
        "price_lists": ["Standard", "Wholesale", "Retail", "Premium", "Export"],
        "payment_terms": ["Net 15", "Net 30", "Net 60", "Net 90", "COD", "Advance", "Upon Delivery"],
        "loyalty_programs": ["Gold", "Silver", "Bronze", "Platinum", "Diamond"],
        "countries": ["India", "United Arab Emirates", "United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "Japan", "Singapore"],
        "lead_sources": ["Website", "Referral", "Walk-in", "Phone Call", "Email", "Social Media", "Campaign", "Exhibition"],
        "sales_stages": ["Lead", "Prospect", "Negotiation", "Converted", "Lost"],
        "customer_categories": ["Strategic", "Key", "Regular", "Occasional", "New"],
        "document_types": ["Trade License", "Passport", "Emirates ID", "VAT Certificate", "GST Certificate", "Bank Statement"],
        "currencies": ["INR", "USD", "EUR", "GBP", "AED", "SAR"],
        "genders": ["Male", "Female", "Other"]
    }

# Get all customers with pagination and filters
@router.get("/api/customers", response_model=List[CustomerResponse])
def get_customers(
    skip: int = 0,
    limit: int = 100,
    search: str = "",
    customer_type: str = "",
    customer_group: str = "",
    territory: str = "",
    status: str = "",
    lead_id: Optional[str] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all customers with filters"""
    query = filter_query_by_owner(db, current_user, "Customer", db.query(Customer), Customer, action="read")
    
    if lead_id:
        query = query.filter(Customer.lead_id == lead_id)
    
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (Customer.customer_name.like(search_filter)) |
            (Customer.customer_code.like(search_filter)) |
            (Customer.email_id.like(search_filter)) |
            (Customer.mobile_no.like(search_filter)) |
            (Customer.tax_registration_no.like(search_filter))
        )
    
    if customer_type:
        query = query.filter(Customer.customer_type == customer_type)
    if customer_group:
        query = query.filter(Customer.customer_group == customer_group)
    if territory:
        query = query.filter(Customer.territory == territory)
    if status:
        query = query.filter(Customer.status == status)
    if is_active is not None:
        query = query.filter(Customer.disabled != is_active)
    
    customers = query.order_by(Customer.created_at.desc()).offset(skip).limit(limit).all()
    
    # Remove the refresh loop - it's unnecessary and causes errors
    # Just return the customers directly
    return customers

# Get single customer
@router.get("/api/customers/{customer_id}", response_model=CustomerResponse)
def get_customer(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get a single customer by ID"""
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    check_doc_permission(db, current_user, "Customer", "read", record=customer)
    return customer

@router.get("/api/customers/{customer_id}/has-transactions")
def check_customer_has_transactions(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Check if customer has any submitted transactions (to lock currency field)"""
    if not has_permission(db, current_user["role"], "Customer", "read", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to view customers")
    
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(404, "Customer not found")
    
    from app.models import SalesOrder, SalesInvoice, Quotation, DeliveryNote
    
    customer_name = customer.customer_name
    cid = customer.id
    
    # Quotation uses docstatus (Integer: 1=Submitted), others use doc_status (String)
    # Check Quotation separately
    q_count = db.query(Quotation).filter(
        ((Quotation.customer == customer_name) | (Quotation.customer == cid)),
        Quotation.docstatus == 1
    ).limit(1).count()
    if q_count > 0:
        return {"has_transactions": True}
    
    # Check SalesOrder, SalesInvoice, DeliveryNote (all use doc_status string)
    for Model in [SalesOrder, SalesInvoice, DeliveryNote]:
        count = db.query(Model).filter(
            ((Model.customer == customer_name) | (Model.customer == cid)),
            Model.doc_status == "Submitted"
        ).limit(1).count()
        if count > 0:
            return {"has_transactions": True}
    
    return {"has_transactions": False}

@router.get("/api/customers/{customer_id}/credit-status")
def get_customer_credit_status(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Customer", "read", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to view customers")
        
    customer = db.query(Customer).filter((Customer.id == customer_id) | (Customer.customer_name == customer_id)).first()
    if not customer:
        raise HTTPException(404, "Customer not found")
        
    from sqlalchemy import func
    from app.models import SalesInvoice
    
    outstanding = db.query(func.sum(SalesInvoice.grand_total)).filter(
        (SalesInvoice.customer == customer.customer_name) | (SalesInvoice.customer == customer.id),
        SalesInvoice.doc_status == "Submitted"  # Draft invoices are excluded from credit calculation
    ).scalar() or 0
    
    limit = customer.credit_limit or 0
    available = max(0, float(limit) - float(outstanding)) if limit > 0 else 0
    
    return {
        "credit_limit": limit,
        "credit_used": outstanding,
        "credit_available": available,
        "has_limit": limit > 0
    }

# Create customer - Returns all required fields
@router.post("/api/customers", response_model=CustomerResponse)
def create_customer(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Create a new customer with all related data"""
    check_doc_permission(db, current_user, "Customer", "create")
    
    # Check for duplicates
    if customer_data.mobile_no:
        existing = db.query(Customer).filter(Customer.mobile_no == customer_data.mobile_no).first()
        if existing:
            raise HTTPException(400, f"Customer with mobile number '{customer_data.mobile_no}' already exists")
    
    if customer_data.email_id:
        existing = db.query(Customer).filter(Customer.email_id == customer_data.email_id).first()
        if existing:
            raise HTTPException(400, f"Customer with email '{customer_data.email_id}' already exists")
    
    if customer_data.tax_registration_no:
        validate_tax_registration(customer_data.tax_registration_no, customer_data.country)
        existing = db.query(Customer).filter(Customer.tax_registration_no == customer_data.tax_registration_no).first()
        if existing:
            raise HTTPException(400, f"Customer with TRN '{customer_data.tax_registration_no}' already exists")
    
    if customer_data.customer_name:
        existing_customer = db.query(Customer).filter(
            func.lower(Customer.customer_name) == func.lower(customer_data.customer_name)
        ).first()
        if existing_customer:
            raise HTTPException(400, f"Customer with name '{customer_data.customer_name}' already exists")
    
    # Create customer
    from app.utils import validate_transaction_territory
    validate_transaction_territory(db, territory_name=customer_data.territory)

    customer_dict = customer_data.model_dump(exclude={'addresses', 'contacts', 'documents', 'bank_accounts'})
    customer_country = customer_dict.pop('country', None)
    
    # Auto-create Price List based on customer name (only if separate pricing)
    auto_create = customer_dict.pop('auto_create_price_list', True)
    if auto_create and customer_dict.get('customer_name'):
        from app.models import PriceList
        pl_name = customer_dict['customer_name']
        existing_pl = db.query(PriceList).filter(PriceList.price_list_name == pl_name).first()
        if not existing_pl:
            new_pl = PriceList(
                price_list_name=pl_name, 
                currency=customer_dict.get('currency', 'INR'), 
                is_default=False,
                selling=True
            )
            db.add(new_pl)
            db.flush()
        
        # Always assign this price list if the user didn't explicitly select one
        if not customer_dict.get('price_list'):
            customer_dict['price_list'] = pl_name


    customer_dict['customer_code'] = generate_customer_code(db)
    customer_dict['created_by'] = current_user.get("email")
    customer_dict['status'] = "Draft"
    customer_dict['kyc_status'] = "Pending"
    customer_dict['customer_since'] = customer_dict.get('customer_since') or datetime.now().date()
    
    if customer_data.first_name:
        customer_dict['full_name'] = f"{customer_data.first_name or ''} {customer_data.middle_name or ''} {customer_data.last_name or ''}".strip()
    
    new_customer = Customer(**customer_dict)
    db.add(new_customer)
    db.flush()
    
    customer_id = new_customer.id
    now = datetime.utcnow()
    
    # Add addresses
    for addr in (customer_data.addresses or []):
        address_dict = addr.model_dump()
        new_address = CustomerAddress(customer_id=customer_id, **address_dict)
        db.add(new_address)
    
    # Add contacts
    for contact in (customer_data.contacts or []):
        contact_dict = contact.model_dump()
        contact_dict['full_name'] = f"{contact_dict.get('first_name', '')} {contact_dict.get('middle_name', '')} {contact_dict.get('last_name', '')}".strip()
        new_contact = CustomerContact(customer_id=customer_id, **contact_dict)
        db.add(new_contact)
    
    # Add documents
    for doc in (customer_data.documents or []):
        doc_dict = doc.model_dump()
        new_doc = CustomerDocument(customer_id=customer_id, **doc_dict)
        db.add(new_doc)
    
    # Add bank accounts
    for bank in (customer_data.bank_accounts or []):
        bank_dict = bank.model_dump()
        new_bank = CustomerBankAccount(customer_id=customer_id, **bank_dict)
        db.add(new_bank)
    
    db.commit()
    
    # Return ALL required fields for the response
    return {
        "id": customer_id,
        "customer_code": customer_dict['customer_code'],
        "customer_name": customer_dict.get('customer_name'),
        "customer_type": customer_dict.get('customer_type'),
        "customer_group": customer_dict.get('customer_group'),
        "territory": customer_dict.get('territory'),
        "country": customer_country or 'India',
        "salutation": customer_dict.get('salutation'),
        "gender": customer_dict.get('gender'),
        "customer_since": customer_dict.get('customer_since'),
        "mobile_no": customer_dict.get('mobile_no'),
        "email_id": customer_dict.get('email_id'),
        "phone_no": customer_dict.get('phone_no'),
        "whatsapp_no": customer_dict.get('whatsapp_no'),
        "website": customer_dict.get('website'),
        "tax_registration_no": customer_dict.get('tax_registration_no'),
        "tax_category": customer_dict.get('tax_category'),
        "trade_license_no": customer_dict.get('trade_license_no'),
        "trade_license_issued": customer_dict.get('trade_license_issued'),
        "trade_license_expiry": customer_dict.get('trade_license_expiry'),
        "currency": customer_dict.get('currency'),
        "credit_limit": customer_dict.get('credit_limit'),
        "payment_terms_template": customer_dict.get('payment_terms_template'),
        "price_list": customer_dict.get('price_list'),
        "is_tax_payer": customer_dict.get('is_tax_payer', True),
        "lead_source": customer_dict.get('lead_source'),
        "sales_person": customer_dict.get('sales_person'),
        "account_manager": customer_dict.get('account_manager'),
        "campaign": customer_dict.get('campaign'),
        "sales_stage": customer_dict.get('sales_stage'),
        "customer_category": customer_dict.get('customer_category'),
        "annual_revenue": customer_dict.get('annual_revenue'),
        "employee_count": customer_dict.get('employee_count'),
        "loyalty_program": customer_dict.get('loyalty_program'),
        "loyalty_tier": customer_dict.get('loyalty_tier'),
        "primary_contact_id": customer_dict.get('primary_contact_id'),
        "primary_contact_name": customer_dict.get('primary_contact_name'),
        "primary_contact_number": customer_dict.get('primary_contact_number'),
        "primary_address_id": customer_dict.get('primary_address_id'),
        "primary_address_text": customer_dict.get('primary_address_text'),
        "disabled": customer_dict.get('disabled', False),
        "is_frozen": customer_dict.get('is_frozen', False),
        "is_internal_customer": customer_dict.get('is_internal_customer', False),
        "freeze_reason": customer_dict.get('freeze_reason'),
        "notes": customer_dict.get('notes'),
        "status": "Draft",
        "kyc_status": "Pending",
        "full_name": customer_dict.get('full_name'),
        "created_by": current_user.get("email"),
        "created_at": now,
        "updated_at": now,
        "custom_fields": new_customer.custom_fields or {},
        "addresses": [],
        "contacts": [],
        "documents": [],
        "bank_accounts": []
    }


@router.put("/api/customers/{customer_id}")
def update_customer(
    customer_id: str,
    customer_data: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Update an existing customer and all child records"""
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    check_doc_permission(db, current_user, "Customer", "write", record=customer)
    
    # Check for duplicate customer name
    if customer_data.customer_name and customer_data.customer_name != customer.customer_name:
        existing_customer = db.query(Customer).filter(
            func.lower(Customer.customer_name) == func.lower(customer_data.customer_name),
            Customer.id != customer_id
        ).first()
        if existing_customer:
            raise HTTPException(400, f"Customer with name '{customer_data.customer_name}' already exists")
    
    if customer_data.tax_registration_no:
        effective_country = (
            getattr(customer_data, 'country', None)
            or getattr(customer, 'country', None)
            or (getattr(customer.addresses[0], 'country', None) if getattr(customer, 'addresses', None) else None)
        )
        validate_tax_registration(customer_data.tax_registration_no, effective_country)

    # Update main customer fields
    update_data = customer_data.model_dump(exclude_unset=True, exclude={
        'addresses', 'contacts', 'documents', 'bank_accounts'
    })
    if "territory" in update_data:
        from app.utils import validate_transaction_territory
        validate_transaction_territory(
            db,
            territory_name=update_data.get("territory"),
            existing_name=customer.territory,
            is_update=True,
        )
    update_data['updated_by'] = current_user.get("email")
    
    for key, value in update_data.items():
        if hasattr(customer, key):
            setattr(customer, key, value)
    
    db.flush()
    
    # ============================================================
    # 1. UPDATE ADDRESSES (embedded - full address details)
    # ============================================================
    if customer_data.addresses is not None:
        db.query(CustomerAddress).filter(CustomerAddress.customer_id == customer_id).delete()
        for addr in customer_data.addresses:
            address_dict = addr.model_dump()
            new_address = CustomerAddress(
                customer_id=customer_id,
                address_type=address_dict.get('address_type', 'Billing'),
                address_title=address_dict.get('address_title'),
                building_name=address_dict.get('building_name'),
                street=address_dict.get('street'),
                area=address_dict.get('area'),
                city=address_dict.get('city'),
                state=address_dict.get('state'),
                country=address_dict.get('country', 'India'),
                postal_code=address_dict.get('postal_code'),
                landmark=address_dict.get('landmark'),
                is_primary_address=address_dict.get('is_primary_address', False),
                is_billing_address=address_dict.get('is_billing_address', False),
                is_shipping_address=address_dict.get('is_shipping_address', False),
                latitude=address_dict.get('latitude'),
                longitude=address_dict.get('longitude')
            )
            db.add(new_address)
    
    # ============================================================
    # 2. UPDATE CONTACTS (embedded - full contact details)
    # ============================================================
    if customer_data.contacts is not None:
        db.query(CustomerContact).filter(CustomerContact.customer_id == customer_id).delete()
        for contact in customer_data.contacts:
            contact_dict = contact.model_dump()
            first = contact_dict.get('first_name', '')
            middle = contact_dict.get('middle_name', '')
            last = contact_dict.get('last_name', '')
            new_contact = CustomerContact(
                customer_id=customer_id,
                salutation=contact_dict.get('salutation', ''),
                first_name=first,
                middle_name=middle,
                last_name=last,
                full_name=f"{first} {middle} {last}".strip(),
                designation=contact_dict.get('designation', ''),
                department=contact_dict.get('department', ''),
                email_id=contact_dict.get('email_id', ''),
                mobile_no=contact_dict.get('mobile_no', ''),
                phone_no=contact_dict.get('phone_no', ''),
                whatsapp_no=contact_dict.get('whatsapp_no', ''),
                is_primary_contact=contact_dict.get('is_primary_contact', False),
                is_billing_contact=contact_dict.get('is_billing_contact', False),
                is_technical_contact=contact_dict.get('is_technical_contact', False),
                status=contact_dict.get('status', 'Active')
            )
            db.add(new_contact)
    
    # ============================================================
    # 3. UPDATE DOCUMENTS
    # ============================================================
    if customer_data.documents is not None:
        db.query(CustomerDocument).filter(CustomerDocument.customer_id == customer_id).delete()
        for doc in customer_data.documents:
            doc_dict = doc.model_dump()
            new_doc = CustomerDocument(
                customer_id=customer_id,
                document_type=doc_dict.get('document_type', ''),
                document_number=doc_dict.get('document_number', ''),
                issuing_authority=doc_dict.get('issuing_authority', ''),
                issue_date=doc_dict.get('issue_date'),
                expiry_date=doc_dict.get('expiry_date'),
                attachment=doc_dict.get('attachment'),
                verification_status=doc_dict.get('verification_status', 'Pending'),
                rejection_reason=doc_dict.get('rejection_reason')
            )
            db.add(new_doc)
    
    # ============================================================
    # 4. UPDATE BANK ACCOUNTS
    # ============================================================
    if customer_data.bank_accounts is not None:
        db.query(CustomerBankAccount).filter(CustomerBankAccount.customer_id == customer_id).delete()
        for bank in customer_data.bank_accounts:
            bank_dict = bank.model_dump()
            new_bank = CustomerBankAccount(
                customer_id=customer_id,
                bank_name=bank_dict.get('bank_name', ''),
                branch_name=bank_dict.get('branch_name', ''),
                account_name=bank_dict.get('account_name', ''),
                account_number=bank_dict.get('account_number', ''),
                iban=bank_dict.get('iban', ''),
                swift_code=bank_dict.get('swift_code', ''),
                currency=bank_dict.get('currency', 'INR'),
                is_primary_account=bank_dict.get('is_primary_account', False)
            )
            db.add(new_bank)
    
    db.commit()
    
    # Log activity
    log_activity(
        db=db,
        entity_type="Customer",
        entity_id=customer_id,
        action="UPDATE",
        description=f"Customer record updated",
        user_email=current_user.get("email")
    )
    
    # Return simple success response
    return {
        "success": True,
        "id": customer_id,
        "customer_code": customer.customer_code,
        "customer_name": customer.customer_name,
        "message": "Customer updated successfully"
    }
    
# Delete customer
@router.delete("/api/customers/{customer_id}")
def delete_customer(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Delete a customer"""
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    check_doc_permission(db, current_user, "Customer", "delete", record=customer)
    
    customer_name = customer.customer_name
    db.delete(customer)
    db.commit()
    
    return {"message": f"Customer '{customer_name}' deleted successfully"}

# Get customer addresses
@router.get("/api/customers/{customer_id}/addresses", response_model=List[CustomerAddressResponse])
def get_customer_addresses(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all addresses for a customer"""
    if not has_permission(db, current_user["role"], "Customer", "read", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to view customers")
    
    addresses = db.query(CustomerAddress).filter(CustomerAddress.customer_id == customer_id).all()
    return addresses

# Get customer contacts
@router.get("/api/customers/{customer_id}/contacts", response_model=List[CustomerContactResponse])
def get_customer_contacts(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all contacts for a customer"""
    if not has_permission(db, current_user["role"], "Customer", "read", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to view customers")
    
    contacts = db.query(CustomerContact).filter(CustomerContact.customer_id == customer_id).all()
    return contacts


# ==================== CUSTOMER RESTRICTION CHECK ====================
def check_customer_restrictions(customer_id: str, db: Session):
    """Check if customer can perform transactions. Raise HTTPException if blocked."""
    from app.models import Customer
    
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(404, "Customer not found")
    
    if customer.disabled:
        raise HTTPException(400, "Customer account is disabled. Please contact support.")
    
    if customer.is_frozen:
        reason = customer.freeze_reason or "No reason given"
        raise HTTPException(400, f"Customer account is frozen. Reason: {reason}")
    
    if customer.status == "On Hold":
        raise HTTPException(400, "Customer account is on hold. Transactions are temporarily blocked.")
    
    if customer.status == "Blacklisted":
        raise HTTPException(400, "Customer is blacklisted. Transactions are permanently blocked.")
    
    return customer


# ==================== CUSTOMER GROUP ENDPOINTS ====================
from contextlib import asynccontextmanager
from app.models import CustomerGroup, CustomerGroupCreditLimit
from app.schemas import CustomerGroupCreate, CustomerGroupUpdate, CustomerGroupResponse




# ==================== HELPERS ====================
def get_parent_group_name(db: Session, parent_id: Optional[int]) -> Optional[str]:
    if not parent_id:
        return None
    parent = db.query(CustomerGroup).filter(CustomerGroup.id == parent_id).first()
    return parent.group_name if parent else None


def serialize_group(group: CustomerGroup, db: Session) -> dict:
    """Shared serializer for all endpoints — handles parent_group_name and children correctly."""
    return {
        "id": group.id,
        "group_name": group.group_name,
        "parent_group_id": group.parent_group_id,
        "is_group": group.is_group,
        "default_price_list": group.default_price_list,
        "default_payment_terms": group.default_payment_terms,
        "created_at": group.created_at,
        "updated_at": group.updated_at,
        "created_by": group.created_by,
        "credit_limits": group.credit_limits,
        "parent_group_name": get_parent_group_name(db, group.parent_group_id),
        "children": [child.id for child in group.children]
    }


# ==================== ENDPOINTS ====================

# Get all customer groups with hierarchy support
@router.get("/api/customer-groups", response_model=List[CustomerGroupResponse])
def get_customer_groups(
    include_tree: bool = False,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all customer groups. If include_tree=True, includes parent names and child IDs."""
    if not has_permission(db, current_user["role"], "CustomerGroup", "read", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to view customer groups")

    if db.query(CustomerGroup.id).first() is None:
        ensure_default_customer_groups(db)
    groups = (
        db.query(CustomerGroup)
        .options(
            joinedload(CustomerGroup.credit_limits),
            joinedload(CustomerGroup.children)
        )
        .order_by(CustomerGroup.group_name)
        .all()
    )

    # Build a lookup dict to avoid N+1 queries for parent names
    group_map = {g.id: g.group_name for g in groups}

    result = []
    for group in groups:
        result.append({
            "id": group.id,
            "group_name": group.group_name,
            "parent_group_id": group.parent_group_id,
            "is_group": group.is_group,
            "default_price_list": group.default_price_list,
            "default_payment_terms": group.default_payment_terms,
            "created_at": group.created_at,
            "updated_at": group.updated_at,
            "created_by": group.created_by,
            "credit_limits": group.credit_limits,
            "parent_group_name": group_map.get(group.parent_group_id),  # no extra DB call
            "children": [child.id for child in group.children]
        })

    return result


# Get single customer group
@router.get("/api/customer-groups/{group_id}", response_model=CustomerGroupResponse)
def get_customer_group(
    group_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CustomerGroup", "read", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to view customer groups")

    group = db.query(CustomerGroup).filter(CustomerGroup.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Customer group not found")

    return serialize_group(group, db)  # ✅ fixed: was returning raw ORM object


# Create customer group
@router.post("/api/customer-groups", response_model=CustomerGroupResponse)
def create_customer_group(
    group_data: CustomerGroupCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CustomerGroup", "create", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to create customer groups")

    # Check for duplicate group name
    existing = db.query(CustomerGroup).filter(CustomerGroup.group_name == group_data.group_name).first()
    if existing:
        raise HTTPException(400, f"Customer group '{group_data.group_name}' already exists")

    # Create group
    group_dict = group_data.model_dump(exclude={'credit_limits'})
    group_dict['created_by'] = current_user.get("email")

    new_group = CustomerGroup(**group_dict)
    db.add(new_group)
    db.flush()  # Get ID without committing

    # Add credit limits if provided
    for limit in (group_data.credit_limits or []):
        new_limit = CustomerGroupCreditLimit(
            group_id=new_group.id,
            **limit.model_dump()
        )
        db.add(new_limit)

    db.flush()
    db.refresh(new_group)
    db.commit()

    log_activity(
        db=db,
        entity_type="CustomerGroup",
        entity_id=str(new_group.id),
        action="CREATE",
        description=f"created customer group: {new_group.group_name}",
        user_email=current_user.get("email")
    )

    return serialize_group(new_group, db)  # ✅ fixed: was returning raw ORM object


# Update customer group
@router.put("/api/customer-groups/{group_id}", response_model=CustomerGroupResponse)
def update_customer_group(
    group_id: int,
    group_data: CustomerGroupUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CustomerGroup", "write", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to edit customer groups")

    group = db.query(CustomerGroup).filter(CustomerGroup.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Customer group not found")

    # Check for duplicate name if name is being updated
    if group_data.group_name and group_data.group_name != group.group_name:
        existing = db.query(CustomerGroup).filter(
            CustomerGroup.group_name == group_data.group_name,
            CustomerGroup.id != group_id
        ).first()
        if existing:
            raise HTTPException(400, f"Customer group '{group_data.group_name}' already exists")

    # Update basic fields
    update_data = group_data.model_dump(exclude_unset=True, exclude={'credit_limits'})
    for key, value in update_data.items():
        setattr(group, key, value)

    # Update credit limits if provided
    if group_data.credit_limits is not None:
        # Delete existing credit limits
        db.query(CustomerGroupCreditLimit).filter(
            CustomerGroupCreditLimit.group_id == group_id
        ).delete()

        # Add new ones
        for limit in group_data.credit_limits:
            new_limit = CustomerGroupCreditLimit(
                group_id=group_id,
                **limit.model_dump()
            )
            db.add(new_limit)

    db.flush()
    db.refresh(group)
    db.commit()

    log_activity(
        db=db,
        entity_type="CustomerGroup",
        entity_id=str(group_id),
        action="UPDATE",
        description=f"updated customer group: {group.group_name}",
        user_email=current_user.get("email")
    )

    return serialize_group(group, db)  # ✅ fixed: was returning raw ORM object


# Delete customer group
@router.delete("/api/customer-groups/{group_id}")
def delete_customer_group(
    group_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CustomerGroup", "delete", current_user_email=current_user.get("email")):
        raise HTTPException(403, "No permission to delete customer groups")

    group = db.query(CustomerGroup).filter(CustomerGroup.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Customer group not found")

    # Prevent deleting a group that has children
    child_count = db.query(CustomerGroup).filter(
        CustomerGroup.parent_group_id == group_id
    ).count()
    if child_count > 0:
        raise HTTPException(
            400,
            "Cannot delete a group that has child groups. Reassign or delete children first."
        )

    group_name = group.group_name
    db.delete(group)
    db.commit()

    return {"message": f"Customer group '{group_name}' deleted successfully"}


# ==================== INITIALIZATION ====================
def init_customer_group_data():
    """Initialize default customer group hierarchy if not exists."""
DEFAULT_CUSTOMER_GROUPS = [
    "B2B",
    "B2C",
    "Government & Institutional",
    "International / Export",
    "Inter-company / Related Parties",
    "Distributors & Wholesalers",
    "Dealers & Resellers",
    "Corporate & Enterprise End-Users",
    "Contractors & System Integrators",
    "Walk-In / POS Customers",
    "E-Commerce / Online Buyers",
    "VIP / Loyalty Members",
    "Government Entities",
    "Educational & Healthcare Institutions",
    "Regional Export",
    "Global Export",
]


def ensure_default_customer_groups(db: Session):
    root_group = db.query(CustomerGroup).filter(
        CustomerGroup.group_name == "All Customer Groups"
    ).first()
    if not root_group:
        root_group = CustomerGroup(
            group_name="All Customer Groups",
            is_group=True,
            created_by="System"
        )
        db.add(root_group)
        db.flush()

    existing_names = {
        row[0] for row in db.query(CustomerGroup.group_name).filter(
            CustomerGroup.group_name.in_(DEFAULT_CUSTOMER_GROUPS)
        ).all()
    }
    added = False
    for name in DEFAULT_CUSTOMER_GROUPS:
        if name not in existing_names:
            db.add(CustomerGroup(
                group_name=name,
                parent_group_id=root_group.id,
                is_group=False,
                created_by="System"
            ))
            added = True
    if added:
        db.commit()


    from app.database import SessionLocal
    db = SessionLocal()
    try:
        ensure_default_customer_groups(db)
        print("✅ Customer Group data verified/updated")

    except Exception as e:
        print(f"❌ Error initializing customer group data: {e}")
        db.rollback()
    finally:
        db.close()


# ── Workflow permission table ──────────────────────────────────────────────
WORKFLOW_TRANSITIONS = {
    "Draft":                "Pending Verification",
    "Pending Verification": "Pending Approval",
    "Pending Approval":     "Active",
    "Active":               "On Hold",
    "On Hold":              "Active",   # reactivation
}

# Who may trigger each transition (target state → allowed roles)
TRANSITION_ROLES = {
    "Pending Verification": ["Sales User", "Sales Manager", "Admin", "super_admin"],
    "Pending Approval":     ["Compliance", "Admin", "super_admin"],
    "Active":               ["Management", "Admin", "System", "super_admin"],
    "On Hold":              ["Admin", "Management", "super_admin"],
    "Blacklisted":          ["Admin", "super_admin"],
}

# ── Dedicated workflow endpoint ────────────────────────────────────────────
@router.post("/api/customers/{customer_id}/workflow")
def advance_workflow(
    customer_id: str,
    body: dict,          # { "action": "submit" | "verify" | "approve" | "hold" }
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(404, "Customer not found")

    action = body.get("action", "").lower()

    # Map action → target state
    ACTION_MAP = {
        "submit":   "Pending Verification",
        "verify":   "Pending Approval",
        "approve":  "Active",
        "hold":     "On Hold",
        "activate": "Active",
    }

    target = ACTION_MAP.get(action)
    if not target:
        raise HTTPException(400, f"Unknown action '{action}'")

    # Guard: must be a valid transition from current state
    allowed_next = WORKFLOW_TRANSITIONS.get(customer.status)
    # "activate" is special: On Hold → Active
    if action == "activate" and customer.status != "On Hold":
        raise HTTPException(400, f"Can only activate from 'On Hold', not '{customer.status}'")
    elif action != "activate" and allowed_next != target:
        raise HTTPException(
            400,
            f"Cannot move from '{customer.status}' to '{target}'. "
            f"Next allowed state is '{allowed_next}'."
        )

    # Guard: role must be permitted for this target state
    user_role = current_user.get("role", "")
    allowed_roles = TRANSITION_ROLES.get(target, [])
    if user_role not in allowed_roles:
        raise HTTPException(
            403,
            f"Role '{user_role}' cannot move customer to '{target}'. "
            f"Allowed roles: {', '.join(allowed_roles)}"
        )

    # Apply state change
    old_status = customer.status
    customer.status = target

    # Auto-fill audit fields on approval
    if target == "Active":
        customer.approval_date = datetime.utcnow()
        customer.verified_by = current_user.get("email")
        customer.verification_date = datetime.utcnow()
        customer.kyc_status = "Verified"

    db.flush()
    db.refresh(customer)
    db.commit()

    log_activity(
        db=db,
        entity_type="Customer",
        entity_id=customer_id,
        action="WORKFLOW",
        description=f"moved from '{old_status}' → '{target}' via action '{action}'",
        user_email=current_user.get("email")
    )

    return {
        "customer_id": customer_id,
        "previous_status": old_status,
        "current_status": customer.status,
        "message": f"Customer moved to '{target}' successfully"
    }


# ── Blacklist endpoint (separate, Admin only) ──────────────────────────────
@router.post("/api/customers/{customer_id}/blacklist")
def blacklist_customer(
    customer_id: str,
    body: dict,   # { "reason": "..." }
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user.get("role") != "Admin":
        raise HTTPException(403, "Only Admin can blacklist customers")

    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(404, "Customer not found")

    if customer.status == "Blacklisted":
        raise HTTPException(400, "Customer is already blacklisted")

    old_status = customer.status
    customer.status = "Blacklisted"
    customer.is_blacklisted = True
    customer.freeze_reason = body.get("reason", "Blacklisted by Admin")
    customer.is_frozen = True

    db.commit()

    log_activity(
        db=db,
        entity_type="Customer",
        entity_id=customer_id,
        action="BLACKLIST",
        description=f"blacklisted from '{old_status}'. Reason: {customer.freeze_reason}",
        user_email=current_user.get("email")
    )

    return {"message": f"Customer blacklisted. Previous status: {old_status}"}