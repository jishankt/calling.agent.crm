from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone
import uuid
import traceback
import logging

logger = logging.getLogger(__name__)

from app.database import get_db
from app.models import MaterialRequest, MaterialRequestItem
from app.schemas import (
    MaterialRequestCreate,
    MaterialRequestUpdate,
    MaterialRequestResponse
)
from app.auth import get_current_user
from app.api.naming_series import make_autoname

router = APIRouter(prefix="/api/material-requests", tags=["Material Requests"])

@router.get("/", response_model=List[MaterialRequestResponse])
@router.get("", response_model=List[MaterialRequestResponse])
def get_material_requests(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return db.query(MaterialRequest).order_by(MaterialRequest.created_at.desc()).all()

@router.get("/{mr_id}", response_model=MaterialRequestResponse)
def get_material_request(mr_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    mr = db.query(MaterialRequest).filter(MaterialRequest.id == mr_id).first()
    if not mr:
        raise HTTPException(status_code=404, detail="Material Request not found")
    return mr

@router.post("/", response_model=MaterialRequestResponse)
@router.post("", response_model=MaterialRequestResponse)
def create_material_request(
    mr_data: MaterialRequestCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    try:
        generated_series = make_autoname(mr_data.series, db) if mr_data.series else None
        mr_dict = mr_data.model_dump(exclude={"items"})
        if generated_series:
            mr_dict["id"] = generated_series
        # Keep the template string in the 'series' field if needed, or update it
        # Actually in ERPNext style, 'series' holds the template, 'name'/'id' holds the auto-name.
        # mr_dict["series"] = mr_data.series  (This is already true from mr_data.model_dump)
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
    if mr.status == "Submitted":
        raise HTTPException(status_code=400, detail="Cannot delete submitted Material Request")
    db.delete(mr)
    db.commit()
    return {"message": "Material Request deleted successfully"}

@router.post("/{mr_id}/submit")
def submit_material_request(mr_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        mr = db.query(MaterialRequest).filter(MaterialRequest.id == mr_id).first()
        if not mr:
            raise HTTPException(status_code=404, detail="Material Request not found")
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
    if mr.status not in ("Submitted", "Draft"):
        raise HTTPException(status_code=400, detail="Cannot cancel this Material Request")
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
