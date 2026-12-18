from app.utils import log_activity
from app.permissions import has_permission, check_doc_permission, filter_query_by_owner
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request, Response, Form, BackgroundTasks, Query
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified
from sqlalchemy import func, text, create_engine, or_
from typing import Optional, List, Annotated, Set
from uuid import UUID
from datetime import date, datetime, timezone, timedelta
from zoneinfo import ZoneInfo
import os
import shutil
import json
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app import database, models, schemas
from app.schemas import *
from app.models import *
from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context
from app.utils import ADMIN_ROLES, get_utc_now, convert_to_utc, sync_user_to_master, UPLOAD_DIR, LEADS_UPLOAD_DIR
from app.global_customization.cache_manager import metadata_cache
from app.global_customization.metadata_registry import normalize_doctype_name
from app.global_customization.company_context import resolve_validated_company_context, apply_company_filter

router = APIRouter()

DOCTYPES = [
        'Lead', 'Opportunity', 'User', 'Company', 'Campaign',
        'Salutation', 'Source', 'Territory', 'Industry',
        'MarketSegment', 'Gender', 'Country', 'Currency', 'Customer', 'PriceList','CustomerGroup','ModeOfPayment','PaymentTerm','PaymentTermsTemplate'
    ]


@router.get("/api/genders", response_model=list[str])
def get_genders(
    is_active: bool = True,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Gender", "read")
    # Permission verified above
    genders = db.query(GenderMaster).filter(
        GenderMaster.is_active == is_active
    ).order_by(GenderMaster.sort_order, GenderMaster.id).all()

    return [g.name for g in genders]



@router.get("/api/genders/details", response_model=list[schemas.GenderResponse])
def get_genders_details(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Gender", "read")
    # Permission verified above
    query = db.query(GenderMaster)

    if is_active is not None:
        query = query.filter(GenderMaster.is_active == is_active)

    return query.order_by(GenderMaster.sort_order, GenderMaster.id).all()



@router.get("/api/genders/{gender_id}", response_model=schemas.GenderResponse)
def get_gender(
    gender_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Gender", "read")
    # Permission verified above
    gender = db.query(GenderMaster).filter(GenderMaster.id == gender_id).first()
    if not gender:
        raise HTTPException(status_code=404, detail="Gender not found")
    return gender



@router.post("/api/genders", response_model=schemas.GenderResponse)
def create_gender(
    gender_data: schemas.GenderCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Gender", "create")
    # Permission verified above
    
    existing = db.query(GenderMaster).filter(
        GenderMaster.name == gender_data.name
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Gender already exists")

    try:
        max_sort = db.query(func.max(GenderMaster.sort_order)).scalar()
        max_sort = max_sort if max_sort is not None else -1
    except Exception:
        max_sort = 0

    try:
        new_gender = GenderMaster(
            name=gender_data.name,
            is_active=gender_data.is_active,
            sort_order=max_sort + 1
        )
        db.add(new_gender)
        db.flush()       # ← assigns ID, keeps transaction open
        db.refresh(new_gender)  # ← safe after flush
        db.commit()      # ← commit last
        return new_gender
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))



@router.put("/api/genders/{gender_id}")
def update_gender(
    gender_id: int,
    gender_data: schemas.GenderUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Gender", "write")
    # Permission verified above
    gender = db.query(GenderMaster).filter(GenderMaster.id == gender_id).first()

    if not gender:
        raise HTTPException(status_code=404, detail="Gender not found")

    if gender_data.name:
        gender.name = gender_data.name
    if gender_data.is_active is not None:
        gender.is_active = gender_data.is_active
    if gender_data.sort_order is not None:
        gender.sort_order = gender_data.sort_order

    db.commit()
    return {"success": True}



@router.delete("/api/genders/{gender_id}")
def delete_gender(
    gender_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Gender", "delete")
    # Permission verified above
    gender = db.query(GenderMaster).filter(GenderMaster.id == gender_id).first()

    if not gender:
        raise HTTPException(status_code=404, detail="Gender not found")

    db.delete(gender)
    db.commit()

    return {"success": True}



@router.delete("/api/genders/{gender_id}/hard")
async def hard_delete_gender(
    gender_id: int,
    current_user: dict = Depends(get_current_user)
):
    """Permanently delete a gender option (Admin only)"""
    if current_user.get("role") not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    query = GenderMaster.__table__.delete().where(GenderMaster.__table__.c.id == gender_id)
    await database.execute(query)
    return {"success": True, "detail": "Gender permanently deleted"}



@router.get("/api/salutations", response_model=list[SalutationResponse])
@router.get("/api/salutations/", response_model=list[SalutationResponse], include_in_schema=False)
def get_salutations(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Salutation", "read")
    # Permission verified above
    query = db.query(SalutationMaster)
    if is_active is not None:
        query = query.filter(SalutationMaster.is_active == is_active)
    return query.order_by(SalutationMaster.sort_order, SalutationMaster.id).all()



@router.get("/api/salutations/{salutation_id}", response_model=schemas.SalutationResponse)
@router.get("/api/salutations/{salutation_id}/", response_model=schemas.SalutationResponse, include_in_schema=False)
def get_salutation(
    salutation_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Salutation", "read")
    # Permission verified above
    salutation = db.query(SalutationMaster).filter(SalutationMaster.id == salutation_id).first()
    if not salutation:
        raise HTTPException(status_code=404, detail="Salutation not found")
    return salutation



@router.post("/api/salutations", response_model=SalutationResponse)
@router.post("/api/salutations/", response_model=SalutationResponse, include_in_schema=False)
def create_salutation(salutation: SalutationCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Salutation", "create")
    # Permission verified above
    existing = db.query(SalutationMaster).filter(SalutationMaster.name == salutation.name).first()
    if existing:
        raise HTTPException(400, "Salutation already exists")
    new_sol = SalutationMaster(
        name=salutation.name,
        is_active=salutation.is_active if salutation.is_active is not None else True,
        sort_order=salutation.sort_order if salutation.sort_order is not None else 0
    )
    db.add(new_sol)
    db.commit()
    db.refresh(new_sol)

    return new_sol



@router.put("/api/salutations/{salutation_id}", response_model=schemas.SalutationResponse)
@router.put("/api/salutations/{salutation_id}/", response_model=schemas.SalutationResponse, include_in_schema=False)
def update_salutation(
    salutation_id: int,
    salutation: schemas.SalutationUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)

):
    check_doc_permission(db, current_user, "Salutation", "write")
    # Permission verified above
    db_salutation = db.query(SalutationMaster).filter(SalutationMaster.id == salutation_id).first()
    
    if not db_salutation:
        raise HTTPException(status_code=404, detail="Salutation not found")
    
    if salutation.name and salutation.name != db_salutation.name:
        # Check if name already exists (excluding current record)
        existing = db.query(SalutationMaster).filter(
            SalutationMaster.name == salutation.name,
            SalutationMaster.id != salutation_id
        ).first()
        
        if existing:
            raise HTTPException(status_code=400, detail="Salutation already exists")
        db_salutation.name = salutation.name

    if salutation.is_active is not None:
        db_salutation.is_active = salutation.is_active

    if salutation.sort_order is not None:
        db_salutation.sort_order = salutation.sort_order
    
    db.commit()
    db.refresh(db_salutation)
    
    return db_salutation



@router.delete("/api/salutations/{salutation_id}")
@router.delete("/api/salutations/{salutation_id}/", include_in_schema=False)
def delete_salutation(
    salutation_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)

):
    check_doc_permission(db, current_user, "Salutation", "delete")
    # Permission verified above
    salutation = db.query(SalutationMaster).filter(SalutationMaster.id == salutation_id).first()
    
    if not salutation:
        raise HTTPException(status_code=404, detail="Salutation not found")
    
    db.delete(salutation)
    db.commit()
    
    return {"message": f"Salutation '{salutation.name}' deleted successfully"}



@router.get("/api/sources", response_model=list[str])
async def get_sources(
    is_active: bool = True,
    db: Session = Depends(get_db),  # ✅ CORRECT - Add db as parameter
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    
    check_doc_permission(db, current_user, "Source", "read")
    # Permission verified above
    
    sources = db.query(SourceMaster).filter(
        SourceMaster.is_active == is_active
    ).order_by(SourceMaster.sort_order).all()
    
    return [s.name for s in sources]



@router.get("/api/sources/details", response_model=list[schemas.SourceResponse])
async def get_sources_details(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),  # ✅ Add db as parameter
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    
    check_doc_permission(db, current_user, "Source", "read")
    # Permission verified above
    
    query = db.query(SourceMaster)
    if is_active is not None:
        query = query.filter(SourceMaster.is_active == is_active)
    
    return query.order_by(SourceMaster.sort_order).all()



@router.get("/api/sources/{source_name}", response_model=schemas.SourceResponse)
def get_source(
    source_name: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    check_doc_permission(db, current_user, "Source", "read")
    # Permission verified above
    source = db.query(SourceMaster).filter(SourceMaster.name == source_name).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    return source



@router.put("/api/sources/{source_name}", response_model=schemas.SourceResponse)
def update_source(
    source_name: str,
    source_data: schemas.SourceCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    check_doc_permission(db, current_user, "Source", "write")
    # Permission verified above
    source = db.query(SourceMaster).filter(SourceMaster.name == source_name).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    
    source.name = source_data.name
    source.description = source_data.description
    source.image = source_data.image
    source.is_active = source_data.is_active
    db.commit()
    db.refresh(source)
    return source



@router.delete("/api/sources/{source_name}")
def delete_source(
    source_name: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    check_doc_permission(db, current_user, "Source", "delete")
    # Permission verified above
    source = db.query(SourceMaster).filter(SourceMaster.name == source_name).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    
    db.delete(source)
    db.commit()
    return {"status": "deleted"}



@router.post("/api/sources", response_model=schemas.SourceResponse)
async def create_source(
    source_data: schemas.SourceCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from app.models import SourceMaster
    
    check_doc_permission(db, current_user, "Source", "create")
    # Permission verified above
    
    existing = db.query(SourceMaster).filter(SourceMaster.name == source_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Source '{source_data.name}' already exists")
    
    max_sort = db.query(func.max(SourceMaster.sort_order)).scalar() or -1
    
    new_source = SourceMaster(
        name=source_data.name,
        description=source_data.description,
        image=source_data.image,
        is_active=source_data.is_active,
        sort_order=max_sort + 1
    )
    db.add(new_source)
    db.commit()
    # db.refresh(new_source)  ← DELETE or COMMENT this line
    
    return new_source



@router.get("/api/countries", response_model=list[schemas.CountryResponse])
def get_countries(db: Session = Depends(get_db)):
    return db.query(CountryMaster).order_by(CountryMaster.country_name).all()

@router.post("/api/countries", response_model=schemas.CountryResponse)
def create_country(
    country_data: schemas.CountryCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user) 
):
    check_doc_permission(db, current_user, "Country", "create")
    # Permission verified above
    
    existing = db.query(CountryMaster).filter(CountryMaster.country_name == country_data.country_name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Country '{country_data.country_name}' already exists")
    
    new_country = CountryMaster(**country_data.model_dump())
    db.add(new_country)
    db.commit()
    return new_country

@router.put("/api/countries/{country_id}", response_model=schemas.CountryResponse)
def update_country(
    country_id: int,
    country_data: schemas.CountryUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  
):
    check_doc_permission(db, current_user, "Country", "write")
    # Permission verified above
    
    db_country = db.query(CountryMaster).filter(CountryMaster.id == country_id).first()
    if not db_country:
        raise HTTPException(status_code=404, detail="Country not found")
        
    if country_data.country_name:
        existing = db.query(CountryMaster).filter(
            CountryMaster.country_name == country_data.country_name,
            CountryMaster.id != country_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Country name already exists")

    update_data = country_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_country, key, value)
        
    db.commit()
    db.refresh(db_country)
    return db_country



@router.delete("/api/countries/{country_id}")
def delete_country(
    country_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ← ADD THIS
):
    check_doc_permission(db, current_user, "Country", "delete")
    # Permission verified above
    
    db_country = db.query(CountryMaster).filter(CountryMaster.id == country_id).first()
    if not db_country:
        raise HTTPException(status_code=404, detail="Country not found")
        
    country_name = db_country.country_name
    db.delete(db_country)
    db.commit()
    return {"message": f"Country '{country_name}' deleted successfully"}



@router.get("/api/currencies", response_model=list[schemas.CurrencyResponse])
def get_currencies(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Currency", "read")
    rows = db.query(CurrencyMaster).order_by(CurrencyMaster.currency_name).all()
    if not rows:
        from sqlalchemy import text
        public_rows = db.execute(text("SELECT * FROM public.currency_master ORDER BY currency_name")).mappings().all()
        return [dict(r) for r in public_rows]
    return rows



@router.post("/api/currencies", response_model=schemas.CurrencyResponse)
def create_currency(
    currency_data: schemas.CurrencyCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    check_doc_permission(db, current_user, "Currency", "create")
    
    existing = db.query(CurrencyMaster).filter(CurrencyMaster.currency_name == currency_data.currency_name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Currency '{currency_data.currency_name}' already exists")
    
    new_currency = CurrencyMaster(**currency_data.model_dump())
    db.add(new_currency)
    db.commit()
    db.refresh(new_currency)
    return new_currency



@router.put("/api/currencies/{currency_id}", response_model=schemas.CurrencyResponse)
def update_currency(
    currency_id: int,
    currency_data: schemas.CurrencyUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    db_currency = db.query(CurrencyMaster).filter(CurrencyMaster.id == currency_id).first()
    if not db_currency:
        raise HTTPException(status_code=404, detail="Currency not found")
    check_doc_permission(db, current_user, "Currency", "write", record=db_currency)
        
    if currency_data.currency_name:
        existing = db.query(CurrencyMaster).filter(
            CurrencyMaster.currency_name == currency_data.currency_name,
            CurrencyMaster.id != currency_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Currency name already exists")

    update_data = currency_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_currency, key, value)
        
    db.commit()
    db.refresh(db_currency)
    return db_currency



@router.delete("/api/currencies/{currency_id}")
def delete_currency(
    currency_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    db_currency = db.query(CurrencyMaster).filter(CurrencyMaster.id == currency_id).first()
    if not db_currency:
        raise HTTPException(status_code=404, detail="Currency not found")
    check_doc_permission(db, current_user, "Currency", "delete", record=db_currency)
        
    curr_name = db_currency.currency_name
    db.delete(db_currency)
    db.commit()
    return {"message": f"Currency '{curr_name}' deleted successfully"}


@router.post("/api/currencies/{currency_id}/symbol-logo", response_model=schemas.CurrencyResponse)
async def upload_currency_symbol_logo(
    currency_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    import os
    import re
    db_currency = db.query(CurrencyMaster).filter(CurrencyMaster.id == currency_id).first()
    if not db_currency:
        raise HTTPException(status_code=404, detail="Currency not found")
    check_doc_permission(db, current_user, "Currency", "write", record=db_currency)

    filename = (file.filename or "").lower()
    if file.content_type != "image/png" or not filename.endswith(".png"):
        raise HTTPException(status_code=400, detail="Only PNG files (.png) are allowed for currency symbol logos.")

    content = await file.read()
    if len(content) > 500 * 1024:
        raise HTTPException(status_code=400, detail="PNG logo must be 500 KB or smaller.")
    if not content.startswith(b"\x89PNG\r\n\x1a\n"):
        raise HTTPException(status_code=400, detail="Invalid PNG file signature.")

    safe_code = re.sub(r"[^A-Za-z0-9_-]", "", db_currency.currency_name or str(currency_id)).upper() or str(currency_id)
    upload_dir = os.path.join("uploads", "currency_symbols")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f"{safe_code}.png")
    with open(file_path, "wb") as f:
        f.write(content)

    db_currency.symbol_logo = f"/uploads/currency_symbols/{safe_code}.png"
    db.commit()
    db.refresh(db_currency)
    return db_currency


@router.delete("/api/currencies/{currency_id}/symbol-logo", response_model=schemas.CurrencyResponse)
def delete_currency_symbol_logo(
    currency_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    import os
    db_currency = db.query(CurrencyMaster).filter(CurrencyMaster.id == currency_id).first()
    if not db_currency:
        raise HTTPException(status_code=404, detail="Currency not found")
    check_doc_permission(db, current_user, "Currency", "write", record=db_currency)

    if db_currency.symbol_logo:
        local_path = db_currency.symbol_logo.lstrip("/")
        if os.path.exists(local_path):
            try:
                os.remove(local_path)
            except OSError:
                pass
        db_currency.symbol_logo = None
        db.commit()
        db.refresh(db_currency)
    return db_currency



def _serialize_territory(db: Session, t: Territory, child_parent_ids: Optional[Set[int]] = None) -> dict:
    targets = db.query(TerritoryTarget).filter(TerritoryTarget.territory_id == t.id).all()
    tc_rows = (
        db.query(TerritoryCountry, CountryMaster)
        .join(CountryMaster, TerritoryCountry.country_id == CountryMaster.id)
        .filter(TerritoryCountry.territory_id == t.id)
        .order_by(CountryMaster.country_name)
        .all()
    )
    countries = [
        {
            "id": tc.id,
            "territory_id": tc.territory_id,
            "country_id": tc.country_id,
            "country_name": cm.country_name,
            "country_code": cm.code,
            "remarks": tc.remarks,
            "created_at": tc.created_at,
        }
        for tc, cm in tc_rows
    ]

    parent_name = t.parent_territory
    if t.parent_territory_id:
        p = db.query(Territory).filter(Territory.id == t.parent_territory_id).first()
        if p:
            parent_name = p.territory_name

    region_name = None
    if t.region_id:
        reg = db.query(Region).filter(Region.id == t.region_id).first()
        region_name = reg.region_name if reg else None

    country_name = None
    country_code = None
    if t.country_id:
        cm = db.query(CountryMaster).filter(CountryMaster.id == t.country_id).first()
        if cm:
            country_name = cm.country_name
            country_code = cm.code

    div_name = None
    div_level = None
    if t.administrative_division_id:
        div = (
            db.query(CountryAdministrativeDivision)
            .filter(CountryAdministrativeDivision.id == t.administrative_division_id)
            .first()
        )
        if div:
            div_name = div.official_name
            div_level = div.administrative_level

    if child_parent_ids is not None:
        is_leaf = t.id not in child_parent_ids
    else:
        is_leaf = db.query(Territory.id).filter(Territory.parent_territory_id == t.id).first() is None

    return {
        "id": t.id,
        "territory_name": t.territory_name,
        "territory_code": t.territory_code,
        "description": t.description,
        "territory_type": t.territory_type,
        "parent_territory": t.parent_territory,
        "parent_territory_id": t.parent_territory_id,
        "parent_territory_name": parent_name,
        "region_id": t.region_id,
        "region_name": region_name,
        "country_id": t.country_id,
        "country_name": country_name,
        "country_code": country_code,
        "administrative_division_id": t.administrative_division_id,
        "administrative_division_name": div_name,
        "administrative_level": div_level,
        "is_group": bool(t.is_group),
        "is_active": bool(t.is_active),
        "is_leaf": is_leaf,
        "effective_from": t.effective_from,
        "effective_to": t.effective_to,
        "territory_manager": t.territory_manager,
        "country": t.country,
        "country_ids": [c["country_id"] for c in countries],
        "countries": countries,
        "targets": targets,
        "custom_fields": t.custom_fields or {},
        "created_at": t.created_at,
        "updated_at": t.updated_at,
    }


def _validate_and_resolve_territory(
    db: Session,
    *,
    territory_id: Optional[int],
    territory_type: str,
    parent_territory_id: Optional[int],
    parent_territory_str: Optional[str],
    region_id: Optional[int],
    country_id: Optional[int],
    administrative_division_id: Optional[int],
    country_entries: Optional[List[schemas.TerritoryCountryInput]],
    country_str: Optional[str],
    effective_from: Optional[date],
    effective_to: Optional[date],
    validate_active_links: bool = True,
):
    from app.api.geography import _assert_no_cycle

    if effective_from is not None and effective_to is not None and effective_to < effective_from:
        raise HTTPException(status_code=400, detail="effective_to must be on or after effective_from.")

    # Resolve parent_territory_id from parent_territory string if only string provided
    resolved_parent_id = parent_territory_id
    resolved_parent_str = parent_territory_str.strip() if parent_territory_str and parent_territory_str.strip() else None
    if resolved_parent_id is None and resolved_parent_str:
        p_match = db.query(Territory).filter(Territory.territory_name == resolved_parent_str).first()
        if p_match:
            resolved_parent_id = p_match.id

    if resolved_parent_id is not None:
        _assert_no_cycle(db, Territory, "parent_territory_id", territory_id, resolved_parent_id, "Territory")
        parent_obj = db.query(Territory).filter(Territory.id == resolved_parent_id).first()
        if not parent_obj:
            raise HTTPException(status_code=404, detail=f"Parent Territory (id={resolved_parent_id}) not found.")
        if validate_active_links and not parent_obj.is_active:
            raise HTTPException(status_code=400, detail="Selected Parent Territory is inactive.")
        resolved_parent_str = parent_obj.territory_name

    # Validate country_entries uniqueness & existence
    entries = country_entries or []
    seen_cids: Set[int] = set()
    for item in entries:
        if item.country_id in seen_cids:
            raise HTTPException(status_code=400, detail=f"Duplicate country_id {item.country_id} in territory countries.")
        seen_cids.add(item.country_id)

    if seen_cids:
        valid_cids = {
            r[0]
            for r in db.query(CountryMaster.id).filter(CountryMaster.id.in_(seen_cids)).all()
        }
        missing_cids = sorted(seen_cids - valid_cids)
        if missing_cids:
            raise HTTPException(status_code=404, detail=f"CountryMaster IDs not found: {missing_cids}")

    resolved_country_str = country_str.strip() if country_str and country_str.strip() else None

    if territory_type == "Geographical Region":
        if region_id is None:
            raise HTTPException(status_code=400, detail="region_id is required for 'Geographical Region' Territory.")
        if country_id is not None or administrative_division_id is not None or len(entries) > 0:
            raise HTTPException(
                status_code=400,
                detail="country_id, administrative_division_id, and country_ids are not allowed for 'Geographical Region'.",
            )
        reg = db.query(Region).filter(Region.id == region_id).first()
        if not reg:
            raise HTTPException(status_code=404, detail=f"Region (id={region_id}) not found.")
        if validate_active_links and not reg.is_active:
            raise HTTPException(status_code=400, detail="Selected Region is inactive.")
        resolved_country_str = reg.region_name

    elif territory_type == "Country":
        if country_id is None:
            raise HTTPException(status_code=400, detail="country_id is required for 'Country' Territory.")
        if region_id is not None or administrative_division_id is not None or len(entries) > 0:
            raise HTTPException(
                status_code=400,
                detail="region_id, administrative_division_id, and country_ids are not allowed for 'Country'.",
            )
        cm = db.query(CountryMaster).filter(CountryMaster.id == country_id).first()
        if not cm:
            raise HTTPException(status_code=404, detail=f"CountryMaster (id={country_id}) not found.")
        resolved_country_str = cm.country_name

    elif territory_type == "Administrative Area":
        if country_id is None or administrative_division_id is None:
            raise HTTPException(
                status_code=400,
                detail="country_id and administrative_division_id are required for 'Administrative Area' Territory.",
            )
        if region_id is not None or len(entries) > 0:
            raise HTTPException(
                status_code=400,
                detail="region_id and country_ids are not allowed for 'Administrative Area'.",
            )
        cm = db.query(CountryMaster).filter(CountryMaster.id == country_id).first()
        if not cm:
            raise HTTPException(status_code=404, detail=f"CountryMaster (id={country_id}) not found.")
        div = (
            db.query(CountryAdministrativeDivision)
            .filter(CountryAdministrativeDivision.id == administrative_division_id)
            .first()
        )
        if not div:
            raise HTTPException(status_code=404, detail=f"Administrative Division (id={administrative_division_id}) not found.")
        if div.country_id != country_id:
            raise HTTPException(
                status_code=400,
                detail="Selected Administrative Division does not belong to the selected Country.",
            )
        if validate_active_links and not div.is_active:
            raise HTTPException(status_code=400, detail="Selected Administrative Division is inactive.")
        resolved_country_str = cm.country_name

    elif territory_type == "Multiple Countries":
        if len(entries) < 2:
            raise HTTPException(
                status_code=400,
                detail="'Multiple Countries' Territory requires at least two unique countries.",
            )
        if region_id is not None or country_id is not None or administrative_division_id is not None:
            raise HTTPException(
                status_code=400,
                detail="region_id, country_id, and administrative_division_id are not allowed for 'Multiple Countries'.",
            )
        resolved_country_str = "Multiple Countries"

    elif territory_type == "Custom Territory":
        if region_id is not None:
            reg = db.query(Region).filter(Region.id == region_id).first()
            if not reg:
                raise HTTPException(status_code=404, detail=f"Region (id={region_id}) not found.")
            if validate_active_links and not reg.is_active:
                raise HTTPException(status_code=400, detail="Selected Region is inactive.")
        if country_id is not None:
            cm = db.query(CountryMaster).filter(CountryMaster.id == country_id).first()
            if not cm:
                raise HTTPException(status_code=404, detail=f"CountryMaster (id={country_id}) not found.")
            if not resolved_country_str:
                resolved_country_str = cm.country_name
        if administrative_division_id is not None:
            if country_id is None:
                raise HTTPException(
                    status_code=400,
                    detail="country_id is required when administrative_division_id is provided.",
                )
            div = (
                db.query(CountryAdministrativeDivision)
                .filter(CountryAdministrativeDivision.id == administrative_division_id)
                .first()
            )
            if not div:
                raise HTTPException(status_code=404, detail=f"Administrative Division (id={administrative_division_id}) not found.")
            if div.country_id != country_id:
                raise HTTPException(
                    status_code=400,
                    detail="Selected Administrative Division does not belong to the selected Country.",
                )
            if validate_active_links and not div.is_active:
                raise HTTPException(status_code=400, detail="Selected Administrative Division is inactive.")
        if not resolved_country_str:
            resolved_country_str = "Global"

    return {
        "parent_territory_id": resolved_parent_id,
        "parent_territory": resolved_parent_str,
        "country": resolved_country_str or "Global",
        "entries": entries,
    }


@router.get("/api/territories", response_model=list[schemas.TerritoryResponse])
def get_territories(
    is_active: Optional[bool] = Query(None),
    territory_type: Optional[str] = Query(None),
    country_id: Optional[int] = Query(None),
    region_id: Optional[int] = Query(None),
    parent_territory_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    exclude_id: Optional[int] = Query(None),
    for_transaction: bool = Query(False),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Territory", "read")
    query = db.query(Territory)
    query = filter_query_by_owner(db, current_user, "Territory", query, Territory)

    if for_transaction:
        today = date.today()
        query = query.filter(
            Territory.is_active == True,
            or_(Territory.effective_from == None, Territory.effective_from <= today),
            or_(Territory.effective_to == None, Territory.effective_to >= today),
        )
    elif is_active is not None:
        query = query.filter(Territory.is_active == is_active)

    if territory_type:
        query = query.filter(Territory.territory_type == territory_type)
    if country_id is not None:
        query = query.filter(Territory.country_id == country_id)
    if region_id is not None:
        query = query.filter(Territory.region_id == region_id)
    if parent_territory_id is not None:
        query = query.filter(Territory.parent_territory_id == parent_territory_id)
    if exclude_id is not None:
        query = query.filter(Territory.id != exclude_id)
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Territory.territory_name.ilike(term),
                Territory.territory_code.ilike(term),
                Territory.country.ilike(term),
            )
        )

    territories = query.order_by(Territory.territory_name).all()
    child_parent_ids = {
        r[0]
        for r in db.query(Territory.parent_territory_id)
        .filter(Territory.parent_territory_id.isnot(None))
        .distinct()
        .all()
    }
    return [_serialize_territory(db, t, child_parent_ids=child_parent_ids) for t in territories]


@router.get("/api/territories/parents")
def get_territory_parents(
    exclude_id: Optional[int] = Query(None),
    is_active: Optional[bool] = Query(True),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Territory", "read")
    query = db.query(Territory)
    query = filter_query_by_owner(db, current_user, "Territory", query, Territory)
    if is_active is not None:
        query = query.filter(Territory.is_active == is_active)
    if exclude_id is not None:
        query = query.filter(Territory.id != exclude_id)
    rows = query.order_by(Territory.territory_name).all()
    return [
        {
            "id": r.id,
            "territory_name": r.territory_name,
            "territory_code": r.territory_code,
            "territory_type": r.territory_type,
            "parent_territory_id": r.parent_territory_id,
            "is_group": bool(r.is_group),
            "is_active": bool(r.is_active),
        }
        for r in rows
    ]


@router.get("/api/territories/{territory_id}", response_model=schemas.TerritoryResponse)
def get_territory(territory_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    t = db.query(Territory).filter(Territory.id == territory_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Territory not found")
    check_doc_permission(db, current_user, "Territory", "read", record=t)
    return _serialize_territory(db, t)


@router.post("/api/territories", response_model=schemas.TerritoryResponse)
def create_territory(
    data: schemas.TerritoryCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "Territory", "create")
        t_name = (data.territory_name or "").strip()
        if not t_name:
            raise HTTPException(status_code=400, detail="territory_name is required")

        if db.query(Territory).filter(Territory.territory_name == t_name).first():
            raise HTTPException(status_code=400, detail="Territory already exists")

        t_code = data.territory_code.strip() if data.territory_code and data.territory_code.strip() else None
        if t_code and db.query(Territory).filter(Territory.territory_code == t_code).first():
            raise HTTPException(status_code=400, detail=f"Territory code '{t_code}' already exists")

        country_entries = data.countries
        if country_entries is None and data.country_ids is not None:
            country_entries = [schemas.TerritoryCountryInput(country_id=cid) for cid in data.country_ids]

        resolved = _validate_and_resolve_territory(
            db,
            territory_id=None,
            territory_type=data.territory_type,
            parent_territory_id=data.parent_territory_id,
            parent_territory_str=data.parent_territory,
            region_id=data.region_id,
            country_id=data.country_id,
            administrative_division_id=data.administrative_division_id,
            country_entries=country_entries,
            country_str=data.country,
            effective_from=data.effective_from,
            effective_to=data.effective_to,
            validate_active_links=True,
        )

        new_territory = Territory(
            territory_name=t_name,
            territory_code=t_code,
            description=data.description,
            territory_type=data.territory_type,
            parent_territory=resolved["parent_territory"],
            parent_territory_id=resolved["parent_territory_id"],
            region_id=data.region_id,
            country_id=data.country_id,
            administrative_division_id=data.administrative_division_id,
            is_group=bool(data.is_group),
            is_active=True if data.is_active is None else data.is_active,
            effective_from=data.effective_from,
            effective_to=data.effective_to,
            territory_manager=data.territory_manager,
            country=resolved["country"],
            custom_fields=data.custom_fields or {},
        )
        db.add(new_territory)
        db.flush()

        for entry in resolved["entries"]:
            db.add(
                TerritoryCountry(
                    territory_id=new_territory.id,
                    country_id=entry.country_id,
                    remarks=entry.remarks,
                )
            )

        for target in (data.targets or []):
            db.add(
                TerritoryTarget(
                    territory_id=new_territory.id,
                    item_group=target.item_group,
                    fiscal_year=target.fiscal_year,
                    target_qty=target.target_qty,
                    target_amount=target.target_amount,
                    target_distribution=target.target_distribution,
                )
            )

        db.commit()
        db.refresh(new_territory)
        return _serialize_territory(db, new_territory)
    except HTTPException as he:
        db.rollback()
        raise he
    except Exception as e:
        import traceback
        traceback.print_exc()
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/api/territories/{territory_id}", response_model=schemas.TerritoryResponse)
def update_territory(
    territory_id: int,
    data: schemas.TerritoryUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    t = db.query(Territory).filter(Territory.id == territory_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Territory not found")
    check_doc_permission(db, current_user, "Territory", "write", record=t)

    fields_set = data.model_fields_set

    if "territory_name" in fields_set:
        if not data.territory_name or not data.territory_name.strip():
            raise HTTPException(status_code=400, detail="territory_name cannot be empty")
        t_name = data.territory_name.strip()
        if db.query(Territory).filter(Territory.territory_name == t_name, Territory.id != territory_id).first():
            raise HTTPException(status_code=400, detail="Territory name already exists")
        t.territory_name = t_name

    if "territory_code" in fields_set:
        t_code = data.territory_code.strip() if data.territory_code and data.territory_code.strip() else None
        if t_code and db.query(Territory).filter(Territory.territory_code == t_code, Territory.id != territory_id).first():
            raise HTTPException(status_code=400, detail=f"Territory code '{t_code}' already exists")
        t.territory_code = t_code

    new_type = data.territory_type if "territory_type" in fields_set and data.territory_type is not None else t.territory_type
    type_changed = new_type != t.territory_type

    # Determine next values, clearing incompatible fields automatically on type change unless explicitly provided
    new_region_id = data.region_id if "region_id" in fields_set else (None if type_changed and new_type not in ("Geographical Region", "Custom Territory") else t.region_id)
    new_country_id = data.country_id if "country_id" in fields_set else (None if type_changed and new_type not in ("Country", "Administrative Area", "Custom Territory") else t.country_id)
    new_div_id = data.administrative_division_id if "administrative_division_id" in fields_set else (None if type_changed and new_type not in ("Administrative Area", "Custom Territory") else t.administrative_division_id)

    if "countries" in fields_set:
        next_entries = data.countries or []
    elif "country_ids" in fields_set:
        next_entries = [schemas.TerritoryCountryInput(country_id=cid) for cid in (data.country_ids or [])]
    elif type_changed and new_type not in ("Multiple Countries", "Custom Territory"):
        next_entries = []
    else:
        existing_tc = db.query(TerritoryCountry).filter(TerritoryCountry.territory_id == territory_id).all()
        next_entries = [schemas.TerritoryCountryInput(country_id=tc.country_id, remarks=tc.remarks) for tc in existing_tc]

    new_parent_id = data.parent_territory_id if "parent_territory_id" in fields_set else t.parent_territory_id
    new_parent_str = data.parent_territory if "parent_territory" in fields_set else (None if "parent_territory_id" in fields_set else t.parent_territory)
    new_eff_from = data.effective_from if "effective_from" in fields_set else t.effective_from
    new_eff_to = data.effective_to if "effective_to" in fields_set else t.effective_to
    new_country_str = data.country if "country" in fields_set else (None if type_changed or "country_id" in fields_set or "region_id" in fields_set else t.country)

    resolved = _validate_and_resolve_territory(
        db,
        territory_id=territory_id,
        territory_type=new_type,
        parent_territory_id=new_parent_id,
        parent_territory_str=new_parent_str,
        region_id=new_region_id,
        country_id=new_country_id,
        administrative_division_id=new_div_id,
        country_entries=next_entries,
        country_str=new_country_str,
        effective_from=new_eff_from,
        effective_to=new_eff_to,
        validate_active_links=(
            type_changed
            or "region_id" in fields_set
            or "administrative_division_id" in fields_set
            or "parent_territory_id" in fields_set
        ),
    )

    t.territory_type = new_type
    t.region_id = new_region_id
    t.country_id = new_country_id
    t.administrative_division_id = new_div_id
    t.parent_territory_id = resolved["parent_territory_id"]
    t.parent_territory = resolved["parent_territory"]
    t.country = resolved["country"]
    t.effective_from = new_eff_from
    t.effective_to = new_eff_to

    if "description" in fields_set:
        t.description = data.description
    if "is_group" in fields_set and data.is_group is not None:
        t.is_group = data.is_group
    if "is_active" in fields_set and data.is_active is not None:
        t.is_active = data.is_active
    if "territory_manager" in fields_set:
        t.territory_manager = data.territory_manager
    if "custom_fields" in fields_set and data.custom_fields is not None:
        t.custom_fields = data.custom_fields
        flag_modified(t, "custom_fields")

    if "countries" in fields_set or "country_ids" in fields_set or type_changed:
        db.query(TerritoryCountry).filter(TerritoryCountry.territory_id == territory_id).delete()
        for entry in resolved["entries"]:
            db.add(
                TerritoryCountry(
                    territory_id=territory_id,
                    country_id=entry.country_id,
                    remarks=entry.remarks,
                )
            )

    if "targets" in fields_set and data.targets is not None:
        db.query(TerritoryTarget).filter(TerritoryTarget.territory_id == territory_id).delete()
        for target in data.targets:
            db.add(TerritoryTarget(territory_id=territory_id, **target.model_dump()))

    db.commit()
    db.refresh(t)
    return _serialize_territory(db, t)


@router.delete("/api/territories/{territory_id}")
def delete_territory(
    territory_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    t = db.query(Territory).filter(Territory.id == territory_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Territory not found")
    check_doc_permission(db, current_user, "Territory", "delete", record=t)

    blockers = []
    if db.query(Territory.id).filter(
        or_(
            Territory.parent_territory_id == territory_id,
            Territory.parent_territory == t.territory_name,
        ),
        Territory.id != territory_id,
    ).first():
        blockers.append("child territories")

    if db.query(Supplier.id).filter(Supplier.territory_id == territory_id).first():
        blockers.append("suppliers")

    if db.query(TerritoryTarget.id).filter(TerritoryTarget.territory_id == territory_id).first():
        blockers.append("territory targets")

    for label, model_cls in (
        ("leads", Lead),
        ("customers", Customer),
        ("opportunities", Opportunity),
        ("quotations", Quotation),
        ("sales orders", SalesOrder),
        ("sales invoices", SalesInvoice),
        ("delivery notes", DeliveryNote),
    ):
        if hasattr(model_cls, "territory"):
            if db.query(model_cls.id).filter(getattr(model_cls, "territory") == t.territory_name).first():
                blockers.append(label)

    if blockers:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Cannot delete Territory '{t.territory_name}' because it is referenced by: "
                f"{', '.join(blockers)}. Deactivate it by setting is_active=false instead."
            ),
        )

    db.delete(t)
    db.commit()
    return {"message": f"Territory '{t.territory_name}' deleted successfully"}



@router.get("/api/market-segments", response_model=list[str])
async def get_market_segments(
    is_active: bool = True,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "MarketSegment", "read")
    # Permission verified above
    segments = db.query(MarketSegment).filter(
        MarketSegment.is_active == is_active
    ).order_by(MarketSegment.sort_order).all()
    return [s.name for s in segments]



@router.get("/api/market-segments/details", response_model=list[schemas.MarketSegmentResponse])
async def get_market_segments_details(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "MarketSegment", "read")
    # Permission verified above
    query = db.query(MarketSegment)
    if is_active is not None:
        query = query.filter(MarketSegment.is_active == is_active)
    return query.order_by(MarketSegment.sort_order).all()



@router.post("/api/market-segments", response_model=schemas.MarketSegmentResponse)
async def create_market_segment(
    segment_data: schemas.MarketSegmentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "MarketSegment", "create")
    # Permission verified above
    existing = db.query(MarketSegment).filter(MarketSegment.name == segment_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Market segment '{segment_data.name}' already exists")
    
    max_sort = db.query(func.max(MarketSegment.sort_order)).scalar() or -1
    
    new_segment = MarketSegment(
        name=segment_data.name,
        project=segment_data.project,
        is_active=segment_data.is_active,
        sort_order=max_sort + 1
    )
    db.add(new_segment)
    db.commit()
    
    return new_segment  # Make sure your response model includes created_at



@router.put("/api/market-segments/{segment_id}", response_model=schemas.MarketSegmentResponse)
async def update_market_segment(
    segment_id: int,
    segment_data: schemas.MarketSegmentUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "MarketSegment", "write")
    # Permission verified above
    segment = db.query(MarketSegment).filter(MarketSegment.id == segment_id).first()
    if not segment:
        raise HTTPException(status_code=404, detail="Market segment not found")
    
    if segment_data.name is not None:
        # Check if new name already exists
        existing = db.query(MarketSegment).filter(
            MarketSegment.name == segment_data.name,
            MarketSegment.id != segment_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"Market segment '{segment_data.name}' already exists")
        segment.name = segment_data.name
    
    if segment_data.project is not None:
        segment.project = segment_data.project
    if segment_data.is_active is not None:
        segment.is_active = segment_data.is_active
    if segment_data.sort_order is not None:
        segment.sort_order = segment_data.sort_order
    
    db.commit()
    db.refresh(segment)
    return segment



@router.delete("/api/market-segments/{segment_id}")
async def delete_market_segment(
    segment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "MarketSegment", "delete")
    # Permission verified above
    segment = db.query(MarketSegment).filter(MarketSegment.id == segment_id).first()
    if not segment:
        raise HTTPException(status_code=404, detail="Market segment not found")
    
    # Hard delete - permanently remove from database
    db.delete(segment)
    db.commit()
    return {"success": True, "detail": "Market segment deleted successfully"}



def _doctype_match_filter(column, doctype: str):
    clean = doctype.lower().replace(" ", "").replace("_", "")
    normalized = func.lower(func.replace(func.replace(column, " ", ""), "_", ""))
    candidates = {clean}
    if clean.endswith("ies") and len(clean) > 3:
        candidates.add(clean[:-3] + "y")
    elif clean.endswith("s") and len(clean) > 3:
        candidates.add(clean[:-1])
    elif clean:
        candidates.add(f"{clean}s")
    if clean in ("address", "addresses"):
        candidates.update({"address", "addresses"})
    if clean in ("item", "itemmaster", "items"):
        candidates.update({"item", "itemmaster", "items"})
    return normalized.in_(list(candidates))


@router.get("/api/custom-fields/{doctype}")
def get_custom_fields(doctype: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    query = apply_company_filter(
        db.query(CustomField).filter(_doctype_match_filter(CustomField.doctype, doctype)),
        CustomField,
        company_ctx["company_id"]
    )
    fields = query.order_by(CustomField.idx.asc(), CustomField.id.asc()).all()
    return fields



@router.post("/api/custom-fields")
def create_custom_field(field: CustomFieldCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]

    # 1. If this is a form layout record, validate JSON structure
    if field.doctype.endswith("_form_layout") or field.fieldname.endswith("_form_layout"):
        if field.options:
            import json
            try:
                parsed = json.loads(field.options)
                if not isinstance(parsed, list):
                    raise HTTPException(400, "Form layout options must be a JSON array of sections.")
                for sec in parsed:
                    if not isinstance(sec, dict):
                        raise HTTPException(400, "Each section in form layout must be a JSON object.")
            except HTTPException:
                raise
            except Exception as e:
                raise HTTPException(400, f"Malformed layout JSON in options: {str(e)}")
    else:
        # 2. Prevent duplicate fieldname within the same DocType for the active company
        existing = apply_company_filter(
            db.query(CustomField).filter(
                CustomField.doctype == field.doctype,
                CustomField.fieldname == field.fieldname
            ),
            CustomField,
            company_id
        ).first()
        if existing:
            raise HTTPException(400, f"Custom field '{field.fieldname}' already exists for DocType '{field.doctype}'.")

    field_payload = field.model_dump(exclude={'company_id'})
    field_payload['company_id'] = company_id
    new_field = CustomField(**field_payload)
    db.add(new_field)
    
    # Log this activity
    log = ActivityLog(
        entity_type="DocType", entity_id=field.doctype, 
        action="Field Added", description=f"Added custom field '{field.label}' in section '{field.section}'",
        user_email=current_user.get("email", "System")
    )
    db.add(log)
    db.commit()
    db.refresh(new_field)
    
    try:
        clean_dt = normalize_doctype_name(field.doctype)
        metadata_cache.invalidate_tenant(tenant_key, clean_dt)
    except Exception:
        pass
    
    return {
        "id": new_field.id,
        "doctype": new_field.doctype,
        "section": new_field.section,
        "label": new_field.label,
        "fieldname": new_field.fieldname,
        "fieldtype": new_field.fieldtype,
        "options": new_field.options,
        "idx": new_field.idx
    }



@router.put("/api/custom-fields/{field_id}")
def update_custom_field(field_id: int, field_data: CustomFieldUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]

    existing_field = apply_company_filter(
        db.query(CustomField).filter(CustomField.id == field_id),
        CustomField,
        company_id
    ).first()
    if not existing_field:
        raise HTTPException(status_code=404, detail="Custom field not found")

    target_doctype = field_data.doctype or existing_field.doctype
    target_fieldname = field_data.fieldname or existing_field.fieldname

    # If this is a form layout record, validate JSON structure
    if target_doctype.endswith("_form_layout") or target_fieldname.endswith("_form_layout"):
        if field_data.options is not None:
            import json
            try:
                parsed = json.loads(field_data.options)
                if not isinstance(parsed, list):
                    raise HTTPException(400, "Form layout options must be a JSON array of sections.")
                for sec in parsed:
                    if not isinstance(sec, dict):
                        raise HTTPException(400, "Each section in form layout must be a JSON object.")
            except HTTPException:
                raise
            except Exception as e:
                raise HTTPException(400, f"Malformed layout JSON in options: {str(e)}")
    else:
        # Check if changing fieldname to an already existing fieldname in the same company
        if field_data.fieldname and field_data.fieldname != existing_field.fieldname:
            dup = apply_company_filter(
                db.query(CustomField).filter(
                    CustomField.doctype == target_doctype,
                    CustomField.fieldname == field_data.fieldname,
                    CustomField.id != field_id
                ),
                CustomField,
                company_id
            ).first()
            if dup:
                raise HTTPException(400, f"Custom field '{field_data.fieldname}' already exists for DocType '{target_doctype}'.")
    
    for key, value in field_data.model_dump(exclude_unset=True, exclude={'company_id'}).items():
        if hasattr(existing_field, key) and value is not None:
            setattr(existing_field, key, value)
        
    db.commit()
    db.refresh(existing_field)
    
    try:
        clean_dt = normalize_doctype_name(target_doctype)
        metadata_cache.invalidate_tenant(tenant_key, clean_dt)
    except Exception:
        pass
    
    return {
        "id": existing_field.id,
        "doctype": existing_field.doctype,
        "section": existing_field.section,
        "label": existing_field.label,
        "fieldname": existing_field.fieldname,
        "fieldtype": existing_field.fieldtype,
        "options": existing_field.options,
        "idx": existing_field.idx
    }



@router.delete("/api/custom-fields/{field_id}")
def delete_custom_field(field_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]

    field = apply_company_filter(
        db.query(CustomField).filter(CustomField.id == field_id),
        CustomField,
        company_id
    ).first()
    if not field:
        raise HTTPException(status_code=404, detail="Custom field not found")
    field_doctype = field.doctype
    db.delete(field)
    db.commit()
    try:
        clean_dt = normalize_doctype_name(field_doctype)
        metadata_cache.invalidate_tenant(tenant_key, clean_dt)
    except Exception:
        pass
    return {"status": "success", "detail": f"Custom field '{field.fieldname}' deleted successfully."}





# ── ERPNext / Frappe Style Form Layout APIs ──────────────────────────────────
@router.get("/api/form-layouts/{doctype}")
def get_form_layout(doctype: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    fl = apply_company_filter(
        db.query(FormLayout).filter(_doctype_match_filter(FormLayout.doctype, doctype)),
        FormLayout,
        company_ctx["company_id"]
    ).first()
    return fl.layout_json if fl else None

@router.post("/api/form-layouts")
def save_form_layout(data: FormLayoutCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]

    fl_json = data.layout_json
    if isinstance(fl_json, str):
        try:
            fl_json = json.loads(fl_json)
        except Exception:
            pass

    matching_fls = apply_company_filter(
        db.query(FormLayout).filter(_doctype_match_filter(FormLayout.doctype, data.doctype)),
        FormLayout,
        company_id
    ).all()
    if matching_fls:
        fl = matching_fls[0]
        fl.doctype = data.doctype
        fl.company_id = company_id
        fl.layout_json = fl_json
        for extra in matching_fls[1:]:
            db.delete(extra)
        db.commit()
        db.refresh(fl)
    else:
        new_fl = FormLayout(doctype=data.doctype, layout_json=fl_json, company_id=company_id)
        db.add(new_fl)
        db.commit()
        db.refresh(new_fl)
        fl = new_fl

    try:
        clean_target = data.doctype.strip().lower().replace(" ", "").replace("_", "")
        legacy_cfs = [
            cf for cf in apply_company_filter(db.query(CustomField), CustomField, company_id).all()
            if (cf.doctype or "").strip().lower().replace(" ", "").replace("_", "") == f"{clean_target}formlayout"
            or (cf.doctype or "").strip().lower().startswith(f"{clean_target}_form_layout")
        ]
        for lcf in legacy_cfs:
            db.delete(lcf)
        if legacy_cfs:
            db.commit()
    except Exception:
        pass

    try:
        clean_dt = normalize_doctype_name(data.doctype)
        metadata_cache.invalidate_tenant(tenant_key, clean_dt)
    except Exception:
        pass

    return fl

@router.delete("/api/form-layouts/{doctype}")
def reset_form_layout(doctype: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]

    records = apply_company_filter(
        db.query(FormLayout).filter(_doctype_match_filter(FormLayout.doctype, doctype)),
        FormLayout,
        company_id
    ).all()
    if records:
        for fl in records:
            db.delete(fl)
        db.commit()
    try:
        clean_target = doctype.strip().lower().replace(" ", "").replace("_", "")
        legacy_cfs = [
            cf for cf in apply_company_filter(db.query(CustomField), CustomField, company_id).all()
            if (cf.doctype or "").strip().lower().replace(" ", "").replace("_", "") == f"{clean_target}formlayout"
            or (cf.doctype or "").strip().lower().startswith(f"{clean_target}_form_layout")
        ]
        for lcf in legacy_cfs:
            db.delete(lcf)
        if legacy_cfs:
            db.commit()
    except Exception:
        pass
    try:
        clean_dt = normalize_doctype_name(doctype)
        metadata_cache.invalidate_tenant(tenant_key, clean_dt)
    except Exception:
        pass
    return {"status": "success"}




@router.post("/api/industries", response_model=schemas.IndustryResponse)
def create_industry(industry: schemas.IndustryCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Industry", "create")
    # Permission verified above
    
    db_industry = db.query(models.Industry).filter(models.Industry.industry_name == industry.industry_name).first()
    if db_industry:
        raise HTTPException(status_code=400, detail="Industry name already exists")
    
    new_ind = models.Industry(industry_name=industry.industry_name)
    db.add(new_ind)
    db.commit()
    # db.refresh(new_ind)  ← DELETE or COMMENT this line
    
    return new_ind



@router.get("/api/industries", response_model=List[schemas.IndustryResponse])
def get_industries(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Industry", "read")
    # Permission verified above
    return db.query(models.Industry).all()



@router.get("/api/industries/{industry_id}", response_model=schemas.IndustryResponse)
def get_industry(industry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Industry", "read")
    # Permission verified above
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    return db_industry



@router.put("/api/industries/{industry_id}", response_model=schemas.IndustryResponse)
def update_industry(industry_id: int, updated_industry: schemas.IndustryCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Industry", "write")
    # Permission verified above
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    
    db_industry.industry_name = updated_industry.industry_name
    db.commit()
    db.refresh(db_industry)
    return db_industry



@router.delete("/api/industries/{industry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_industry(industry_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Industry", "delete")
    # Permission verified above
    db_industry = db.query(models.Industry).filter(models.Industry.id == industry_id).first()
    
    if not db_industry:
        raise HTTPException(status_code=404, detail="Industry not found")
    
    db.delete(db_industry)
    db.commit()
    return None



@router.post("/api/campaigns", response_model=schemas.CampaignResponse, status_code=status.HTTP_201_CREATED)
def create_campaign(
    campaign: schemas.CampaignCreate, 
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    check_doc_permission(db, current_user, "Campaign", "create")
    # Permission verified above
    
    db_campaign = db.query(models.Campaign).filter(models.Campaign.campaign_name == campaign.campaign_name).first()
    if db_campaign:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Campaign name already exists")
    
    new_campaign = models.Campaign(**campaign.dict())
    db.add(new_campaign)
    db.commit()
    return new_campaign



@router.get("/api/campaigns", response_model=List[schemas.CampaignResponse])
def get_all_campaigns(
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    check_doc_permission(db, current_user, "Campaign", "read")
    # Permission verified above
    
    return db.query(models.Campaign).all()



@router.get("/api/campaigns/{id}", response_model=schemas.CampaignResponse)
def get_campaign(
    id: int, 
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    check_doc_permission(db, current_user, "Campaign", "read")
    # Permission verified above
    
    campaign = db.query(models.Campaign).filter(models.Campaign.id == id).first()
    if not campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    return campaign



@router.put("/api/campaigns/{id}", response_model=schemas.CampaignResponse)
def update_campaign(
    id: int, 
    campaign_update: schemas.CampaignCreate, 
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    check_doc_permission(db, current_user, "Campaign", "write")
    # Permission verified above
    
    db_campaign = db.query(models.Campaign).filter(models.Campaign.id == id).first()
    if not db_campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    
    db_campaign.campaign_name = campaign_update.campaign_name
    db_campaign.description = campaign_update.description
    db_campaign.status = campaign_update.status
    if hasattr(campaign_update, "custom_fields") and campaign_update.custom_fields is not None:
        from sqlalchemy.orm.attributes import flag_modified
        db_campaign.custom_fields = campaign_update.custom_fields
        flag_modified(db_campaign, "custom_fields")
    
    db.commit()
    db.refresh(db_campaign)
    return db_campaign



@router.delete("/api/campaigns/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_campaign(
    id: int, 
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(get_current_user)  # ✅ ADD THIS
):
    # ✅ ADD PERMISSION CHECK
    check_doc_permission(db, current_user, "Campaign", "delete")
    # Permission verified above
    
    db_campaign = db.query(models.Campaign).filter(models.Campaign.id == id).first()
    if not db_campaign:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    
    db.delete(db_campaign)
    db.commit()
    return None



@router.get("/api/states", response_model=List[schemas.StateResponse])
async def get_states_by_country(country: str, db: Session = Depends(get_db)):

    db_country = db.query(models.CountryMaster).filter(
        models.CountryMaster.country_name.ilike(country)
    ).first()
    
    if not db_country:
        return [] 
    states = db.query(models.State).filter(
        models.State.country_id == db_country.id
    ).order_by(models.State.state_name).all()
    
    return states



@router.post("/api/states", response_model=schemas.StateResponse)
async def create_state(state: schemas.StateCreate, db: Session = Depends(get_db)):
    db_country = db.query(models.CountryMaster).filter(
        models.CountryMaster.id == state.country_id
    ).first()
    
    if not db_country:
        raise HTTPException(status_code=404, detail="Country not found")

    cleaned_name = (state.state_name or "").strip()
    if not cleaned_name:
        raise HTTPException(status_code=400, detail="State name is required")

    existing_state = db.query(models.State).filter(
        models.State.country_id == state.country_id,
        func.trim(func.lower(models.State.state_name)) == cleaned_name.lower()
    ).first()

    if existing_state:
        raise HTTPException(
            status_code=400,
            detail="This state already exists for the selected country."
        )
        
    new_state = models.State(
        state_name=cleaned_name,
        country_id=state.country_id
    )
    db.add(new_state)
    db.commit()
    return new_state



@router.get("/api/states/{state_id}", response_model=schemas.StateResponse)
async def get_state_by_id(state_id: str, db: Session = Depends(get_db)):
    state = db.query(models.State).filter(models.State.id == state_id).first()
    
    if not state:
        raise HTTPException(status_code=404, detail="State not found")
        
    return state



@router.delete("/api/states/{state_id}")
async def delete_state(state_id: str, db: Session = Depends(get_db)):
    state = db.query(models.State).filter(models.State.id == state_id).first()
    
    if not state:
        raise HTTPException(status_code=404, detail="State not found")
        
    db.delete(state)
    db.commit()
    return {"message": "State deleted successfully"}



@router.put("/api/states/{state_id}", response_model=schemas.StateResponse)
async def update_state(
    state_id: int, 
    updated_state: schemas.StateCreate, 
    db: Session = Depends(get_db)
):
    db_state = db.query(models.State).filter(models.State.id == state_id).first()
    
    if not db_state:
        raise HTTPException(status_code=404, detail="State not found")
    
    db_country = db.query(models.CountryMaster).filter(
        models.CountryMaster.id == updated_state.country_id
    ).first()
    
    if not db_country:
        raise HTTPException(status_code=404, detail="Country not found")

    cleaned_name = (updated_state.state_name or "").strip()
    if not cleaned_name:
        raise HTTPException(status_code=400, detail="State name is required")

    existing_state = db.query(models.State).filter(
        models.State.country_id == updated_state.country_id,
        func.trim(func.lower(models.State.state_name)) == cleaned_name.lower(),
        models.State.id != state_id
    ).first()

    if existing_state:
        raise HTTPException(
            status_code=400,
            detail="This state already exists for the selected country."
        )

    db_state.state_name = cleaned_name
    db_state.country_id = updated_state.country_id
    
    db.commit()
    db.refresh(db_state)
    
    return db_state

# ==================== PRICE LIST ENDPOINTS ====================
from app.models import PriceList
from app.schemas import PriceListCreate, PriceListUpdate, PriceListResponse

@router.get("/api/price-lists", response_model=List[PriceListResponse])
def get_price_lists(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PriceList", "read")
    query = db.query(PriceList)
    query = filter_query_by_owner(db, current_user, "PriceList", query, PriceList)
    return query.order_by(PriceList.price_list_name).all()

@router.get("/api/price-lists/{price_list_id}", response_model=PriceListResponse)
def get_price_list(
    price_list_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    price_list = db.query(PriceList).filter(PriceList.id == price_list_id).first()
    if not price_list:
        raise HTTPException(status_code=404, detail="Price list not found")
    check_doc_permission(db, current_user, "PriceList", "read", record=price_list)
    return price_list

@router.post("/api/price-lists", response_model=PriceListResponse)
def create_price_list(
    price_list_data: PriceListCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PriceList", "create")
    
    # Trim and clean the name
    clean_name = price_list_data.price_list_name.strip()
    
    # Case-insensitive check (more thorough)
    from sqlalchemy import func
    existing = db.query(PriceList).filter(
        func.lower(PriceList.price_list_name) == func.lower(clean_name)
    ).first()
    
    if existing:
        raise HTTPException(
            400, 
            f"Price list '{clean_name}' already exists. Please use a unique name."
        )
    
    # Create the price list
    price_list_dict = price_list_data.model_dump()
    items_data = price_list_dict.pop('items', [])
    price_list_dict['price_list_name'] = clean_name
    price_list_dict['created_by'] = current_user.get("email")
    
    # Defensive: only pass columns that exist on the PriceList model
    model_columns = {c.name for c in PriceList.__table__.columns}
    filtered_price_list_dict = {k: v for k, v in price_list_dict.items() if k in model_columns}
    
    try:
        new_price_list = PriceList(**filtered_price_list_dict)
        db.add(new_price_list)
        db.commit()
        db.refresh(new_price_list)
        
        from app.models import PriceListItem
        if items_data:
            item_cols = {c.name for c in PriceListItem.__table__.columns}
            for item_data in items_data:
                item_data['price_list_id'] = new_price_list.id
                filt_item = {k: v for k, v in item_data.items() if k in item_cols}
                db.add(PriceListItem(**filt_item))
            db.commit()
            db.refresh(new_price_list)
        
        log_activity(
            db=db,
            entity_type="PriceList",
            entity_id=str(new_price_list.id),
            action="CREATE",
            description=f"created price list: {new_price_list.price_list_name}",
            user_email=current_user.get("email")
        )
        
        return new_price_list
        
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(400, f"Price list '{clean_name}' already exists (database constraint)")
    except Exception as e:
        db.rollback()
        raise HTTPException(500, f"Error saving price list: {str(e)}")

@router.put("/api/price-lists/{price_list_id}", response_model=PriceListResponse)
def update_price_list(
    price_list_id: int,
    price_list_data: PriceListUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    price_list = db.query(PriceList).filter(PriceList.id == price_list_id).first()
    if not price_list:
        raise HTTPException(status_code=404, detail="Price list not found")
    check_doc_permission(db, current_user, "PriceList", "write", record=price_list)
    
    update_data = price_list_data.model_dump(exclude_unset=True)
    items_data = update_data.pop('items', None)

    changes = []
    for key, value in update_data.items():
        old_val = getattr(price_list, key, None)
        if old_val != value:
            if key == "description" and not old_val and value:
                changes.append(f"Added description: '{value}'")
            elif key == "parent_price_list_id":
                old_pl = db.query(PriceList).filter(PriceList.id == old_val).first() if old_val else None
                new_pl = db.query(PriceList).filter(PriceList.id == value).first() if value else None
                old_name = old_pl.price_list_name if old_pl else (old_val or "")
                new_name = new_pl.price_list_name if new_pl else (value or "")
                changes.append(f"Parent Price List: '{old_name}' → '{new_name}'")
            else:
                changes.append(f"{key}: '{old_val or ''}' → '{value or ''}'")
        setattr(price_list, key, value)
    if items_data is not None and len(items_data) > 0:
        changes.append(f"Updated items ({len(items_data)} row(s))")
    if changes:
        from app.api.activity_log import log_doc_activity
        user_label = current_user.get("email") or current_user.get("sub") or "User"
        log_doc_activity(
            db=db,
            doctype="Price List",
            doc_id=str(price_list_id),
            action="Updated",
            details="; ".join(changes),
            created_by=user_label,
        )
    if "custom_fields" in update_data:
        from sqlalchemy.orm.attributes import flag_modified
        flag_modified(price_list, "custom_fields")
    
    from app.models import PriceListItem
    from datetime import datetime
    
    if items_data is not None:
        old_items = db.query(PriceListItem).filter(PriceListItem.price_list_id == price_list_id).all()
        old_items_dict = {item.item: item for item in old_items if item.item}
        
        db.query(PriceListItem).filter(PriceListItem.price_list_id == price_list_id).delete()
        
        for item_data in items_data:
            item_data['price_list_id'] = price_list_id
            
            item_name = item_data.get('item')
            new_price = item_data.get('suggested_price')
            
            if item_name and item_name in old_items_dict:
                old_item = old_items_dict[item_name]
                old_price = old_item.suggested_price
                
                item_data['price_history'] = old_item.price_history or ""
                
                if old_price is not None and new_price is not None and float(old_price) != float(new_price):
                    today_str = datetime.now().strftime('%d-%b-%Y')
                    log_msg = f"[{today_str}] Changed from {old_price} to {new_price}"
                    if item_data['price_history']:
                        item_data['price_history'] += f"\n{log_msg}"
                    else:
                        item_data['price_history'] = log_msg
            
            db.add(PriceListItem(**item_data))
    
    db.commit()
    db.refresh(price_list)
    
    log_activity(
        db=db,
        entity_type="PriceList",
        entity_id=str(price_list_id),
        action="UPDATE",
        description=f"updated price list: {price_list.price_list_name}",
        user_email=current_user.get("email")
    )
    
    return price_list

@router.delete("/api/price-lists/{price_list_id}")
def delete_price_list(
    price_list_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    price_list = db.query(PriceList).filter(PriceList.id == price_list_id).first()
    if not price_list:
        raise HTTPException(status_code=404, detail="Price list not found")
    check_doc_permission(db, current_user, "PriceList", "delete", record=price_list)
    
    db.delete(price_list)
    db.commit()
    
    return {"message": f"Price list '{price_list.price_list_name}' deleted successfully"}


# ==================== TAX CATEGORY ENDPOINTS ====================
from app.models import TaxCategory
from app.schemas import TaxCategoryCreate, TaxCategoryUpdate, TaxCategoryResponse
from sqlalchemy.exc import IntegrityError
from typing import Optional

@router.get("/api/tax-categories", response_model=List[TaxCategoryResponse])
def get_tax_categories(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "TaxCategory", "read")
    query = db.query(TaxCategory)
    if is_active is not None:
        query = query.filter(TaxCategory.is_active == is_active)
    query = filter_query_by_owner(db, current_user, "TaxCategory", query, TaxCategory)
    return query.order_by(TaxCategory.title).all()

@router.get("/api/tax-categories/{tax_category_id}", response_model=TaxCategoryResponse)
def get_tax_category(
    tax_category_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    tax_category = db.query(TaxCategory).filter(TaxCategory.id == tax_category_id).first()
    if not tax_category:
        raise HTTPException(status_code=404, detail="Tax category not found")
    check_doc_permission(db, current_user, "TaxCategory", "read", record=tax_category)
    return tax_category

@router.post("/api/tax-categories", response_model=TaxCategoryResponse)
def create_tax_category(
    tax_category_data: TaxCategoryCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "TaxCategory", "create")
    
    existing = db.query(TaxCategory).filter(TaxCategory.title == tax_category_data.title).first()
    if existing:
        raise HTTPException(400, f"Tax category '{tax_category_data.title}' already exists")
    
    tax_category_dict = tax_category_data.model_dump()
    tax_category_dict['created_by'] = current_user.get("email")
    
    new_tax_category = TaxCategory(**tax_category_dict)
    db.add(new_tax_category)
    db.flush()  # ← Add this - assigns ID without committing
    db.refresh(new_tax_category)  # ← Now refresh works
    db.commit()  # ← Commit after refresh
    
    log_activity(
        db=db,
        entity_type="TaxCategory",
        entity_id=str(new_tax_category.id),
        action="CREATE",
        description=f"created tax category: {new_tax_category.title}",
        user_email=current_user.get("email")
    )
    
    return new_tax_category

@router.put("/api/tax-categories/{tax_category_id}", response_model=TaxCategoryResponse)
def update_tax_category(
    tax_category_id: int,
    tax_category_data: TaxCategoryUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    tax_category = db.query(TaxCategory).filter(TaxCategory.id == tax_category_id).first()
    if not tax_category:
        raise HTTPException(status_code=404, detail="Tax category not found")
    check_doc_permission(db, current_user, "TaxCategory", "write", record=tax_category)
    
    update_data = tax_category_data.model_dump(exclude_unset=True)
    
    # If updating title, check for duplicates
    if 'title' in update_data and update_data['title'] != tax_category.title:
        existing = db.query(TaxCategory).filter(
            TaxCategory.title == update_data['title']
        ).first()
        if existing:
            raise HTTPException(400, f"Tax category '{update_data['title']}' already exists")
    
    try:
        for key, value in update_data.items():
            setattr(tax_category, key, value)
        
        db.commit()
        db.refresh(tax_category)
        
        log_activity(
            db=db,
            entity_type="TaxCategory",
            entity_id=str(tax_category_id),
            action="UPDATE",
            description=f"updated tax category: {tax_category.title}",
            user_email=current_user.get("email")
        )
        
        return tax_category
        
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(400, f"Tax category with this title already exists")
    except Exception as e:
        db.rollback()
        raise HTTPException(500, f"Error updating tax category: {str(e)}")

@router.delete("/api/tax-categories/{tax_category_id}")
def delete_tax_category(
    tax_category_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    tax_category = db.query(TaxCategory).filter(TaxCategory.id == tax_category_id).first()
    if not tax_category:
        raise HTTPException(status_code=404, detail="Tax category not found")
    check_doc_permission(db, current_user, "TaxCategory", "delete", record=tax_category)
    
    try:
        db.delete(tax_category)
        db.commit()
        
        log_activity(
            db=db,
            entity_type="TaxCategory",
            entity_id=str(tax_category_id),
            action="DELETE",
            description=f"deleted tax category: {tax_category.title}",
            user_email=current_user.get("email")
        )
        
        return {"message": f"Tax category '{tax_category.title}' deleted successfully"}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(500, f"Error deleting tax category: {str(e)}")

# ==================== MODE OF PAYMENT ENDPOINTS ====================

@router.get("/api/mode-of-payment", response_model=List[schemas.ModeOfPaymentResponse])
def get_modes_of_payment(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "ModeOfPayment", "read")
    query = db.query(models.ModeOfPayment)
    if is_active is not None:
        query = query.filter(models.ModeOfPayment.is_active == is_active)
    query = filter_query_by_owner(db, current_user, "ModeOfPayment", query, models.ModeOfPayment)
    return query.order_by(models.ModeOfPayment.mode_name).all()


@router.get("/api/mode-of-payment/{mode_id}", response_model=schemas.ModeOfPaymentResponse)
def get_mode_of_payment(
    mode_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    mode = db.query(models.ModeOfPayment).filter(models.ModeOfPayment.id == mode_id).first()
    if not mode:
        raise HTTPException(404, "Mode of Payment not found")
    check_doc_permission(db, current_user, "ModeOfPayment", "read", record=mode)
    return mode
    

def _validate_mode_of_payment_mappings(db: Session, mappings_dict: list):
    seen_companies = set()
    for m in mappings_dict:
        comp_id = str(m.get("company_id") or "").strip()
        comp_name = str(m.get("company_name") or "").strip()
        comp_key = comp_id or comp_name.lower()
        if comp_key:
            if comp_key in seen_companies:
                raise HTTPException(400, "The same company cannot be added twice in Account Mapping.")
            seen_companies.add(comp_key)

        acc_name = (m.get("account_name") or "").strip()
        if not acc_name:
            continue

        q = db.query(models.Account).filter(models.Account.account_name == acc_name)
        if comp_id:
            q = q.filter(models.Account.company == comp_id)
        acc = q.first()
        if not acc:
            raise HTTPException(400, f"Account '{acc_name}' does not exist for the selected company.")
        if acc.is_group:
            raise HTTPException(400, f"Group account '{acc_name}' cannot be selected. Please select a ledger account.")
        if acc.disabled:
            raise HTTPException(400, f"Account '{acc_name}' is disabled and cannot be selected.")


@router.post("/api/mode-of-payment", response_model=schemas.ModeOfPaymentResponse)
def create_mode_of_payment(
    payload: schemas.ModeOfPaymentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "ModeOfPayment", "create")
    
    existing = db.query(models.ModeOfPayment).filter(
        models.ModeOfPayment.mode_name == payload.mode_name
    ).first()
    if existing:
        raise HTTPException(400, f"Mode of Payment '{payload.mode_name}' already exists")
    
    # Convert AccountMapping objects to dictionaries for JSON storage
    account_mappings_dict = []
    if payload.account_mappings:
        for mapping in payload.account_mappings:
            # If it's a Pydantic model, convert to dict
            if hasattr(mapping, 'model_dump'):
                account_mappings_dict.append(mapping.model_dump())
            elif hasattr(mapping, 'dict'):
                account_mappings_dict.append(mapping.dict())
            else:
                account_mappings_dict.append(mapping)
    _validate_mode_of_payment_mappings(db, account_mappings_dict)
    
    new_mode = models.ModeOfPayment(
        mode_name=payload.mode_name,
        type=payload.type,
        description=payload.description,
        is_active=payload.is_active,
        account_mappings=account_mappings_dict,  # Use the converted dict
        custom_fields=payload.custom_fields or {}
    )
    
    db.add(new_mode)
    db.commit()
    db.refresh(new_mode)
    
    log_activity(db=db, entity_type="ModeOfPayment", entity_id=str(new_mode.id),
                 action="CREATE", description=f"created mode of payment: {new_mode.mode_name}",
                 user_email=current_user.get("email"))
    return new_mode


@router.put("/api/mode-of-payment/{mode_id}", response_model=schemas.ModeOfPaymentResponse)
def update_mode_of_payment(
    mode_id: int,
    payload: schemas.ModeOfPaymentUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    mode = db.query(models.ModeOfPayment).filter(models.ModeOfPayment.id == mode_id).first()
    if not mode:
        raise HTTPException(404, "Mode of Payment not found")
    check_doc_permission(db, current_user, "ModeOfPayment", "write", record=mode)
    
    # Check for duplicate name if changing
    if payload.mode_name and payload.mode_name != mode.mode_name:
        existing = db.query(models.ModeOfPayment).filter(
            models.ModeOfPayment.mode_name == payload.mode_name,
            models.ModeOfPayment.id != mode_id
        ).first()
        if existing:
            raise HTTPException(400, f"Mode of Payment '{payload.mode_name}' already exists")
    
    # Convert AccountMapping objects to dictionaries for JSON storage
    if payload.account_mappings is not None:
        account_mappings_dict = []
        for mapping in payload.account_mappings:
            # If it's a Pydantic model, convert to dict
            if hasattr(mapping, 'model_dump'):
                account_mappings_dict.append(mapping.model_dump())
            elif hasattr(mapping, 'dict'):
                account_mappings_dict.append(mapping.dict())
            else:
                account_mappings_dict.append(mapping)
        _validate_mode_of_payment_mappings(db, account_mappings_dict)
        mode.account_mappings = account_mappings_dict
    
    
    # Update other fields
    if payload.mode_name is not None:
        mode.mode_name = payload.mode_name
    if payload.type is not None:
        mode.type = payload.type
    if payload.description is not None:
        mode.description = payload.description
    if payload.is_active is not None:
        mode.is_active = payload.is_active
    if payload.custom_fields is not None:
        from sqlalchemy.orm.attributes import flag_modified
        mode.custom_fields = payload.custom_fields
        flag_modified(mode, "custom_fields")
    
    db.commit()
    db.refresh(mode)
    
    log_activity(db=db, entity_type="ModeOfPayment", entity_id=str(mode_id),
                 action="UPDATE", description=f"updated mode of payment: {mode.mode_name}",
                 user_email=current_user.get("email"))
    return mode


@router.delete("/api/mode-of-payment/{mode_id}")
def delete_mode_of_payment(
    mode_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    mode = db.query(models.ModeOfPayment).filter(models.ModeOfPayment.id == mode_id).first()
    if not mode:
        raise HTTPException(404, "Mode of Payment not found")
    check_doc_permission(db, current_user, "ModeOfPayment", "delete", record=mode)
    
    mode_name = mode.mode_name
    db.delete(mode)
    db.commit()
    
    return {"message": f"Mode of Payment '{mode_name}' deleted successfully"}

# ==================== PAYMENT TERMS ENDPOINTS ====================

DEFAULT_PAYMENT_TERMS = [
    {"term_name": "100% Advance", "credit_days": 0},
    {"term_name": "Bank Transfer", "credit_days": 90},
    {"term_name": "Immediate / Due on Receipt", "credit_days": 0},
    {"term_name": "Net 15 100% due 7 or 15 days after Invoice Date", "credit_days": 15},
    {"term_name": "Net 30", "credit_days": 30},
    {"term_name": "Net 45 days", "credit_days": 45},
    {"term_name": "Net 60 Days", "credit_days": 60},
    {"term_name": "Net 7", "credit_days": 7},
    {"term_name": "PDC 30 Days", "credit_days": 30},
    {"term_name": "PDC 45 Days", "credit_days": 45},
    {"term_name": "PDC 60 Days", "credit_days": 0},
    {"term_name": "PDC 90 Days", "credit_days": 90},
]


def ensure_default_payment_terms(db: Session):
    names = [t["term_name"] for t in DEFAULT_PAYMENT_TERMS]
    existing = {
        row[0] for row in db.query(models.PaymentTerm.term_name).filter(
            models.PaymentTerm.term_name.in_(names)
        ).all()
    }
    added = False
    for item in DEFAULT_PAYMENT_TERMS:
        if item["term_name"] not in existing:
            db.add(models.PaymentTerm(
                term_name=item["term_name"],
                due_date_based_on="Days after invoice date",
                credit_days=item["credit_days"],
                is_active=True,
            ))
            added = True
    if added:
        db.commit()


@router.get("/api/payment-terms", response_model=List[schemas.PaymentTermResponse])
def get_payment_terms(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PaymentTerm", "read")
    ensure_default_payment_terms(db)
    query = db.query(models.PaymentTerm)
    if is_active is not None:
        query = query.filter(models.PaymentTerm.is_active == is_active)
    query = filter_query_by_owner(db, current_user, "PaymentTerm", query, models.PaymentTerm)
    return query.order_by(models.PaymentTerm.term_name).all()

@router.post("/api/payment-terms", response_model=schemas.PaymentTermResponse)
def create_payment_term(
    payload: schemas.PaymentTermCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PaymentTerm", "create")
    
    # Check for duplicate term name
    existing = db.query(models.PaymentTerm).filter(
        models.PaymentTerm.term_name == payload.term_name
    ).first()
    if existing:
        raise HTTPException(400, f"Payment term '{payload.term_name}' already exists")
    
    # Validate mode of payment if provided
    if payload.mode_of_payment_id:
        mode = db.query(models.ModeOfPayment).filter(
            models.ModeOfPayment.id == payload.mode_of_payment_id
        ).first()
        if not mode:
            raise HTTPException(404, "Mode of payment not found")
    
    new_term = models.PaymentTerm(**payload.model_dump())
    db.add(new_term)
    db.commit()
    db.refresh(new_term)
    
    log_activity(
        db=db,
        entity_type="PaymentTerm",
        entity_id=str(new_term.id),
        action="CREATE",
        description=f"created payment term: {new_term.term_name}",
        user_email=current_user.get("email")
    )
    
    return new_term


@router.put("/api/payment-terms/{term_id}", response_model=schemas.PaymentTermResponse)
def update_payment_term(
    term_id: int,
    payload: schemas.PaymentTermUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    term = db.query(models.PaymentTerm).filter(models.PaymentTerm.id == term_id).first()
    if not term:
        raise HTTPException(404, "Payment term not found")
    check_doc_permission(db, current_user, "PaymentTerm", "write", record=term)
    
    # Check for duplicate name if changing
    if payload.term_name and payload.term_name != term.term_name:
        existing = db.query(models.PaymentTerm).filter(
            models.PaymentTerm.term_name == payload.term_name,
            models.PaymentTerm.id != term_id
        ).first()
        if existing:
            raise HTTPException(400, f"Payment term '{payload.term_name}' already exists")
    
    # Validate mode of payment if provided
    if payload.mode_of_payment_id:
        mode = db.query(models.ModeOfPayment).filter(
            models.ModeOfPayment.id == payload.mode_of_payment_id
        ).first()
        if not mode:
            raise HTTPException(404, "Mode of payment not found")
    
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(term, key, value)
    
    db.commit()
    db.refresh(term)
    
    log_activity(
        db=db,
        entity_type="PaymentTerm",
        entity_id=str(term_id),
        action="UPDATE",
        description=f"updated payment term: {term.term_name}",
        user_email=current_user.get("email")
    )
    
    return term


@router.delete("/api/payment-terms/{term_id}")
def delete_payment_term(
    term_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    term = db.query(models.PaymentTerm).filter(models.PaymentTerm.id == term_id).first()
    if not term:
        raise HTTPException(404, "Payment term not found")
    check_doc_permission(db, current_user, "PaymentTerm", "delete", record=term)
    
    term_name = term.term_name
    db.delete(term)
    db.commit()
    
    log_activity(
        db=db,
        entity_type="PaymentTerm",
        entity_id=str(term_id),
        action="DELETE",
        description=f"deleted payment term: {term_name}",
        user_email=current_user.get("email")
    )
    
    return {"message": f"Payment term '{term_name}' deleted successfully"}


from sqlalchemy.orm import joinedload
from decimal import Decimal

# ==================== PAYMENT TERMS TEMPLATE ENDPOINTS ====================

@router.get("/api/payment-terms-templates", response_model=List[schemas.PaymentTermsTemplateResponse])
def get_payment_templates(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PaymentTermsTemplate", "read")
    query = db.query(models.PaymentTermsTemplate).options(
        joinedload(models.PaymentTermsTemplate.rows).joinedload(models.PaymentTermsTemplateRow.payment_term)
    )
    if is_active is not None:
        query = query.filter(models.PaymentTermsTemplate.is_active == is_active)
    query = filter_query_by_owner(db, current_user, "PaymentTermsTemplate", query, models.PaymentTermsTemplate)
    return query.order_by(models.PaymentTermsTemplate.template_name).all()


@router.get("/api/payment-terms-templates/{template_id}", response_model=schemas.PaymentTermsTemplateResponse)
def get_payment_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    
    template = db.query(models.PaymentTermsTemplate).options(
        joinedload(models.PaymentTermsTemplate.rows).joinedload(models.PaymentTermsTemplateRow.payment_term)
    ).filter(models.PaymentTermsTemplate.id == template_id).first()
    
    if not template:
        raise HTTPException(404, "Payment template not found")
    check_doc_permission(db, current_user, "PaymentTermsTemplate", "read", record=template)
    return template


@router.post("/api/payment-terms-templates", response_model=schemas.PaymentTermsTemplateResponse)
def create_payment_template(
    payload: schemas.PaymentTermsTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "PaymentTermsTemplate", "create")
    
    # Check for duplicate template name
    existing = db.query(models.PaymentTermsTemplate).filter(
        models.PaymentTermsTemplate.template_name == payload.template_name
    ).first()
    if existing:
        raise HTTPException(400, f"Template '{payload.template_name}' already exists")
    
    # Validate total invoice portion = 100
    total_portion = sum(row.invoice_portion for row in payload.rows)
    if total_portion != 100:
        raise HTTPException(400, f"Invoice portions must sum to 100%. Current total: {total_portion}%")
    
    # Validate payment terms exist
    for row in payload.rows:
        term = db.query(models.PaymentTerm).filter(models.PaymentTerm.id == row.payment_term_id).first()
        if not term:
            raise HTTPException(404, f"Payment term with id {row.payment_term_id} not found")
    
    # Create template
    template = models.PaymentTermsTemplate(
        template_name=payload.template_name,
        allocate_payment_based_on_terms=payload.allocate_payment_based_on_terms,
        description=payload.description,
        is_active=payload.is_active
    )
    db.add(template)
    db.flush()  # ← Add this - assigns ID without committing
    
    # Create rows
    for idx, row in enumerate(payload.rows):
        template_row = models.PaymentTermsTemplateRow(
            template_id=template.id,
            payment_term_id=row.payment_term_id,
            invoice_portion=row.invoice_portion,
            idx=idx
        )
        db.add(template_row)
    
    db.flush()  # ← Add this to ensure rows are flushed
    db.refresh(template)  # ← Now refresh will work
    db.commit()  # ← Commit after refresh
    
    # Load relationships for response (optional, since refresh might not load relationships)
    template_with_rels = db.query(models.PaymentTermsTemplate).options(
        joinedload(models.PaymentTermsTemplate.rows).joinedload(models.PaymentTermsTemplateRow.payment_term)
    ).filter(models.PaymentTermsTemplate.id == template.id).first()
    
    log_activity(
        db=db,
        entity_type="PaymentTermsTemplate",
        entity_id=str(template.id),
        action="CREATE",
        description=f"created payment template: {template.template_name}",
        user_email=current_user.get("email")
    )
    
    return template_with_rels or template


@router.put("/api/payment-terms-templates/{template_id}", response_model=schemas.PaymentTermsTemplateResponse)
def update_payment_template(
    template_id: int,
    payload: schemas.PaymentTermsTemplateUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    template = db.query(models.PaymentTermsTemplate).filter(
        models.PaymentTermsTemplate.id == template_id
    ).first()
    
    if not template:
        raise HTTPException(404, "Payment template not found")
    check_doc_permission(db, current_user, "PaymentTermsTemplate", "write", record=template)
    
    # Check for duplicate name
    if payload.template_name and payload.template_name != template.template_name:
        existing = db.query(models.PaymentTermsTemplate).filter(
            models.PaymentTermsTemplate.template_name == payload.template_name,
            models.PaymentTermsTemplate.id != template_id
        ).first()
        if existing:
            raise HTTPException(400, f"Template '{payload.template_name}' already exists")
    
    # Update basic fields
    if payload.template_name is not None:
        template.template_name = payload.template_name
    if payload.allocate_payment_based_on_terms is not None:
        template.allocate_payment_based_on_terms = payload.allocate_payment_based_on_terms
    if payload.description is not None:
        template.description = payload.description
    if payload.is_active is not None:
        template.is_active = payload.is_active
    
    # Update rows if provided
    if payload.rows is not None:
        # Validate total portion
        total_portion = sum(row.invoice_portion for row in payload.rows)
        if total_portion != 100:
            raise HTTPException(400, f"Invoice portions must sum to 100%. Current total: {total_portion}%")
        
        # Validate payment terms exist
        for row in payload.rows:
            term = db.query(models.PaymentTerm).filter(models.PaymentTerm.id == row.payment_term_id).first()
            if not term:
                raise HTTPException(404, f"Payment term with id {row.payment_term_id} not found")
        
        # Delete existing rows
        db.query(models.PaymentTermsTemplateRow).filter(
            models.PaymentTermsTemplateRow.template_id == template_id
        ).delete()
        
        # Create new rows
        for idx, row in enumerate(payload.rows):
            template_row = models.PaymentTermsTemplateRow(
                template_id=template_id,
                payment_term_id=row.payment_term_id,
                invoice_portion=row.invoice_portion,
                idx=idx
            )
            db.add(template_row)
    
    db.commit()
    db.refresh(template)
    
    log_activity(
        db=db,
        entity_type="PaymentTermsTemplate",
        entity_id=str(template_id),
        action="UPDATE",
        description=f"updated payment template: {template.template_name}",
        user_email=current_user.get("email")
    )
    
    return template


@router.delete("/api/payment-terms-templates/{template_id}")
def delete_payment_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    template = db.query(models.PaymentTermsTemplate).filter(
        models.PaymentTermsTemplate.id == template_id
    ).first()
    
    if not template:
        raise HTTPException(404, "Payment template not found")
    check_doc_permission(db, current_user, "PaymentTermsTemplate", "delete", record=template)
    
    template_name = template.template_name
    db.delete(template)
    db.commit()
    
    log_activity(
        db=db,
        entity_type="PaymentTermsTemplate",
        entity_id=str(template_id),
        action="DELETE",
        description=f"deleted payment template: {template_name}",
        user_email=current_user.get("email")
    )
    
    return {"message": f"Payment template '{template_name}' deleted successfully"}


@router.get("/api/payment-terms-templates/validate-portion")
def validate_portion(
    rows: str,  # JSON string of rows
    db: Session = Depends(get_db)
):
    """Helper endpoint to validate invoice portion total before saving"""
    import json
    try:
        rows_data = json.loads(rows)
        total = sum(row.get('invoice_portion', 0) for row in rows_data)
        return {
            "total": float(total),
            "is_valid": total == 100,
            "remaining": 100 - total if total < 100 else 0,
            "excess": total - 100 if total > 100 else 0
        }
    except:
        return {"total": 0, "is_valid": False, "remaining": 100, "excess": 0}

@router.get("/api/property-setters/{doctype}")
def get_property_setters(doctype: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    return apply_company_filter(
        db.query(PropertySetter).filter(_doctype_match_filter(PropertySetter.doctype, doctype)),
        PropertySetter,
        company_ctx["company_id"]
    ).all()

@router.post("/api/property-setters")
def create_property_setter(setter: PropertySetterCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]

    # Upsert strictly within the current company's context
    existing = apply_company_filter(
        db.query(PropertySetter).filter(
            PropertySetter.doctype == setter.doctype,
            PropertySetter.fieldname == setter.fieldname,
            PropertySetter.property == setter.property
        ),
        PropertySetter,
        company_id
    ).first()

    safe_value = setter.value if setter.value is not None else ""
    target_setter = None
    if existing:
        existing.value = safe_value
        existing.company_id = company_id
        db.commit()
        db.refresh(existing)
        target_setter = existing
    else:
        payload = setter.model_dump(exclude={'company_id'})
        payload["value"] = safe_value
        payload["company_id"] = company_id
        new_setter = PropertySetter(**payload)
        db.add(new_setter)
        db.commit()
        db.refresh(new_setter)
        target_setter = new_setter

    try:
        clean_dt = normalize_doctype_name(setter.doctype)
        metadata_cache.invalidate_tenant(tenant_key, clean_dt)
    except Exception:
        pass

    return target_setter

@router.delete("/api/property-setters/{setter_id}")
def delete_property_setter(setter_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    tenant_key = company_ctx["tenant_key"]

    setter = apply_company_filter(
        db.query(PropertySetter).filter(PropertySetter.id == setter_id),
        PropertySetter,
        company_id
    ).first()
    if not setter:
        raise HTTPException(status_code=404, detail="Property setter not found")
    setter_doctype = setter.doctype
    db.delete(setter)
    db.commit()
    try:
        clean_dt = normalize_doctype_name(setter_doctype)
        metadata_cache.invalidate_tenant(tenant_key, clean_dt)
    except Exception:
        pass
    return {"success": True, "detail": "Property setter deleted successfully"}


