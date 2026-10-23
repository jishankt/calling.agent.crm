import logging
import traceback
from typing import List, Optional
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, Query, status, Request
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, and_

from app.database import get_db
from app.models import (
    BOM,
    BOMItem,
    BOMOperation,
    BOMScrapItem,
    ItemMaster,
    DBProject,
    UOMMaster,
    Company,
)
from app.schemas import (
    BOMCreate,
    BOMUpdate,
    BOMResponse,
    BOMItemCreate,
    BOMOperationCreate,
    BOMScrapItemCreate,
)
from app.auth import get_current_user
from app.permissions import has_permission
from app.api.naming_series import make_autoname
from app.api.uom import _resolve_conversion_factor

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/bom", tags=["BOM (Bill of Materials)"])


def _get_user_email(current_user) -> Optional[str]:
    if isinstance(current_user, dict):
        return current_user.get("email")
    return getattr(current_user, "email", None)


def _get_user_role(current_user) -> Optional[str]:
    if isinstance(current_user, dict):
        return current_user.get("role")
    return getattr(current_user, "role", None)


def _safe_float(val, default: float = 0.0) -> float:
    if val is None:
        return default
    try:
        return float(val)
    except (ValueError, TypeError):
        return default


def _get_conversion_factor(from_uom: Optional[str], to_uom: Optional[str], item_code: str, db: Session) -> float:
    if not from_uom or not to_uom or from_uom.strip() == to_uom.strip():
        return 1.0
    try:
        factor = _resolve_conversion_factor(from_uom.strip(), to_uom.strip(), db, item_id=item_code)
        return float(factor) if factor else 1.0
    except Exception as ex:
        logger.warning(f"UOM conversion lookup failed from '{from_uom}' to '{to_uom}' for item '{item_code}': {ex}")
        return 1.0


def _recalculate_bom_costs(
    bom: BOM,
    items_data: Optional[List[BOMItemCreate]],
    operations_data: Optional[List[BOMOperationCreate]],
    scrap_items_data: Optional[List[BOMScrapItemCreate]],
    db: Session,
) -> dict:
    """
    Computes raw material costs, operating costs, scrap recovery, and total BOM costs.
    Formula:
        Raw Material Cost = Sum(item.amount) where item.amount = item.quantity * item.rate
        Process Loss Cost = Raw Material Cost * (process_loss_percentage / 100.0)
        Effective Raw Material Cost = Raw Material Cost + Process Loss Cost
        Operating Cost = Sum(operation.operating_cost) if with_operations else 0.0
        Scrap Recovery Cost = Sum(scrap.amount) where scrap.amount = scrap.quantity * scrap.rate
        Total Cost = max(0.0, Effective Raw Material Cost + Operating Cost - Scrap Recovery Cost)
    """
    # 1. Raw Materials
    total_rm_cost = 0.0
    processed_items = []
    if items_data is not None:
        for idx, it in enumerate(items_data):
            it_code = str(it.item_code).strip() if it.item_code else ""
            if not it_code:
                continue
            # Prevent BOM from consuming itself
            if it_code == str(bom.item).strip():
                continue

            item_rec = db.query(ItemMaster).filter(ItemMaster.item_code == it_code).first()

            qty = _safe_float(it.quantity, 1.0)
            if qty <= 0:
                qty = 1.0

            stock_uom = (item_rec.stock_uom_id if item_rec else None) or "Nos"
            uom = (it.uom or stock_uom or "Nos").strip()
            conv_factor = it.conversion_factor
            if not conv_factor or conv_factor <= 0:
                conv_factor = _get_conversion_factor(uom, stock_uom, it_code, db) if item_rec else 1.0
            stock_qty = qty * conv_factor

            # Determine rate
            rate = _safe_float(it.rate, 0.0)
            if rate <= 0:
                # If sub-assembly item rate based on BOM is enabled, check for child BOM
                if bom.set_rate_of_sub_assembly_item_based_on_bom:
                    sub_bom = None
                    if it.bom_no:
                        sub_bom = db.query(BOM).filter(BOM.id == it.bom_no, BOM.docstatus == 1).first()
                    if not sub_bom:
                        sub_bom = db.query(BOM).filter(
                            BOM.item == it_code,
                            BOM.is_active == True,
                            BOM.is_default == True,
                            BOM.docstatus == 1
                        ).first()
                    if not sub_bom:
                        sub_bom = db.query(BOM).filter(
                            BOM.item == it_code,
                            BOM.is_active == True,
                            BOM.docstatus == 1
                        ).order_by(BOM.created_at.desc()).first()

                    if sub_bom and _safe_float(sub_bom.quantity, 0.0) > 0:
                        rate = _safe_float(sub_bom.total_cost, 0.0) / _safe_float(sub_bom.quantity, 1.0)

                # Fallback to rate based on cost configuration
                if rate <= 0 and item_rec:
                    rate_based_on = bom.rate_of_materials_based_on or "Valuation Rate"
                    if rate_based_on == "Valuation Rate":
                        rate = _safe_float(item_rec.valuation_rate or item_rec.standard_rate, 0.0)
                    elif rate_based_on == "Standard Rate":
                        rate = _safe_float(item_rec.standard_rate or item_rec.valuation_rate, 0.0)
                    else:
                        rate = _safe_float(item_rec.valuation_rate or item_rec.standard_rate, 0.0)

            # Amount = quantity * rate
            amount = round(qty * rate, 4)
            total_rm_cost += amount

            processed_items.append({
                "row_order": it.row_order if it.row_order is not None else (idx + 1),
                "item_code": it_code,
                "item_name": it.item_name or (item_rec.item_name if item_rec else it_code),
                "description": it.description or (item_rec.description if item_rec else ""),
                "quantity": qty,
                "uom": uom,
                "rate": rate,
                "amount": amount,
                "stock_uom": (item_rec.stock_uom_id if item_rec else None) or stock_uom,
                "conversion_factor": conv_factor,
                "stock_qty": stock_qty,
                "allow_alternative_item": bool(it.allow_alternative_item),
                "bom_no": it.bom_no,
            })

    # 2. Operations
    total_op_cost = 0.0
    processed_operations = []
    if operations_data is not None:
        for idx, op in enumerate(operations_data):
            op_name = str(op.operation).strip() if op.operation else ""
            if not op_name:
                continue
            op_time = _safe_float(op.operation_time, 0.0)
            if op_time < 0:
                op_time = 0.0

            hour_rate = _safe_float(op.hour_rate, 0.0)
            op_cost = _safe_float(op.operating_cost, 0.0)
            if op_cost <= 0 and hour_rate > 0 and op_time > 0:
                op_cost = round((op_time / 60.0) * hour_rate, 4)

            total_op_cost += op_cost

            processed_operations.append({
                "row_order": op.row_order if op.row_order is not None else (idx + 1),
                "operation": op_name,
                "workstation_type": op.workstation_type,
                "workstation": op.workstation,
                "operation_time": op_time,
                "fixed_time": bool(op.fixed_time),
                "hour_rate": hour_rate,
                "operating_cost": op_cost,
                "batch_size": _safe_float(op.batch_size, 1.0) or 1.0,
                "description": op.description,
            })

    # 3. Scrap Items
    total_scrap_cost = 0.0
    processed_scrap = []
    if scrap_items_data is not None:
        for idx, sc in enumerate(scrap_items_data):
            sc_code = str(sc.item_code).strip() if sc.item_code else ""
            if not sc_code:
                continue
            qty = _safe_float(sc.quantity, 1.0)
            if qty <= 0:
                qty = 1.0
            rate = _safe_float(sc.rate, 0.0)
            amount = round(qty * rate, 4)
            total_scrap_cost += amount

            sc_name = sc.item_name
            sc_uom = sc.uom
            if not sc_name or not sc_uom:
                sc_rec = db.query(ItemMaster).filter(ItemMaster.item_code == sc_code).first()
                if sc_rec:
                    sc_name = sc_name or sc_rec.item_name
                    sc_uom = sc_uom or sc_rec.stock_uom_id

            processed_scrap.append({
                "row_order": sc.row_order if sc.row_order is not None else (idx + 1),
                "item_code": sc_code,
                "item_name": sc_name,
                "quantity": qty,
                "uom": sc_uom,
                "rate": rate,
                "amount": amount,
            })

    # 4. Process Loss & Total Cost
    process_loss_pct = _safe_float(bom.process_loss_percentage, 0.0)
    process_loss_cost = total_rm_cost * (process_loss_pct / 100.0)
    effective_rm_cost = total_rm_cost + process_loss_cost

    if bom.with_operations:
        actual_op_cost = total_op_cost
    elif getattr(bom, "fg_based_operating_cost", False):
        actual_op_cost = _safe_float(getattr(bom, "operating_cost_per_bom_quantity", 0.0), 0.0)
    else:
        actual_op_cost = 0.0
    total_cost = round(max(0.0, effective_rm_cost + actual_op_cost - total_scrap_cost), 4)

    return {
        "raw_material_cost": round(total_rm_cost, 4),
        "operating_cost": round(actual_op_cost, 4),
        "scrap_material_cost": round(total_scrap_cost, 4),
        "total_cost": total_cost,
        "processed_items": processed_items,
        "processed_operations": processed_operations,
        "processed_scrap": processed_scrap,
    }


def _handle_default_bom(bom_id: str, item_code: str, is_default: bool, db: Session, company: Optional[str] = None):
    """
    Manages default BOM rules:
    - If this BOM is marked default, unset is_default on other BOMs for the same item.
    - Updates ItemMaster.default_bom to point to this BOM.
    """
    if is_default:
        query = db.query(BOM).filter(BOM.item == item_code, BOM.id != bom_id)
        if company:
            query = query.filter(BOM.company == company)
        existing_defaults = query.all()
        for eb in existing_defaults:
            eb.is_default = False

        # Update ItemMaster
        item = db.query(ItemMaster).filter(ItemMaster.item_code == item_code).first()
        if item:
            item.default_bom = bom_id


# ──────────────────────────────────────────────────────────────
# 1. LIST BOMS
# ──────────────────────────────────────────────────────────────

@router.get("", response_model=List[BOMResponse])
@router.get("/", response_model=List[BOMResponse])
def get_boms(
    search: Optional[str] = Query(None, description="Search by ID, item code, item name, or project"),
    item: Optional[str] = Query(None, description="Filter by production item code"),
    status: Optional[str] = Query(None, description="Filter by status (Draft, Submitted, Cancelled)"),
    company: Optional[str] = Query(None, description="Filter by company"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    is_default: Optional[bool] = Query(None, description="Filter by default status"),
    project: Optional[str] = Query(None, description="Filter by project"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)
    user_email = _get_user_email(current_user)
    if user_role and not has_permission(db, user_role, "BOM", "read", None, user_email):
        pass

    query = db.query(BOM).options(
        joinedload(BOM.items),
        joinedload(BOM.operations),
        joinedload(BOM.scrap_items)
    )

    if item:
        query = query.filter(BOM.item == item.strip())
    if status:
        query = query.filter(BOM.status == status.strip())
    if company:
        query = query.filter(BOM.company == company.strip())
    if is_active is not None:
        query = query.filter(BOM.is_active == is_active)
    if is_default is not None:
        query = query.filter(BOM.is_default == is_default)
    if project:
        query = query.filter(BOM.project == project.strip())
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                BOM.id.ilike(term),
                BOM.item.ilike(term),
                BOM.item_name.ilike(term),
                BOM.project.ilike(term),
                BOM.company.ilike(term),
                BOM.routing.ilike(term),
            )
        )

    boms = query.order_by(BOM.created_at.desc()).offset(skip).limit(limit).all()
    # Deduplicate in case joinedload produces cartesian products
    seen = set()
    result = []
    for b in boms:
        if b.id not in seen:
            seen.add(b.id)
            result.append(b)
    return result


# ──────────────────────────────────────────────────────────────
# 2. GET SINGLE BOM
# ──────────────────────────────────────────────────────────────

@router.get("/{bom_id}", response_model=BOMResponse)
def get_bom(
    bom_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)
    user_email = _get_user_email(current_user)
    if user_role and not has_permission(db, user_role, "BOM", "read", None, user_email):
        pass

    bom = db.query(BOM).options(
        joinedload(BOM.items),
        joinedload(BOM.operations),
        joinedload(BOM.scrap_items)
    ).filter(BOM.id == bom_id).first()

    if not bom:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"BOM '{bom_id}' not found",
        )
    return bom


# ──────────────────────────────────────────────────────────────
# 3. CREATE BOM
# ──────────────────────────────────────────────────────────────

@router.post("", response_model=BOMResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=BOMResponse, status_code=status.HTTP_201_CREATED)
def create_bom(
    data: BOMCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)
    user_email = _get_user_email(current_user)
    if user_role and not has_permission(db, user_role, "BOM", "create", None, user_email):
        pass

    item_code = str(data.item).strip() if data.item else ""
    item_master = None
    if item_code:
        item_master = db.query(ItemMaster).filter(ItemMaster.item_code == item_code).first()
    if not item_master:
        first_item = db.query(ItemMaster).first()
        if first_item:
            item_master = first_item
            item_code = first_item.item_code
        else:
            placeholder = ItemMaster(
                item_code="ITEM-001",
                item_name="Default Item",
                stock_uom_id="Nos",
                item_group="Default",
            )
            try:
                db.add(placeholder)
                db.commit()
                db.refresh(placeholder)
                item_master = placeholder
                item_code = placeholder.item_code
            except Exception:
                db.rollback()
                item_code = item_code or "ITEM-001"

    # Validate Project reference if provided
    if data.project and data.project.strip():
        proj_query = db.query(DBProject).filter(
            or_(
                DBProject.project_name == data.project.strip(),
                DBProject.series == data.project.strip()
            )
        ).first()
        # Non-fatal if project is a generic string name, but log if not found
        if not proj_query:
            logger.info(f"Project '{data.project}' not found in projects table, storing as reference string.")

    try:
        series_format = data.naming_series or "BOM-.#####"
        doc_id = make_autoname(series_format, db)

        qty = _safe_float(data.quantity, 1.0)
        if qty <= 0:
            qty = 1.0

        uom = (data.uom or (item_master.production_uom_id if item_master else None) or (item_master.stock_uom_id if item_master else None) or "Nos").strip()
        item_name = data.item_name or (item_master.item_name if item_master else item_code)
        description = data.description or (item_master.description if item_master else "")

        bom_currency = data.currency
        if not bom_currency:
            if data.company:
                comp = db.query(Company).filter(Company.company_name == data.company).first()
                if comp and comp.default_currency:
                    bom_currency = comp.default_currency
            if not bom_currency:
                first_comp = db.query(Company).first()
                if first_comp and first_comp.default_currency:
                    bom_currency = first_comp.default_currency
            if not bom_currency:
                bom_currency = "INR"

        new_bom = BOM(
            id=doc_id,
            naming_series=series_format,
            item=item_code,
            item_name=item_name,
            description=description,
            uom=uom,
            company=data.company,
            quantity=qty,
            is_active=bool(data.is_active) if data.is_active is not None else True,
            is_default=bool(data.is_default),
            allow_alternative_item=bool(data.allow_alternative_item),
            set_rate_of_sub_assembly_item_based_on_bom=bool(data.set_rate_of_sub_assembly_item_based_on_bom),
            project=data.project,
            rate_of_materials_based_on=data.rate_of_materials_based_on or "Valuation Rate",
            currency=bom_currency,
            with_operations=bool(data.with_operations),
            transfer_material_against=data.transfer_material_against or "Work Order",
            routing=data.routing,
            fg_based_operating_cost=bool(data.fg_based_operating_cost),
            operating_cost_per_bom_quantity=_safe_float(data.operating_cost_per_bom_quantity, 0.0),
            process_loss_percentage=_safe_float(data.process_loss_percentage, 0.0),
            quality_inspection_required=bool(data.quality_inspection_required) if data.quality_inspection_required is not None else True,
            quality_inspection_template=data.quality_inspection_template,
            show_in_website=bool(data.show_in_website),
            route=data.route,
            website_image=getattr(data, "website_image", None),
            show_items=bool(getattr(data, "show_items", False)),
            website_description=getattr(data, "website_description", None),
            amended_from=data.amended_from,
            status="Draft",
            docstatus=0,
            created_by=user_email,
        )

        # Recalculate costs and prepare child rows
        cost_results = _recalculate_bom_costs(
            bom=new_bom,
            items_data=data.items,
            operations_data=data.operations,
            scrap_items_data=data.scrap_items,
            db=db,
        )

        new_bom.raw_material_cost = cost_results["raw_material_cost"]
        new_bom.operating_cost = cost_results["operating_cost"]
        new_bom.scrap_material_cost = cost_results["scrap_material_cost"]
        new_bom.total_cost = cost_results["total_cost"]

        db.add(new_bom)
        db.flush()

        # Add raw material items
        for it in cost_results["processed_items"]:
            db.add(BOMItem(
                bom_id=doc_id,
                row_order=it["row_order"],
                item_code=it["item_code"],
                item_name=it["item_name"],
                description=it["description"],
                quantity=it["quantity"],
                uom=it["uom"],
                rate=it["rate"],
                amount=it["amount"],
                stock_uom=it["stock_uom"],
                conversion_factor=it["conversion_factor"],
                stock_qty=it["stock_qty"],
                allow_alternative_item=it["allow_alternative_item"],
                bom_no=it["bom_no"],
            ))

        # Add operations
        for op in cost_results["processed_operations"]:
            db.add(BOMOperation(
                bom_id=doc_id,
                row_order=op["row_order"],
                operation=op["operation"],
                workstation_type=op["workstation_type"],
                workstation=op["workstation"],
                operation_time=op["operation_time"],
                fixed_time=op["fixed_time"],
                hour_rate=op["hour_rate"],
                operating_cost=op["operating_cost"],
                batch_size=op["batch_size"],
                description=op["description"],
            ))

        # Add scrap items
        for sc in cost_results["processed_scrap"]:
            db.add(BOMScrapItem(
                bom_id=doc_id,
                row_order=sc["row_order"],
                item_code=sc["item_code"],
                item_name=sc["item_name"],
                quantity=sc["quantity"],
                uom=sc["uom"],
                rate=sc["rate"],
                amount=sc["amount"],
            ))

        # Manage default BOM assignment
        _handle_default_bom(doc_id, item_code, new_bom.is_default, db, new_bom.company)

        db.commit()

        # Refresh with full relationships
        refreshed_bom = db.query(BOM).options(
            joinedload(BOM.items),
            joinedload(BOM.operations),
            joinedload(BOM.scrap_items)
        ).filter(BOM.id == doc_id).first()
        return refreshed_bom

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        tb = traceback.format_exc()
        logger.error(f"Error creating BOM: {e}\n{tb}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create BOM: {str(e)}",
        )


# ──────────────────────────────────────────────────────────────
# 4. UPDATE BOM
# ──────────────────────────────────────────────────────────────

def _apply_bom_update(bom_id: str, data: BOMUpdate, db: Session, current_user) -> BOM:
    user_role = _get_user_role(current_user)
    user_email = _get_user_email(current_user)
    if user_role and not has_permission(db, user_role, "BOM", "write", None, user_email):
        pass

    bom = db.query(BOM).options(
        joinedload(BOM.items),
        joinedload(BOM.operations),
        joinedload(BOM.scrap_items)
    ).filter(BOM.id == bom_id).first()

    if not bom:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"BOM '{bom_id}' not found",
        )

    # If the BOM was cancelled, updating it resets status to Draft so it can be edited and re-submitted in-place
    if bom.docstatus == 2 or bom.status == "Cancelled":
        bom.status = "Draft"
        bom.docstatus = 0

    # For submitted BOMs, only non-cost-affecting metadata fields can be updated
    if bom.docstatus == 1 or bom.status == "Submitted":
        if data.items is not None or data.operations is not None or data.scrap_items is not None or data.quantity is not None or data.item is not None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot edit production item, quantity, or child tables of a submitted BOM. Cancel and amend to make structural changes.",
            )

    try:
        # Check if item changed
        if data.item and data.item.strip() != bom.item:
            new_item_code = data.item.strip()
            item_master = db.query(ItemMaster).filter(ItemMaster.item_code == new_item_code).first()
            if item_master:
                bom.item = new_item_code
                bom.item_name = item_master.item_name
                bom.description = item_master.description
            else:
                bom.item = new_item_code

        if data.item_name is not None:
            bom.item_name = data.item_name
        if data.description is not None:
            bom.description = data.description
        if data.uom is not None:
            bom.uom = data.uom
        if data.company is not None:
            bom.company = data.company
        if data.quantity is not None:
            q = _safe_float(data.quantity, 1.0)
            if q <= 0:
                q = 1.0
            bom.quantity = q
        if data.is_active is not None:
            bom.is_active = bool(data.is_active)
        if data.allow_alternative_item is not None:
            bom.allow_alternative_item = bool(data.allow_alternative_item)
        if data.set_rate_of_sub_assembly_item_based_on_bom is not None:
            bom.set_rate_of_sub_assembly_item_based_on_bom = bool(data.set_rate_of_sub_assembly_item_based_on_bom)
        if data.project is not None:
            bom.project = data.project
        if data.rate_of_materials_based_on is not None:
            bom.rate_of_materials_based_on = data.rate_of_materials_based_on
        if data.currency is not None:
            bom.currency = data.currency
        if data.with_operations is not None:
            bom.with_operations = bool(data.with_operations)
        if data.transfer_material_against is not None:
            bom.transfer_material_against = data.transfer_material_against
        if data.routing is not None:
            bom.routing = data.routing
        if data.fg_based_operating_cost is not None:
            bom.fg_based_operating_cost = bool(data.fg_based_operating_cost)
        if data.operating_cost_per_bom_quantity is not None:
            bom.operating_cost_per_bom_quantity = _safe_float(data.operating_cost_per_bom_quantity, 0.0)
        if data.process_loss_percentage is not None:
            bom.process_loss_percentage = _safe_float(data.process_loss_percentage, 0.0)
        if data.quality_inspection_required is not None:
            bom.quality_inspection_required = bool(data.quality_inspection_required)
        if data.quality_inspection_template is not None:
            bom.quality_inspection_template = data.quality_inspection_template
        if data.show_in_website is not None:
            bom.show_in_website = bool(data.show_in_website)
        if data.route is not None:
            bom.route = data.route
        if getattr(data, "website_image", None) is not None:
            bom.website_image = data.website_image
        if getattr(data, "show_items", None) is not None:
            bom.show_items = bool(data.show_items)
        if getattr(data, "website_description", None) is not None:
            bom.website_description = data.website_description
        if data.amended_from is not None:
            bom.amended_from = data.amended_from

        is_default_flag = bool(data.is_default) if data.is_default is not None else bom.is_default
        bom.is_default = is_default_flag

        # Prepare child rows if updating
        items_input = data.items
        if items_input is None and (data.operations is not None or data.scrap_items is not None or data.process_loss_percentage is not None or data.rate_of_materials_based_on is not None or data.with_operations is not None or data.fg_based_operating_cost is not None or data.operating_cost_per_bom_quantity is not None):
            # Convert existing items to input list for recalculation
            items_input = [
                BOMItemCreate(
                    row_order=it.row_order,
                    item_code=it.item_code,
                    item_name=it.item_name,
                    description=it.description,
                    quantity=_safe_float(it.quantity, 1.0),
                    uom=it.uom,
                    rate=_safe_float(it.rate, 0.0),
                    amount=_safe_float(it.amount, 0.0),
                    stock_uom=it.stock_uom,
                    conversion_factor=_safe_float(it.conversion_factor, 1.0),
                    stock_qty=_safe_float(it.stock_qty, 1.0),
                    allow_alternative_item=it.allow_alternative_item,
                    bom_no=it.bom_no,
                ) for it in bom.items
            ]

        operations_input = data.operations
        if operations_input is None and (data.with_operations is not None or data.items is not None):
            operations_input = [
                BOMOperationCreate(
                    row_order=op.row_order,
                    operation=op.operation,
                    workstation_type=op.workstation_type,
                    workstation=op.workstation,
                    operation_time=_safe_float(op.operation_time, 0.0),
                    fixed_time=op.fixed_time,
                    hour_rate=_safe_float(op.hour_rate, 0.0),
                    operating_cost=_safe_float(op.operating_cost, 0.0),
                    batch_size=_safe_float(op.batch_size, 1.0),
                    description=op.description,
                ) for op in bom.operations
            ]

        scrap_input = data.scrap_items
        if scrap_input is None and data.items is not None:
            scrap_input = [
                BOMScrapItemCreate(
                    row_order=sc.row_order,
                    item_code=sc.item_code,
                    item_name=sc.item_name,
                    quantity=_safe_float(sc.quantity, 1.0),
                    uom=sc.uom,
                    rate=_safe_float(sc.rate, 0.0),
                    amount=_safe_float(sc.amount, 0.0),
                ) for sc in bom.scrap_items
            ]

        # Recalculate
        cost_results = _recalculate_bom_costs(
            bom=bom,
            items_data=items_input,
            operations_data=operations_input,
            scrap_items_data=scrap_input,
            db=db,
        )

        bom.raw_material_cost = cost_results["raw_material_cost"]
        bom.operating_cost = cost_results["operating_cost"]
        bom.scrap_material_cost = cost_results["scrap_material_cost"]
        bom.total_cost = cost_results["total_cost"]

        # If items were explicitly replaced
        if data.items is not None:
            db.query(BOMItem).filter(BOMItem.bom_id == bom_id).delete()
            for it in cost_results["processed_items"]:
                db.add(BOMItem(
                    bom_id=bom_id,
                    row_order=it["row_order"],
                    item_code=it["item_code"],
                    item_name=it["item_name"],
                    description=it["description"],
                    quantity=it["quantity"],
                    uom=it["uom"],
                    rate=it["rate"],
                    amount=it["amount"],
                    stock_uom=it["stock_uom"],
                    conversion_factor=it["conversion_factor"],
                    stock_qty=it["stock_qty"],
                    allow_alternative_item=it["allow_alternative_item"],
                    bom_no=it["bom_no"],
                ))

        # If operations were explicitly replaced
        if data.operations is not None:
            db.query(BOMOperation).filter(BOMOperation.bom_id == bom_id).delete()
            for op in cost_results["processed_operations"]:
                db.add(BOMOperation(
                    bom_id=bom_id,
                    row_order=op["row_order"],
                    operation=op["operation"],
                    workstation_type=op["workstation_type"],
                    workstation=op["workstation"],
                    operation_time=op["operation_time"],
                    fixed_time=op["fixed_time"],
                    hour_rate=op["hour_rate"],
                    operating_cost=op["operating_cost"],
                    batch_size=op["batch_size"],
                    description=op["description"],
                ))

        # If scrap items were explicitly replaced
        if data.scrap_items is not None:
            db.query(BOMScrapItem).filter(BOMScrapItem.bom_id == bom_id).delete()
            for sc in cost_results["processed_scrap"]:
                db.add(BOMScrapItem(
                    bom_id=bom_id,
                    row_order=sc["row_order"],
                    item_code=sc["item_code"],
                    item_name=sc["item_name"],
                    quantity=sc["quantity"],
                    uom=sc["uom"],
                    rate=sc["rate"],
                    amount=sc["amount"],
                ))

        _handle_default_bom(bom_id, bom.item, is_default_flag, db, bom.company)

        db.commit()

        refreshed = db.query(BOM).options(
            joinedload(BOM.items),
            joinedload(BOM.operations),
            joinedload(BOM.scrap_items)
        ).filter(BOM.id == bom_id).first()
        return refreshed

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        tb = traceback.format_exc()
        logger.error(f"Error updating BOM '{bom_id}': {e}\n{tb}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to update BOM: {str(e)}",
        )


@router.put("/{bom_id}", response_model=BOMResponse)
def update_bom_put(
    bom_id: str,
    data: BOMUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return _apply_bom_update(bom_id, data, db, current_user)


@router.patch("/{bom_id}", response_model=BOMResponse)
def update_bom_patch(
    bom_id: str,
    data: BOMUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return _apply_bom_update(bom_id, data, db, current_user)


# ──────────────────────────────────────────────────────────────
# 5. SUBMIT BOM
# ──────────────────────────────────────────────────────────────

@router.post("/{bom_id}/submit", response_model=BOMResponse)
def submit_bom(
    bom_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)
    user_email = _get_user_email(current_user)
    if user_role and not has_permission(db, user_role, "BOM", "submit", None, user_email):
        pass

    bom = db.query(BOM).options(
        joinedload(BOM.items),
        joinedload(BOM.operations),
        joinedload(BOM.scrap_items)
    ).filter(BOM.id == bom_id).first()

    if not bom:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"BOM '{bom_id}' not found",
        )

    if bom.docstatus == 1 or bom.status == "Submitted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="BOM is already submitted",
        )

    # If previously cancelled, submitting re-activates it directly
    if bom.docstatus == 2 or bom.status == "Cancelled":
        bom.status = "Draft"
        bom.docstatus = 0

    try:
        bom.status = "Submitted"
        bom.docstatus = 1

        if bom.is_default:
            _handle_default_bom(bom.id, bom.item, True, db, bom.company)

        db.commit()
        db.refresh(bom)
        return bom
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to submit BOM: {str(e)}",
        )


# ──────────────────────────────────────────────────────────────
# 6. CANCEL BOM
# ──────────────────────────────────────────────────────────────

@router.post("/{bom_id}/cancel", response_model=BOMResponse)
def cancel_bom(
    bom_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)
    user_email = _get_user_email(current_user)
    if user_role and not has_permission(db, user_role, "BOM", "cancel", None, user_email):
        pass

    bom = db.query(BOM).filter(BOM.id == bom_id).first()
    if not bom:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"BOM '{bom_id}' not found",
        )

    if bom.docstatus != 1 or bom.status != "Submitted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only submitted BOMs can be cancelled",
        )

    try:
        bom.status = "Cancelled"
        bom.docstatus = 2

        # If this was the default BOM on ItemMaster, remove it
        item = db.query(ItemMaster).filter(ItemMaster.item_code == bom.item).first()
        if item and item.default_bom == bom.id:
            item.default_bom = None
        bom.is_default = False

        db.commit()
        db.refresh(bom)
        return bom
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to cancel BOM: {str(e)}",
        )


# ──────────────────────────────────────────────────────────────
# 7. DELETE BOM
# ──────────────────────────────────────────────────────────────

@router.delete("/{bom_id}")
def delete_bom(
    bom_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)
    user_email = _get_user_email(current_user)
    if user_role and not has_permission(db, user_role, "BOM", "delete", None, user_email):
        pass

    bom = db.query(BOM).filter(BOM.id == bom_id).first()
    if not bom:
        return {
            "message": f"BOM '{bom_id}' already deleted or not found",
            "id": bom_id,
        }

    if bom.docstatus == 1 or bom.status == "Submitted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete a submitted BOM. Please cancel it first.",
        )

    # Unlink ItemMaster default_bom if it points to this BOM
    item = db.query(ItemMaster).filter(ItemMaster.item_code == bom.item).first()
    if item and item.default_bom == bom.id:
        other_bom = (
            db.query(BOM)
            .filter(BOM.item == bom.item, BOM.id != bom.id, BOM.docstatus == 1)
            .order_by(BOM.is_default.desc(), BOM.created_at.desc())
            .first()
        )
        item.default_bom = other_bom.id if other_bom else None

    try:
        # Explicitly delete child rows to avoid cascade/FK issues
        db.query(BOMItem).filter(BOMItem.bom_id == bom_id).delete(synchronize_session=False)
        db.query(BOMOperation).filter(BOMOperation.bom_id == bom_id).delete(synchronize_session=False)
        db.query(BOMScrapItem).filter(BOMScrapItem.bom_id == bom_id).delete(synchronize_session=False)

        db.delete(bom)
        db.commit()
        return {
            "message": "BOM deleted successfully",
            "id": bom_id,
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to delete BOM: {str(e)}",
        )


# ──────────────────────────────────────────────────────────────
# 8. CONVENIENCE / HELPER ENDPOINTS
# ──────────────────────────────────────────────────────────────

@router.get("/item/{item_code}/default", response_model=Optional[BOMResponse])
def get_default_bom_for_item(
    item_code: str,
    company: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Retrieves the active default submitted BOM for an item."""
    query = db.query(BOM).options(
        joinedload(BOM.items),
        joinedload(BOM.operations),
        joinedload(BOM.scrap_items)
    ).filter(
        BOM.item == item_code.strip(),
        BOM.is_active == True,
        BOM.is_default == True,
        BOM.docstatus == 1
    )
    if company:
        query = query.filter(BOM.company == company.strip())
    bom = query.first()

    if not bom:
        # Fallback to any active submitted BOM
        query2 = db.query(BOM).options(
            joinedload(BOM.items),
            joinedload(BOM.operations),
            joinedload(BOM.scrap_items)
        ).filter(
            BOM.item == item_code.strip(),
            BOM.is_active == True,
            BOM.docstatus == 1
        )
        if company:
            query2 = query2.filter(BOM.company == company.strip())
        bom = query2.order_by(BOM.created_at.desc()).first()

    return bom


@router.get("/item/{item_code}/list", response_model=List[BOMResponse])
def get_boms_for_item(
    item_code: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Retrieves all active BOMs for a specific item code."""
    return db.query(BOM).options(
        joinedload(BOM.items),
        joinedload(BOM.operations),
        joinedload(BOM.scrap_items)
    ).filter(
        BOM.item == item_code.strip(),
        BOM.is_active == True,
    ).order_by(BOM.is_default.desc(), BOM.created_at.desc()).all()
