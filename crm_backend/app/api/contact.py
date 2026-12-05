from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app import models, schemas

router = APIRouter()


def _normalize_gender_for_db(raw_gender: str | None) -> str | None:
    if not raw_gender or not raw_gender.strip():
        return None
    val = raw_gender.strip()
    mapping = {
        "male": "MALE",
        "female": "FEMALE",
        "other": "OTHER",
        "prefer not to say": "PREFER_NOT_TO_SAY",
    }
    if val.lower() in mapping:
        return mapping[val.lower()]
    if val.upper() in {"MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"}:
        return val.upper()
    return val

@router.post("/api/contacts", response_model=schemas.ContactResponseSchema, status_code=status.HTTP_201_CREATED)
def create_contact_with_child_tables(payload: schemas.ContactCreateSchema, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Contact", "create")
    # 1. Enforce unique check across primary keys email fields
    duplicate = db.query(models.ContactModel).filter(
        models.ContactModel.email_address == payload.email_address.lower().strip()
    ).first()
    if duplicate:
        raise HTTPException(status_code=400, detail="A contact profile with this email address already exists.")

    normalized_gender = _normalize_gender_for_db(payload.gender)
    if not normalized_gender:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Gender is required.")

    # 2. Build the parent record dictionary
    db_contact = models.ContactModel(
        first_name=payload.first_name.strip(),
        middle_name=payload.middle_name.strip() if payload.middle_name else None,
        last_name=payload.last_name.strip(),
        email_address=payload.email_address.lower().strip(),
        designation=payload.designation.strip() if payload.designation else None,
        gender=normalized_gender,
        status=models.ContactStatusEnum(payload.status.value if hasattr(payload.status, "value") else payload.status),
        company_name=payload.company_name.strip() if payload.company_name else None,
        address_id=payload.address_id,
        supplier_id=payload.supplier_id
    )

    # 3. Iterate and map nested Phone Number child table array rows
    for p_item in payload.phone_numbers:
        db_phone = models.ContactPhoneModel(
            phone_type=p_item.phone_type.strip(),
            phone_number=p_item.phone_number.strip()
        )
        db_contact.phone_numbers.append(db_phone) # Relational tracking automatically links contact_id

    # 4. Iterate and map nested Social Links child table array rows
    for s_item in payload.social_links:
        db_social = models.ContactSocialModel(
            platform=s_item.platform.strip(),
            profile_url=s_item.profile_url.strip()
        )
        db_contact.social_links.append(db_social) # Relational tracking automatically links contact_id

    try:
        db.add(db_contact)
        db.commit()
        db.refresh(db_contact)
        return db_contact
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Failed to create contact: {str(e)}")


@router.get("/api/contacts", response_model=schemas.ContactListResponseSchema)
def list_contacts_with_nested_grids(skip: int = Query(0, ge=0), limit: int = Query(20, le=100), db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Contact", "read")
    query = db.query(models.ContactModel)
    query = filter_query_by_owner(db, current_user, "Contact", query, models.ContactModel)
    total = query.count()
    
    # Eagerly load children arrays to prevent N+1 lazy loading queries
    records = query.options(
        joinedload(models.ContactModel.phone_numbers),
        joinedload(models.ContactModel.social_links)
    ).offset(skip).limit(limit).all()
    
    return {"total_records": total, "data": records}



@router.get("/api/contacts/{contact_id}", response_model=schemas.ContactResponseSchema)
def get_contact_details(contact_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """
    Fetch a single contact profile along with all its nested child table relations.
    """
    # Eagerly load nested arrays to prevent lazy loading bottlenecks
    contact = db.query(models.ContactModel).options(
        joinedload(models.ContactModel.phone_numbers),
        joinedload(models.ContactModel.social_links)
    ).filter(models.ContactModel.id == contact_id).first()
    
    if not contact:
        raise HTTPException(
            status_code=404, 
            detail=f"Contact profile with ID {contact_id} could not be found."
        )
    check_doc_permission(db, current_user, "Contact", "read", record=contact)
        
    return contact


@router.put("/api/contacts/{contact_id}", response_model=schemas.ContactResponseSchema)
def update_contact_with_child_tables(contact_id: int, payload: schemas.ContactCreateSchema, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """
    Update an existing contact profile along with its child table phone numbers and social links.
    """
    contact = db.query(models.ContactModel).filter(models.ContactModel.id == contact_id).first()
    if not contact:
        raise HTTPException(
            status_code=404, 
            detail=f"Contact profile with ID {contact_id} could not be found."
        )
    check_doc_permission(db, current_user, "Contact", "write", record=contact)
        
    # Unique check for email if it has changed
    if payload.email_address.lower().strip() != contact.email_address:
        duplicate = db.query(models.ContactModel).filter(
            models.ContactModel.email_address == payload.email_address.lower().strip()
        ).first()
        if duplicate:
            raise HTTPException(status_code=400, detail="A contact profile with this email address already exists.")

    normalized_gender = _normalize_gender_for_db(payload.gender)
    if not normalized_gender:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Gender is required.")

    # Update parent record fields
    contact.first_name = payload.first_name.strip()
    contact.middle_name = payload.middle_name.strip() if payload.middle_name else None
    contact.last_name = payload.last_name.strip()
    contact.email_address = payload.email_address.lower().strip()
    contact.designation = payload.designation.strip() if payload.designation else None
    contact.gender = normalized_gender
    contact.status = models.ContactStatusEnum(payload.status.value if hasattr(payload.status, "value") else payload.status)
    contact.company_name = payload.company_name.strip() if payload.company_name else None
    contact.address_id = payload.address_id
    contact.supplier_id = payload.supplier_id

    # Update Phone Numbers child table
    db.query(models.ContactPhoneModel).filter(models.ContactPhoneModel.contact_id == contact_id).delete()
    for p_item in payload.phone_numbers:
        db_phone = models.ContactPhoneModel(
            contact_id=contact.id,
            phone_type=p_item.phone_type.strip(),
            phone_number=p_item.phone_number.strip()
        )
        db.add(db_phone)

    # Update Social Links child table
    db.query(models.ContactSocialModel).filter(models.ContactSocialModel.contact_id == contact_id).delete()
    for s_item in payload.social_links:
        db_social = models.ContactSocialModel(
            contact_id=contact.id,
            platform=s_item.platform.strip(),
            profile_url=s_item.profile_url.strip()
        )
        db.add(db_social)

    db.commit()
    db.refresh(contact)
    return contact