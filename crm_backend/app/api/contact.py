from fastapi import HTTPException
from app.database import get_db
from fastapi import Depends
from fastapi import Query
from sqlalchemy.orm import joinedload
from app import models
from sqlalchemy.orm import Session
from fastapi import status
from app import schemas
from crm_backend import app
@app.post("/api/contacts", response_model=schemas.ContactResponseSchema, status_code=status.HTTP_201_CREATED)
def create_contact_with_child_tables(payload: schemas.ContactCreateSchema, db: Session = Depends(get_db)):
    # 1. Enforce unique check across primary keys email fields
    duplicate = db.query(models.ContactModel).filter(
        models.ContactModel.email_address == payload.email_address.lower().strip()
    ).first()
    if duplicate:
        raise HTTPException(status_code=400, detail="A contact profile with this email address already exists.")

    # 2. Build the parent record dictionary
    db_contact = models.ContactModel(
        first_name=payload.first_name.strip(),
        middle_name=payload.middle_name.strip() if payload.middle_name else None,
        last_name=payload.last_name.strip(),
        email_address=payload.email_address.lower().strip(),
        designation=payload.designation.strip() if payload.designation else None,
        gender=payload.gender,
        status=payload.status,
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

    db.add(db_contact)
    db.commit()
    db.refresh(db_contact)
    return db_contact


@app.get("/api/contacts", response_model=schemas.ContactListResponseSchema)
def list_contacts_with_nested_grids(skip: int = Query(0, ge=0), limit: int = Query(20, le=100), db: Session = Depends(get_db)):
    total = db.query(models.ContactModel).count()
    
    # Eagerly load children arrays to prevent N+1 lazy loading queries
    records = db.query(models.ContactModel).options(
        joinedload(models.ContactModel.phone_numbers),
        joinedload(models.ContactModel.social_links)
    ).offset(skip).limit(limit).all()
    
    return {"total_records": total, "data": records}