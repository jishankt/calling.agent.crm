from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone
import uuid
import traceback
import logging
from app.api.naming_series import make_autoname

logger = logging.getLogger(__name__)

from app.database import get_db
from app.models import MaterialRequest, MaterialRequestItem
from app.schemas import (
    MaterialRequestCreate,
    MaterialRequestUpdate,
    MaterialRequestResponse
)
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/material-requests", tags=["Material Requests"])

@router.get("/", response_model=List[MaterialRequestResponse])
@router.get("", response_model=List[MaterialRequestResponse])
def get_material_requests(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return filter_query_by_owner(db.query(MaterialRequest), MaterialRequest, db, current_user, "MaterialRequest", "read").order_by(MaterialRequest.created_at.desc()).all()

@router.get("/{mr_id}", response_model=MaterialRequestResponse)
def get_material_request(mr_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    mr = db.query(MaterialRequest).filter(MaterialRequest.id == mr_id).first()
    if not mr:
        raise HTTPException(status_code=404, detail="Material Request not found")
    check_doc_permission(db, current_user, "MaterialRequest", "read", record=mr)
    return mr

@router.post("/", response_model=MaterialRequestResponse)
@router.post("", response_model=MaterialRequestResponse)
def create_material_request(
    mr_data: MaterialRequestCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_doc_permission(db, current_user, "MaterialRequest", "create")
    if getattr(mr_data, "status", None) == "Submitted":
        check_doc_permission(db, current_user, "MaterialRequest", "submit")

    try:
        mr_dict = mr_data.model_dump(exclude={"items"})
        if mr_dict.get("series"):
            mr_dict["id"] = make_autoname(mr_dict["series"], db)
            
        new_mr = MaterialRequest(**mr_dict)

        for idx, item_data in enumerate(mr_data.items):
            item_dict = item_data.model_dump()
            item_dict.pop("row_idx", None)
            new_item = MaterialRequestItem(
                **item_dict,
                row_idx=idx + 1
            )
            new_mr.items.append(new_item)

        db.add(new_mr)
        db.commit()
        db.refresh(new_mr)
        return new_mr
    except Exception as e:
        db.rollback()
        tb = traceback.format_exc()
        logger.error(f"Error creating Material Request: {e}")
        logger.error(tb)
        with open("error_log.txt", "a") as f:
            f.write(f"\n=== MR CREATE 500 ERROR ===\n{str(e)}\n{tb}\n===========================\n")
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")

@router.put("/{mr_id}/", response_model=MaterialRequestResponse)
@router.put("/{mr_id}", response_model=MaterialRequestResponse)
def update_material_request(
    mr_id: str,
    mr_data: MaterialRequestUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    mr = db.query(MaterialRequest).filter(MaterialRequest.id == mr_id).first()
    if not mr:
        raise HTTPException(status_code=404, detail="Material Request not found")

    check_doc_permission(db, current_user, "MaterialRequest", "write", record=mr)

    if mr_data.status == "Submitted" and mr.status != "Submitted":
        check_doc_permission(db, current_user, "MaterialRequest", "submit", record=mr)
    if mr_data.status == "Cancelled" and mr.status == "Submitted":
        check_doc_permission(db, current_user, "MaterialRequest", "cancel", record=mr)
        from app.models import PurchaseOrder, SupplierQuotation
        from app.utils import check_no_linked_docs
        check_no_linked_docs(
            db,
            "Material Request",
            str(mr.series or mr.id),
            [
                (PurchaseOrder, PurchaseOrder.tags.ilike(f"%Material Request:{mr.id}%"), "Purchase Order", "series"),
                (SupplierQuotation, SupplierQuotation.tags.ilike(f"%Material Request:{mr.id}%"), "Supplier Quotation", "series"),
            ],
            action="cancel",
        )

    update_data = mr_data.dict(exclude={"items"}, exclude_unset=True)
    for key, value in update_data.items():
        setattr(mr, key, value)

    if mr_data.items is not None:
        db.query(MaterialRequestItem).filter(MaterialRequestItem.material_request_id == mr_id).delete()
        for idx, item_data in enumerate(mr_data.items):
            item_dict = item_data.dict()
            item_dict.pop("id", None)
            item_dict.pop("row_idx", None)
            new_item = MaterialRequestItem(
                **item_dict,
                material_request_id=mr_id,
                row_idx=idx + 1
            )
            db.add(new_item)

    db.commit()
    db.refresh(mr)
    return mr

@router.delete("/{mr_id}")
def delete_material_request(mr_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    mr = db.query(MaterialRequest).filter(MaterialRequest.id == mr_id).first()
    if not mr:
        raise HTTPException(status_code=404, detail="Material Request not found")
    check_doc_permission(db, current_user, "MaterialRequest", "delete", record=mr)
    if mr.status == "Submitted":
        raise HTTPException(status_code=400, detail="Cannot delete submitted Material Request")
    from app.models import PurchaseOrder, SupplierQuotation
    from app.utils import check_no_linked_docs
    check_no_linked_docs(
        db,
        "Material Request",
        str(mr.series or mr.id),
        [
            (PurchaseOrder, PurchaseOrder.tags.ilike(f"%Material Request:{mr.id}%"), "Purchase Order", "series"),
            (SupplierQuotation, SupplierQuotation.tags.ilike(f"%Material Request:{mr.id}%"), "Supplier Quotation", "series"),
        ],
        action="delete",
    )
    db.delete(mr)
    db.commit()
    return {"message": "Material Request deleted successfully"}

@router.post("/{mr_id}/submit")
def submit_material_request(mr_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        mr = db.query(MaterialRequest).filter(MaterialRequest.id == mr_id).first()
        if not mr:
            raise HTTPException(status_code=404, detail="Material Request not found")
        check_doc_permission(db, current_user, "MaterialRequest", "submit", record=mr)
        if mr.status == "Submitted":
            raise HTTPException(status_code=400, detail="Already submitted")
        mr.status = "Submitted"
        db.commit()
        db.refresh(mr)
        return {"id": mr.id, "status": mr.status}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        tb = traceback.format_exc()
        logger.error(f"Error submitting Material Request: {e}")
        logger.error(tb)
        return {"error": str(e), "traceback": tb}

@router.post("/{mr_id}/cancel")
def cancel_material_request(mr_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    mr = db.query(MaterialRequest).filter(MaterialRequest.id == mr_id).first()
    if not mr:
        raise HTTPException(status_code=404, detail="Material Request not found")
    check_doc_permission(db, current_user, "MaterialRequest", "cancel", record=mr)
    if mr.status not in ("Submitted", "Draft"):
        raise HTTPException(status_code=400, detail="Cannot cancel this Material Request")
    from app.models import PurchaseOrder, SupplierQuotation
    from app.utils import check_no_linked_docs
    check_no_linked_docs(
        db,
        "Material Request",
        str(mr.series or mr.id),
        [
            (PurchaseOrder, PurchaseOrder.tags.ilike(f"%Material Request:{mr.id}%"), "Purchase Order", "series"),
            (SupplierQuotation, SupplierQuotation.tags.ilike(f"%Material Request:{mr.id}%"), "Supplier Quotation", "series"),
        ],
        action="cancel",
    )
    mr.status = "Cancelled"
    db.commit()
    db.refresh(mr)
    return {"id": mr.id, "status": mr.status}

from app.models import StockEntry, StockEntryItem

@router.post("/{mr_id}/create-stock-entry")
def create_stock_entry_from_mr(mr_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    mr = db.query(MaterialRequest).filter(MaterialRequest.id == mr_id).first()
    if not mr:
        raise HTTPException(status_code=404, detail="Material Request not found")
    check_doc_permission(db, current_user, "MaterialRequest", "write", record=mr)
    check_doc_permission(db, current_user, "StockEntry", "create")
    if mr.status != "Submitted":
        raise HTTPException(status_code=400, detail="Only submitted Material Requests can be transferred")

    # current_user is a dict: {"email": ..., "role": ..., ...}
    user_email = current_user.get("email") if isinstance(current_user, dict) else getattr(current_user, "email", None)

    new_se = StockEntry(
        entry_type="Material Transfer",
        posting_date=datetime.now(timezone.utc).date(),
        company=mr.company,
        created_by=user_email
    )
    db.add(new_se)
    db.flush()

    for item in mr.items:
        se_item = StockEntryItem(
            stock_entry_id=new_se.id,
            item_code=item.item_code,
            qty=item.quantity,
            t_warehouse=item.target_warehouse
        )
        db.add(se_item)

    db.commit()
    db.refresh(new_se)
    return {"message": "Stock Entry created", "stock_entry_id": new_se.id}
