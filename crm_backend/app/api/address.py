from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.orm.attributes import flag_modified

from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.models import Address, AddressLink          # your models file
from app.schemas import (                             # your schemas file
    AddressCreate,
    AddressUpdate,
    AddressResponse,
    AddressLinkCreate,
    AddressLinkResponse,
)

router = APIRouter(prefix="/api/addresses", tags=["Addresses"])


# ══════════════════════════════════════════════
#  HELPERS
# ══════════════════════════════════════════════

def get_address_or_404(address_id: str, db: Session) -> Address:
    address = (
        db.query(Address)
        .options(joinedload(Address.links))
        .filter(Address.id == address_id)
        .first()
    )
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    return address


def sync_links(address: Address, new_links: List[AddressLinkCreate], db: Session):
    """Replace all existing links with the incoming list."""
    # Delete old links
    db.query(AddressLink).filter(AddressLink.address_id == address.id).delete()
    # Insert new links
    for link in new_links:
        db.add(AddressLink(
            address_id=address.id,
            link_doctype=link.link_doctype,
            link_name=link.link_name,
            link_title=link.link_title,
        ))


# ══════════════════════════════════════════════
#  1. CREATE ADDRESS
#  POST /addresses
# ══════════════════════════════════════════════

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_address(
    payload: AddressCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Address", "create")
    try:
        # Create address instance
        address = Address(
            address_title       = payload.address_title,
            address_type        = payload.address_type,
            address_line1       = payload.address_line1,
            address_line2       = payload.address_line2,
            city                = payload.city,
            county              = payload.county,
            state               = payload.state,
            emirate             = payload.emirate,
            country             = payload.country,
            postal_code         = payload.postal_code,
            email_id            = payload.email_id,
            phone               = payload.phone,
            fax                 = payload.fax,
            tax_category        = payload.tax_category,
            is_primary_address  = payload.is_primary_address,
            is_shipping_address = payload.is_shipping_address,
            is_company_address  = payload.is_company_address,
            disabled            = payload.disabled,
            custom_fields       = payload.custom_fields or {},
        )
        
        db.add(address)
        db.commit()
        
        # Handle links
        if payload.links:
            for link in payload.links:
                address_link = AddressLink(
                    address_id   = address.id,
                    link_doctype = link.link_doctype,
                    link_name    = link.link_name,
                    link_title   = link.link_title,
                )
                db.add(address_link)
            db.commit()
        
        # Return a dictionary that matches AddressResponse schema
        return {
            "id": address.id,
            "address_title": address.address_title,
            "address_type": address.address_type,
            "address_line1": address.address_line1,
            "address_line2": address.address_line2,
            "city": address.city,
            "county": address.county,
            "state": address.state,
            "emirate": address.emirate,
            "country": address.country,
            "postal_code": address.postal_code,
            "email_id": address.email_id,
            "phone": address.phone,
            "fax": address.fax,
            "tax_category": address.tax_category,
            "is_primary_address": address.is_primary_address,
            "is_shipping_address": address.is_shipping_address,
            "is_company_address": address.is_company_address,
            "disabled": address.disabled,
            "custom_fields": address.custom_fields or {},
            "created_at": address.created_at,
            "updated_at": address.updated_at,
            "links": [
                {
                    "id": link.id,
                    "link_doctype": link.link_doctype,
                    "link_name": link.link_name,
                    "link_title": link.link_title
                }
                for link in (address.links or [])
            ]
        }
    except Exception as e:
        print(f"Error creating address: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# ══════════════════════════════════════════════
#  2. LIST ADDRESSES
#  GET /addresses
#  Optional filters: link_doctype, link_name, address_type, disabled
# ══════════════════════════════════════════════

@router.get("/", response_model=List[AddressResponse])
def list_addresses(
    link_doctype: Optional[str] = Query(None, description="Entity type e.g. Customer, Lead"),
    link_name:    Optional[str] = Query(None, description="Entity id/name e.g. CUST-0001"),
    address_type: Optional[str] = Query(None, description="Billing, Shipping, etc."),
    disabled:     Optional[bool] = Query(False),
    skip:         int = Query(0, ge=0),
    limit:        int = Query(50, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    List addresses, optionally filtered by the entity they are linked to.

    Common use-cases:
      GET /addresses?link_doctype=Customer&link_name=CUST-0001
      GET /addresses?link_doctype=Lead&link_name=CRM-LEAD-2026-00001
      GET /addresses?address_type=Billing&disabled=false
    """
    check_doc_permission(db, current_user, "Address", "read")
    query = db.query(Address).options(joinedload(Address.links))
    query = filter_query_by_owner(db, current_user, "Address", query, Address)

    if disabled is not None:
        query = query.filter(Address.disabled == disabled)

    if address_type:
        query = query.filter(Address.address_type == address_type)

    # Filter by linked entity — join through AddressLink
    if link_doctype or link_name:
        query = query.join(Address.links)
        if link_doctype:
            query = query.filter(AddressLink.link_doctype == link_doctype)
        if link_name:
            query = query.filter(AddressLink.link_name == link_name)

    return query.offset(skip).limit(limit).all()


# ══════════════════════════════════════════════
#  3. GET SINGLE ADDRESS
#  GET /addresses/{address_id}
# ══════════════════════════════════════════════

@router.get("/{address_id}", response_model=AddressResponse)
def get_address(address_id: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Address", "read")
    address = (
        db.query(Address)
        .options(joinedload(Address.links))
        .filter(Address.id == address_id)
        .first()
    )
    if address:
        return address
        
    # Fallback to CustomerAddress so it can be viewed in Address Details
    from app.models import CustomerAddress
    cust_addr = db.query(CustomerAddress).filter(CustomerAddress.id == address_id).first()
    if cust_addr:
        return {
            "id": cust_addr.id,
            "address_title": cust_addr.address_title,
            "address_type": cust_addr.address_type,
            "address_line1": cust_addr.street or cust_addr.building_name or "N/A",
            "address_line2": cust_addr.area,
            "city": cust_addr.city or "N/A",
            "county": None,
            "state": cust_addr.state,
            "emirate": None,
            "country": cust_addr.country or "India",
            "postal_code": cust_addr.postal_code,
            "email_id": None,
            "phone": None,
            "fax": None,
            "tax_category": None,
            "is_primary_address": cust_addr.is_primary_address,
            "is_shipping_address": cust_addr.is_shipping_address,
            "is_company_address": False,
            "disabled": False,
            "created_at": cust_addr.created_at,
            "updated_at": cust_addr.created_at,
            "created_by": None,
            "links": [{
                "id": 0,
                "address_id": cust_addr.id,
                "link_doctype": "Customer",
                "link_name": cust_addr.customer_id,
                "link_title": "Customer Address",
                "created_at": cust_addr.created_at
            }]
        }
        
    raise HTTPException(status_code=404, detail="Address not found")


# ══════════════════════════════════════════════
#  4. UPDATE ADDRESS
#  PUT /addresses/{address_id}
# ══════════════════════════════════════════════

@router.put("/{address_id}", response_model=AddressResponse)
def update_address(
    address_id: str,
    payload: AddressUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    address = get_address_or_404(address_id, db)
    check_doc_permission(db, current_user, "Address", "write", record=address)

    update_data = payload.model_dump(exclude_unset=True, exclude={"links"})
    for field, value in update_data.items():
        setattr(address, field, value)

    if "custom_fields" in update_data:
        flag_modified(address, "custom_fields")

    # Replace links if provided
    if payload.links is not None:
        sync_links(address, payload.links, db)

    db.commit()
    db.refresh(address)
    return address


# ══════════════════════════════════════════════
#  5. DELETE ADDRESS
#  DELETE /addresses/{address_id}
# ══════════════════════════════════════════════

@router.delete("/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_address(address_id: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    address = get_address_or_404(address_id, db)
    check_doc_permission(db, current_user, "Address", "delete", record=address)
    db.delete(address)   # cascade deletes links
    db.commit()


# ══════════════════════════════════════════════
#  6. MANAGE LINKS INDEPENDENTLY
# ══════════════════════════════════════════════

@router.post("/{address_id}/links", response_model=AddressLinkResponse, status_code=201)
def add_link(
    address_id: str,
    payload: AddressLinkCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Attach an address to an additional entity without replacing existing links."""
    address = get_address_or_404(address_id, db)   # ensure address exists
    check_doc_permission(db, current_user, "Address", "write", record=address)

    # Prevent duplicate links
    existing = db.query(AddressLink).filter(
        AddressLink.address_id   == address_id,
        AddressLink.link_doctype == payload.link_doctype,
        AddressLink.link_name    == payload.link_name,
    ).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Address already linked to {payload.link_doctype} '{payload.link_name}'"
        )

    link = AddressLink(
        address_id   = address_id,
        link_doctype = payload.link_doctype,
        link_name    = payload.link_name,
        link_title   = payload.link_title,
    )
    db.add(link)
    db.commit()
    return link


@router.delete("/{address_id}/links/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_link(
    address_id: str,
    link_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Remove a single link row without deleting the address itself."""
    address = get_address_or_404(address_id, db)
    check_doc_permission(db, current_user, "Address", "write", record=address)
    link = db.query(AddressLink).filter(
        AddressLink.id         == link_id,
        AddressLink.address_id == address_id,
    ).first()
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    db.delete(link)
    db.commit()


# ══════════════════════════════════════════════
#  7. GET PRIMARY / SHIPPING ADDRESS FOR ENTITY
#  Convenience endpoints used by transactions
# ══════════════════════════════════════════════

@router.get("/primary/{link_doctype}/{link_name}", response_model=Optional[AddressResponse])
def get_primary_address(
    link_doctype: str,
    link_name:    str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    Returns the preferred billing address for an entity.
    Used by Sales Orders, Invoices, etc. to auto-fill address fields.
    """
    check_doc_permission(db, current_user, "Address", "read")
    address = (
        db.query(Address)
        .options(joinedload(Address.links))
        .join(Address.links)
        .filter(
            AddressLink.link_doctype   == link_doctype,
            AddressLink.link_name      == link_name,
            Address.is_primary_address == True,
            Address.disabled           == False,
        )
        .first()
    )
    return address   # returns null (200) if not found — caller decides


@router.get("/shipping/{link_doctype}/{link_name}", response_model=Optional[AddressResponse])
def get_shipping_address(
    link_doctype: str,
    link_name:    str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Returns the preferred shipping address for an entity."""
    check_doc_permission(db, current_user, "Address", "read")
    address = (
        db.query(Address)
        .options(joinedload(Address.links))
        .join(Address.links)
        .filter(
            AddressLink.link_doctype    == link_doctype,
            AddressLink.link_name       == link_name,
            Address.is_shipping_address == True,
            Address.disabled            == False,
        )
        .first()
    )
    return address