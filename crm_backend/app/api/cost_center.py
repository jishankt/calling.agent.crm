from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db 
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from typing import List
from sqlalchemy import text

router = APIRouter(prefix="/api/cost-centers", tags=["Cost Centers"])

def to_response_dict(cc: models.CostCenter) -> dict:
    return {
        "id": cc.id,
        "cost_center_name": cc.costCenterName,
        "cost_center_number": cc.costCenterNumber,
        "parent_cost_center_id": int(cc.parentCostCenter) if cc.parentCostCenter and cc.parentCostCenter.isdigit() else None,
        "company_id": cc.company,
        "is_group": cc.isGroup,
        "disabled": cc.disabled,
        "custom_fields": getattr(cc, "custom_fields", {}) or {}
    }

# POST API - Matches your CreateCostCenter handleSave function
@router.post("", response_model=schemas.CostCenterResponse, status_code=status.HTTP_201_CREATED)
def create_cost_center(cc: schemas.CostCenterCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "CostCenter", "create")
    """
    Creates a new cost center from the React form payload.
    """
    # Validation: Prevent duplicate Cost Center Numbers
    if cc.cost_center_number:
        existing_cc = db.query(models.CostCenter).filter(models.CostCenter.costCenterNumber == cc.cost_center_number).first()
        if existing_cc:
            raise HTTPException(status_code=400, detail="Cost Center number already exists")

    # Create and save the new record mapping snake_case from schema to camelCase in model
    create_kwargs = {
        "costCenterName": cc.cost_center_name,
        "costCenterNumber": cc.cost_center_number,
        "parentCostCenter": str(cc.parent_cost_center_id) if cc.parent_cost_center_id is not None else None,
        "company": cc.company_id,
        "isGroup": cc.is_group,
        "disabled": cc.disabled
    }
    if hasattr(models.CostCenter, "custom_fields"):
        create_kwargs["custom_fields"] = cc.custom_fields or {}

    new_cc = models.CostCenter(**create_kwargs)
    db.add(new_cc)
    db.commit()
    db.refresh(new_cc)
    
    return to_response_dict(new_cc)


@router.get("", response_model=List[schemas.CostCenterResponse])
def list_cost_centers(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """
    Fetches all cost centers to populate the list table.
    """
    check_doc_permission(db, current_user, "CostCenter", "read")
    try:
        print("DEBUG: Active Schema in list_cost_centers:", getattr(db, 'active_schema', 'public'))
        query = db.query(models.CostCenter)
        query = filter_query_by_owner(db, current_user, "CostCenter", query, models.CostCenter)
        ccs = query.all()
        return [to_response_dict(cc) for cc in ccs]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching cost centers: {str(e)}"
        )


@router.get("/{cc_id}", response_model=schemas.CostCenterResponse)
def get_cost_center(cc_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    cc = db.query(models.CostCenter).filter(models.CostCenter.id == cc_id).first()
    if not cc:
        raise HTTPException(status_code=404, detail="Cost Center not found")
    check_doc_permission(db, current_user, "CostCenter", "read", record=cc)
    return to_response_dict(cc)


@router.put("/{cc_id}", response_model=schemas.CostCenterResponse)
def update_cost_center(cc_id: int, cc_data: schemas.CostCenterCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    cc = db.query(models.CostCenter).filter(models.CostCenter.id == cc_id).first()
    if not cc:
        raise HTTPException(status_code=404, detail="Cost Center not found")
    check_doc_permission(db, current_user, "CostCenter", "write", record=cc)
    
    cc.costCenterName = cc_data.cost_center_name
    cc.costCenterNumber = cc_data.cost_center_number
    cc.parentCostCenter = str(cc_data.parent_cost_center_id) if cc_data.parent_cost_center_id is not None else None
    cc.company = cc_data.company_id
    cc.isGroup = cc_data.is_group
    cc.disabled = cc_data.disabled
    if hasattr(cc_data, "custom_fields") and cc_data.custom_fields is not None:
        cc.custom_fields = cc_data.custom_fields
    
    db.commit()
    db.refresh(cc)
    return to_response_dict(cc)


@router.delete("/{cc_id}")
def delete_cost_center(cc_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    cc = db.query(models.CostCenter).filter(models.CostCenter.id == cc_id).first()
    
    if not cc:
        raise HTTPException(status_code=404, detail="Cost Center not found")
    check_doc_permission(db, current_user, "CostCenter", "delete", record=cc)
    
    db.delete(cc)
    db.commit()
    
    return {"message": "Cost Center deleted successfully"}