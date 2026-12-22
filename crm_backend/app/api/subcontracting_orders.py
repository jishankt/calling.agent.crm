from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid

from app.database import get_db
from app.models import SubcontractingOrder
from app.auth import get_current_user
from app.permissions import check_doc_permission

router = APIRouter(
    prefix="/api/subcontracting-orders",
    tags=["Subcontracting Orders"],
)


class SubcontractingOrderCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    supplier: Optional[str] = None
    status: Optional[str] = "Draft"


class SubcontractingOrderUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    supplier: Optional[str] = None
    status: Optional[str] = None


class SubcontractingOrderResponse(BaseModel):
    id: str
    name: str
    status: Optional[str] = "Draft"
    supplier: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


@router.get("", response_model=List[SubcontractingOrderResponse])
@router.get("/", response_model=List[SubcontractingOrderResponse], include_in_schema=False)
def list_subcontracting_orders(
    skip: int = 0,
    limit: int = 200,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "SubcontractingOrder", "read")
    return (
        db.query(SubcontractingOrder)
        .order_by(SubcontractingOrder.name.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{order_id}", response_model=SubcontractingOrderResponse)
def get_subcontracting_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    row = db.query(SubcontractingOrder).filter(SubcontractingOrder.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Subcontracting Order not found")
    check_doc_permission(db, current_user, "SubcontractingOrder", "read", record=row)
    return row


@router.post("", response_model=SubcontractingOrderResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=SubcontractingOrderResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_subcontracting_order(
    payload: SubcontractingOrderCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "SubcontractingOrder", "create")
    clean_name = payload.name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Subcontracting Order name is required")

    existing = db.query(SubcontractingOrder).filter(SubcontractingOrder.name == clean_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Subcontracting Order with this name already exists")

    row = SubcontractingOrder(
        id=str(uuid.uuid4()),
        name=clean_name,
        supplier=payload.supplier.strip() if payload.supplier else None,
        status=payload.status or "Draft",
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.put("/{order_id}", response_model=SubcontractingOrderResponse)
def update_subcontracting_order(
    order_id: str,
    payload: SubcontractingOrderUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    row = db.query(SubcontractingOrder).filter(SubcontractingOrder.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Subcontracting Order not found")
    check_doc_permission(db, current_user, "SubcontractingOrder", "write", record=row)

    updates = payload.model_dump(exclude_unset=True)
    if "name" in updates and updates["name"] is not None:
        clean_name = updates["name"].strip()
        if not clean_name:
            raise HTTPException(status_code=400, detail="Subcontracting Order name cannot be empty")
        dup = (
            db.query(SubcontractingOrder)
            .filter(SubcontractingOrder.name == clean_name, SubcontractingOrder.id != order_id)
            .first()
        )
        if dup:
            raise HTTPException(status_code=400, detail="Subcontracting Order with this name already exists")
        row.name = clean_name
    if "supplier" in updates:
        row.supplier = updates["supplier"].strip() if updates["supplier"] else None
    if "status" in updates and updates["status"]:
        row.status = updates["status"]

    db.commit()
    db.refresh(row)
    return row


@router.delete("/{order_id}")
def delete_subcontracting_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    row = db.query(SubcontractingOrder).filter(SubcontractingOrder.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Subcontracting Order not found")
    check_doc_permission(db, current_user, "SubcontractingOrder", "delete", record=row)

    db.delete(row)
    db.commit()
    return {"message": "Subcontracting Order deleted successfully"}
