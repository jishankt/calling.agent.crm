from psycopg2 import IntegrityError
from app.permissions import has_permission
from jose import jwt
from fastapi import APIRouter, Depends, HTTPException, Request, status, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, text
from typing import Optional, List
from datetime import datetime
from app.database import get_db
import app.models as models
import app.schemas as schemas
from app.api.naming_series import make_autoname
from app.auth import get_current_user, SECRET_KEY, ALGORITHM
from app.utils import ADMIN_ROLES

router = APIRouter()

# ==================== 1. CORE SUPPLIER LIFECYCLE ROUTERS ====================

@router.post("/api/suppliers", response_model=schemas.SupplierResponseSchema, status_code=status.HTTP_201_CREATED)
def create_supplier(
    payload: schemas.SupplierCreateSchema, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Processes inbound vendor onboarding structures, resolves multi-table links,
    and dynamically inserts payload elements across master tables, territory IDs, and address links.
    """
    if not has_permission(db, current_user["role"], "Supplier", "create"):
        raise HTTPException(status_code=403, detail="Insufficient execution permissions to instantiate Supplier records.")

    try:
        # Prevent field value collision across strict unique constraints (Harmonized with your unique indices)
        duplicate = db.query(models.Supplier).filter(
            (models.Supplier.supplier_name == payload.supplier_name.strip()) |
            (models.Supplier.email == payload.email.lower().strip()) |
            (models.Supplier.mobile_number == payload.mobile_number.strip())
        ).first()
        
        if duplicate:
            raise HTTPException(
                status_code=400, 
                detail="Supplier Master field violation: Unique parameter matching record already exists (Name, Email or Mobile)."
            )

        # Generate Naming Series values safely dynamically using the naming series logic
        generated_code = make_autoname(payload.naming_series, db)

        # Bind parent table entity elements fields (🌿 REMOVED 'territory' string -> INSTALLED 'territory_id' integer)
        db_supplier = models.Supplier(
            supplier_owner=current_user.get("email"),
            supplier_code=generated_code,
            supplier_name=payload.supplier_name.strip(),
            legal_name=payload.legal_name.strip(),
            supplier_type=payload.supplier_type,
            supplier_group=payload.supplier_group,
            naming_series=payload.naming_series,
            
            territory_id=payload.territory_id if payload.territory_id else None, # 🌿 Updated relational connector
            
            supplier_since=payload.supplier_since,
            assigned_buyer=payload.assigned_buyer,
            primary_contact=payload.primary_contact.strip(),
            designation=payload.designation,
            mobile_number=payload.mobile_number.strip(),
            alt_number=payload.alt_number,
            email=payload.email.lower().strip(),
            whatsapp=payload.whatsapp,
            website=payload.website,
            pref_communication=payload.pref_communication,
            trn_vat_number=payload.trn_vat_number.strip() if payload.trn_vat_number else None,
            trade_license_no=payload.trade_license_no,
            trade_license_expiry=payload.trade_license_expiry,
            company_reg_no=payload.company_reg_no,
            tax_category=payload.tax_category,
            customs_code=payload.customs_code,
            currency=payload.currency,
            payment_terms=payload.payment_terms,
            payment_terms_template_id=payload.payment_terms_template_id,
            credit_days=payload.credit_days,
            credit_limit=payload.credit_limit,
            purchase_category=payload.purchase_category,
            lead_time_days=payload.lead_time_days,
            moq=payload.moq,
            is_frozen=payload.is_frozen,
            freeze_reason=payload.freeze_reason if payload.is_frozen else None,
            internal_notes=payload.internal_notes,
            custom_fields=payload.custom_fields,
            default_payable_account=f"Creditors - {payload.supplier_name.strip().upper()}"
        )

        db.add(db_supplier)
        db.flush()

        # Dynamic Link execution loop across your shared centralized address structure 
        for addr_payload in payload.addresses:
            # Check if using lookups ID mapping references or making from raw strings
            addr_id = getattr(addr_payload, 'address_id', None)
            
            if not addr_id:
                # If creating fresh inside the wizard loop, instantiate base Address table row
                db_address = models.Address(
                    address_title=getattr(addr_payload, 'address_title', None) or payload.supplier_name,
                    address_type=addr_payload.address_type,
                    address_line1=getattr(addr_payload, 'address_line1', ''),
                    address_line2=getattr(addr_payload, 'address_line2', None),
                    city=getattr(addr_payload, 'city', ''),
                    state=getattr(addr_payload, 'state', ''),
                    country=getattr(addr_payload, 'country', 'India'),
                    email_id=payload.email, 
                    phone=payload.mobile_number,
                    is_primary_address=addr_payload.is_primary_address,
                    is_shipping_address=addr_payload.is_shipping_address
                )
                db.add(db_address)
                db.flush()
                addr_id = db_address.id

            # Force entry link directly into cross relational maps table module
            db_link = models.AddressLink(
                address_id=addr_id,
                link_doctype="Supplier",
                link_name=generated_code,
                link_title=payload.supplier_name
            )
            db.add(db_link)

        # Append child rows metrics for attachments URLs
        for doc in payload.documents:
            db_doc = models.SupplierDocument(
                document_type=doc.document_type.strip(),
                document_number=doc.document_number.strip(),
                expiry_date=doc.expiry_date,
                attachment_url=doc.attachment_url.strip(),
                verification_status="Pending"
            )
            db_supplier.documents.append(db_doc)

        for account in payload.accounts:
            db_account = models.SupplierAccount(
                company=account.company.strip(),
                default_account=account.default_account.strip() if account.default_account else None,
                advance_account=account.advance_account.strip() if account.advance_account else None
            )
            db_supplier.accounts.append(db_account)

        db.flush()
        db.refresh(db_supplier)
        db.commit()
        return db_supplier

    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Database constraints violation context encountered on staging pipeline rows.")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/suppliers", response_model=schemas.SupplierListResponseSchema)
def get_suppliers(
    skip: int = Query(0, ge=0), 
    limit: int = Query(20, ge=1, le=1000), 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Supplier", "read", None, current_user.get("email")):
        raise HTTPException(status_code=403, detail="Read privileges refused for current security role context.")
        
    user_role = current_user.get("role")
    user_email = current_user.get("email")
    
    query = db.query(models.Supplier)
    if user_role not in ADMIN_ROLES:
        query = query.filter(models.Supplier.supplier_owner == user_email)
        
    total = query.count()
    
    # Left outer join tracking automatically pulls literal territory names onto payload row items map
    records = query.options(
        joinedload(models.Supplier.addresses),
        joinedload(models.Supplier.documents)
    ).offset(skip).limit(limit).all()
    
    return {"total_records": total, "data": records}


@router.get("/api/suppliers/{sup_id}", response_model=schemas.SupplierResponseSchema)
def get_supplier(
    sup_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "Supplier", "read", None, current_user.get("email")):
        raise HTTPException(status_code=403, detail="Read privileges refused for current security role context.")
        
    supplier = db.query(models.Supplier).filter(models.Supplier.id == sup_id).options(
        joinedload(models.Supplier.addresses),
        joinedload(models.Supplier.documents)
    ).first()
    
    if not supplier:
        raise HTTPException(status_code=404, detail="Target Supplier entity could not be indexed.")
        
    user_role = current_user.get("role")
    user_email = current_user.get("email")
    if user_role not in ADMIN_ROLES:
        if supplier.supplier_owner != user_email:
            raise HTTPException(status_code=403, detail="Permission denied")
            
    return supplier


@router.put("/api/suppliers/{sup_id}", response_model=schemas.SupplierResponseSchema)
def update_supplier(
    sup_id: int, 
    payload: schemas.SupplierCreateSchema, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_role = current_user.get("role")
    user_email = current_user.get("email")
    
    db_supplier = db.query(models.Supplier).filter(models.Supplier.id == sup_id).first()
    if not db_supplier:
        raise HTTPException(status_code=404, detail="Altered target index mapping row not found.")

    if not has_permission(db, user_role, "Supplier", "write", db_supplier.supplier_owner, user_email):
        raise HTTPException(status_code=403, detail="Write tracking permissions refused for current security target matrix.")
        
    if user_role not in ADMIN_ROLES:
        if db_supplier.supplier_owner != user_email:
            raise HTTPException(status_code=403, detail="Not authorized to edit this supplier")

    update_dict = payload.model_dump(exclude_unset=True, exclude={"addresses", "documents", "accounts"})
    for key, value in update_dict.items():
        setattr(db_supplier, key, value)

    # === DYNAMIC COLLECTIONS UPDATE ===
    
    if getattr(payload, 'addresses', None) is not None:
        db.query(models.AddressLink).filter(
            models.AddressLink.link_doctype == "Supplier",
            models.AddressLink.link_name == db_supplier.supplier_code
        ).delete(synchronize_session=False)

        for addr_payload in payload.addresses:
            addr_id = getattr(addr_payload, 'address_id', None)
            if not addr_id:
                db_address = models.Address(
                    address_title=getattr(addr_payload, 'address_title', None) or payload.supplier_name,
                    address_type=addr_payload.address_type,
                    address_line1=getattr(addr_payload, 'address_line1', ''),
                    address_line2=getattr(addr_payload, 'address_line2', None),
                    city=getattr(addr_payload, 'city', ''),
                    state=getattr(addr_payload, 'state', ''),
                    country=getattr(addr_payload, 'country', 'India'),
                    email_id=payload.email, 
                    phone=payload.mobile_number,
                    is_primary_address=addr_payload.is_primary_address,
                    is_shipping_address=addr_payload.is_shipping_address
                )
                db.add(db_address)
                db.flush()
                addr_id = db_address.id

            db_link = models.AddressLink(
                address_id=addr_id,
                link_doctype="Supplier",
                link_name=db_supplier.supplier_code,
                link_title=payload.supplier_name
            )
            db.add(db_link)

    if getattr(payload, 'documents', None) is not None:
        db.query(models.SupplierDocument).filter(
            models.SupplierDocument.supplier_id == db_supplier.id
        ).delete(synchronize_session=False)
        
        for doc in payload.documents:
            db_doc = models.SupplierDocument(
                document_type=doc.document_type.strip(),
                document_number=doc.document_number.strip(),
                expiry_date=doc.expiry_date,
                attachment_url=doc.attachment_url.strip(),
                verification_status="Pending"
            )
            db_supplier.documents.append(db_doc)

    if getattr(payload, 'accounts', None) is not None:
        db.query(models.SupplierAccount).filter(
            models.SupplierAccount.supplier_id == db_supplier.id
        ).delete(synchronize_session=False)
        
        for account in payload.accounts:
            db_account = models.SupplierAccount(
                company_id=account.company_id,
                account_id=account.account_id
            )
            db_supplier.accounts.append(db_account)

    db.flush()
    db.refresh(db_supplier)
    db.commit()
    return db_supplier


@router.delete("/api/suppliers/{sup_id}")
def delete_supplier(
    sup_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_role = current_user.get("role")
    user_email = current_user.get("email")
    
    db_supplier = db.query(models.Supplier).filter(models.Supplier.id == sup_id).first()
    if not db_supplier:
        raise HTTPException(status_code=404, detail="Supplier profile target index row not found.")

    if not has_permission(db, user_role, "Supplier", "delete", db_supplier.supplier_owner, user_email):
        raise HTTPException(status_code=403, detail="Destructive command privileges refused for current role hierarchy.")
        
    if user_role not in ADMIN_ROLES:
        if db_supplier.supplier_owner != user_email:
            raise HTTPException(status_code=403, detail="Not authorized to delete this supplier")
            
    code = db_supplier.supplier_code
    db.delete(db_supplier) 
    db.commit()
    return {"status": "success", "message": f"Supplier profile reference '{code}' dropped cleanly."}

@router.get("/api/admin/all-suppliers")
def get_all_suppliers_admin(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if current_user.get("role") not in ["super_admin", "admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")
    
    suppliers = db.query(models.Supplier).order_by(models.Supplier.id.desc()).all()
    return suppliers