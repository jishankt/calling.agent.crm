from collections import deque
from datetime import datetime
import os
import shutil
from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.auth import get_current_user 
from app.models import (
    ItemBarcode, ItemGroup, ItemGroupDefault, ItemGroupTax,
    ItemMaster, ItemUOMConversion, UOMMaster, User,Warehouse, ActivityLog, Task
)
from app.schemas import (
    ChangeStockUOMRequest,
    ItemBarcodeLookupResponse,
    ItemBarcodeResponse,
    ItemGroupCreate, ItemGroupResponse, ItemGroupTreeResponse, ItemGroupUpdate,
    ItemMasterCreate, ItemMasterListResponse, ItemMasterResponse, ItemMasterUpdate,
    ItemVariantSummary,
    TodoCreate,
)

from app.utils import UPLOAD_DIR, log_activity, get_utc_now

router = APIRouter(prefix="/api/items", tags=["Items"])


# ══════════════════════════════════════════════════════════════
#  HELPERS
# ══════════════════════════════════════════════════════════════

def get_item_or_404(item_code: str, db: Session) -> ItemMaster:
    item = (
        db.query(ItemMaster)
        .options(
            joinedload(ItemMaster.barcodes),
            joinedload(ItemMaster.stock_uom),
            joinedload(ItemMaster.purchase_uom),
            joinedload(ItemMaster.sales_uom),
            joinedload(ItemMaster.weight_uom),
            joinedload(ItemMaster.item_group),
        )
        .filter(ItemMaster.item_code == item_code)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail=f"Item '{item_code}' not found")
    return item


def get_group_or_404(group_id: str, db: Session) -> ItemGroup:
    group = db.query(ItemGroup).filter(ItemGroup.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail=f"Item Group '{group_id}' not found")
    return group


def _enrich_item(item: ItemMaster) -> dict:
    """
    Add resolved name fields to item dict.
    """
    d = {c.name: getattr(item, c.name) for c in item.__table__.columns}
    d["item_group_name"]   = item.item_group.name        if item.item_group   else None
    d["stock_uom_name"]    = item.stock_uom.uom_name     if item.stock_uom    else None
    d["purchase_uom_name"] = item.purchase_uom.uom_name  if item.purchase_uom else None
    d["sales_uom_name"]    = item.sales_uom.uom_name     if item.sales_uom    else None
    d["weight_uom_name"]   = item.weight_uom.uom_name    if item.weight_uom   else None
    d["barcodes"]          = item.barcodes
    d["default_warehouse_name"] = item.default_warehouse_rel.warehouse_name if item.default_warehouse_rel else None
    
    # ✅ Add creator and last editor info
    d["created_by"] = item.created_by or "System"
    d["updated_by"] = item.updated_by or "System"
    
    return d


def _validate_uom_exists(uom_id: Optional[str], label: str, db: Session):
    """Raise 404 if a non-null UOM id doesn't exist in uom_master."""
    if uom_id and not db.query(UOMMaster).filter(UOMMaster.id == uom_id).first():
        raise HTTPException(status_code=404, detail=f"{label} UOM '{uom_id}' not found")


def _has_stock_transactions(item_code: str, db: Session) -> bool:
    """
    Check whether any ItemUOMConversion rows exist for this item (proxy for
    'transactions exist'). Replace with actual StockLedgerEntry query when
    you build the stock module.
    """
    return db.query(ItemUOMConversion).filter(
        ItemUOMConversion.item_id == item_code
    ).first() is not None


def _ensure_stock_uom_in_conversions(item_code: str, stock_uom_id: str, db: Session):
    """
    ERPNext behaviour: stock UOM must always exist in the UOM conversion table
    with conversion_factor = 1.0. Create it if missing.
    """
    existing = db.query(ItemUOMConversion).filter(
        ItemUOMConversion.item_id == item_code,
        ItemUOMConversion.uom_id  == stock_uom_id,
    ).first()
    if not existing:
        db.add(ItemUOMConversion(
            item_id=item_code,
            uom_id=stock_uom_id,
            conversion_factor=1.0,
            is_default_stock_uom=True,
            is_active=True,
            packaging_level=0,
        ))


def _build_group_tree(group: ItemGroup) -> dict:
    """Recursively build group tree dict for tree endpoint."""
    d = {c.name: getattr(group, c.name) for c in group.__table__.columns}
    d["children"] = [_build_group_tree(c) for c in (group.children or [])]
    return d


# ══════════════════════════════════════════════════════════════
#  A.  ITEM GROUPS  — /groups/
# ══════════════════════════════════════════════════════════════

@router.post("/groups/", response_model=ItemGroupResponse, status_code=201)
def create_item_group(payload: ItemGroupCreate, db: Session = Depends(get_db)):
    if db.query(ItemGroup).filter(ItemGroup.name == payload.name).first():
        raise HTTPException(400, f"Item Group '{payload.name}' already exists")

    if payload.parent_group_id:
        get_group_or_404(payload.parent_group_id, db)

    group = ItemGroup(**payload.model_dump(exclude={"defaults", "taxes"}))
    db.add(group)
    db.flush()

    for d in (payload.defaults or []):
        db.add(ItemGroupDefault(item_group_id=group.id, **d.model_dump()))
    for t in (payload.taxes or []):
        db.add(ItemGroupTax(item_group_id=group.id, **t.model_dump()))

    db.commit()
    db.refresh(group)
    return group


@router.get("/groups/", response_model=List[ItemGroupResponse])
def list_item_groups(
    is_active:  Optional[bool] = Query(None),
    is_group:   Optional[bool] = Query(None),
    parent_id:  Optional[str]  = Query(None),
    search:     Optional[str]  = Query(None),
    skip:  int = Query(0,   ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    q = db.query(ItemGroup).options(
        joinedload(ItemGroup.defaults),
        joinedload(ItemGroup.taxes),
    )
    if is_active  is not None: q = q.filter(ItemGroup.is_active  == is_active)
    if is_group   is not None: q = q.filter(ItemGroup.is_group   == is_group)
    if parent_id:              q = q.filter(ItemGroup.parent_group_id == parent_id)
    if search:
        q = q.filter(ItemGroup.name.ilike(f"%{search}%"))
    return q.order_by(ItemGroup.name).offset(skip).limit(limit).all()


@router.get("/groups/tree", response_model=List[ItemGroupTreeResponse])
def get_item_group_tree(db: Session = Depends(get_db)):
    """Return full item group tree from root nodes."""
    roots = (
        db.query(ItemGroup)
        .options(joinedload(ItemGroup.children))
        .filter(ItemGroup.parent_group_id == None)  # noqa: E711
        .order_by(ItemGroup.name)
        .all()
    )
    return [_build_group_tree(r) for r in roots]


@router.get("/groups/{group_id}", response_model=ItemGroupResponse)
def get_item_group(group_id: str, db: Session = Depends(get_db)):
    group = (
        db.query(ItemGroup)
        .options(
            joinedload(ItemGroup.defaults),
            joinedload(ItemGroup.taxes),
        )
        .filter(ItemGroup.id == group_id)
        .first()
    )
    if not group:
        raise HTTPException(status_code=404, detail=f"Item Group '{group_id}' not found")
    return group


@router.put("/groups/{group_id}", response_model=ItemGroupResponse)
def update_item_group(group_id: str, payload: ItemGroupUpdate, db: Session = Depends(get_db)):
    group = get_group_or_404(group_id, db)

    if payload.name and payload.name != group.name:
        if db.query(ItemGroup).filter(ItemGroup.name == payload.name).first():
            raise HTTPException(400, f"Item Group '{payload.name}' already exists")

    if payload.parent_group_id:
        if payload.parent_group_id == group_id:
            raise HTTPException(400, "A group cannot be its own parent")
        get_group_or_404(payload.parent_group_id, db)

    for field, value in payload.model_dump(exclude_unset=True, exclude={"defaults", "taxes"}).items():
        setattr(group, field, value)

    if payload.defaults is not None:
        db.query(ItemGroupDefault).filter(ItemGroupDefault.item_group_id == group_id).delete()
        for d in payload.defaults:
            db.add(ItemGroupDefault(item_group_id=group_id, **d.model_dump()))

    if payload.taxes is not None:
        db.query(ItemGroupTax).filter(ItemGroupTax.item_group_id == group_id).delete()
        for t in payload.taxes:
            db.add(ItemGroupTax(item_group_id=group_id, **t.model_dump()))

    db.commit()
    db.refresh(group)
    return group


@router.delete("/groups/{group_id}", status_code=204)
def delete_item_group(group_id: str, db: Session = Depends(get_db)):
    group = get_group_or_404(group_id, db)

    if db.query(ItemMaster).filter(ItemMaster.item_group_id == group_id).first():
        raise HTTPException(400, "Cannot delete — items exist in this group. Reassign them first.")
    if db.query(ItemGroup).filter(ItemGroup.parent_group_id == group_id).first():
        raise HTTPException(400, "Cannot delete — child groups exist. Delete or reassign them first.")

    db.delete(group)
    db.commit()


# ══════════════════════════════════════════════════════════════
#  B.  ITEM MASTER  — collection  /
# ══════════════════════════════════════════════════════════════

@router.post("/", response_model=ItemMasterResponse, status_code=201)
def create_item(
    payload: ItemMasterCreate, 
    db: Session = Depends(get_db), 
    current_user: dict = Depends(get_current_user)
):
    # Duplicate check
    if db.query(ItemMaster).filter(ItemMaster.item_code == payload.item_code).first():
        raise HTTPException(400, f"Item '{payload.item_code}' already exists")

    # Validate FK references
    get_group_or_404(payload.item_group_id, db)
    _validate_uom_exists(payload.stock_uom_id,    "Stock",    db)
    _validate_uom_exists(payload.purchase_uom_id, "Purchase", db)
    _validate_uom_exists(payload.sales_uom_id,    "Sales",    db)
    _validate_uom_exists(payload.weight_uom_id,   "Weight",   db)

    # Variant template check
    if payload.variant_of:
        template = db.query(ItemMaster).filter(
            ItemMaster.item_code == payload.variant_of
        ).first()
        if not template:
            raise HTTPException(404, f"Template item '{payload.variant_of}' not found")
        if not template.has_variants:
            raise HTTPException(400, f"Item '{payload.variant_of}' is not a template (has_variants=False)")

    item = ItemMaster(
        **payload.model_dump(exclude={"barcodes"})
    )
    item.created_by = current_user.get("email") or "System"

    db.add(item)
    db.flush()

    # Add barcodes
    for b in (payload.barcodes or []):
        existing_barcode = db.query(ItemBarcode).filter(
            ItemBarcode.barcode == b.barcode
        ).first()
        if existing_barcode:
            raise HTTPException(400, f"Barcode '{b.barcode}' is already used by another item")
        db.add(ItemBarcode(item_code=item.item_code, **b.model_dump()))

    # ERPNext behaviour: auto-add stock UOM to conversion table with factor 1.0
    _ensure_stock_uom_in_conversions(item.item_code, item.stock_uom_id, db)

    # ✅ Use log_activity instead of direct ActivityLog creation
    log_activity(
        db=db,
        entity_type="Item",
        entity_id=item.item_code,
        action="CREATE",
        description="created this item",
        user_email=current_user.get("email") or current_user.get("sub") or "system"
    )

    db.commit()
    db.refresh(item)
    return _enrich_item(item)

@router.get("/", response_model=List[ItemMasterListResponse])
def list_items(
    is_active:        Optional[bool] = Query(None),
    is_stock_item:    Optional[bool] = Query(None),
    is_sales_item:    Optional[bool] = Query(None),
    is_purchase_item: Optional[bool] = Query(None),
    is_fixed_asset:   Optional[bool] = Query(None),
    has_variants:     Optional[bool] = Query(None),
    item_group_id:    Optional[str]  = Query(None),
    brand:            Optional[str]  = Query(None),
    search:           Optional[str]  = Query(None),
    skip:  int = Query(0,   ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
):
    q = db.query(ItemMaster).options(
        joinedload(ItemMaster.item_group),
        joinedload(ItemMaster.stock_uom),
    )

    if is_active        is not None: q = q.filter(ItemMaster.disabled       == (not is_active))
    if is_stock_item    is not None: q = q.filter(ItemMaster.is_stock_item   == is_stock_item)
    if is_sales_item    is not None: q = q.filter(ItemMaster.is_sales_item   == is_sales_item)
    if is_purchase_item is not None: q = q.filter(ItemMaster.is_purchase_item == is_purchase_item)
    if is_fixed_asset   is not None: q = q.filter(ItemMaster.is_fixed_asset  == is_fixed_asset)
    if has_variants     is not None: q = q.filter(ItemMaster.has_variants    == has_variants)
    if item_group_id:                q = q.filter(ItemMaster.item_group_id   == item_group_id)
    if brand:                        q = q.filter(ItemMaster.brand.ilike(f"%{brand}%"))
    if search:
        like = f"%{search}%"
        q = q.filter(
            ItemMaster.item_code.ilike(like)  |
            ItemMaster.item_name.ilike(like)  |
            ItemMaster.brand.ilike(like)
        )

    items = q.order_by(ItemMaster.item_name).offset(skip).limit(limit).all()

    result = []
    for item in items:
        d = {c.name: getattr(item, c.name) for c in item.__table__.columns}
        d["item_group_name"] = item.item_group.name    if item.item_group else None
        d["stock_uom_name"]  = item.stock_uom.uom_name if item.stock_uom  else None
        result.append(d)
    return result


# ══════════════════════════════════════════════════════════════
#  C.  BARCODE LOOKUP  — /barcode/{barcode}
#  Fixed path — MUST come before /{item_code}
# ══════════════════════════════════════════════════════════════

@router.get("/barcode/{barcode}", response_model=ItemBarcodeLookupResponse)
def lookup_item_barcode(barcode: str, db: Session = Depends(get_db)):
    row = (
        db.query(ItemBarcode)
        .options(
            joinedload(ItemBarcode.item),
            joinedload(ItemBarcode.uom),
        )
        .filter(ItemBarcode.barcode == barcode, ItemBarcode.is_active == True)
        .first()
    )
    if not row:
        raise HTTPException(404, f"Barcode '{barcode}' not found")

    return ItemBarcodeLookupResponse(
        barcode=barcode,
        item_code=row.item_code,
        item_name=row.item.item_name if row.item else "Unknown",
        uom_id=row.uom_id,
        uom_name=row.uom.uom_name if row.uom else None,
        barcode_type=row.barcode_type,
    )


# ══════════════════════════════════════════════════════════════
#  D.  ITEM MASTER  — item endpoints  /{item_code}  (WILDCARD)
#  MUST come AFTER all fixed paths
# ══════════════════════════════════════════════════════════════

@router.get("/{item_code}", response_model=ItemMasterResponse)
def get_item(item_code: str, db: Session = Depends(get_db)):
    return _enrich_item(get_item_or_404(item_code, db))


@router.put("/{item_code}", response_model=ItemMasterResponse)
def update_item(
    item_code: str, 
    payload: ItemMasterUpdate, 
    db: Session = Depends(get_db), 
    current_user: dict = Depends(get_current_user)
):
    item = get_item_or_404(item_code, db)

    # Validate FK references for any UOM/group changes
    if payload.item_group_id:   get_group_or_404(payload.item_group_id, db)
    if payload.purchase_uom_id: _validate_uom_exists(payload.purchase_uom_id, "Purchase", db)
    if payload.sales_uom_id:    _validate_uom_exists(payload.sales_uom_id,    "Sales",    db)
    if payload.weight_uom_id:   _validate_uom_exists(payload.weight_uom_id,   "Weight",   db)

    # ERPNext cant_change() — block restricted field changes after transactions
    restricted = {
        "has_serial_no":    item.has_serial_no,
        "has_batch_no":     item.has_batch_no,
        "valuation_method": item.valuation_method,
    }
    has_txns = _has_stock_transactions(item_code, db)
    if has_txns:
        for field, original in restricted.items():
            new_val = payload.model_dump(exclude_unset=True).get(field)
            if new_val is not None and str(new_val) != str(original):
                raise HTTPException(
                    400,
                    f"Cannot change '{field}' after stock transactions exist for this item."
                )

    # Block disabling has_variants if variants exist
    if payload.has_variants is False and item.has_variants:
        variants_exist = db.query(ItemMaster).filter(
            ItemMaster.variant_of == item_code
        ).first()
        if variants_exist:
            raise HTTPException(400, "Cannot disable 'has_variants' — variants exist for this item.")

    # Track and log only genuine changes — with cleaner messages
    for field, value in payload.model_dump(exclude_unset=True, exclude={"barcodes"}).items():
        old_value = getattr(item, field, None)
        
        # Skip if no real change
        if old_value == value:
            continue
        
        # Generate a clean, user-friendly description
        if field == "image":
            description = "changed item image"
        else:
            # For other fields, just say what changed without the values
            field_name = field.replace("_", " ").title()
            description = f"changed {field_name}"

        log_activity(
            db=db,
            entity_type="Item",
            entity_id=item_code,
            action="UPDATE",
            description=description,
            user_email=current_user.get("email") or current_user.get("sub") or "system"
        )

    item.updated_by = current_user.get("email") or "System"

    # Apply field updates (excluding barcodes)
    for field, value in payload.model_dump(exclude_unset=True, exclude={"barcodes"}).items():
        setattr(item, field, value)

    # Replace barcodes if supplied
    if payload.barcodes is not None:
        db.query(ItemBarcode).filter(ItemBarcode.item_code == item_code).delete()
        for b in payload.barcodes:
            existing = db.query(ItemBarcode).filter(
                ItemBarcode.barcode == b.barcode,
                ItemBarcode.item_code != item_code,
            ).first()
            if existing:
                raise HTTPException(400, f"Barcode '{b.barcode}' is already used by another item")
            db.add(ItemBarcode(item_code=item_code, **b.model_dump()))

    db.commit()
    db.refresh(item)
    return _enrich_item(item)


@router.delete("/{item_code}", status_code=204)
def delete_item(item_code: str, db: Session = Depends(get_db)):
    item = get_item_or_404(item_code, db)

    # Block delete if this item is a template with active variants
    variants = db.query(ItemMaster).filter(ItemMaster.variant_of == item_code).first()
    if variants:
        raise HTTPException(400, "Cannot delete template item — variants exist. Delete variants first.")

    # Block delete if stock transactions exist
    if _has_stock_transactions(item_code, db):
        raise HTTPException(400, "Cannot delete item — stock transactions exist. Disable it instead.")

    db.delete(item)
    db.commit()


# ══════════════════════════════════════════════════════════════
#  E.  STOCK UOM CHANGE  — /{item_code}/change-stock-uom
#  Guarded operation with explicit reason field (audit trail)
# ══════════════════════════════════════════════════════════════

@router.post("/{item_code}/change-stock-uom", response_model=ItemMasterResponse)
def change_stock_uom(
    item_code: str,
    payload: ChangeStockUOMRequest,
    db: Session = Depends(get_db),
):
    """
    ERPNext check_stock_uom_with_bin() equivalent.
    Blocks change if transactions exist. Requires an explicit reason for audit.
    """
    item = get_item_or_404(item_code, db)

    if item.stock_uom_id == payload.new_stock_uom_id:
        raise HTTPException(400, "New stock UOM is the same as the current stock UOM.")

    _validate_uom_exists(payload.new_stock_uom_id, "New stock", db)

    if _has_stock_transactions(item_code, db):
        raise HTTPException(
            400,
            "Cannot change stock UOM after transactions exist. "
            "Create a new item and transfer stock instead."
        )

    # Clear existing UOM conversions — they're now invalid (mirrors ERPNext)
    db.query(ItemUOMConversion).filter(ItemUOMConversion.item_id == item_code).delete()

    item.stock_uom_id = payload.new_stock_uom_id

    # Re-seed with new stock UOM at factor 1.0
    _ensure_stock_uom_in_conversions(item_code, payload.new_stock_uom_id, db)

    db.commit()
    db.refresh(item)
    return _enrich_item(item)


# ══════════════════════════════════════════════════════════════
#  F.  VARIANTS  — /{item_code}/variants
# ══════════════════════════════════════════════════════════════

@router.get("/{item_code}/variants", response_model=List[ItemVariantSummary])
def list_item_variants(item_code: str, db: Session = Depends(get_db)):
    item = get_item_or_404(item_code, db)
    if not item.has_variants:
        raise HTTPException(400, f"Item '{item_code}' is not a template item.")

    variants = db.query(ItemMaster).filter(
        ItemMaster.variant_of == item_code
    ).order_by(ItemMaster.item_code).all()

    return variants


# ══════════════════════════════════════════════════════════════
#  G.  ITEM UOM CONVERSIONS  — /{item_code}/uoms
#  Proxy to your existing UOM module endpoints
#  These live at /api/uom/items/{item_id}/uoms
#  This endpoint gives a shortcut from the item side.
# ══════════════════════════════════════════════════════════════

@router.get("/{item_code}/uoms")
def get_item_uoms(item_code: str, db: Session = Depends(get_db)):
    """
    Return UOM conversions for this item.
    Mirrors GET /api/uom/items/{item_id}/uoms from your UOM router.
    """
    get_item_or_404(item_code, db)  # 404 if item doesn't exist

    rows = (
        db.query(ItemUOMConversion)
        .options(joinedload(ItemUOMConversion.uom))
        .filter(ItemUOMConversion.item_id == item_code)
        .order_by(ItemUOMConversion.packaging_level)
        .all()
    )
    result = []
    for r in rows:
        d = {c.name: getattr(r, c.name) for c in r.__table__.columns}
        d["uom_name"] = r.uom.uom_name if r.uom else None
        result.append(d)
    return result

@router.get("/{item_code}/activities")
def get_item_activities(
    item_code: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    from sqlalchemy import text
    db.execute(text("SET search_path TO public"))  # ← ensure reading from public

    activities = (
        db.query(ActivityLog)
        .filter(
            ActivityLog.entity_type == "Item",
            ActivityLog.entity_id == item_code
        )
        .order_by(ActivityLog.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return activities

@router.post("/{item_code}/image")
async def upload_item_image(
    item_code: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Upload an image for an item"""
    item = get_item_or_404(item_code, db)
    
    # Create upload directory if it doesn't exist
    upload_dir = os.path.join(UPLOAD_DIR, "items")
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1]
    safe_filename = f"{item_code}_{uuid.uuid4().hex}{file_extension}"
    file_path = os.path.join(upload_dir, safe_filename)
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update item with image URL
    image_url = f"/uploads/items/{safe_filename}"
    item.image = image_url
    db.commit()
    db.refresh(item)
    
    return {"url": image_url}

@router.post("/{item_code}/todos")
async def create_item_todo(
    item_code: str,
    todo: TodoCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Verify item exists
    item = get_item_or_404(item_code, db)
    
    # Check permission
    user_email = current_user.get("email")
    
    # Create as a Task
    title = f"Todo: {todo.priority}"
    if todo.comment:
        title = f"Todo: {todo.comment[:50]}{'...' if len(todo.comment) > 50 else ''}"
    
    db_todo = Task(
        lead_id=item_code,
        title=title,
        description=todo.comment or "",
        due_date=todo.due_date if todo.due_date else None,
        assigned_to=todo.assigned_to,
        assigned_group=todo.assign_to_group,
        priority=todo.priority,
        status="Open",
        created_by=user_email,
        created_at=get_utc_now()
    )
    
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    
    # Log activity
    log_activity(
        db=db,
        entity_type="Item",
        entity_id=item_code,
        action="TASK",
        description=f"added a todo '{todo.priority}' task",
        user_email=user_email
    )
    
    return db_todo