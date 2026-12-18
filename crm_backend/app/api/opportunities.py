from psycopg2 import IntegrityError
from app.permissions import has_permission, check_doc_permission, filter_query_by_owner
from jose import jwt
from fastapi import APIRouter, Depends, HTTPException, File, Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func, text, create_engine, or_
from typing import Optional, List, Annotated
from uuid import UUID
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
from app.database import get_db
from app import models, schemas
from app.schemas import *
from app.models import *
from app.auth import get_current_user, SECRET_KEY, ALGORITHM
from app.api.naming_series import make_autoname

router = APIRouter()
DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency', 'Customer', 'PriceList','CustomerGroup','ModeOfPayment','PaymentTerm','PaymentTermsTemplate'
    ]



from fastapi import HTTPException, Depends
from sqlalchemy.orm import Session
# ബാക്കി ഇംപോർട്ടുകൾ നിങ്ങളുടെ കോഡിൽ ഉള്ളത് പോലെ

@router.post("/api/opportunities", response_model=schemas.OpportunityResponse)
def create_opportunity(
    opportunity: schemas.OpportunityCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Opportunity", "create")
    try:
        print("Backend Received Payload:", opportunity.model_dump())
        
        # 👇 'addresses', 'items', 'attachments' എന്നിവ മെയിൻ ടേബിളിൽ നിന്ന് ഒഴിവാക്കുന്നു 👇
        opp_data = opportunity.model_dump(exclude={"addresses", "items", "attachments"})
        from app.utils import validate_transaction_territory
        validate_transaction_territory(db, territory_name=opp_data.get("territory"))
        user_email = current_user.get("email") or current_user.get("sub")
        if not opp_data.get("opportunity_owner"):
            opp_data["opportunity_owner"] = user_email
        
        # Generate the naming series
        if opp_data.get('series'):
            opp_data['series'] = make_autoname(opp_data['series'], db)

        db_opportunity = models.Opportunity(**opp_data)
        
        db.add(db_opportunity)
        db.flush()
        
        # --- Address സേവ് ചെയ്യുന്ന ഭാഗം ---
        if opportunity.addresses:
            for addr_payload in opportunity.addresses:
                addr_id = addr_payload.get('address_id') or addr_payload.get('id')
                
                if addr_id:
                    if str(addr_id).startswith("lead_addr_") or str(addr_id).startswith("temp_"):
                        addr_id = None
                    else:
                        # Verify it actually exists in DB
                        existing_addr = db.query(models.Address).filter(models.Address.id == str(addr_id)).first()
                        if not existing_addr:
                            addr_id = None

                if not addr_id:
                    db_address = models.Address(
                        address_title=addr_payload.get('address_title') or opportunity.company,
                        address_type=addr_payload.get('address_type'),
                        address_line1=addr_payload.get('address_line1', ''),
                        address_line2=addr_payload.get('address_line2'),
                        city=addr_payload.get('city', ''),
                        state=addr_payload.get('state', ''),
                        country=addr_payload.get('country', 'India'),
                        email_id=opportunity.contact_email,
                        phone=opportunity.contact_phone,
                        is_primary_address=addr_payload.get('is_primary_address', False),
                        is_shipping_address=addr_payload.get('is_shipping_address', False)
                    )
                    db.add(db_address)
                    db.flush()
                    addr_id = db_address.id
                
                db_link = models.AddressLink(
                    address_id=addr_id,
                    link_doctype="Opportunity",
                    link_name=db_opportunity.id,
                    link_title=opportunity.title
                )
                db.add(db_link)

        # --- 👇 Items saving to new table  👇 ---
        if hasattr(opportunity, 'items') and opportunity.items:
            for item in opportunity.items:
                db_item = models.OpportunityItem(
                    opportunity_id=db_opportunity.id,
                    item_code=item.get('item_code') or item.get('itemCode', ''),
                    description=item.get('description') or item.get('item_name', ''),
                    qty=item.get('qty', 0),
                    rate=item.get('rate', 0),
                    amount=item.get('amount', 0)
                )
                db.add(db_item)

        db.flush() # Flush address links and items just in case
        db.refresh(db_opportunity)
        
        # Map attachments uploaded during creation (doc_id="new") to this actual opportunity
        db.query(models.DocumentAttachment).filter(
            models.DocumentAttachment.doc_type == "opportunities",
            models.DocumentAttachment.doc_id == "new"
        ).update({"doc_id": db_opportunity.id})

        # Map shares/permissions created during creation (doc_id="new") to this actual opportunity
        db.query(models.DocumentPermission).filter(
            models.DocumentPermission.doc_type == "opportunities",
            models.DocumentPermission.doc_id == "new"
        ).update({"doc_id": db_opportunity.id})

        # Format addresses and items for response
        resp_opp = schemas.OpportunityResponse.model_validate(db_opportunity)
        opp_items = db.query(models.OpportunityItem).filter(models.OpportunityItem.opportunity_id == db_opportunity.id).all()
        resp_opp.items = [schemas.OpportunityItemResponse.model_validate(it) for it in opp_items]

        lead_ref = db_opportunity.lead_id or (db_opportunity.lead_name if db_opportunity.opportunity_from == "Lead" else None)
        if lead_ref:
            from app.api.leads import sync_lead_status
            sync_lead_status(db, lead_ref)

        db.commit()
        return resp_opp

    except Exception as e:
        db.rollback()
        print(f"ERROR: {e}")
        raise HTTPException(status_code=400, detail=str(e))




from sqlalchemy import or_
from typing import Optional

@router.get("/api/opportunities", response_model=list[schemas.OpportunityResponse])
def get_opportunities(
    lead_id: Optional[str] = None,
    tag: Optional[str] = None,         
    search_query: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = filter_query_by_owner(db.query(models.Opportunity), models.Opportunity, db, current_user, "Opportunity", "read")

    if lead_id:
        query = query.filter(models.Opportunity.lead_id == lead_id)

    if tag:
        query = query.filter(models.Opportunity.tags.ilike(f"%{tag}%"))

    if search_query:
        query = query.filter(
            or_(
                models.Opportunity.title.ilike(f"%{search_query}%"),
                models.Opportunity.company.ilike(f"%{search_query}%"),
                models.Opportunity.tags.ilike(f"%{search_query}%")
            )
        )

    return query.all()


@router.put("/api/opportunities/{opp_id}", response_model=schemas.OpportunityResponse)
async def update_opportunity(
    opp_id: str, 
    opp_update: schemas.OpportunityCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
    
    if not db_opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    check_doc_permission(db, current_user, "Opportunity", "write", record=db_opp)

    update_data = opp_update.model_dump(exclude_unset=True, exclude={"addresses", "items"})
    if "territory" in update_data:
        from app.utils import validate_transaction_territory
        validate_transaction_territory(
            db,
            territory_name=update_data.get("territory"),
            existing_name=db_opp.territory,
            is_update=True,
        )
    for key, value in update_data.items():
        setattr(db_opp, key, value)

    if opp_update.addresses is not None:
        db.query(models.AddressLink).filter(
            models.AddressLink.link_doctype == "Opportunity",
            models.AddressLink.link_name == opp_id
        ).delete()
        
        for addr_payload in opp_update.addresses:
            addr_id = addr_payload.get('address_id') or addr_payload.get('id')
            
            if addr_id:
                if str(addr_id).startswith("lead_addr_") or str(addr_id).startswith("temp_"):
                    addr_id = None
                else:
                    # Verify it actually exists in DB
                    existing_addr = db.query(models.Address).filter(models.Address.id == str(addr_id)).first()
                    if not existing_addr:
                        addr_id = None

            if not addr_id:
                db_address = models.Address(
                    address_title=addr_payload.get('address_title') or opp_update.company,
                    address_type=addr_payload.get('address_type'),
                    address_line1=addr_payload.get('address_line1', ''),
                    address_line2=addr_payload.get('address_line2'),
                    city=addr_payload.get('city', ''),
                    state=addr_payload.get('state', ''),
                    country=addr_payload.get('country', 'India'),
                    email_id=opp_update.contact_email,
                    phone=opp_update.contact_phone,
                    is_primary_address=addr_payload.get('is_primary_address', False),
                    is_shipping_address=addr_payload.get('is_shipping_address', False)
                )
                db.add(db_address)
                db.flush()
                addr_id = db_address.id
            
            db_link = models.AddressLink(
                address_id=addr_id,
                link_doctype="Opportunity",
                link_name=opp_id,
                link_title=opp_update.title
            )
            db.add(db_link)

    # Handle Opportunity Items
    if opp_update.items is not None:
        db.query(models.OpportunityItem).filter(
            models.OpportunityItem.opportunity_id == opp_id
        ).delete()
        
        for item in opp_update.items:
            db_item = models.OpportunityItem(
                opportunity_id=opp_id,
                item_code=item.get('item_code') or item.get('itemCode', ''),
                description=item.get('description') or item.get('item_name', ''),
                qty=item.get('qty', 0),
                rate=item.get('rate', 0),
                amount=item.get('amount', 0)
            )
            db.add(db_item)

    db.flush()
    db.refresh(db_opp)
    
    resp_opp = schemas.OpportunityResponse.model_validate(db_opp)
    opp_items = db.query(models.OpportunityItem).filter(models.OpportunityItem.opportunity_id == opp_id).all()
    resp_opp.items = [schemas.OpportunityItemResponse.model_validate(it) for it in opp_items]
    
    db.commit()
    return resp_opp



@router.delete("/api/opportunities/{opp_id}")
async def delete_opportunity(
    opp_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
    
    if not db_opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
        
    check_doc_permission(db, current_user, "Opportunity", "delete", record=db_opp)

    opp_keys = [str(k) for k in [opp_id, db_opp.series] if k]
    linked_refs = []

    linked_quotation = db.query(models.Quotation).filter(
        (models.Quotation.opportunity.in_(opp_keys)) |
        ((models.Quotation.quotation_to == "Opportunity") & (models.Quotation.customer.in_(opp_keys)))
    ).first()
    if linked_quotation:
        linked_refs.append(f"Quotation ({linked_quotation.series or linked_quotation.id})")

    customer_rows = db.query(
        models.Customer.id,
        models.Customer.customer_name,
        models.Customer.custom_fields
    ).filter(models.Customer.custom_fields.isnot(None)).all()
    for cust in customer_rows:
        cf = cust.custom_fields if isinstance(cust.custom_fields, dict) else {}
        if str(cf.get("opportunity_id") or "") in opp_keys:
            linked_refs.append(f"Customer ({cust.customer_name or cust.id})")
            break

    if linked_refs:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete Opportunity '{db_opp.series or opp_id}' because it is linked with: {', '.join(linked_refs)}. Please delete the linked document(s) first."
        )

    opp_title = db_opp.title
    lead_ref = db_opp.lead_id or (db_opp.lead_name if db_opp.opportunity_from == "Lead" else None)

    db.delete(db_opp)
    db.flush()
    if lead_ref:
        from app.api.leads import sync_lead_status
        sync_lead_status(db, lead_ref)
    db.commit()
    
    return {"message": f"Opportunity '{opp_title}' has been successfully deleted"}


def sync_opportunity_status(db: Session, opp_ref: Optional[str]):
    """Recalculate an Opportunity's status from its remaining linked Sales Orders and Quotations."""
    if not opp_ref:
        return
    opp = db.query(models.Opportunity).filter(
        (models.Opportunity.id == str(opp_ref)) | (models.Opportunity.series == str(opp_ref))
    ).first()
    if not opp:
        return

    opp_keys = [str(k) for k in [opp.id, opp.series] if k]
    quotations = db.query(models.Quotation).filter(
        (models.Quotation.opportunity.in_(opp_keys)) |
        ((models.Quotation.quotation_to == "Opportunity") & (models.Quotation.customer.in_(opp_keys)))
    ).all()

    submitted_quots = [q for q in quotations if q.docstatus == 1]
    if submitted_quots:
        if any(q.status == "Ordered" for q in submitted_quots):
            opp.status = "Ordered"
        elif any(q.status != "Lost" for q in submitted_quots):
            opp.status = "Quotation"
        else:
            opp.status = "Lost"
        return

    if opp.status in ("Quotation", "Lost", "Ordered"):
        opp.status = "Open"



@router.get("/api/admin/master/opportunities")
def get_all_tenant_opportunities(request: Request, db: Session = Depends(get_db)):
    auth_header = request.headers.get("Authorization")
    if not auth_header: raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        token = auth_header.split(" ")[1]
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], options={"verify_signature": False})
        if payload.get("role") != "super_admin":
            raise HTTPException(status_code=403, detail="Super Admin only.")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

    all_opps = []
    try:
        # First, try to query public opportunities (created by super admin or default tenantless actions)
        try:
            public_opps_query = text("SELECT 'public' AS company_schema, * FROM public.opportunities ORDER BY created_at DESC")
            public_opps = db.execute(public_opps_query).mappings().all()
            all_opps.extend([dict(row) for row in public_opps])
        except Exception as e:
            # Table might not exist or be empty
            pass

        schema_query = text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'")
        schemas = db.execute(schema_query).scalars().all()

        for schema in schemas:
            # SELECT *, '{schema}' AS company_schema
            opps_query = text(f"SELECT '{schema}' AS company_schema, * FROM {schema}.opportunities ORDER BY created_at DESC")
            try:
                schema_opps = db.execute(opps_query).mappings().all()
                all_opps.extend([dict(row) for row in schema_opps])
            except Exception as e:
                continue

        all_opps.sort(key=lambda x: str(x.get('created_at', '')), reverse=True)
        return {"status": "success", "data": all_opps}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/admin/master/opportunities/{opp_id}")
def get_opportunity_as_admin(opp_id: str, company_schema: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "super_admin": raise HTTPException(status_code=403, detail="Access denied")
    try:
        db.execute(text(f"SET search_path TO {company_schema}, public"))
        opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
        if not opp: raise HTTPException(status_code=404, detail="Opportunity not found")
        return opp
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/api/admin/master/opportunities/{opp_id}")
def update_opportunity_as_admin(opp_id: str, company_schema: str, data: dict, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "super_admin": raise HTTPException(status_code=403, detail="Access denied")
    try:
        db.execute(text(f"SET search_path TO {company_schema}, public"))
        opp = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
        if not opp: raise HTTPException(status_code=404, detail="Opportunity not found")
        
        for key, value in data.items():
            if hasattr(opp, key):
                setattr(opp, key, value)
                
        db.commit()
        return {"status": "success", "message": "Updated successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/api/admin/master/opportunities/{opp_id}")
def delete_opportunity_as_admin(opp_id: str, company_schema: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "super_admin": raise HTTPException(status_code=403, detail="Access denied")
    try:
        opp_row = db.execute(
            text(f'SELECT id, series, lead_id, opportunity_from, lead_name FROM "{company_schema}".opportunities WHERE id = :id'),
            {"id": opp_id}
        ).first()
        if not opp_row:
            raise HTTPException(status_code=404, detail="Opportunity not found")

        opp_keys = [str(k) for k in [opp_id, opp_row.series] if k]
        linked_refs = []

        linked_quotation = db.execute(
            text(f'SELECT id, series FROM "{company_schema}".quotations WHERE opportunity = ANY(:keys) OR (quotation_to = \'Opportunity\' AND customer = ANY(:keys)) LIMIT 1'),
            {"keys": opp_keys}
        ).first()
        if linked_quotation:
            linked_refs.append(f"Quotation ({linked_quotation.series or linked_quotation.id})")

        linked_customer = db.execute(
            text(f'SELECT id, customer_name FROM "{company_schema}".customers WHERE custom_fields->>\'opportunity_id\' = ANY(:keys) LIMIT 1'),
            {"keys": opp_keys}
        ).first()
        if linked_customer:
            linked_refs.append(f"Customer ({linked_customer.customer_name or linked_customer.id})")

        if linked_refs:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot delete Opportunity '{opp_row.series or opp_id}' because it is linked with: {', '.join(linked_refs)}. Please delete the linked document(s) first."
            )

        query = text(f'DELETE FROM "{company_schema}".opportunities WHERE id = :id')
        db.execute(query, {"id": opp_id})
        db.commit()
        return {"status": "success", "message": "Deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/opportunities/{opp_id}", response_model=schemas.OpportunityResponse)
def get_opportunity(
    opp_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    opportunity = db.query(models.Opportunity).filter(models.Opportunity.id == opp_id).first()
    if not opportunity:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    
    check_doc_permission(db, current_user, "Opportunity", "read", record=opportunity)
    
    # Build address list from AddressLink table
    address_links = (
        db.query(models.AddressLink)
        .filter(
            models.AddressLink.link_doctype == "Opportunity",
            models.AddressLink.link_name == opp_id
        )
        .all()
    )
    address_list = []
    for link in address_links:
        addr = db.query(models.Address).filter(models.Address.id == link.address_id).first()
        if addr:
            address_list.append(schemas.OpportunityAddressResponse(
                id=addr.id,
                address_title=addr.address_title,
                city=addr.city,
                country=addr.country,
                address_type=addr.address_type,
                address_line1=addr.address_line1,
                address_line2=addr.address_line2,
                state=addr.state,
                postal_code=addr.postal_code,
                email_id=addr.email_id,
                phone=addr.phone,
                fax=addr.fax,
                county=addr.county,
                emirate=addr.emirate,
                tax_category=addr.tax_category,
                is_primary_address=getattr(addr, 'is_primary_address', False),
                is_shipping_address=getattr(addr, 'is_shipping_address', False),
            ))
    
    resp_opp = schemas.OpportunityResponse.model_validate(opportunity)
    resp_opp.addresses = address_list

    # Build items list
    opp_items = db.query(models.OpportunityItem).filter(models.OpportunityItem.opportunity_id == opp_id).all()
    resp_opp.items = [schemas.OpportunityItemResponse.model_validate(it) for it in opp_items]

    return resp_opp

# ==================== OPPORTUNITY TYPE ENDPOINTS ====================
from app.models import OpportunityType
from app.schemas import OpportunityTypeCreate, OpportunityTypeUpdate, OpportunityTypeResponse

@router.get("/api/opportunity-types", response_model=list[schemas.OpportunityTypeResponse])
def get_opportunity_types(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all opportunity types"""
    check_doc_permission(db, current_user, "OpportunityType", "read")
    
    query = db.query(OpportunityType)
    if is_active is not None:
        query = query.filter(OpportunityType.is_active == is_active)
    
    return query.order_by(OpportunityType.sort_order, OpportunityType.name).all()

@router.get("/api/opportunity-types/{type_id}", response_model=schemas.OpportunityTypeResponse)
def get_opportunity_type(
    type_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get a single opportunity type by ID"""
    check_doc_permission(db, current_user, "OpportunityType", "read")
    
    opp_type = db.query(OpportunityType).filter(OpportunityType.id == type_id).first()
    if not opp_type:
        raise HTTPException(status_code=404, detail="Opportunity type not found")
    return opp_type

@router.post("/api/opportunity-types", response_model=schemas.OpportunityTypeResponse)
def create_opportunity_type(
    type_data: schemas.OpportunityTypeCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Create a new opportunity type"""
    check_doc_permission(db, current_user, "OpportunityType", "create")
    
    # Check if name already exists
    existing = db.query(OpportunityType).filter(OpportunityType.name == type_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Opportunity type '{type_data.name}' already exists")
    
    # Get max sort order
    max_sort = db.query(func.max(OpportunityType.sort_order)).scalar() or -1
    
    new_type = OpportunityType(
        name=type_data.name,
        description=type_data.description,
        is_active=type_data.is_active,
        sort_order=max_sort + 1
    )
    
    db.add(new_type)
    db.commit()
    db.refresh(new_type)
    
    return new_type


@router.put("/api/opportunity-types/{type_id}", response_model=schemas.OpportunityTypeResponse)
def update_opportunity_type(
    type_id: int,
    type_data: schemas.OpportunityTypeUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Update an existing opportunity type"""
    check_doc_permission(db, current_user, "OpportunityType", "write")
    
    db_type = db.query(OpportunityType).filter(OpportunityType.id == type_id).first()
    if not db_type:
        raise HTTPException(status_code=404, detail="Opportunity type not found")
    
    # Check if updating name to an existing one
    if type_data.name is not None and type_data.name != db_type.name:
        existing = db.query(OpportunityType).filter(
            OpportunityType.name == type_data.name,
            OpportunityType.id != type_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"Opportunity type '{type_data.name}' already exists")
        db_type.name = type_data.name
    
    update_data = type_data.dict(exclude_unset=True)
    
    if 'description' in update_data:
        db_type.description = type_data.description
    
    if type_data.is_active is not None:
        db_type.is_active = type_data.is_active
    if type_data.sort_order is not None:
        db_type.sort_order = type_data.sort_order
    
    db.commit()
    db.refresh(db_type)
    
    return db_type

    

@router.delete("/api/opportunity-types/{type_id}")
def delete_opportunity_type(
    type_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Delete an opportunity type"""
    check_doc_permission(db, current_user, "OpportunityType", "delete")
    
    db_type = db.query(OpportunityType).filter(OpportunityType.id == type_id).first()
    if not db_type:
        raise HTTPException(status_code=404, detail="Opportunity type not found")
    
    type_name = db_type.name
    db.delete(db_type)
    db.commit()
    
    return {"message": f"Opportunity type '{type_name}' deleted successfully"}


# ==================== SALES STAGE ENDPOINTS ====================
from app.models import SalesStage
from app.schemas import SalesStageCreate, SalesStageUpdate, SalesStageResponse

DEFAULT_SALES_STAGES = [
    {"name": "New Inquiry", "sort_order": 1, "points": 0},
    {"name": "Qualification", "sort_order": 2, "points": 10},
    {"name": "Demo / Sample / Site Survey", "sort_order": 3, "points": 10},
    {"name": "Quotation / Proposal Sent", "sort_order": 4, "points": 15},
    {"name": "Negotiation / Commercial Review", "sort_order": 5, "points": 15},
    {"name": "Closed Won", "sort_order": 6, "points": 50},
    {"name": "Closed Lost", "sort_order": 7, "points": -50},
]


def ensure_default_sales_stages(db: Session):
    names = [s["name"] for s in DEFAULT_SALES_STAGES]
    existing_rows = {
        row.name: row for row in db.query(SalesStage).filter(
            SalesStage.name.in_(names)
        ).all()
    }
    added = False
    for item in DEFAULT_SALES_STAGES:
        row = existing_rows.get(item["name"])
        if not row:
            db.add(SalesStage(
                name=item["name"],
                sort_order=item["sort_order"],
                points=item["points"],
                is_active=True,
            ))
            added = True
        elif (row.points is None or row.points == 0) and item["points"] != 0:
            row.points = item["points"]
            added = True
    if added:
        db.commit()


@router.get("/api/sales-stages", response_model=list[schemas.SalesStageResponse])
def get_sales_stages(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all sales stages"""
    check_doc_permission(db, current_user, "SalesStage", "read")
    ensure_default_sales_stages(db)
    
    query = db.query(SalesStage)
    if is_active is not None:
        query = query.filter(SalesStage.is_active == is_active)
    
    return query.order_by(SalesStage.sort_order, SalesStage.name).all()

@router.get("/api/sales-stages/{stage_id}", response_model=schemas.SalesStageResponse)
def get_sales_stage(
    stage_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get a single sales stage by ID"""
    check_doc_permission(db, current_user, "SalesStage", "read")
    
    stage = db.query(SalesStage).filter(SalesStage.id == stage_id).first()
    if not stage:
        raise HTTPException(status_code=404, detail="Sales stage not found")
    return stage



@router.post("/api/sales-stages", response_model=schemas.SalesStageResponse)
def create_sales_stage(
    stage_data: schemas.SalesStageCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SalesStage", "create")
    
    existing = db.query(SalesStage).filter(SalesStage.name == stage_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Sales stage '{stage_data.name}' already exists")
    
    try:
        max_sort = db.query(func.max(SalesStage.sort_order)).scalar() or -1
        
        new_stage = SalesStage(
            name=stage_data.name,
            description=stage_data.description,
            is_active=stage_data.is_active,
            sort_order=max_sort + 1,
            points=stage_data.points if stage_data.points is not None else 0
        )
        
        db.add(new_stage)
        db.flush()             
        db.refresh(new_stage)   
        db.commit()             
        
        return new_stage

    except Exception as e:
        db.rollback() 
        print(f"Error saving Sales Stage: {e}")
        raise HTTPException(status_code=500, detail="Database Error: Could not save Sales Stage.")


@router.put("/api/sales-stages/{stage_id}", response_model=schemas.SalesStageResponse)
def update_sales_stage(
    stage_id: int,
    stage_data: schemas.SalesStageUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Update an existing sales stage"""
    check_doc_permission(db, current_user, "SalesStage", "write")
    
    db_stage = db.query(SalesStage).filter(SalesStage.id == stage_id).first()
    if not db_stage:
        raise HTTPException(status_code=404, detail="Sales stage not found")
    
    # Check if updating name to an existing one
    if stage_data.name is not None and stage_data.name != db_stage.name:
        existing = db.query(SalesStage).filter(
            SalesStage.name == stage_data.name,
            SalesStage.id != stage_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"Sales stage '{stage_data.name}' already exists")
        db_stage.name = stage_data.name
    
    # Handle description - allow setting to None/empty
    if 'description' in stage_data.model_fields_set:
        if stage_data.description is None:
            db_stage.description = None
        else:
            db_stage.description = stage_data.description if stage_data.description else None
    
    if stage_data.is_active is not None:
        db_stage.is_active = stage_data.is_active
    if stage_data.sort_order is not None:
        db_stage.sort_order = stage_data.sort_order
    if stage_data.points is not None:
        db_stage.points = stage_data.points
    
    db.commit()
    db.refresh(db_stage)
    
    return db_stage

@router.delete("/api/sales-stages/{stage_id}")
def delete_sales_stage(
    stage_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Delete a sales stage"""
    check_doc_permission(db, current_user, "SalesStage", "delete")
    
    db_stage = db.query(SalesStage).filter(SalesStage.id == stage_id).first()
    if not db_stage:
        raise HTTPException(status_code=404, detail="Sales stage not found")
    
    stage_name = db_stage.name
    db.delete(db_stage)
    db.commit()
    
    return {"message": f"Sales stage '{stage_name}' deleted successfully"}