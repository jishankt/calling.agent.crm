import logging
import traceback
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status, Request
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models import PickList, PickListItem, Warehouse, StockBalance, MaterialRequest, Customer
from app.schemas import (
    PickListCreate,
    PickListUpdate,
    PickListResponse,
    ItemLocationStock,
)
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/pick-lists", tags=["Pick Lists"])


def _get_user_email(current_user) -> Optional[str]:
    if isinstance(current_user, dict):
        return current_user.get("email")
    return getattr(current_user, "email", None)


def _get_user_role(current_user) -> Optional[str]:
    if isinstance(current_user, dict):
        return current_user.get("role")
    return getattr(current_user, "role", None)


# ──────────────────────────────────────────────────────────────
# 1. LIST PICK LISTS
# ──────────────────────────────────────────────────────────────

@router.get("", response_model=List[PickListResponse])
@router.get("/", response_model=List[PickListResponse])
def get_pick_lists(
    search: Optional[str] = Query(None, description="Search by ID, company, purpose or work order"),
    status: Optional[str] = Query(None, description="Filter by status (Draft, Submitted, Cancelled)"),
    company: Optional[str] = Query(None, description="Filter by company"),
    purpose: Optional[str] = Query(None, description="Filter by purpose"),
    warehouse: Optional[str] = Query(None, description="Filter by warehouse"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "PickList", "read")

    query = db.query(PickList)
    query = filter_query_by_owner(db, current_user, "PickList", query, PickList)

    if status:
        query = query.filter(PickList.status == status)
    if company:
        query = query.filter(PickList.company == company)
    if purpose:
        query = query.filter(PickList.purpose == purpose)
    if warehouse:
        query = query.filter(PickList.warehouse == warehouse)
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                PickList.id.ilike(term),
                PickList.company.ilike(term),
                PickList.purpose.ilike(term),
                PickList.work_order.ilike(term),
                PickList.material_request.ilike(term),
                PickList.customer.ilike(term),
                PickList.customer_name.ilike(term),
                PickList.scan_barcode.ilike(term),
            )
        )

    return query.order_by(PickList.created_at.desc()).offset(skip).limit(limit).all()


# ──────────────────────────────────────────────────────────────
# 2. ITEM-LOCATION STOCK LOOKUP
# ──────────────────────────────────────────────────────────────

@router.get("/item-locations/{item_code}", response_model=List[ItemLocationStock])
def get_item_locations(
    item_code: str,
    consider_rejected: bool = Query(False, description="Include rejected warehouses if true"),
    warehouse: Optional[str] = Query(None, description="Filter by specific warehouse"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "PickList", "read")
    """
    Look up stock balances and warehouse locations for an item.
    Does not modify any stock balances or ledger entries.
    """
    query = (
        db.query(
            StockBalance,
            Warehouse.warehouse_name,
            Warehouse.is_rejected_warehouse,
        )
        .outerjoin(Warehouse, Warehouse.id == StockBalance.warehouse)
        .filter(StockBalance.item_code == item_code)
    )

    if warehouse:
        query = query.filter(
            or_(
                StockBalance.warehouse == warehouse,
                Warehouse.warehouse_name == warehouse,
            )
        )

    if not consider_rejected:
        query = query.filter(
            or_(
                Warehouse.is_rejected_warehouse.is_(False),
                Warehouse.is_rejected_warehouse.is_(None),
            )
        )

    results = query.all()
    output = []
    for sb, wh_name, is_rej in results:
        act_qty = float(sb.actual_qty or 0.0)
        res_qty = float(sb.reserved_qty or 0.0)
        output.append(
            ItemLocationStock(
                item_code=sb.item_code,
                warehouse=sb.warehouse,
                warehouse_name=wh_name or sb.warehouse,
                actual_qty=act_qty,
                reserved_qty=res_qty,
                available_qty=act_qty - res_qty,
                is_rejected_warehouse=bool(is_rej),
            )
        )
    return output


# ──────────────────────────────────────────────────────────────
# 3. RETRIEVE SINGLE PICK LIST
# ──────────────────────────────────────────────────────────────

@router.get("/{pick_list_id}", response_model=PickListResponse)
def get_pick_list(
    pick_list_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    doc = db.query(PickList).filter(PickList.id == pick_list_id).first()
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pick List '{pick_list_id}' not found",
        )
    check_doc_permission(db, current_user, "PickList", "read", record=doc)
    return doc


def _validate_purpose_references(
    purpose: str,
    material_request: Optional[str],
    customer: Optional[str],
    customer_name: Optional[str],
    db: Session,
):
    valid_mr = None
    valid_cust = None
    valid_cust_name = None

    if purpose == "Material Transfer":
        if material_request and str(material_request).strip():
            mr_ref = str(material_request).strip()
            mr = db.query(MaterialRequest).filter(
                or_(MaterialRequest.id == mr_ref, MaterialRequest.series == mr_ref)
            ).first()
            if not mr:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Material Request '{mr_ref}' not found",
                )
            valid_mr = mr.id or mr.series
        valid_cust = None
        valid_cust_name = None

    elif purpose == "Delivery":
        if customer and str(customer).strip():
            cust_ref = str(customer).strip()
            cust = db.query(Customer).filter(
                or_(
                    Customer.id == cust_ref,
                    Customer.customer_code == cust_ref,
                    Customer.customer_name == cust_ref,
                )
            ).first()
            if not cust:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Customer '{cust_ref}' not found",
                )
            valid_cust = cust.customer_name or cust.customer_code or cust.id
            valid_cust_name = cust.customer_name or customer_name or valid_cust
        elif customer_name and str(customer_name).strip():
            valid_cust_name = str(customer_name).strip()
        valid_mr = None

    elif purpose == "Material Transfer for Manufacture":
        valid_mr = None
        valid_cust = None
        valid_cust_name = None

    return valid_mr, valid_cust, valid_cust_name


# ──────────────────────────────────────────────────────────────
# 4. CREATE PICK LIST
# ──────────────────────────────────────────────────────────────

@router.post("", response_model=PickListResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=PickListResponse, status_code=status.HTTP_201_CREATED)
def create_pick_list(
    data: PickListCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "PickList", "create")
    try:
        user_email = _get_user_email(current_user)
        series_format = data.naming_series or "STO-PICK-.YYYY.-"
        doc_id = make_autoname(series_format, db)

        valid_mr, valid_cust, valid_cust_name = _validate_purpose_references(
            data.purpose, data.material_request, data.customer, data.customer_name, db
        )

        new_doc = PickList(
            id=doc_id,
            naming_series=series_format,
            company=data.company,
            purpose=data.purpose,
            warehouse=data.warehouse,
            work_order=data.work_order if data.purpose == "Material Transfer for Manufacture" else None,
            material_request=valid_mr,
            customer=valid_cust,
            customer_name=valid_cust_name,
            sales_order=data.sales_order if data.purpose == "Delivery" else None,
            consider_rejected_warehouses=bool(data.consider_rejected_warehouses),
            pick_manually=bool(data.pick_manually),
            ignore_pricing_rule=bool(data.ignore_pricing_rule),
            scan_barcode=data.scan_barcode,
            scan_mode=bool(data.scan_mode),
            prompt_qty=bool(data.prompt_qty),
            group_same_items=bool(data.group_same_items),
            amended_from=data.amended_from,
            status="Draft",
            docstatus=0,
            created_by=user_email,
        )

        for idx, item in enumerate(data.items):
            new_item = PickListItem(
                pick_list_id=doc_id,
                row_number=idx + 1,
                item_code=item.item_code,
                warehouse=item.warehouse,
                qty=item.qty,
                stock_uom=item.stock_uom,
                qty_in_stock_uom=item.qty_in_stock_uom if item.qty_in_stock_uom is not None else item.qty,
                picked_qty_in_stock_uom=item.picked_qty_in_stock_uom if item.picked_qty_in_stock_uom is not None else 0.0,
                sales_order=item.sales_order,
                sales_order_item=item.sales_order_item,
            )
            new_doc.items.append(new_item)

        db.add(new_doc)
        db.commit()
        db.refresh(new_doc)
        return new_doc

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        tb = traceback.format_exc()
        logger.error(f"Error creating Pick List: {e}\n{tb}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create Pick List: {str(e)}",
        )


# ──────────────────────────────────────────────────────────────
# 5. UPDATE PICK LIST (DRAFT ONLY)
# ──────────────────────────────────────────────────────────────

def _apply_pick_list_update(
    pick_list_id: str,
    data: PickListUpdate,
    db: Session,
    current_user,
) -> PickList:
    doc = db.query(PickList).filter(PickList.id == pick_list_id).first()
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pick List '{pick_list_id}' not found",
        )
    check_doc_permission(db, current_user, "PickList", "write", record=doc)

    if doc.status != "Draft" or doc.docstatus != 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only Draft Pick Lists can be updated",
        )

    try:
        target_purpose = data.purpose if data.purpose is not None else doc.purpose
        target_mr = data.material_request if data.material_request is not None else (doc.material_request if data.purpose is None else None)
        target_cust = data.customer if data.customer is not None else (doc.customer if data.purpose is None else None)
        target_cust_name = data.customer_name if data.customer_name is not None else (doc.customer_name if data.purpose is None else None)

        validated_mr, validated_cust, validated_cust_name = _validate_purpose_references(
            target_purpose, target_mr, target_cust, target_cust_name, db
        )

        update_dict = data.model_dump(exclude_unset=True, exclude={"items"})
        for key, value in update_dict.items():
            setattr(doc, key, value)

        doc.material_request = validated_mr
        doc.customer = validated_cust
        doc.customer_name = validated_cust_name
        if target_purpose == "Delivery":
            if data.sales_order is not None:
                doc.sales_order = data.sales_order
        else:
            doc.sales_order = None

        if target_purpose == "Material Transfer for Manufacture":
            if data.work_order is not None:
                doc.work_order = data.work_order
        else:
            doc.work_order = None

        if data.items is not None:
            # Atomic replacement of child items
            db.query(PickListItem).filter(PickListItem.pick_list_id == pick_list_id).delete()
            db.flush()

            for idx, item in enumerate(data.items):
                new_item = PickListItem(
                    pick_list_id=pick_list_id,
                    row_number=idx + 1,
                    item_code=item.item_code,
                    warehouse=item.warehouse,
                    qty=item.qty,
                    stock_uom=item.stock_uom,
                    qty_in_stock_uom=item.qty_in_stock_uom if item.qty_in_stock_uom is not None else item.qty,
                    picked_qty_in_stock_uom=item.picked_qty_in_stock_uom if item.picked_qty_in_stock_uom is not None else 0.0,
                    sales_order=item.sales_order,
                    sales_order_item=item.sales_order_item,
                )
                db.add(new_item)

        db.commit()
        db.refresh(doc)
        return doc

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        tb = traceback.format_exc()
        logger.error(f"Error updating Pick List '{pick_list_id}': {e}\n{tb}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to update Pick List: {str(e)}",
        )


@router.put("/{pick_list_id}", response_model=PickListResponse)
def update_pick_list_put(
    pick_list_id: str,
    data: PickListUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return _apply_pick_list_update(pick_list_id, data, db, current_user)


@router.patch("/{pick_list_id}", response_model=PickListResponse)
def update_pick_list_patch(
    pick_list_id: str,
    data: PickListUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return _apply_pick_list_update(pick_list_id, data, db, current_user)


# ──────────────────────────────────────────────────────────────
# 6. SUBMIT PICK LIST
# ──────────────────────────────────────────────────────────────

@router.post("/{pick_list_id}/submit", response_model=PickListResponse)
def submit_pick_list(
    pick_list_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    doc = db.query(PickList).filter(PickList.id == pick_list_id).first()
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pick List '{pick_list_id}' not found",
        )
    check_doc_permission(db, current_user, "PickList", "submit", record=doc)

    if doc.status == "Submitted" or doc.docstatus == 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pick List is already submitted",
        )

    if doc.status == "Cancelled" or doc.docstatus == 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot submit a cancelled Pick List",
        )

    if not doc.items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot submit Pick List without items",
        )

    try:
        # Document lifecycle change only.
        # CRITICAL: Does NOT create StockLedgerEntry or alter StockBalance.
        doc.status = "Submitted"
        doc.docstatus = 1
        db.commit()
        db.refresh(doc)
        return doc
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to submit Pick List: {str(e)}",
        )


# ──────────────────────────────────────────────────────────────
# 7. CANCEL PICK LIST
# ──────────────────────────────────────────────────────────────

@router.post("/{pick_list_id}/cancel", response_model=PickListResponse)
def cancel_pick_list(
    pick_list_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    doc = db.query(PickList).filter(PickList.id == pick_list_id).first()
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pick List '{pick_list_id}' not found",
        )
    check_doc_permission(db, current_user, "PickList", "cancel", record=doc)

    if doc.status != "Submitted" or doc.docstatus != 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only submitted Pick Lists can be cancelled",
        )

    try:
        # Document lifecycle change only.
        # CRITICAL: Does NOT create StockLedgerEntry or alter StockBalance.
        doc.status = "Cancelled"
        doc.docstatus = 2
        db.commit()
        db.refresh(doc)
        return doc
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to cancel Pick List: {str(e)}",
        )


# ──────────────────────────────────────────────────────────────
# 8. DELETE PICK LIST
# ──────────────────────────────────────────────────────────────

@router.delete("/{pick_list_id}")
def delete_pick_list(
    pick_list_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    doc = db.query(PickList).filter(PickList.id == pick_list_id).first()
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pick List '{pick_list_id}' not found",
        )
    check_doc_permission(db, current_user, "PickList", "delete", record=doc)

    if doc.status == "Submitted" or doc.docstatus == 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete a submitted Pick List",
        )

    try:
        db.delete(doc)
        db.commit()
        return {
            "message": "Pick List deleted successfully",
            "id": pick_list_id,
        }
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to delete Pick List: {str(e)}",
        )
