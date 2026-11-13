from collections import defaultdict, deque
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_user
from app.database import get_db
from app.permissions import check_doc_permission, filter_query_by_owner
from app.models import (
    ItemUOMConversion, UOMBarcode, UOMConversion, UOMMaster, UOMSettings,
)
from app.schemas import (
    BarcodeLookupResponse,
    ConvertQtyRequest, ConvertQtyResponse,
    ItemUOMConversionCreate, ItemUOMConversionResponse, ItemUOMConversionUpdate,
    UOMBarcodeCreate, UOMBarcodeResponse,
    UOMConversionCreate, UOMConversionResponse, UOMConversionUpdate,
    UOMMasterCreate, UOMMasterResponse, UOMMasterUpdate,
    UOMSettingsResponse, UOMSettingsSchema,
)
from app.services.barcode_service import lookup_barcode_unified, normalize_barcode

router = APIRouter(prefix="/api/uom", tags=["UOM"])


# ══════════════════════════════════════════════════════════════
#  HELPERS
# ══════════════════════════════════════════════════════════════

def get_uom_or_404(uom_id: str, db: Session) -> UOMMaster:
    uom = (
        db.query(UOMMaster)
        .options(
            joinedload(UOMMaster.conversions_from),
            joinedload(UOMMaster.barcodes),
        )
        .filter(UOMMaster.id == uom_id)
        .first()
    )
    if not uom:
        raise HTTPException(status_code=404, detail=f"UOM '{uom_id}' not found")
    return uom


def _check_duplicate_uom_name(name: str, db: Session, exclude_id: str = None):
    q = db.query(UOMMaster).filter(UOMMaster.uom_name == name)
    if exclude_id:
        q = q.filter(UOMMaster.id != exclude_id)
    if q.first():
        raise HTTPException(status_code=400, detail=f"UOM name '{name}' already exists")


def _enrich_conversion(conv: UOMConversion) -> dict:
    d = {c.name: getattr(conv, c.name) for c in conv.__table__.columns}
    d["from_uom_name"] = conv.from_uom.uom_name if conv.from_uom else None
    d["to_uom_name"]   = conv.to_uom.uom_name   if conv.to_uom   else None
    return d


def _resolve_conversion_factor(
    from_uom_id: str,
    to_uom_id: str,
    db: Session,
    item_id: Optional[str] = None,
) -> float:
    """
    BFS over a bidirectional conversion graph.

    Every rule  A →(×12)→ B  becomes two edges:
        A → B  factor=12
        B → A  factor=1/12
    BFS finds the shortest path and multiplies factors along it.
    Works for any number of hops and any direction.
    """
    if from_uom_id == to_uom_id:
        return 1.0

    # ── 1. Item-level override (both UOMs must be mapped to the same item) ──
    if item_id:
        from_row = db.query(ItemUOMConversion).filter(
            ItemUOMConversion.item_id   == item_id,
            ItemUOMConversion.uom_id    == from_uom_id,
            ItemUOMConversion.is_active == True,
        ).first()
        to_row = db.query(ItemUOMConversion).filter(
            ItemUOMConversion.item_id   == item_id,
            ItemUOMConversion.uom_id    == to_uom_id,
            ItemUOMConversion.is_active == True,
        ).first()
        if from_row and to_row and to_row.conversion_factor:
            return from_row.conversion_factor / to_row.conversion_factor

    # ── 2. Build bidirectional adjacency from ALL active global rules ───────
    all_rules = db.query(UOMConversion).filter(UOMConversion.is_active == True).all()

    adj: dict = defaultdict(list)
    for rule in all_rules:
        adj[rule.from_uom_id].append((rule.to_uom_id, rule.conversion_factor))
        if rule.conversion_factor:
            adj[rule.to_uom_id].append((rule.from_uom_id, 1.0 / rule.conversion_factor))

    # ── 3. BFS ───────────────────────────────────────────────────────────────
    # visited[node] = cumulative factor from from_uom_id to node
    visited: dict = {from_uom_id: 1.0}
    queue: deque = deque([from_uom_id])

    while queue:
        current = queue.popleft()
        current_factor = visited[current]

        for neighbour, edge_factor in adj[current]:
            if neighbour in visited:
                continue
            cumulative = current_factor * edge_factor
            visited[neighbour] = cumulative

            if neighbour == to_uom_id:
                return cumulative

            queue.append(neighbour)

    # ── 4. No path — give a human-readable error ─────────────────────────────
    uom_a = db.query(UOMMaster).filter(UOMMaster.id == from_uom_id).first()
    uom_b = db.query(UOMMaster).filter(UOMMaster.id == to_uom_id).first()
    name_a = uom_a.uom_name if uom_a else from_uom_id
    name_b = uom_b.uom_name if uom_b else to_uom_id

    raise HTTPException(
        status_code=400,
        detail=(
            f"No conversion path found from '{name_a}' to '{name_b}'. "
            "Please define a conversion rule linking these two UOMs."
        ),
    )


# ══════════════════════════════════════════════════════════════
#  A.  UOM MASTER  — collection endpoints  (NO path param)
#  MUST come before /{uom_id} wildcard
# ══════════════════════════════════════════════════════════════

@router.post("", response_model=UOMMasterResponse, status_code=201)
@router.post("/", response_model=UOMMasterResponse, status_code=201)
def create_uom(
    payload: UOMMasterCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UOM", "create")
    _check_duplicate_uom_name(payload.uom_name, db)

    uom = UOMMaster(
        uom_name=payload.uom_name,
        uom_short_name=payload.uom_short_name,
        uom_code=payload.uom_code,
        description=payload.description,
        is_active=payload.is_active,
        uom_type=payload.uom_type,
        is_inventory_uom=payload.is_inventory_uom,
        is_packaging_uom=payload.is_packaging_uom,
        is_weight_uom=payload.is_weight_uom,
        is_volume_uom=payload.is_volume_uom,
        is_sales_uom=payload.is_sales_uom,
        is_purchase_uom=payload.is_purchase_uom,
        allow_fraction=payload.allow_fraction,
        decimal_precision=payload.decimal_precision,
        packaging_level=payload.packaging_level,
        custom_fields=payload.custom_fields or {},
    )
    db.add(uom)
    db.flush()

    for b in (payload.barcodes or []):
        db.add(UOMBarcode(
            uom_id=uom.id, barcode=b.barcode,
            barcode_type=b.barcode_type, is_active=b.is_active,
        ))

    for c in (payload.conversions or []):
        if uom.id == c.to_uom_id:
            raise HTTPException(400, "from_uom and to_uom cannot be the same")
        if c.conversion_factor <= 0:
            raise HTTPException(400, "conversion_factor must be > 0")
        db.add(UOMConversion(
            from_uom_id=uom.id,
            to_uom_id=c.to_uom_id,
            conversion_factor=c.conversion_factor,
            is_active=c.is_active,
        ))

    db.commit()
    db.refresh(uom)
    return uom


@router.get("", response_model=List[UOMMasterResponse])
@router.get("/", response_model=List[UOMMasterResponse])
def list_uoms(
    is_active:        Optional[bool] = Query(None),
    uom_type:         Optional[str]  = Query(None),
    is_inventory_uom: Optional[bool] = Query(None),
    is_packaging_uom: Optional[bool] = Query(None),
    is_weight_uom:    Optional[bool] = Query(None),
    is_sales_uom:     Optional[bool] = Query(None),
    is_purchase_uom:  Optional[bool] = Query(None),
    search:           Optional[str]  = Query(None),
    skip:  int = Query(0,   ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UOM", "read")
    q = db.query(UOMMaster).options(
        joinedload(UOMMaster.barcodes),
        joinedload(UOMMaster.conversions_from),
    )
    q = filter_query_by_owner(db, current_user, "UOM", q, UOMMaster)
    if is_active        is not None: q = q.filter(UOMMaster.is_active        == is_active)
    if uom_type:                     q = q.filter(UOMMaster.uom_type         == uom_type)
    if is_inventory_uom is not None: q = q.filter(UOMMaster.is_inventory_uom == is_inventory_uom)
    if is_packaging_uom is not None: q = q.filter(UOMMaster.is_packaging_uom == is_packaging_uom)
    if is_weight_uom    is not None: q = q.filter(UOMMaster.is_weight_uom    == is_weight_uom)
    if is_sales_uom     is not None: q = q.filter(UOMMaster.is_sales_uom     == is_sales_uom)
    if is_purchase_uom  is not None: q = q.filter(UOMMaster.is_purchase_uom  == is_purchase_uom)
    if search:
        like = f"%{search}%"
        q = q.filter(
            UOMMaster.uom_name.ilike(like) |
            UOMMaster.uom_code.ilike(like) |
            UOMMaster.uom_short_name.ilike(like)
        )
    return q.order_by(UOMMaster.packaging_level, UOMMaster.uom_name).offset(skip).limit(limit).all()


# ══════════════════════════════════════════════════════════════
#  B.  GLOBAL CONVERSION RULES  — /conversions/  (fixed path)
#  MUST come before /{uom_id}
# ══════════════════════════════════════════════════════════════

@router.post("/conversions/", response_model=UOMConversionResponse, status_code=201)
def create_conversion(
    payload: UOMConversionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UOM", "write")
    from_uom = db.query(UOMMaster).filter(UOMMaster.id == payload.from_uom_id).first()
    to_uom   = db.query(UOMMaster).filter(UOMMaster.id == payload.to_uom_id).first()
    if not from_uom: raise HTTPException(404, f"from_uom '{payload.from_uom_id}' not found")
    if not to_uom:   raise HTTPException(404, f"to_uom '{payload.to_uom_id}' not found")

    existing = db.query(UOMConversion).filter(
        UOMConversion.from_uom_id == payload.from_uom_id,
        UOMConversion.to_uom_id   == payload.to_uom_id,
    ).first()
    if existing:
        raise HTTPException(400, "Conversion rule for this UOM pair already exists")

    conv = UOMConversion(
        from_uom_id=payload.from_uom_id,
        to_uom_id=payload.to_uom_id,
        conversion_factor=payload.conversion_factor,
        is_active=payload.is_active,
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return _enrich_conversion(conv)


@router.get("/conversions/", response_model=List[UOMConversionResponse])
def list_conversions(
    from_uom_id: Optional[str]  = Query(None),
    to_uom_id:   Optional[str]  = Query(None),
    is_active:   Optional[bool] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UOM", "read")
    q = db.query(UOMConversion).options(
        joinedload(UOMConversion.from_uom),
        joinedload(UOMConversion.to_uom),
    )
    if from_uom_id:       q = q.filter(UOMConversion.from_uom_id == from_uom_id)
    if to_uom_id:         q = q.filter(UOMConversion.to_uom_id   == to_uom_id)
    if is_active is not None: q = q.filter(UOMConversion.is_active == is_active)
    return [_enrich_conversion(c) for c in q.all()]


@router.put("/conversions/{conv_id}", response_model=UOMConversionResponse)
def update_conversion(
    conv_id: int,
    payload: UOMConversionUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UOM", "write")
    conv = db.query(UOMConversion).filter(UOMConversion.id == conv_id).first()
    if not conv:
        raise HTTPException(404, "Conversion rule not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(conv, field, value)
    db.commit()
    db.refresh(conv)
    return _enrich_conversion(conv)


@router.delete("/conversions/{conv_id}", status_code=204)
def delete_conversion(
    conv_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UOM", "write")
    conv = db.query(UOMConversion).filter(UOMConversion.id == conv_id).first()
    if not conv:
        raise HTTPException(404, "Conversion rule not found")
    db.delete(conv)
    db.commit()


# ══════════════════════════════════════════════════════════════
#  C.  BARCODES  — /barcodes/  (fixed path)
#  MUST come before /{uom_id}
# ══════════════════════════════════════════════════════════════

@router.get("/barcodes/", response_model=List[UOMBarcodeResponse])
def list_barcodes(
    uom_id:    Optional[str]  = Query(None),
    barcode:   Optional[str]  = Query(None),
    is_active: Optional[bool] = Query(None),
    skip:  int = Query(0,   ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
):
    q = db.query(UOMBarcode).options(joinedload(UOMBarcode.uom))
    if uom_id:              q = q.filter(UOMBarcode.uom_id == uom_id)
    if barcode:             q = q.filter(UOMBarcode.barcode.ilike(f"%{barcode}%"))
    if is_active is not None: q = q.filter(UOMBarcode.is_active == is_active)
    return q.order_by(UOMBarcode.created_at.desc()).offset(skip).limit(limit).all()


@router.post("/barcodes/", response_model=UOMBarcodeResponse, status_code=201)
def create_barcode_mapping(
    payload: UOMBarcodeCreate,
    db: Session = Depends(get_db),
):
    uom = db.query(UOMMaster).filter(UOMMaster.id == payload.uom_id).first()
    if not uom:
        raise HTTPException(404, f"UOM '{payload.uom_id}' not found")

    existing = db.query(UOMBarcode).filter(UOMBarcode.barcode == payload.barcode).first()
    if existing:
        raise HTTPException(400, f"Barcode '{payload.barcode}' is already mapped to a UOM")

    barcode_obj = UOMBarcode(
        uom_id=payload.uom_id,
        barcode=payload.barcode,
        barcode_type=payload.barcode_type,
        is_active=payload.is_active,
    )
    db.add(barcode_obj)
    db.commit()
    db.refresh(barcode_obj)
    return barcode_obj


@router.get("/barcodes/{barcode_id}", response_model=UOMBarcodeResponse)
def get_barcode(barcode_id: int, db: Session = Depends(get_db)):
    b = db.query(UOMBarcode).options(joinedload(UOMBarcode.uom)).filter(UOMBarcode.id == barcode_id).first()
    if not b:
        raise HTTPException(404, "Barcode not found")
    return b


@router.delete("/barcodes/{barcode_id}", status_code=204)
def delete_barcode(barcode_id: int, db: Session = Depends(get_db)):
    b = db.query(UOMBarcode).filter(UOMBarcode.id == barcode_id).first()
    if not b:
        raise HTTPException(404, "Barcode not found")
    db.delete(b)
    db.commit()


# ══════════════════════════════════════════════════════════════
#  D.  SETTINGS  — /settings/  (fixed path)
#  MUST come before /{uom_id}
# ══════════════════════════════════════════════════════════════

@router.get("/settings/", response_model=UOMSettingsResponse)
def get_settings(db: Session = Depends(get_db)):
    settings = db.query(UOMSettings).filter(UOMSettings.id == 1).first()
    if not settings:
        settings = UOMSettings(id=1)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.put("/settings/", response_model=UOMSettingsResponse)
def update_settings(payload: UOMSettingsSchema, db: Session = Depends(get_db)):
    settings = db.query(UOMSettings).filter(UOMSettings.id == 1).first()
    if not settings:
        settings = UOMSettings(id=1)
        db.add(settings)
        db.flush()
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(settings, field, value)
    db.commit()
    db.refresh(settings)
    return settings


# ══════════════════════════════════════════════════════════════
#  E.  CONVERSION ENGINE  — /convert  (fixed path)
#  MUST come before /{uom_id}
# ══════════════════════════════════════════════════════════════

@router.post("/convert", response_model=ConvertQtyResponse)
def convert_quantity(payload: ConvertQtyRequest, db: Session = Depends(get_db)):
    from_uom = db.query(UOMMaster).filter(UOMMaster.id == payload.from_uom_id).first()
    to_uom   = db.query(UOMMaster).filter(UOMMaster.id == payload.to_uom_id).first()
    if not from_uom: raise HTTPException(404, f"from_uom '{payload.from_uom_id}' not found")
    if not to_uom:   raise HTTPException(404, f"to_uom '{payload.to_uom_id}' not found")

    factor    = _resolve_conversion_factor(payload.from_uom_id, payload.to_uom_id, db, payload.item_id)
    converted = payload.qty * factor

    # ── FIX: Always show at least 6 decimal places for accuracy ──
    # This ensures 0.001 doesn't become 0
    converted = round(converted, 6)

    return ConvertQtyResponse(
        qty=payload.qty,
        from_uom_id=payload.from_uom_id,
        from_uom_name=from_uom.uom_name,
        to_uom_id=payload.to_uom_id,
        to_uom_name=to_uom.uom_name,
        converted_qty=converted,
        conversion_factor=factor,
        item_id=payload.item_id,
    )


# ══════════════════════════════════════════════════════════════
#  F.  BARCODE SCAN LOOKUP  — /barcode/{barcode}  (fixed prefix)
#  MUST come before /{uom_id}
# ══════════════════════════════════════════════════════════════

@router.get("/barcode/{barcode}", response_model=BarcodeLookupResponse)
def lookup_barcode(
    barcode: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    result = lookup_barcode_unified(db, barcode)
    if not result or not result.get("uom_id"):
        normalized = normalize_barcode(barcode)
        raise HTTPException(404, f"Barcode '{normalized}' not mapped to any UOM")

    return BarcodeLookupResponse(
        barcode=result["barcode"],
        uom_id=result["uom_id"],
        uom_name=result["uom_name"],
        item_id=result.get("item_code"),
        conversion_factor=result.get("conversion_factor"),
        barcode_type=result.get("barcode_type"),
        source=result.get("source"),
    )


@router.get("/barcode", include_in_schema=False)
@router.get("/barcode/", include_in_schema=False)
def lookup_uom_barcode_empty(current_user: dict = Depends(get_current_user)):
    raise HTTPException(status_code=400, detail="Barcode cannot be empty")


# ══════════════════════════════════════════════════════════════
#  G.  ITEM-SPECIFIC UOM CONVERSION  — /items/{item_id}/uoms
#  MUST come before /{uom_id}
# ══════════════════════════════════════════════════════════════

@router.post("/items/{item_id}/uoms", response_model=ItemUOMConversionResponse, status_code=201)
def add_item_uom(
    item_id: str,
    payload: ItemUOMConversionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Item", "write")
    uom = db.query(UOMMaster).filter(UOMMaster.id == payload.uom_id).first()
    if not uom:
        raise HTTPException(404, f"UOM '{payload.uom_id}' not found")

    existing = db.query(ItemUOMConversion).filter(
        ItemUOMConversion.item_id == item_id,
        ItemUOMConversion.uom_id  == payload.uom_id,
    ).first()
    if existing:
        raise HTTPException(400, "This UOM is already mapped to the item")

    row = ItemUOMConversion(item_id=item_id, **payload.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    setattr(row, "uom_name", uom.uom_name)
    return row


@router.get("/items/{item_id}/uoms", response_model=List[ItemUOMConversionResponse])
def list_item_uoms(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Item", "read")
    rows = (
        db.query(ItemUOMConversion)
        .options(joinedload(ItemUOMConversion.uom))
        .filter(ItemUOMConversion.item_id == item_id)
        .order_by(ItemUOMConversion.packaging_level)
        .all()
    )
    for r in rows:
        setattr(r, "uom_name", r.uom.uom_name if r.uom else None)
    return rows


@router.put("/items/{item_id}/uoms/{row_id}", response_model=ItemUOMConversionResponse)
def update_item_uom(
    item_id: str,
    row_id: int,
    payload: ItemUOMConversionUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Item", "write")
    row = db.query(ItemUOMConversion).filter(
        ItemUOMConversion.id      == row_id,
        ItemUOMConversion.item_id == item_id,
    ).first()
    if not row:
        raise HTTPException(404, "Item UOM mapping not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, field, value)
    db.commit()
    db.refresh(row)
    setattr(row, "uom_name", row.uom.uom_name if row.uom else None)
    return row


@router.delete("/items/{item_id}/uoms/{row_id}", status_code=204)
def delete_item_uom(
    item_id: str,
    row_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Item", "write")
    row = db.query(ItemUOMConversion).filter(
        ItemUOMConversion.id      == row_id,
        ItemUOMConversion.item_id == item_id,
    ).first()
    if not row:
        raise HTTPException(404, "Item UOM mapping not found")
    db.delete(row)
    db.commit()


# ══════════════════════════════════════════════════════════════
#  H.  UOM MASTER  — item endpoints  /{uom_id}  (WILDCARD)
#  MUST come LAST — any fixed path above would be swallowed here
# ══════════════════════════════════════════════════════════════

@router.get("/{uom_id}", response_model=UOMMasterResponse)
def get_uom(
    uom_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    uom = get_uom_or_404(uom_id, db)
    check_doc_permission(db, current_user, "UOM", "read", record=uom)
    return uom


@router.put("/{uom_id}", response_model=UOMMasterResponse)
def update_uom(
    uom_id: str,
    payload: UOMMasterUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    uom = get_uom_or_404(uom_id, db)
    check_doc_permission(db, current_user, "UOM", "write", record=uom)

    if payload.uom_name and payload.uom_name != uom.uom_name:
        _check_duplicate_uom_name(payload.uom_name, db, exclude_id=uom_id)

    for field, value in payload.model_dump(exclude_unset=True, exclude={"barcodes"}).items():
        setattr(uom, field, value)

    if payload.barcodes is not None:
        db.query(UOMBarcode).filter(UOMBarcode.uom_id == uom_id).delete()
        for b in payload.barcodes:
            db.add(UOMBarcode(uom_id=uom_id, barcode=b.barcode,
                              barcode_type=b.barcode_type, is_active=b.is_active))

    db.commit()
    db.refresh(uom)
    return uom


@router.delete("/{uom_id}", status_code=204)
def delete_uom(
    uom_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    uom = get_uom_or_404(uom_id, db)
    check_doc_permission(db, current_user, "UOM", "delete", record=uom)
    used = db.query(ItemUOMConversion).filter(
        ItemUOMConversion.uom_id    == uom_id,
        ItemUOMConversion.is_active == True,
    ).first()
    if used:
        raise HTTPException(400, "Cannot delete UOM — it is referenced by one or more items. Disable it instead.")
    db.delete(uom)
    db.commit()


@router.get("/{uom_id}/hierarchy")
def get_uom_hierarchy(
    uom_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    BFS over forward-only conversion rules to build the packaging tree.
    Returns every UOM reachable from this one, with cumulative factors.
    """
    base = get_uom_or_404(uom_id, db)
    check_doc_permission(db, current_user, "UOM", "read", record=base)
    visited: dict = {}
    queue = deque([(uom_id, 1.0)])

    while queue:
        current_id, cumulative = queue.popleft()
        if current_id in visited:
            continue
        current_uom = db.query(UOMMaster).filter(UOMMaster.id == current_id).first()
        if not current_uom:
            continue
        visited[current_id] = {
            "id":                          current_uom.id,
            "uom_name":                    current_uom.uom_name,
            "uom_short_name":              current_uom.uom_short_name,
            "packaging_level":             current_uom.packaging_level,
            "cumulative_factor_from_base": cumulative,
        }
        for rule in db.query(UOMConversion).filter(
            UOMConversion.from_uom_id == current_id,
            UOMConversion.is_active   == True,
        ).all():
            if rule.to_uom_id not in visited:
                queue.append((rule.to_uom_id, cumulative * rule.conversion_factor))

    return {
        "base_uom":  {"id": base.id, "uom_name": base.uom_name},
        "hierarchy": sorted(visited.values(), key=lambda x: x["packaging_level"]),
    }