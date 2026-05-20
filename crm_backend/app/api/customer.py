# ==================== CUSTOMER ENDPOINTS ====================
from sqlalchemy import func
from typing import Optional
from typing import List
from app.utils import log_activity
from fastapi import HTTPException
from datetime import datetime
from fastapi import APIRouter
from app.permissions import has_permission
from app.auth import get_current_user
from app.database import get_db
from fastapi import Depends
from sqlalchemy.orm import Session
from app.models import Customer, CustomerAddress, CustomerContact, CustomerDocument, CustomerBankAccount
from app.schemas import (
    CustomerCreate, CustomerUpdate, CustomerResponse,CustomerAddressResponse,CustomerContactResponse,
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
    if not has_permission(db, current_user["role"], "Customer", "read"):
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
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all customers with filters"""
    if not has_permission(db, current_user["role"], "Customer", "read"):
        raise HTTPException(403, "No permission to view customers")
    
    query = db.query(Customer)
    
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
    
    # Load relationships
    for customer in customers:
        db.refresh(customer)
    
    return customers

# Get single customer
@router.get("/api/customers/{customer_id}", response_model=CustomerResponse)
def get_customer(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get a single customer by ID"""
    if not has_permission(db, current_user["role"], "Customer", "read"):
        raise HTTPException(403, "No permission to view customers")
    
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    return customer

# Create customer
@router.post("/api/customers", response_model=CustomerResponse)
def create_customer(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Create a new customer with all related data"""
    if not has_permission(db, current_user["role"], "Customer", "create"):
        raise HTTPException(403, "No permission to create customers")
    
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
        existing = db.query(Customer).filter(Customer.tax_registration_no == customer_data.tax_registration_no).first()
        if existing:
            raise HTTPException(400, f"Customer with TRN '{customer_data.tax_registration_no}' already exists")
        

    # ========== ADD DUPLICATE CUSTOMER NAME CHECK ==========
    if customer_data.customer_name:
        existing_customer = db.query(Customer).filter(
            func.lower(Customer.customer_name) == func.lower(customer_data.customer_name)
        ).first()
        if existing_customer:
            raise HTTPException(400, f"Customer with name '{customer_data.customer_name}' already exists")
    
    # Create customer
    customer_dict = customer_data.dict(exclude={'addresses', 'contacts', 'documents', 'bank_accounts'})
    customer_dict['customer_code'] = generate_customer_code(db)
    customer_dict['created_by'] = current_user.get("email")
    customer_dict['status'] = "Draft"
    customer_dict['kyc_status'] = "Pending"
    
    # Set full name
    if customer_data.first_name:
        customer_dict['full_name'] = f"{customer_data.first_name or ''} {customer_data.middle_name or ''} {customer_data.last_name or ''}".strip()
    
    new_customer = Customer(**customer_dict)
    db.add(new_customer)
    db.flush()
    
    # Add addresses
    for addr in customer_data.addresses:
        address_dict = addr.dict()
        new_address = CustomerAddress(customer_id=new_customer.id, **address_dict)
        db.add(new_address)
    
    # Add contacts
    for contact in customer_data.contacts:
        contact_dict = contact.dict()
        contact_dict['full_name'] = f"{contact_dict.get('first_name', '')} {contact_dict.get('middle_name', '')} {contact_dict.get('last_name', '')}".strip()
        new_contact = CustomerContact(customer_id=new_customer.id, **contact_dict)
        db.add(new_contact)
    
    # Add documents
    for doc in customer_data.documents:
        doc_dict = doc.dict()
        new_doc = CustomerDocument(customer_id=new_customer.id, **doc_dict)
        db.add(new_doc)
    
    # Add bank accounts
    for bank in customer_data.bank_accounts:
        bank_dict = bank.dict()
        new_bank = CustomerBankAccount(customer_id=new_customer.id, **bank_dict)
        db.add(new_bank)
    
    db.commit()
    db.refresh(new_customer)
    
    return new_customer

# Update customer
# Update customer
@router.put("/api/customers/{customer_id}", response_model=CustomerResponse)
def update_customer(
    customer_id: str,
    customer_data: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Update an existing customer and all child records"""
    if not has_permission(db, current_user["role"], "Customer", "write"):
        raise HTTPException(403, "No permission to edit customers")
    
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    # Check for duplicate customer name
    if customer_data.customer_name and customer_data.customer_name != customer.customer_name:
        existing_customer = db.query(Customer).filter(
            func.lower(Customer.customer_name) == func.lower(customer_data.customer_name),
            Customer.id != customer_id
        ).first()
        if existing_customer:
            raise HTTPException(400, f"Customer with name '{customer_data.customer_name}' already exists")
    
    # ========== WORKFLOW STATE GUARD ==========
    if customer_data.status and customer_data.status != customer.status:
        raise HTTPException(
            400,
            "Use POST /api/customers/{id}/workflow to change status. "
            "Direct status updates via PUT are not allowed."
        )
    
    # ========== UPDATE MAIN CUSTOMER FIELDS ==========
    # Convert customer_data to dict, excluding fields we handle separately
    update_data = customer_data.dict(exclude_unset=True, exclude={
        'addresses', 'contacts', 'documents', 'bank_accounts', 'status'
    })
    update_data['updated_by'] = current_user.get("email")
    
    # Update main customer fields
    for key, value in update_data.items():
        if hasattr(customer, key):
            setattr(customer, key, value)
    
    # ========== UPDATE ADDRESSES ==========
    if customer_data.addresses is not None:
        # Delete existing addresses
        db.query(CustomerAddress).filter(CustomerAddress.customer_id == customer_id).delete()
        # Add new addresses
        for addr in customer_data.addresses:
            address_dict = addr.dict()
            new_address = CustomerAddress(customer_id=customer_id, **address_dict)
            db.add(new_address)
    
    # ========== UPDATE CONTACTS ==========
    if customer_data.contacts is not None:
        # Delete existing contacts
        db.query(CustomerContact).filter(CustomerContact.customer_id == customer_id).delete()
        # Add new contacts
        for contact in customer_data.contacts:
            contact_dict = contact.dict()
            # Build full name
            first = contact_dict.get('first_name', '')
            middle = contact_dict.get('middle_name', '')
            last = contact_dict.get('last_name', '')
            contact_dict['full_name'] = f"{first} {middle} {last}".strip()
            new_contact = CustomerContact(customer_id=customer_id, **contact_dict)
            db.add(new_contact)
    
    # ========== UPDATE DOCUMENTS ==========
    if customer_data.documents is not None:
        # Delete existing documents
        db.query(CustomerDocument).filter(CustomerDocument.customer_id == customer_id).delete()
        # Add new documents
        for doc in customer_data.documents:
            doc_dict = doc.dict()
            new_doc = CustomerDocument(customer_id=customer_id, **doc_dict)
            db.add(new_doc)

    # ========== UPDATE BANK ACCOUNTS ==========
    if customer_data.bank_accounts is not None:
        # Delete existing bank accounts
        db.query(CustomerBankAccount).filter(CustomerBankAccount.customer_id == customer_id).delete()
        # Add new bank accounts
        for bank in customer_data.bank_accounts:
            bank_dict = bank.dict()
            new_bank = CustomerBankAccount(customer_id=customer_id, **bank_dict)
            db.add(new_bank)
    db.commit()
    db.refresh(customer)
    
    # Log activity
    log_activity(
        db=db,
        entity_type="Customer",
        entity_id=customer_id,
        action="UPDATE",
        description=f"Customer record updated",
        user_email=current_user.get("email")
    )
    
    return customer
    
# Delete customer
@router.delete("/api/customers/{customer_id}")
def delete_customer(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Delete a customer"""
    if not has_permission(db, current_user["role"], "Customer", "delete"):
        raise HTTPException(403, "No permission to delete customers")
    
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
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
    if not has_permission(db, current_user["role"], "Customer", "read"):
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
    if not has_permission(db, current_user["role"], "Customer", "read"):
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
    if not has_permission(db, current_user["role"], "CustomerGroup", "read"):
        raise HTTPException(403, "No permission to view customer groups")

    groups = db.query(CustomerGroup).order_by(CustomerGroup.group_name).all()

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
    if not has_permission(db, current_user["role"], "CustomerGroup", "read"):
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
    if not has_permission(db, current_user["role"], "CustomerGroup", "create"):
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
    for limit in group_data.credit_limits:
        new_limit = CustomerGroupCreditLimit(
            group_id=new_group.id,
            **limit.model_dump()
        )
        db.add(new_limit)

    db.commit()
    db.refresh(new_group)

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
    if not has_permission(db, current_user["role"], "CustomerGroup", "write"):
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

    db.commit()
    db.refresh(group)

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
    if not has_permission(db, current_user["role"], "CustomerGroup", "delete"):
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
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        root_group = db.query(CustomerGroup).filter(
            CustomerGroup.group_name == "All Customer Groups"
        ).first()

        if not root_group:
            # Create root group (acts as folder)
            root = CustomerGroup(
                group_name="All Customer Groups",
                is_group=True,
                created_by="System"
            )
            db.add(root)
            db.flush()

            # Create leaf groups under root
            for name in ["Government", "Non Profit", "Commercial", "Individual"]:
                leaf = CustomerGroup(
                    group_name=name,
                    parent_group_id=root.id,
                    is_group=False,
                    created_by="System"
                )
                db.add(leaf)

            db.commit()
            print("✅ Customer Group hierarchy initialized successfully")

        else:
            # Verify all leaf groups exist, create any missing ones
            for name in ["Government", "Non Profit", "Commercial", "Individual"]:
                exists = db.query(CustomerGroup).filter(
                    CustomerGroup.group_name == name
                ).first()
                if not exists:
                    leaf = CustomerGroup(
                        group_name=name,
                        parent_group_id=root_group.id,
                        is_group=False,
                        created_by="System"
                    )
                    db.add(leaf)
            db.commit()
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

    db.commit()
    db.refresh(customer)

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