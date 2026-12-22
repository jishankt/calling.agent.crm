from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid

from app.database import get_db
from app.models import WorkOrder
from app.auth import get_current_user
from app.permissions import check_doc_permission

router = APIRouter(
    prefix="/api/work-orders",
    tags=["Work Orders"],
)


class WorkOrderCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    item_code: Optional[str] = None
    qty: Optional[float] = 0.0
    status: Optional[str] = "Draft"


class WorkOrderUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    item_code: Optional[str] = None
    qty: Optional[float] = None
    status: Optional[str] = None


class WorkOrderResponse(BaseModel):
    id: str
    name: str
    status: Optional[str] = "Draft"
    item_code: Optional[str] = None
    qty: float = 0.0

    model_config = ConfigDict(from_attributes=True)


@router.get("", response_model=List[WorkOrderResponse])
@router.get("/", response_model=List[WorkOrderResponse], include_in_schema=False)
def list_work_orders(
    skip: int = 0,
    limit: int = 200,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "WorkOrder", "read")
    return (
        db.query(WorkOrder)
        .order_by(WorkOrder.name.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{order_id}", response_model=WorkOrderResponse)
def get_work_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    row = db.query(WorkOrder).filter(WorkOrder.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Work Order not found")
    check_doc_permission(db, current_user, "WorkOrder", "read", record=row)
    return row


@router.post("", response_model=WorkOrderResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=WorkOrderResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_work_order(
    payload: WorkOrderCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "WorkOrder", "create")
    clean_name = payload.name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Work Order name is required")

    existing = db.query(WorkOrder).filter(WorkOrder.name == clean_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Work Order with this name already exists")

    row = WorkOrder(
        id=str(uuid.uuid4()),
        name=clean_name,
        item_code=payload.item_code.strip() if payload.item_code else None,
        qty=payload.qty if payload.qty is not None else 0.0,
        status=payload.status or "Draft",
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.put("/{order_id}", response_model=WorkOrderResponse)
def update_work_order(
    order_id: str,
    payload: WorkOrderUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    row = db.query(WorkOrder).filter(WorkOrder.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Work Order not found")
    check_doc_permission(db, current_user, "WorkOrder", "write", record=row)

    updates = payload.model_dump(exclude_unset=True)
    if "name" in updates and updates["name"] is not None:
        clean_name = updates["name"].strip()
        if not clean_name:
            raise HTTPException(status_code=400, detail="Work Order name cannot be empty")
        dup = (
            db.query(WorkOrder)
            .filter(WorkOrder.name == clean_name, WorkOrder.id != order_id)
            .first()
        )
        if dup:
            raise HTTPException(status_code=400, detail="Work Order with this name already exists")
        row.name = clean_name
    if "item_code" in updates:
        row.item_code = updates["item_code"].strip() if updates["item_code"] else None
    if "qty" in updates and updates["qty"] is not None:
        row.qty = updates["qty"]
    if "status" in updates and updates["status"]:
        row.status = updates["status"]

    db.commit()
    db.refresh(row)
    return row


@router.delete("/{order_id}")
def delete_work_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    row = db.query(WorkOrder).filter(WorkOrder.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Work Order not found")
    check_doc_permission(db, current_user, "WorkOrder", "delete", record=row)

    db.delete(row)
    db.commit()
    return {"message": "Work Order deleted successfully"}
