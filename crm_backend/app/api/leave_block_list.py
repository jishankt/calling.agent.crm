from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db

router = APIRouter(prefix="/api/leave-block-lists", tags=["Leave Block Lists"])

@router.post("/", response_model=schemas.LeaveBlockListResponse)
def create_leave_block_list(payload: schemas.LeaveBlockListCreate, db: Session = Depends(get_db)):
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

@router.get("/", response_model=List[schemas.LeaveBlockListResponse])
def get_all_leave_block_lists(db: Session = Depends(get_db)):
    return db.query(models.LeaveBlockList).all()

@router.get("/{list_id}", response_model=schemas.LeaveBlockListResponse)
def get_leave_block_list(list_id: int, db: Session = Depends(get_db)):
    db_list = db.query(models.LeaveBlockList).filter(models.LeaveBlockList.id == list_id).first()
    if not db_list:
        raise HTTPException(status_code=404, detail="Leave Block List not found")
    return db_list