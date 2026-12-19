from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission

router = APIRouter(prefix="/api/leave-block-lists", tags=["Leave Block Lists"])

@router.post("/", response_model=schemas.LeaveBlockListResponse)
def create_leave_block_list(payload: schemas.LeaveBlockListCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    check_doc_permission(db, current_user, "LeaveBlockList", "create")
    try:
        # 1. Create Parent Document
        new_list = models.LeaveBlockList(
            leave_block_list_name=payload.leave_block_list_name,
            leave_type=payload.leave_type,
            company=payload.company,
            applies_to_company=payload.applies_to_company
        )
        db.add(new_list)
        db.flush() # Locks in the parent ID

        # 2. Map Child Table 1: Dates
        for date_obj in payload.leave_block_list_dates:
            db.add(models.LeaveBlockListDate(
                leave_block_list_id=new_list.id,
                block_date=date_obj.block_date,
                reason=date_obj.reason
            ))

        # 3. Map Child Table 2: Allowed Users
        for user_obj in payload.leave_block_list_allowed:
            db.add(models.LeaveBlockListAllowed(
                leave_block_list_id=new_list.id,
                allow_user=user_obj.allow_user
            ))

        db.commit()
        db.refresh(new_list)
        return new_list

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=422, detail=f"Transaction Failed: {str(e)}")

@router.get("/lookup")
def lookup_leave_block_lists(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    allowed = any(
        check_doc_permission(db, current_user, dt, act, raise_exception=False)
        for dt, act in (
            ("LeaveBlockList", "read"),
            ("Department", "read"),
            ("Department", "create"),
            ("Department", "write"),
        )
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="You do not have permission to view LeaveBlockList lookup.")
    rows = db.query(models.LeaveBlockList).all()
    return [
        {
            "id": r.id,
            "leave_block_list_name": r.leave_block_list_name,
            "leave_type": r.leave_type,
            "company": r.company,
        }
        for r in rows
    ]

@router.get("/", response_model=List[schemas.LeaveBlockListResponse])
def get_all_leave_block_lists(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    check_doc_permission(db, current_user, "LeaveBlockList", "read")
    return db.query(models.LeaveBlockList).all()

@router.get("/{list_id}", response_model=schemas.LeaveBlockListResponse)
def get_leave_block_list(list_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    db_list = db.query(models.LeaveBlockList).filter(models.LeaveBlockList.id == list_id).first()
    if not db_list:
        raise HTTPException(status_code=404, detail="Leave Block List not found")
    check_doc_permission(db, current_user, "LeaveBlockList", "read", record=db_list)
    return db_list

@router.put("/{list_id}", response_model=schemas.LeaveBlockListResponse)
def update_leave_block_list(list_id: int, payload: schemas.LeaveBlockListCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    db_list = db.query(models.LeaveBlockList).filter(models.LeaveBlockList.id == list_id).first()
    if not db_list:
        raise HTTPException(status_code=404, detail="Leave Block List not found")
    check_doc_permission(db, current_user, "LeaveBlockList", "write", record=db_list)
    try:
        db_list.leave_block_list_name = payload.leave_block_list_name
        db_list.leave_type = payload.leave_type
        db_list.company = payload.company
        db_list.applies_to_company = payload.applies_to_company

        db.query(models.LeaveBlockListDate).filter(models.LeaveBlockListDate.leave_block_list_id == list_id).delete()
        for date_obj in payload.leave_block_list_dates:
            db.add(models.LeaveBlockListDate(
                leave_block_list_id=list_id,
                block_date=date_obj.block_date,
                reason=date_obj.reason
            ))

        db.query(models.LeaveBlockListAllowed).filter(models.LeaveBlockListAllowed.leave_block_list_id == list_id).delete()
        for user_obj in payload.leave_block_list_allowed:
            db.add(models.LeaveBlockListAllowed(
                leave_block_list_id=list_id,
                allow_user=user_obj.allow_user
            ))

        db.commit()
        db.refresh(db_list)
        return db_list
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=422, detail=f"Update Failed: {str(e)}")

@router.delete("/{list_id}")
def delete_leave_block_list(list_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    db_list = db.query(models.LeaveBlockList).filter(models.LeaveBlockList.id == list_id).first()
    if not db_list:
        raise HTTPException(status_code=404, detail="Leave Block List not found")
    check_doc_permission(db, current_user, "LeaveBlockList", "delete", record=db_list)
    try:
        db.query(models.LeaveBlockListDate).filter(models.LeaveBlockListDate.leave_block_list_id == list_id).delete()
        db.query(models.LeaveBlockListAllowed).filter(models.LeaveBlockListAllowed.leave_block_list_id == list_id).delete()
        db.delete(db_list)
        db.commit()
        return {"detail": "Leave Block List deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Delete Failed: {str(e)}")