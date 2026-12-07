from collections import deque
from datetime import datetime
import os
import shutil
from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from sqlalchemy import func, text
from fastapi import HTTPException
import uuid

from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.models import (
    ItemBarcode, ItemGroup, ItemGroupDefault, ItemGroupTax,
    ItemMaster, ItemUOMConversion, UOMMaster, User, Warehouse, ActivityLog, Task,
    ItemAutoReorder, ItemSupplierItem, ItemCustomerItem, ItemPriceListItem,
    ItemTaxMapping, ItemCompanyDefault, ItemVariantAttribute,
    Supplier, Customer, CustomerGroup, Company, PriceList, TaxCategory, Account,
    ItemAttribute,
)
from app.schemas import (
    BarcodeGenerateRequest,
    BarcodeGenerateResponse,
    BarcodeTypeInfo,
    ChangeStockUOMRequest,
    ItemBarcodeLookupResponse,
    ItemBarcodeResponse,
    ItemGroupCreate, ItemGroupResponse, ItemGroupTreeResponse, ItemGroupUpdate,
    ItemMasterCreate, ItemMasterListResponse, ItemMasterResponse, ItemMasterUpdate,
    ItemVariantSummary,
    TodoCreate,
)

from app.utils import UPLOAD_DIR, log_activity, get_utc_now
from app.services.barcode_service import (
    BARCODE_TYPES_CATALOG,
    allocate_internal_barcode,
    canonicalize_barcode_type,
    check_barcode_uniqueness_across_sources,
    lookup_barcode_unified,
    normalize_barcode,
    validate_barcode_format,
)

router = APIRouter(prefix="/api/items", tags=["Items"])


# ══════════════════════════════════════════════════════════════
#  NAME ↔ ID RESOLUTION HELPERS
# ══════════════════════════════════════════════════════════════

def _uom_id_by_name(name: Optional[str], db: Session) -> Optional[str]:
    if not name: return None
    row = db.query(UOMMaster).filter(UOMMaster.uom_name == name).first()
    if not row:
        row = db.query(UOMMaster).filter(UOMMaster.id == name).first()
    return row.id if row else None


def _warehouse_id_by_name(name: Optional[str], db: Session) -> Optional[str]:
    if not name: return None
    clean = name.strip() if isinstance(name, str) else name
    row = db.query(Warehouse).filter((Warehouse.warehouse_name == clean) | (Warehouse.id == clean)).first()
    return row.id if row else None


def _supplier_by_name(name: Optional[str], db: Session):
    if not name: return None
    return db.query(Supplier).filter(Supplier.supplier_name == name).first()


def _customer_by_name(name: Optional[str], db: Session):
    if not name: return None
    return db.query(Customer).filter(Customer.customer_name == name).first()


def _customer_group_by_name(name: Optional[str], db: Session):
    if not name: return None
    return db.query(CustomerGroup).filter(CustomerGroup.group_name == name).first()


def _company_by_name(name: Optional[str], db: Session):
    if not name: return None
    clean = name.strip() if isinstance(name, str) else name
    return db.query(Company).filter((Company.company_name == clean) | (Company.id == clean)).first()


def _price_list_by_name(name: Optional[str], db: Session):
    if not name: return None
    clean = name.strip() if isinstance(name, str) else name
    row = db.query(PriceList).filter(PriceList.price_list_name == clean).first()
    if not row and str(clean).isdigit():
        row = db.query(PriceList).filter(PriceList.id == int(clean)).first()
    return row


def _tax_category_by_name(name: Optional[str], db: Session):
    if not name: return None
    return db.query(TaxCategory).filter(TaxCategory.title == name).first()


def _account_id_by_name(name: Optional[str], db: Session) -> Optional[str]:
    if not name: return None
    clean = name.strip() if isinstance(name, str) else name
    row = db.query(Account).filter((Account.account_name == clean) | (Account.id == clean)).first()
    return row.id if row else None


def _item_attribute_by_name(name: Optional[str], db: Session):
    if not name: return None
    return db.query(ItemAttribute).filter(ItemAttribute.attribute_name == name).first()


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
            joinedload(ItemMaster.manufacturing_uom),
            joinedload(ItemMaster.production_uom),
            joinedload(ItemMaster.weight_uom),
            joinedload(ItemMaster.item_group),
            joinedload(ItemMaster.default_warehouse_rel),
            joinedload(ItemMaster.default_purchase_warehouse_rel),
            joinedload(ItemMaster.default_sales_warehouse_rel),
            joinedload(ItemMaster.transit_warehouse_rel),
            joinedload(ItemMaster.income_account_rel),
            joinedload(ItemMaster.expense_account_rel),
            joinedload(ItemMaster.inventory_account_rel),
            joinedload(ItemMaster.auto_reorder_rules),
            joinedload(ItemMaster.supplier_items),
            joinedload(ItemMaster.customer_items),
            joinedload(ItemMaster.price_list_items),
            joinedload(ItemMaster.tax_mappings),
            joinedload(ItemMaster.company_defaults),
            joinedload(ItemMaster.variant_attribute_rows),
            joinedload(ItemMaster.item_attributes),
            joinedload(ItemMaster.uom_conversions),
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
    """Add resolved name fields + all child tables to item dict."""
    d = {c.name: getattr(item, c.name) for c in item.__table__.columns}

    d["item_group_name"]   = item.item_group.name        if item.item_group   else None
    d["stock_uom_name"]    = item.stock_uom.uom_name     if item.stock_uom    else None
    d["purchase_uom_name"] = item.purchase_uom.uom_name  if item.purchase_uom else None
    d["sales_uom_name"]    = item.sales_uom.uom_name     if item.sales_uom    else None
    d["manufacturing_uom_name"] = item.manufacturing_uom.uom_name if item.manufacturing_uom else None
    d["production_uom_name"]    = item.production_uom.uom_name    if item.production_uom    else None
    d["weight_uom_name"]   = item.weight_uom.uom_name    if item.weight_uom   else None

    d["default_warehouse_name"] = item.default_warehouse_rel.warehouse_name if item.default_warehouse_rel else None
    d["default_purchase_warehouse_name"] = item.default_purchase_warehouse_rel.warehouse_name if item.default_purchase_warehouse_rel else None
    d["default_sales_warehouse_name"] = item.default_sales_warehouse_rel.warehouse_name if item.default_sales_warehouse_rel else None
    d["transit_warehouse_name"] = item.transit_warehouse_rel.warehouse_name if item.transit_warehouse_rel else None

    d["income_account_name"] = item.income_account_rel.account_name if item.income_account_rel else None
    d["expense_account_name"] = item.expense_account_rel.account_name if item.expense_account_rel else None
    d["inventory_account_name"] = item.inventory_account_rel.account_name if item.inventory_account_rel else None

    d["tax_category"] = item.tax_category_rel.title if item.tax_category_rel else None

    d["created_by"] = item.created_by or "System"
    d["updated_by"] = item.updated_by or "System"

    # Response-side aliases — frontend reads these specific key names
    d["standard_selling_rate"] = item.standard_rate
    d["shelf_life"] = item.shelf_life_in_days
    d["barcode_type"] = item.barcode_type

    d["barcodes"] = [
        {
            "id": b.id, "item_code": b.item_code, "barcode": b.barcode,
            "barcode_type": b.barcode_type, "uom_id": b.uom_id,
            "uom_name": b.uom.uom_name if b.uom else None,
            "uom": b.uom.uom_name if b.uom else None,
            "is_active": b.is_active, "created_at": b.created_at,
        }
        for b in (item.barcodes or [])
    ]

    d["uom_conversions"] = [
        {
            "id": c.id, "uom_id": c.uom_id,
            "uom_name": c.uom.uom_name if c.uom else None,
            "conversion_factor": c.conversion_factor,
            "is_default_purchase": c.is_default_purchase_uom,
            "is_default_sales": c.is_default_sales_uom,
        }
        for c in (item.uom_conversions or [])
    ]

    d["auto_reorder"] = [
        {
            "id": r.id,
            "warehouse": r.warehouse.warehouse_name if r.warehouse else None,
            "request_for": r.request_for_warehouse.warehouse_name if r.request_for_warehouse else None,
            "reorder_level": r.reorder_level, "reorder_qty": r.reorder_qty,
            "material_request_type": r.material_request_type,
        }
        for r in (item.auto_reorder_rules or [])
    ]

    d["supplier_items"] = [
        {
            "id": s.id, "supplier": s.supplier_name, "supplier_item_code": s.supplier_item_code,
            "lead_time": s.lead_time,
            "purchase_uom": s.purchase_uom.uom_name if s.purchase_uom else None,
            "rate": s.rate,
        }
        for s in (item.supplier_items or [])
    ]

    d["customer_items"] = [
        {
            "id": c.id, "customer": c.customer_name, "customer_group": c.customer_group_name,
            "ref_code": c.ref_code,
        }
        for c in (item.customer_items or [])
    ]

    d["price_list_items"] = [
        {
            "id": p.id, "price_list": p.price_list_name, "currency": p.currency,
            "rate": p.rate, "valid_from": p.valid_from, "valid_to": p.valid_to,
        }
        for p in (item.price_list_items or [])
    ]

    d["tax_mappings"] = [
        {
            "id": t.id, "item_tax_template": None, "tax_category": t.tax_category_name,
            "valid_from": t.valid_from, "valid_to": t.valid_to,
            "min_net_rate": t.min_net_rate, "max_net_rate": t.max_net_rate,
        }
        for t in (item.tax_mappings or [])
    ]

    from sqlalchemy.orm import object_session
    _sess = object_session(item)

    def _cd_wh_name(wh_id):
        if not wh_id:
            return None
        if not _sess:
            return wh_id
        w = _sess.query(Warehouse).filter(Warehouse.id == wh_id).first()
        return w.warehouse_name if w else wh_id

    def _cd_pl_name(pl_id):
        if not pl_id:
            return None
        if not _sess:
            return None
        p = _sess.query(PriceList).filter(PriceList.id == pl_id).first()
        return p.price_list_name if p else None

    def _cd_acc_name(acc_id):
        if not acc_id:
            return None
        if not _sess:
            return acc_id
        a = _sess.query(Account).filter(Account.id == acc_id).first()
        return a.account_name if a else acc_id

    d["company_defaults"] = [
        {
            "id": cd.id, "company": cd.company_name,
            "default_warehouse": _cd_wh_name(cd.default_warehouse_id),
            "default_price_list": _cd_pl_name(cd.default_price_list_id),
            "income_account": _cd_acc_name(cd.income_account_id),
            "expense_account": _cd_acc_name(cd.expense_account_id),
        }
        for cd in (item.company_defaults or [])
    ]

    d["variant_attributes"] = [
        {"id": v.id, "attribute": v.attribute_name, "value": v.attribute_value}
        for v in (item.variant_attribute_rows or [])
    ]

    d["item_attributes"] = [
        {
            "id": a.id,
            "attribute": a.attribute.attribute_name if a.attribute else None,
            "value": a.attribute_value,
        }
        for a in (item.item_attributes or [])
    ]

    return d


def _validate_uom_exists(uom_id: Optional[str], label: str, db: Session) -> Optional[str]:
    if not uom_id:
        return None
    row = db.query(UOMMaster).filter(UOMMaster.id == uom_id).first()
    if not row:
        row = db.query(UOMMaster).filter(func.lower(UOMMaster.uom_name) == uom_id.strip().lower()).first()
    if not row:
        raise HTTPException(status_code=404, detail=f"{label} UOM '{uom_id}' not found")
    return row.id


def _has_stock_transactions(item_code: str, db: Session) -> bool:
    from app.models import OpportunityItem, QuotationItem, SalesOrderItem
    has_opp = db.query(OpportunityItem).filter(OpportunityItem.item_code == item_code).first() is not None
    has_quot = db.query(QuotationItem).filter(QuotationItem.item_code == item_code).first() is not None
    has_so = db.query(SalesOrderItem).filter(SalesOrderItem.item_code == item_code).first() is not None
    return has_opp or has_quot or has_so


def _ensure_stock_uom_in_conversions(item_code: str, stock_uom_id: str, db: Session):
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
            packaging_level=0,
        ))


def _build_group_tree(group: ItemGroup) -> dict:
    d = {c.name: getattr(group, c.name) for c in group.__table__.columns}
    d["children"] = [_build_group_tree(c) for c in (group.children or [])]
    return d


# ══════════════════════════════════════════════════════════════
#  CHILD-TABLE WRITE HELPERS (PRODUCTION READY - NEVER CRASH)
# ══════════════════════════════════════════════════════════════

def _sync_uom_conversions(item_code: str, stock_uom_id: str, rows, db: Session):
    db.query(ItemUOMConversion).filter(ItemUOMConversion.item_id == item_code).delete()
    seen = {}
    for r in (rows or []):
        if not r.uom_id: continue
        resolved_uom_id = _validate_uom_exists(r.uom_id, "Conversion", db)
        seen[resolved_uom_id] = ItemUOMConversion(
            item_id=item_code,
            uom_id=resolved_uom_id,
            conversion_factor=r.conversion_factor or 1.0,
            is_default_purchase_uom=r.is_default_purchase or False,
            is_default_sales_uom=r.is_default_sales or False,
            is_default_stock_uom=(resolved_uom_id == stock_uom_id),
        )
    if stock_uom_id not in seen:
        seen[stock_uom_id] = ItemUOMConversion(
            item_id=item_code,
            uom_id=stock_uom_id,
            conversion_factor=1.0,
            is_default_stock_uom=True,
        )
    for conv in seen.values(): db.add(conv)


def _sync_barcodes(item_code: str, rows, db: Session):
    db.query(ItemBarcode).filter(ItemBarcode.item_code == item_code).delete()
    submitted_barcodes = set()
    for b in (rows or []):
        if not b.barcode:
            continue
        norm_barcode = normalize_barcode(b.barcode)
        if not norm_barcode:
            continue
        if norm_barcode in submitted_barcodes:
            raise HTTPException(400, f"Duplicate barcode '{norm_barcode}' in alternate barcodes")
        submitted_barcodes.add(norm_barcode)

        if b.barcode_type:
            validate_barcode_format(norm_barcode, b.barcode_type)

        # Check against all 4 barcode sources in active tenant schema
        collision = check_barcode_uniqueness_across_sources(
            db, norm_barcode, exclude_item_code=item_code
        )
        if collision:
            raise HTTPException(400, collision["message"])

        uom_id = _uom_id_by_name(b.uom, db)
        if b.uom and not uom_id:
            raise HTTPException(400, f"UOM '{b.uom}' for barcode '{norm_barcode}' not found")

        db.add(ItemBarcode(
            item_code=item_code,
            barcode=norm_barcode,
            barcode_type=b.barcode_type,
            uom_id=uom_id,
            is_active=b.is_active if b.is_active is not None else True,
        ))


def _sync_auto_reorder(item_code: str, rows, db: Session):
    db.query(ItemAutoReorder).filter(ItemAutoReorder.item_code == item_code).delete()
    for r in (rows or []):
        if not r.warehouse: continue
        db.add(ItemAutoReorder(
            item_code=item_code,
            warehouse_id=_warehouse_id_by_name(r.warehouse, db),
            request_for_warehouse_id=_warehouse_id_by_name(r.request_for, db),
            reorder_level=r.reorder_level or 0.0,
            reorder_qty=r.reorder_qty or 0.0,
            material_request_type=r.material_request_type or "Purchase",
        ))


def _sync_supplier_items(item_code: str, rows, db: Session):
    db.query(ItemSupplierItem).filter(ItemSupplierItem.item_code == item_code).delete()
    for r in (rows or []):
        if not r.supplier: continue
        supplier = _supplier_by_name(r.supplier, db)
        if supplier is None: continue  # 🛡️ Skip invalid suppliers
        db.add(ItemSupplierItem(
            item_code=item_code,
            supplier_id=supplier.id,
            supplier_name=r.supplier,
            supplier_item_code=r.supplier_item_code,
            lead_time=r.lead_time or 0,
            purchase_uom_id=_uom_id_by_name(r.purchase_uom, db),
            rate=r.rate or 0.0,
        ))


def _sync_customer_items(item_code: str, rows, db: Session):
    # 1. (Optional Debug) Verify we are on the correct schema
    try:
        current_schema = db.execute(text("SELECT current_schema();")).scalar()
        
    except Exception:
        pass

    # 2. Delete existing customer links for this item
    db.query(ItemCustomerItem).filter(ItemCustomerItem.item_code == item_code).delete()
    
    for r in (rows or []):
        if not r.ref_code:
            continue

        # 🛡️ STRATEGY 1: Try to fetch the customer by UUID (if frontend sent a UUID)
        customer = None
        try:
            uuid.UUID(r.customer)  # Check if it's a valid UUID
            customer = db.query(Customer).filter(Customer.id == r.customer).first()
        except (ValueError, TypeError):
            pass  # It wasn't a UUID, so we ignore this path

        # 🛡️ STRATEGY 2: If UUID failed, fetch the customer by Name
        if customer is None:
            customer = db.query(Customer).filter(Customer.customer_name == r.customer).first()

        # ✅ If we found the customer, we ALWAYS use the REAL database ID!
        if customer is not None:
            group = db.query(CustomerGroup).filter(CustomerGroup.group_name == r.customer_group).first()
            
            db.add(ItemCustomerItem(
                item_code=item_code,
                customer_id=customer.id,  # 🔥 THIS IS THE REAL ID FROM THE DB
                customer_name=customer.customer_name,
                customer_group_id=group.id if group else None,
                customer_group_name=r.customer_group,
                ref_code=r.ref_code,
            ))
        
        else:
            # 🛡️ If the customer truly does NOT exist in this tenant schema, we throw a 
            # clean, friendly 400 error. We NEVER bypass it.
            raise HTTPException(
                status_code=400, 
                detail=f"Customer '{r.customer}' does not exist in the current company schema. Please select a valid customer."
            )


def _sync_price_list_items(item_code: str, rows, db: Session):
    db.query(ItemPriceListItem).filter(
        ItemPriceListItem.item_code == item_code
    ).delete(synchronize_session=False)  # ← add this
    
    for r in (rows or []):
        if not r.price_list: continue
        pl = _price_list_by_name(r.price_list, db)
        if pl is None: continue
        db.add(ItemPriceListItem(
            item_code=item_code,
            price_list_id=pl.id,
            price_list_name=r.price_list,
            currency=r.currency or "USD",
            rate=r.rate or 0.0,
            valid_from=r.valid_from,
            valid_to=r.valid_to,
        ))

def _sync_tax_mappings(item_code: str, rows, db: Session):
    db.query(ItemTaxMapping).filter(ItemTaxMapping.item_code == item_code).delete()
    for r in (rows or []):
        if not (r.item_tax_template or r.tax_category): continue
        cat = _tax_category_by_name(r.tax_category, db)
        if cat is None: continue  # 🛡️ Skip invalid tax categories
        db.add(ItemTaxMapping(
            item_code=item_code,
            tax_category_id=cat.id,
            tax_category_name=r.tax_category,
            valid_from=r.valid_from,
            valid_to=r.valid_to,
            min_net_rate=r.min_net_rate or 0.0,
            max_net_rate=r.max_net_rate or 0.0,
        ))


def _sync_company_defaults(item_code: str, rows, db: Session):
    db.query(ItemCompanyDefault).filter(ItemCompanyDefault.item_code == item_code).delete(synchronize_session=False)
    db.flush()
    for r in (rows or []):
        if not r.company: continue
        company = _company_by_name(r.company, db)
        if company is None: continue  # 🛡️ Skip invalid companies
        pl = _price_list_by_name(r.default_price_list, db)
        db.add(ItemCompanyDefault(
            item_code=item_code,
            company_id=company.id,
            company_name=company.company_name or r.company,
            default_warehouse_id=_warehouse_id_by_name(r.default_warehouse, db),
            default_price_list_id=pl.id if pl else None,
            income_account_id=_account_id_by_name(r.income_account, db),
            expense_account_id=_account_id_by_name(r.expense_account, db),
        ))
    db.flush()


def _sync_variant_attributes(item_code: str, rows, db: Session):
    db.query(ItemVariantAttribute).filter(ItemVariantAttribute.item_code == item_code).delete()
    for r in (rows or []):
        if not r.attribute: continue
        attr = _item_attribute_by_name(r.attribute, db)
        if attr is None: continue  # 🛡️ Skip invalid attributes
        db.add(ItemVariantAttribute(
            item_code=item_code,
            attribute_id=attr.id,
            attribute_name=r.attribute,
            attribute_value=r.value,
        ))


def _sync_item_attributes(item_code: str, rows, db: Session):
    from app.models import ItemAttributeMapping
    db.query(ItemAttributeMapping).filter(ItemAttributeMapping.item_code == item_code).delete()
    for r in (rows or []):
        if not r.attribute: continue
        attr = _item_attribute_by_name(r.attribute, db)
        if not attr: continue
        db.add(ItemAttributeMapping(
            item_code=item_code,
            attribute_id=attr.id,
            attribute_value=r.value or "",
        ))


def _sync_all_children(item_code: str, stock_uom_id: str, payload, db: Session):
    if payload.uom_conversions is not None: _sync_uom_conversions(item_code, stock_uom_id, payload.uom_conversions, db)
    if payload.barcodes is not None: _sync_barcodes(item_code, payload.barcodes, db)
    if payload.auto_reorder is not None: _sync_auto_reorder(item_code, payload.auto_reorder, db)
    if payload.supplier_items is not None: _sync_supplier_items(item_code, payload.supplier_items, db)
    if payload.customer_items is not None: _sync_customer_items(item_code, payload.customer_items, db)
    if payload.price_list_items is not None: _sync_price_list_items(item_code, payload.price_list_items, db)
    if payload.tax_mappings is not None: _sync_tax_mappings(item_code, payload.tax_mappings, db)
    if payload.company_defaults is not None: _sync_company_defaults(item_code, payload.company_defaults, db)
    if payload.variant_attributes is not None: _sync_variant_attributes(item_code, payload.variant_attributes, db)
    if payload.item_attributes is not None: _sync_item_attributes(item_code, payload.item_attributes, db)


# ══════════════════════════════════════════════════════════════
#  A.  ITEM GROUPS  — /groups/
# ══════════════════════════════════════════════════════════════

@router.post("/groups/", response_model=ItemGroupResponse, status_code=201)
def create_item_group(
    payload: ItemGroupCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "ItemGroup", "create")
    # Check if group already exists
    if db.query(ItemGroup).filter(ItemGroup.name == payload.name).first():
        raise HTTPException(400, f"Item Group '{payload.name}' already exists")
    
    # Validate parent group if provided
    if payload.parent_group_id:
        get_group_or_404(payload.parent_group_id, db)
    
    # Create the group
    group = ItemGroup(**payload.model_dump(exclude={"defaults", "taxes"}))
    db.add(group)
    db.flush()  # Get the ID
    
    # Add defaults
    for d in (payload.defaults or []):
        db.add(ItemGroupDefault(item_group_id=group.id, **d.model_dump()))
    
    # Add taxes
    for t in (payload.taxes or []):
        db.add(ItemGroupTax(item_group_id=group.id, **t.model_dump()))
    
    db.commit()
    
    # Return the group (it already has the ID from flush)
    # The group object is still valid and attached to the session
    return group


@router.get("/groups/", response_model=List[ItemGroupResponse])
def list_item_groups(
    is_active:  Optional[bool] = Query(None), is_group:   Optional[bool] = Query(None),
    parent_id:  Optional[str]  = Query(None), search:     Optional[str]  = Query(None),
    skip:  int = Query(0, ge=0), limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "ItemGroup", "read")
    q = db.query(ItemGroup).options(joinedload(ItemGroup.defaults), joinedload(ItemGroup.taxes))
    q = filter_query_by_owner(db, current_user, "ItemGroup", q, ItemGroup)
    if is_active is not None: q = q.filter(ItemGroup.is_active == is_active)
    if is_group is not None: q = q.filter(ItemGroup.is_group == is_group)
    if parent_id: q = q.filter(ItemGroup.parent_group_id == parent_id)
    if search: q = q.filter(ItemGroup.name.ilike(f"%{search}%"))
    return q.order_by(ItemGroup.name).offset(skip).limit(limit).all()


@router.get("/groups/tree", response_model=List[ItemGroupTreeResponse])
def get_item_group_tree(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "ItemGroup", "read")
    roots = db.query(ItemGroup).options(joinedload(ItemGroup.children)).filter(ItemGroup.parent_group_id == None).order_by(ItemGroup.name).all()
    return [_build_group_tree(r) for r in roots]


@router.get("/groups/{group_id}", response_model=ItemGroupResponse)
def get_item_group(
    group_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    group = db.query(ItemGroup).options(joinedload(ItemGroup.defaults), joinedload(ItemGroup.taxes)).filter(ItemGroup.id == group_id).first()
    if not group: raise HTTPException(status_code=404, detail=f"Item Group '{group_id}' not found")
    check_doc_permission(db, current_user, "ItemGroup", "read", record=group)
    return group


@router.put("/groups/{group_id}", response_model=ItemGroupResponse)
def update_item_group(
    group_id: str,
    payload: ItemGroupUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    group = get_group_or_404(group_id, db)
    check_doc_permission(db, current_user, "ItemGroup", "write", record=group)
    if payload.name and payload.name != group.name:
        if db.query(ItemGroup).filter(ItemGroup.name == payload.name).first(): raise HTTPException(400, f"Item Group '{payload.name}' already exists")
    if payload.parent_group_id:
        if payload.parent_group_id == group_id: raise HTTPException(400, "A group cannot be its own parent")
        get_group_or_404(payload.parent_group_id, db)
    for field, value in payload.model_dump(exclude_unset=True, exclude={"defaults", "taxes"}).items(): setattr(group, field, value)
    if payload.defaults is not None:
        db.query(ItemGroupDefault).filter(ItemGroupDefault.item_group_id == group_id).delete()
        for d in payload.defaults: db.add(ItemGroupDefault(item_group_id=group_id, **d.model_dump()))
    if payload.taxes is not None:
        db.query(ItemGroupTax).filter(ItemGroupTax.item_group_id == group_id).delete()
        for t in payload.taxes: db.add(ItemGroupTax(item_group_id=group_id, **t.model_dump()))
    db.commit()
    db.refresh(group)
    return group


@router.delete("/groups/{group_id}", status_code=204)
def delete_item_group(
    group_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    group = get_group_or_404(group_id, db)
    check_doc_permission(db, current_user, "ItemGroup", "delete", record=group)
    if db.query(ItemMaster).filter(ItemMaster.item_group_id == group_id).first(): raise HTTPException(400, "Cannot delete — items exist in this group. Reassign them first.")
    if db.query(ItemGroup).filter(ItemGroup.parent_group_id == group_id).first(): raise HTTPException(400, "Cannot delete — child groups exist. Delete or reassign them first.")
    db.delete(group)
    db.commit()


# ══════════════════════════════════════════════════════════════
#  B.  ITEM MASTER  — collection  /
# ══════════════════════════════════════════════════════════════

_CHILD_ARRAY_FIELDS = {
    "barcodes", "uom_conversions", "auto_reorder", "supplier_items",
    "customer_items", "price_list_items", "tax_mappings",
    "company_defaults", "variant_attributes", "item_attributes",
}


def _resolve_flat_fk_fields(payload_dict: dict, db: Session) -> dict:
    resolved = dict(payload_dict)
    if "tax_category" in resolved:
        cat = _tax_category_by_name(resolved.pop("tax_category"), db)
        resolved["tax_category_id"] = cat.id if cat else None
    for fk_field in ("income_account", "expense_account", "inventory_account"):
        if fk_field in resolved:
            resolved[fk_field] = _account_id_by_name(resolved[fk_field], db) or resolved[fk_field] \
                if not resolved[fk_field] else _account_id_by_name(resolved[fk_field], db)
    return resolved


@router.post("/", response_model=ItemMasterResponse, status_code=201)
def create_item(
    payload: ItemMasterCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Item", "create")
    try:
        if db.query(ItemMaster).filter(ItemMaster.item_code == payload.item_code).first():
            raise HTTPException(400, f"Item '{payload.item_code}' already exists")

        get_group_or_404(payload.item_group_id, db)
        payload.stock_uom_id = _validate_uom_exists(payload.stock_uom_id, "Stock", db)
        payload.purchase_uom_id = _validate_uom_exists(payload.purchase_uom_id, "Purchase", db)
        payload.sales_uom_id = _validate_uom_exists(payload.sales_uom_id, "Sales", db)
        payload.weight_uom_id = _validate_uom_exists(payload.weight_uom_id, "Weight", db)
        payload.manufacturing_uom_id = _validate_uom_exists(payload.manufacturing_uom_id, "Manufacturing", db)
        payload.production_uom_id = _validate_uom_exists(payload.production_uom_id, "Production", db)

        if payload.variant_of:
            template = db.query(ItemMaster).filter(ItemMaster.item_code == payload.variant_of).first()
            if not template: raise HTTPException(404, f"Template item '{payload.variant_of}' not found")
            if not template.has_variants: raise HTTPException(400, f"Item '{payload.variant_of}' is not a template (has_variants=False)")

        flat_data = payload.model_dump(exclude=_CHILD_ARRAY_FIELDS)
        flat_data = _resolve_flat_fk_fields(flat_data, db)
        if "barcode" in flat_data:
            raw_bc = flat_data.get("barcode")
            norm_bc = normalize_barcode(raw_bc) if raw_bc else None
            if norm_bc:
                bc_type = flat_data.get("barcode_type")
                if bc_type:
                    validate_barcode_format(norm_bc, bc_type)
                collision = check_barcode_uniqueness_across_sources(db, norm_bc)
                if collision:
                    raise HTTPException(400, collision["message"])
                flat_data["barcode"] = norm_bc
            else:
                flat_data["barcode"] = None

        item = ItemMaster(**flat_data)
        item.created_by = current_user.get("email") or "System"
        db.add(item)
        db.flush()
        _sync_all_children(item.item_code, item.stock_uom_id, payload, db)

        # 🛡️ Production: If log_activity fails, it will NOT crash the item creation
        try:
            log_activity(
                db=db,
                entity_type="Item",
                entity_id=item.item_code,
                action="CREATE",
                description="created this item",
                user_email=current_user.get("email") or current_user.get("sub") or "system"
            )
        except Exception as e:
            print(f"⚠️ Logging failed for item creation, but item saved: {e}")

        db.commit()
        db.refresh(item)
        return _enrich_item(item)

    except HTTPException:
        db.rollback()
        raise
    except IntegrityError as ie:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A unique constraint conflict occurred. Barcode may have been registered concurrently."
        )
    except Exception as e:
        db.rollback()
        import traceback
        tb = traceback.format_exc()
        print(f"🔴 FULL ERROR:\n{tb}")
        if "ForeignKeyViolation" in str(e):
            raise HTTPException(status_code=400, detail="One or more linked records (Customer, Supplier, etc.) are missing. Please select valid records and try again.")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}\nTraceback:\n{tb}")


@router.get("/")
def list_items(
    is_active: Optional[bool] = Query(None), is_stock_item: Optional[bool] = Query(None),
    is_sales_item: Optional[bool] = Query(None), is_purchase_item: Optional[bool] = Query(None),
    is_fixed_asset: Optional[bool] = Query(None), has_variants: Optional[bool] = Query(None),
    item_group_id: Optional[str] = Query(None), brand: Optional[str] = Query(None),
    search: Optional[str] = Query(None), skip: int = Query(0, ge=0), limit: int = Query(100, ge=1, le=1000),
    paginate: Optional[bool] = Query(False),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Item", "read")
    q = db.query(ItemMaster).options(joinedload(ItemMaster.item_group), joinedload(ItemMaster.stock_uom))
    q = filter_query_by_owner(db, current_user, "Item", q, ItemMaster)
    if is_active is not None: q = q.filter(ItemMaster.disabled == (not is_active))
    if is_stock_item is not None: q = q.filter(ItemMaster.is_stock_item == is_stock_item)
    if is_sales_item is not None: q = q.filter(ItemMaster.is_sales_item == is_sales_item)
    if is_purchase_item is not None: q = q.filter(ItemMaster.is_purchase_item == is_purchase_item)
    if is_fixed_asset is not None: q = q.filter(ItemMaster.is_fixed_asset == is_fixed_asset)
    if has_variants is not None: q = q.filter(ItemMaster.has_variants == has_variants)
    if item_group_id: q = q.filter(ItemMaster.item_group_id == item_group_id)
    if brand: q = q.filter(ItemMaster.brand.ilike(f"%{brand}%"))
    if search: q = q.filter(ItemMaster.item_code.ilike(f"%{search}%") | ItemMaster.item_name.ilike(f"%{search}%") | ItemMaster.brand.ilike(f"%{search}%") | ItemMaster.barcode.ilike(f"%{search}%"))
    
    total = q.count() if paginate else 0
    items = q.order_by(ItemMaster.item_name).offset(skip).limit(limit).all()
    
    result = []
    for item in items:
        d = {c.name: getattr(item, c.name) for c in item.__table__.columns}
        d["item_group_name"] = item.item_group.name if item.item_group else None
        d["stock_uom_name"] = item.stock_uom.uom_name if item.stock_uom else None
        result.append(d)
        
    if paginate:
        return {"items": result, "total": total}
    return result

@router.get("/zz-debug-schema-zz")
def debug_schema(db: Session = Depends(get_db)):
    schema = db.execute(text("SELECT current_schema()")).scalar()
    search_path = db.execute(text("SHOW search_path")).scalar()
    tables = db.execute(text(
        "SELECT tablename FROM pg_tables WHERE schemaname = current_schema() ORDER BY tablename"
    )).fetchall()
    schemas = db.execute(text(
        "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%'"
    )).scalars().all()
    return {
        "current_schema": schema,
        "search_path": search_path,
        "tables_in_current_schema": [t[0] for t in tables],
        "all_comp_schemas": schemas
    }

# ══════════════════════════════════════════════════════════════
#  C.  BARCODE LOOKUP  — /barcode/{barcode}
# ══════════════════════════════════════════════════════════════

@router.get("/barcode/{barcode}", response_model=ItemBarcodeLookupResponse)
def lookup_item_barcode(
    barcode: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Item", "read")
    result = lookup_barcode_unified(db, barcode)
    if not result or result.get("is_global_uom_only") or not result.get("item_code"):
        normalized = normalize_barcode(barcode)
        raise HTTPException(404, f"Barcode '{normalized}' not found")
    return ItemBarcodeLookupResponse(
        barcode=result["barcode"],
        item_code=result["item_code"],
        item_name=result["item_name"],
        uom_id=result["uom_id"],
        uom_name=result["uom_name"],
        barcode_type=result["barcode_type"],
        source=result["source"],
        conversion_factor=result["conversion_factor"],
        standard_rate=result["standard_rate"],
        selling_price=result["selling_price"],
        purchase_price=result["purchase_price"],
    )


@router.get("/barcode", include_in_schema=False)
@router.get("/barcode/", include_in_schema=False)
def lookup_item_barcode_empty(current_user: dict = Depends(get_current_user)):
    raise HTTPException(status_code=400, detail="Barcode cannot be empty")


# ══════════════════════════════════════════════════════════════
#  BARCODE TYPES & GENERATION ENDPOINTS
# ══════════════════════════════════════════════════════════════

@router.get("/barcode-types", response_model=List[BarcodeTypeInfo])
def get_barcode_types(current_user: dict = Depends(get_current_user)):
    """
    Returns supported barcode symbologies with technical metadata and generation capability.
    """
    return [BarcodeTypeInfo(**bt) for bt in BARCODE_TYPES_CATALOG]


@router.post("/generate-barcode", response_model=BarcodeGenerateResponse)
def generate_barcode(
    payload: BarcodeGenerateRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    User-triggered endpoint to allocate a unique, collision-free internal barcode.
    Currently allocates CODE128 formatted sequential barcodes.
    """
    generated_code = allocate_internal_barcode(db, barcode_type=payload.barcode_type)
    db.commit()
    return BarcodeGenerateResponse(
        barcode=generated_code,
        barcode_type=canonicalize_barcode_type(payload.barcode_type) or payload.barcode_type
    )


# ══════════════════════════════════════════════════════════════
#  D.  ITEM MASTER  — item endpoints  /{item_code}
# ══════════════════════════════════════════════════════════════

@router.get("/{item_code}", response_model=ItemMasterResponse)
def get_item(
    item_code: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    item = get_item_or_404(item_code, db)
    check_doc_permission(db, current_user, "Item", "read", record=item)
    return _enrich_item(item)


@router.put("/{item_code}", response_model=ItemMasterResponse)
def update_item(
    item_code: str, payload: ItemMasterUpdate, db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        item = get_item_or_404(item_code, db)
        check_doc_permission(db, current_user, "Item", "write", record=item)
        if payload.item_group_id: get_group_or_404(payload.item_group_id, db)
        if payload.purchase_uom_id: payload.purchase_uom_id = _validate_uom_exists(payload.purchase_uom_id, "Purchase", db)
        if payload.sales_uom_id: payload.sales_uom_id = _validate_uom_exists(payload.sales_uom_id, "Sales", db)
        if payload.weight_uom_id: payload.weight_uom_id = _validate_uom_exists(payload.weight_uom_id, "Weight", db)
        if payload.manufacturing_uom_id: payload.manufacturing_uom_id = _validate_uom_exists(payload.manufacturing_uom_id, "Manufacturing", db)
        if payload.production_uom_id: payload.production_uom_id = _validate_uom_exists(payload.production_uom_id, "Production", db)

        restricted = {"has_serial_no": item.has_serial_no, "has_batch_no": item.has_batch_no, "valuation_method": item.valuation_method}
        has_txns = _has_stock_transactions(item_code, db)
        if has_txns:
            for field, original in restricted.items():
                new_val = payload.model_dump(exclude_unset=True).get(field)
                if new_val is not None and str(new_val) != str(original):
                    raise HTTPException(400, f"Cannot change '{field}' after stock transactions exist for this item.")

        if payload.has_variants is False and item.has_variants:
            if db.query(ItemMaster).filter(ItemMaster.variant_of == item_code).first():
                raise HTTPException(400, "Cannot disable 'has_variants' — variants exist for this item.")

        flat_updates = payload.model_dump(exclude_unset=True, exclude=_CHILD_ARRAY_FIELDS)
        flat_updates = _resolve_flat_fk_fields(flat_updates, db)
        if "barcode" in flat_updates:
            raw_bc = flat_updates.get("barcode")
            norm_bc = normalize_barcode(raw_bc) if raw_bc else None
            if norm_bc:
                bc_type = flat_updates.get("barcode_type") or item.barcode_type
                if bc_type:
                    validate_barcode_format(norm_bc, bc_type)
                collision = check_barcode_uniqueness_across_sources(
                    db, norm_bc, exclude_item_code=item_code
                )
                if collision:
                    raise HTTPException(400, collision["message"])
                flat_updates["barcode"] = norm_bc
            else:
                flat_updates["barcode"] = None

        for field, value in flat_updates.items():
            old_value = getattr(item, field, None)
            if old_value == value: continue
            if field == "image":
                description = "changed item image"
            else:
                description = f"changed {field.replace('_', ' ').title()}"
            try:
                log_activity(
                    db=db, entity_type="Item", entity_id=item_code, action="UPDATE",
                    description=description, user_email=current_user.get("email") or current_user.get("sub") or "system"
                )
            except:
                pass # Never crash on Activity Log failure

        item.updated_by = current_user.get("email") or "System"
        for field, value in flat_updates.items(): setattr(item, field, value)
        _sync_all_children(item_code, item.stock_uom_id, payload, db)
        db.commit()
        db.expire_all()
        item = get_item_or_404(item_code, db)
        return _enrich_item(item)

    except HTTPException:
        db.rollback()
        raise
    except IntegrityError as ie:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A unique constraint conflict occurred. Barcode may have been registered concurrently."
        )
    except Exception as e:
        db.rollback()
        print(f"🔴 FULL ERROR: {repr(e)}")   # ← add this line
        if "ForeignKeyViolation" in str(e):
            raise HTTPException(status_code=400, detail="One or more linked records (Customer, Supplier, etc.) are missing. Please select valid records and try again.")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/{item_code}", status_code=204)
def delete_item(
    item_code: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    item = get_item_or_404(item_code, db)
    check_doc_permission(db, current_user, "Item", "delete", record=item)
    if db.query(ItemMaster).filter(ItemMaster.variant_of == item_code).first(): raise HTTPException(400, "Cannot delete template item — variants exist. Delete variants first.")
    if _has_stock_transactions(item_code, db): raise HTTPException(400, "Cannot delete item — linked transactions (Opportunities, Quotations, or Sales Orders) exist. Disable it instead.")
    db.delete(item)
    db.commit()


# ══════════════════════════════════════════════════════════════
#  E.  STOCK UOM CHANGE  — /{item_code}/change-stock-uom
# ══════════════════════════════════════════════════════════════

@router.post("/{item_code}/change-stock-uom", response_model=ItemMasterResponse)
def change_stock_uom(
    item_code: str,
    payload: ChangeStockUOMRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    item = get_item_or_404(item_code, db)
    check_doc_permission(db, current_user, "Item", "write", record=item)
    resolved_uom_id = _validate_uom_exists(payload.new_stock_uom_id, "New stock", db)
    if item.stock_uom_id == resolved_uom_id: raise HTTPException(400, "New stock UOM is the same as the current stock UOM.")
    if _has_stock_transactions(item_code, db): raise HTTPException(400, "Cannot change stock UOM after transactions exist. Create a new item and transfer stock instead.")
    db.query(ItemUOMConversion).filter(ItemUOMConversion.item_id == item_code).delete()
    item.stock_uom_id = resolved_uom_id
    _ensure_stock_uom_in_conversions(item_code, resolved_uom_id, db)
    db.commit()
    db.refresh(item)
    return _enrich_item(item)


# ══════════════════════════════════════════════════════════════
#  F.  VARIANTS  — /{item_code}/variants
# ══════════════════════════════════════════════════════════════

@router.get("/{item_code}/variants", response_model=List[ItemVariantSummary])
def list_item_variants(
    item_code: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    item = get_item_or_404(item_code, db)
    check_doc_permission(db, current_user, "Item", "read", record=item)
    if not item.has_variants: raise HTTPException(400, f"Item '{item_code}' is not a template item.")
    return db.query(ItemMaster).filter(ItemMaster.variant_of == item_code).order_by(ItemMaster.item_code).all()


# ══════════════════════════════════════════════════════════════
#  G.  ITEM UOM CONVERSIONS  — /{item_code}/uoms
# ══════════════════════════════════════════════════════════════

@router.get("/{item_code}/uoms")
def get_item_uoms(
    item_code: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    item = get_item_or_404(item_code, db)
    check_doc_permission(db, current_user, "Item", "read", record=item)
    rows = db.query(ItemUOMConversion).options(joinedload(ItemUOMConversion.uom)).filter(ItemUOMConversion.item_id == item_code).order_by(ItemUOMConversion.packaging_level).all()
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
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Item", "read")
    activities = db.query(ActivityLog).filter(ActivityLog.entity_type == "Item", ActivityLog.entity_id == item_code).order_by(ActivityLog.created_at.desc()).offset(skip).limit(limit).all()
    return activities


@router.post("/{item_code}/image")
async def upload_item_image(item_code: str, file: UploadFile = File(...), db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    item = get_item_or_404(item_code, db)
    check_doc_permission(db, current_user, "Item", "write", record=item)
    upload_dir = os.path.join(UPLOAD_DIR, "items")
    os.makedirs(upload_dir, exist_ok=True)
    file_extension = os.path.splitext(file.filename)[1]
    safe_filename = f"{item_code}_{uuid.uuid4().hex}{file_extension}"
    file_path = os.path.join(upload_dir, safe_filename)
    with open(file_path, "wb") as buffer: shutil.copyfileobj(file.file, buffer)
    image_url = f"/uploads/items/{safe_filename}"
    item.image = image_url
    db.commit()
    db.refresh(item)
    return {"url": image_url}


@router.post("/{item_code}/todos")
async def create_item_todo(item_code: str, todo: TodoCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    item = get_item_or_404(item_code, db)
    check_doc_permission(db, current_user, "Item", "write", record=item)
    user_email = current_user.get("email")
    title = f"Todo: {todo.priority}"
    if todo.comment: title = f"Todo: {todo.comment[:50]}{'...' if len(todo.comment) > 50 else ''}"
    db_todo = Task(
        lead_id=item_code, title=title, description=todo.comment or "", due_date=todo.due_date if todo.due_date else None,
        assigned_to=todo.assigned_to, assigned_group=todo.assign_to_group, priority=todo.priority,
        status="Open", created_by=user_email, created_at=get_utc_now()
    )
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    try:
        log_activity(
            db=db, entity_type="Item", entity_id=item_code, action="TASK",
            description=f"added a todo '{todo.priority}' task", user_email=user_email
        )
    except:
        pass
    return db_todo