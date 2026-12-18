from typing import List, Optional, Set
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import models, schemas
from app.auth import get_current_user
from app.database import get_db
from app.permissions import _ADMIN_ROLES_LOWER

router = APIRouter(tags=["Geography"])


def _require_central_admin(current_user: dict) -> None:
    role = (current_user.get("role") or "").strip().lower()
    if role not in _ADMIN_ROLES_LOWER:
        raise HTTPException(
            status_code=403,
            detail="Only central administrators can modify shared geographical masters.",
        )


def _assert_no_cycle(
    db: Session,
    model_cls,
    parent_col_name: str,
    node_id: Optional[int],
    parent_id: Optional[int],
    entity_label: str,
) -> None:
    if parent_id is None:
        return
    if node_id is not None and parent_id == node_id:
        raise HTTPException(status_code=400, detail=f"{entity_label} cannot be its own parent.")

    visited: Set[int] = set()
    if node_id is not None:
        visited.add(node_id)

    curr_id: Optional[int] = parent_id
    while curr_id is not None:
        if curr_id in visited:
            raise HTTPException(
                status_code=400,
                detail=f"Circular {entity_label.lower()} hierarchy is not allowed.",
            )
        visited.add(curr_id)
        curr = db.query(model_cls).filter(model_cls.id == curr_id).first()
        if not curr:
            raise HTTPException(status_code=404, detail=f"Parent {entity_label} (id={curr_id}) not found.")
        curr_id = getattr(curr, parent_col_name)


def _is_referenced_in_any_tenant_territories(db: Session, column_name: str, target_id: int) -> bool:
    schema_rows = db.execute(
        text(
            "SELECT schema_name FROM information_schema.schemata "
            "WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"
        )
    ).fetchall()
    for (sch,) in schema_rows:
        has_tbl = db.execute(
            text(
                "SELECT 1 FROM information_schema.tables "
                "WHERE table_schema = :s AND table_name = 'territories' LIMIT 1"
            ),
            {"s": sch},
        ).scalar()
        if not has_tbl:
            continue
        ref = db.execute(
            text(f'SELECT 1 FROM "{sch}".territories WHERE {column_name} = :tid LIMIT 1'),
            {"tid": target_id},
        ).scalar()
        if ref:
            return True
    return False


def _serialize_region(db: Session, region: models.Region) -> dict:
    parent_name = None
    if region.parent_region_id:
        parent = db.query(models.Region).filter(models.Region.id == region.parent_region_id).first()
        parent_name = parent.region_name if parent else None

    rows = (
        db.query(models.RegionCountry, models.CountryMaster)
        .join(models.CountryMaster, models.RegionCountry.country_id == models.CountryMaster.id)
        .filter(models.RegionCountry.region_id == region.id)
        .order_by(models.CountryMaster.country_name)
        .all()
    )
    countries = [
        {
            "id": rc.id,
            "region_id": rc.region_id,
            "country_id": rc.country_id,
            "country_name": cm.country_name,
            "country_code": cm.code,
            "is_active": rc.is_active,
            "remarks": rc.remarks,
            "created_at": rc.created_at,
        }
        for rc, cm in rows
    ]
    return {
        "id": region.id,
        "region_name": region.region_name,
        "region_code": region.region_code,
        "parent_region_id": region.parent_region_id,
        "parent_region_name": parent_name,
        "description": region.description,
        "is_active": region.is_active,
        "country_ids": [c["country_id"] for c in countries],
        "countries": countries,
        "country_count": len(countries),
        "created_at": region.created_at,
        "updated_at": region.updated_at,
    }


def _sync_region_countries(
    db: Session,
    region_id: int,
    countries_input: Optional[List[schemas.RegionCountryInput]],
    country_ids_input: Optional[List[int]],
) -> None:
    entries: List[schemas.RegionCountryInput] = []
    if countries_input is not None:
        entries = countries_input
    elif country_ids_input is not None:
        entries = [schemas.RegionCountryInput(country_id=cid) for cid in country_ids_input]

    seen_ids: Set[int] = set()
    for item in entries:
        if item.country_id in seen_ids:
            raise HTTPException(
                status_code=400,
                detail=f"Duplicate country_id {item.country_id} in region membership.",
            )
        seen_ids.add(item.country_id)

    if seen_ids:
        valid_ids = {
            r[0]
            for r in db.query(models.CountryMaster.id)
            .filter(models.CountryMaster.id.in_(seen_ids))
            .all()
        }
        missing = sorted(seen_ids - valid_ids)
        if missing:
            raise HTTPException(status_code=404, detail=f"CountryMaster IDs not found: {missing}")

    db.query(models.RegionCountry).filter(models.RegionCountry.region_id == region_id).delete()
    for item in entries:
        db.add(
            models.RegionCountry(
                region_id=region_id,
                country_id=item.country_id,
                is_active=True if item.is_active is None else item.is_active,
                remarks=item.remarks,
            )
        )


@router.get("/api/regions", response_model=List[schemas.RegionResponse])
def list_regions(
    search: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    parent_region_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    query = db.query(models.Region)
    if is_active is not None:
        query = query.filter(models.Region.is_active == is_active)
    if parent_region_id is not None:
        query = query.filter(models.Region.parent_region_id == parent_region_id)
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            models.Region.region_name.ilike(term) | models.Region.region_code.ilike(term)
        )
    regions = query.order_by(models.Region.region_name).all()
    return [_serialize_region(db, r) for r in regions]


@router.get("/api/regions/{region_id}", response_model=schemas.RegionResponse)
def get_region(
    region_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    region = db.query(models.Region).filter(models.Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")
    return _serialize_region(db, region)


@router.post("/api/regions", response_model=schemas.RegionResponse)
def create_region(
    data: schemas.RegionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _require_central_admin(current_user)
    name = (data.region_name or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="Region name is required.")

    if db.query(models.Region).filter(models.Region.region_name.ilike(name)).first():
        raise HTTPException(status_code=400, detail=f"Region '{name}' already exists.")

    code = data.region_code.strip() if data.region_code and data.region_code.strip() else None
    if code and db.query(models.Region).filter(models.Region.region_code.ilike(code)).first():
        raise HTTPException(status_code=400, detail=f"Region code '{code}' already exists.")

    _assert_no_cycle(db, models.Region, "parent_region_id", None, data.parent_region_id, "Region")

    region = models.Region(
        region_name=name,
        region_code=code,
        parent_region_id=data.parent_region_id,
        description=data.description,
        is_active=True if data.is_active is None else data.is_active,
    )
    db.add(region)
    db.flush()

    if data.countries is not None or data.country_ids is not None:
        _sync_region_countries(db, region.id, data.countries, data.country_ids)

    db.commit()
    db.refresh(region)
    return _serialize_region(db, region)


@router.put("/api/regions/{region_id}", response_model=schemas.RegionResponse)
def update_region(
    region_id: int,
    data: schemas.RegionUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _require_central_admin(current_user)
    region = db.query(models.Region).filter(models.Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")

    fields_set = data.model_fields_set

    if "region_name" in fields_set:
        if not data.region_name or not data.region_name.strip():
            raise HTTPException(status_code=400, detail="Region name cannot be empty.")
        name = data.region_name.strip()
        dup = (
            db.query(models.Region)
            .filter(models.Region.region_name.ilike(name), models.Region.id != region_id)
            .first()
        )
        if dup:
            raise HTTPException(status_code=400, detail=f"Region '{name}' already exists.")
        region.region_name = name

    if "region_code" in fields_set:
        code = data.region_code.strip() if data.region_code and data.region_code.strip() else None
        if code:
            dup_code = (
                db.query(models.Region)
                .filter(models.Region.region_code.ilike(code), models.Region.id != region_id)
                .first()
            )
            if dup_code:
                raise HTTPException(status_code=400, detail=f"Region code '{code}' already exists.")
        region.region_code = code

    if "parent_region_id" in fields_set:
        _assert_no_cycle(db, models.Region, "parent_region_id", region_id, data.parent_region_id, "Region")
        region.parent_region_id = data.parent_region_id

    if "description" in fields_set:
        region.description = data.description
    if "is_active" in fields_set and data.is_active is not None:
        region.is_active = data.is_active

    if "countries" in fields_set or "country_ids" in fields_set:
        _sync_region_countries(db, region_id, data.countries, data.country_ids)

    db.commit()
    db.refresh(region)
    return _serialize_region(db, region)


@router.put("/api/regions/{region_id}/countries", response_model=schemas.RegionResponse)
def update_region_countries(
    region_id: int,
    countries: List[schemas.RegionCountryInput],
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _require_central_admin(current_user)
    region = db.query(models.Region).filter(models.Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")
    _sync_region_countries(db, region_id, countries, None)
    db.commit()
    db.refresh(region)
    return _serialize_region(db, region)


@router.delete("/api/regions/{region_id}")
def delete_region(
    region_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _require_central_admin(current_user)
    region = db.query(models.Region).filter(models.Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")

    if db.query(models.Region).filter(models.Region.parent_region_id == region_id).first():
        raise HTTPException(
            status_code=409,
            detail="Cannot delete Region because child Regions reference it. Deactivate it instead.",
        )

    if _is_referenced_in_any_tenant_territories(db, "region_id", region_id):
        raise HTTPException(
            status_code=409,
            detail="Cannot delete Region because one or more Territories reference it. Deactivate it instead.",
        )

    db.delete(region)
    db.commit()
    return {"message": f"Region '{region.region_name}' deleted successfully"}


def _serialize_division(db: Session, div: models.CountryAdministrativeDivision) -> dict:
    country = db.query(models.CountryMaster).filter(models.CountryMaster.id == div.country_id).first()
    parent_name = None
    if div.parent_division_id:
        parent = (
            db.query(models.CountryAdministrativeDivision)
            .filter(models.CountryAdministrativeDivision.id == div.parent_division_id)
            .first()
        )
        parent_name = parent.official_name if parent else None

    return {
        "id": div.id,
        "country_id": div.country_id,
        "country_name": country.country_name if country else None,
        "country_code": country.code if country else None,
        "parent_division_id": div.parent_division_id,
        "parent_division_name": parent_name,
        "administrative_level": div.administrative_level,
        "level_label": div.level_label,
        "official_code": div.official_code,
        "official_name": div.official_name,
        "data_source": div.data_source,
        "effective_from": div.effective_from,
        "effective_to": div.effective_to,
        "is_active": div.is_active,
        "created_at": div.created_at,
        "updated_at": div.updated_at,
    }


def _validate_division_fields(
    db: Session,
    division_id: Optional[int],
    country_id: int,
    parent_division_id: Optional[int],
    administrative_level: int,
    effective_from,
    effective_to,
) -> None:
    country = db.query(models.CountryMaster).filter(models.CountryMaster.id == country_id).first()
    if not country:
        raise HTTPException(status_code=404, detail=f"CountryMaster (id={country_id}) not found.")

    if administrative_level < 1:
        raise HTTPException(status_code=400, detail="administrative_level must be >= 1.")

    if effective_from is not None and effective_to is not None and effective_to < effective_from:
        raise HTTPException(status_code=400, detail="effective_to must be on or after effective_from.")

    if parent_division_id is not None:
        _assert_no_cycle(
            db,
            models.CountryAdministrativeDivision,
            "parent_division_id",
            division_id,
            parent_division_id,
            "Administrative Division",
        )
        parent = (
            db.query(models.CountryAdministrativeDivision)
            .filter(models.CountryAdministrativeDivision.id == parent_division_id)
            .first()
        )
        if parent and parent.country_id != country_id:
            raise HTTPException(
                status_code=400,
                detail="Parent Administrative Division must belong to the same Country.",
            )


@router.get("/api/administrative-divisions", response_model=List[schemas.AdministrativeDivisionResponse])
def list_administrative_divisions(
    country_id: Optional[int] = Query(None),
    parent_division_id: Optional[int] = Query(None),
    level: Optional[int] = Query(None),
    is_active: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    query = db.query(models.CountryAdministrativeDivision)
    if country_id is not None:
        query = query.filter(models.CountryAdministrativeDivision.country_id == country_id)
    if parent_division_id is not None:
        query = query.filter(models.CountryAdministrativeDivision.parent_division_id == parent_division_id)
    if level is not None:
        query = query.filter(models.CountryAdministrativeDivision.administrative_level == level)
    if is_active is not None:
        query = query.filter(models.CountryAdministrativeDivision.is_active == is_active)
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            models.CountryAdministrativeDivision.official_name.ilike(term)
            | models.CountryAdministrativeDivision.official_code.ilike(term)
        )
    divs = query.order_by(
        models.CountryAdministrativeDivision.administrative_level,
        models.CountryAdministrativeDivision.official_name,
    ).all()
    return [_serialize_division(db, d) for d in divs]


@router.get(
    "/api/countries/{country_id}/administrative-divisions",
    response_model=List[schemas.AdministrativeDivisionResponse],
)
def get_divisions_for_country(
    country_id: int,
    parent_division_id: Optional[int] = Query(None),
    level: Optional[int] = Query(None),
    is_active: Optional[bool] = Query(True),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    if not db.query(models.CountryMaster).filter(models.CountryMaster.id == country_id).first():
        raise HTTPException(status_code=404, detail="Country not found")
    query = db.query(models.CountryAdministrativeDivision).filter(
        models.CountryAdministrativeDivision.country_id == country_id
    )
    if parent_division_id is not None:
        query = query.filter(models.CountryAdministrativeDivision.parent_division_id == parent_division_id)
    if level is not None:
        query = query.filter(models.CountryAdministrativeDivision.administrative_level == level)
    if is_active is not None:
        query = query.filter(models.CountryAdministrativeDivision.is_active == is_active)
    divs = query.order_by(
        models.CountryAdministrativeDivision.administrative_level,
        models.CountryAdministrativeDivision.official_name,
    ).all()
    return [_serialize_division(db, d) for d in divs]


@router.get("/api/administrative-divisions/{division_id}", response_model=schemas.AdministrativeDivisionResponse)
def get_administrative_division(
    division_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    div = (
        db.query(models.CountryAdministrativeDivision)
        .filter(models.CountryAdministrativeDivision.id == division_id)
        .first()
    )
    if not div:
        raise HTTPException(status_code=404, detail="Administrative Division not found")
    return _serialize_division(db, div)


@router.post("/api/administrative-divisions", response_model=schemas.AdministrativeDivisionResponse)
def create_administrative_division(
    data: schemas.AdministrativeDivisionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _require_central_admin(current_user)
    name = (data.official_name or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="official_name is required.")

    _validate_division_fields(
        db,
        None,
        data.country_id,
        data.parent_division_id,
        data.administrative_level,
        data.effective_from,
        data.effective_to,
    )

    div = models.CountryAdministrativeDivision(
        country_id=data.country_id,
        parent_division_id=data.parent_division_id,
        administrative_level=data.administrative_level,
        level_label=data.level_label,
        official_code=data.official_code.strip() if data.official_code and data.official_code.strip() else None,
        official_name=name,
        data_source=data.data_source,
        effective_from=data.effective_from,
        effective_to=data.effective_to,
        is_active=True if data.is_active is None else data.is_active,
    )
    db.add(div)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail="Duplicate administrative division name or code for this country/parent.") from exc
    db.refresh(div)
    return _serialize_division(db, div)


@router.put("/api/administrative-divisions/{division_id}", response_model=schemas.AdministrativeDivisionResponse)
def update_administrative_division(
    division_id: int,
    data: schemas.AdministrativeDivisionUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _require_central_admin(current_user)
    div = (
        db.query(models.CountryAdministrativeDivision)
        .filter(models.CountryAdministrativeDivision.id == division_id)
        .first()
    )
    if not div:
        raise HTTPException(status_code=404, detail="Administrative Division not found")

    fields_set = data.model_fields_set
    new_country_id = data.country_id if "country_id" in fields_set else div.country_id
    new_parent_id = data.parent_division_id if "parent_division_id" in fields_set else div.parent_division_id
    new_level = data.administrative_level if "administrative_level" in fields_set and data.administrative_level is not None else div.administrative_level
    new_eff_from = data.effective_from if "effective_from" in fields_set else div.effective_from
    new_eff_to = data.effective_to if "effective_to" in fields_set else div.effective_to

    if new_country_id is None:
        raise HTTPException(status_code=400, detail="country_id cannot be null.")

    _validate_division_fields(
        db,
        division_id,
        new_country_id,
        new_parent_id,
        new_level,
        new_eff_from,
        new_eff_to,
    )

    div.country_id = new_country_id
    div.parent_division_id = new_parent_id
    div.administrative_level = new_level
    div.effective_from = new_eff_from
    div.effective_to = new_eff_to

    if "official_name" in fields_set:
        if not data.official_name or not data.official_name.strip():
            raise HTTPException(status_code=400, detail="official_name cannot be empty.")
        div.official_name = data.official_name.strip()
    if "official_code" in fields_set:
        div.official_code = data.official_code.strip() if data.official_code and data.official_code.strip() else None
    if "level_label" in fields_set:
        div.level_label = data.level_label
    if "data_source" in fields_set:
        div.data_source = data.data_source
    if "is_active" in fields_set and data.is_active is not None:
        div.is_active = data.is_active

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail="Duplicate administrative division name or code for this country/parent.") from exc
    db.refresh(div)
    return _serialize_division(db, div)


@router.delete("/api/administrative-divisions/{division_id}")
def delete_administrative_division(
    division_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _require_central_admin(current_user)
    div = (
        db.query(models.CountryAdministrativeDivision)
        .filter(models.CountryAdministrativeDivision.id == division_id)
        .first()
    )
    if not div:
        raise HTTPException(status_code=404, detail="Administrative Division not found")

    if (
        db.query(models.CountryAdministrativeDivision)
        .filter(models.CountryAdministrativeDivision.parent_division_id == division_id)
        .first()
    ):
        raise HTTPException(
            status_code=409,
            detail="Cannot delete Administrative Division because child divisions reference it. Deactivate it instead.",
        )

    if _is_referenced_in_any_tenant_territories(db, "administrative_division_id", division_id):
        raise HTTPException(
            status_code=409,
            detail="Cannot delete Administrative Division because one or more Territories reference it. Deactivate it instead.",
        )

    db.delete(div)
    db.commit()
    return {"message": f"Administrative Division '{div.official_name}' deleted successfully"}
