from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, date

from app.database import get_db
from app.models import CouponCode
from app.schemas import CouponCodeCreate, CouponCodeResponse, ValidateCouponRequest
from app.api.auth import get_current_user
from app.models import User
from app.permissions import check_doc_permission

router = APIRouter(prefix="/api/coupons")


def _can_use_coupon_lookup(db: Session, current_user) -> bool:
    for dt, act in (
        ("CouponCode", "read"),
        ("DeliveryNote", "read"),
        ("DeliveryNote", "create"),
        ("DeliveryNote", "write"),
        ("SalesOrder", "read"),
        ("SalesOrder", "create"),
        ("Quotation", "read"),
        ("Quotation", "create"),
    ):
        if check_doc_permission(db, current_user, dt, act, raise_exception=False):
            return True
    return False


@router.get("/lookup")
def lookup_coupons(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not _can_use_coupon_lookup(db, current_user):
        raise HTTPException(status_code=403, detail="You do not have permission to view CouponCode lookup.")
    coupons = db.query(CouponCode).order_by(CouponCode.created_at.desc()).all()
    return [
        {
            "id": c.id,
            "coupon_name": c.coupon_name,
            "coupon_code": c.coupon_code,
            "coupon_type": c.coupon_type,
            "discount_type": c.discount_type,
            "discount_value": c.discount_value,
            "min_order_amount": c.min_order_amount,
            "max_discount_amount": c.max_discount_amount,
            "valid_from": c.valid_from,
            "valid_upto": c.valid_upto,
            "maximum_use": c.maximum_use,
            "used_count": c.used_count,
            "is_active": c.is_active,
        }
        for c in coupons
    ]


@router.get("", response_model=List[CouponCodeResponse])
def get_coupons(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "CouponCode", "read")
    coupons = db.query(CouponCode).order_by(CouponCode.created_at.desc()).all()
    return coupons

@router.post("", response_model=CouponCodeResponse)
def create_coupon(
    coupon_in: CouponCodeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "CouponCode", "create")
    coupon_code_upper = coupon_in.coupon_code.strip().upper()
    
    existing = db.query(CouponCode).filter(CouponCode.coupon_code == coupon_code_upper).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Coupon code already exists."
        )
    
    new_coupon = CouponCode(
        coupon_name=coupon_in.coupon_name,
        coupon_code=coupon_code_upper,
        coupon_type=coupon_in.coupon_type,
        discount_type=coupon_in.discount_type,
        discount_value=coupon_in.discount_value,
        min_order_amount=coupon_in.min_order_amount,
        max_discount_amount=coupon_in.max_discount_amount,
        valid_from=coupon_in.valid_from,
        valid_upto=coupon_in.valid_upto,
        maximum_use=coupon_in.maximum_use,
        used_count=0,
        is_active=coupon_in.is_active
    )
    
    db.add(new_coupon)
    db.commit()
    db.refresh(new_coupon)
    return new_coupon

@router.put("/{coupon_id}", response_model=CouponCodeResponse)
def update_coupon(
    coupon_id: str,
    coupon_in: CouponCodeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    coupon = db.query(CouponCode).filter(CouponCode.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found.")
    check_doc_permission(db, current_user, "CouponCode", "write", record=coupon)
        
    coupon_code_upper = coupon_in.coupon_code.strip().upper()
    existing = db.query(CouponCode).filter(CouponCode.coupon_code == coupon_code_upper, CouponCode.id != coupon_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Coupon code already exists.")
        
    coupon.coupon_name = coupon_in.coupon_name
    coupon.coupon_code = coupon_code_upper
    coupon.coupon_type = coupon_in.coupon_type
    coupon.discount_type = coupon_in.discount_type
    coupon.discount_value = coupon_in.discount_value
    coupon.min_order_amount = coupon_in.min_order_amount
    coupon.max_discount_amount = coupon_in.max_discount_amount
    coupon.valid_from = coupon_in.valid_from
    coupon.valid_upto = coupon_in.valid_upto
    coupon.maximum_use = coupon_in.maximum_use
    coupon.is_active = coupon_in.is_active
    
    db.commit()
    db.refresh(coupon)
    return coupon

@router.post("/validate")
def validate_coupon(
    request: ValidateCouponRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not _can_use_coupon_lookup(db, current_user):
        raise HTTPException(status_code=403, detail="You do not have permission to validate CouponCode records.")
    coupon_code_upper = request.coupon_code.strip().upper()
    order_amount = request.order_amount
    
    coupon = db.query(CouponCode).filter(CouponCode.coupon_code == coupon_code_upper).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found.")
        
    if not coupon.is_active:
        raise HTTPException(status_code=400, detail="Coupon is not active.")
        
    today = date.today()
    if coupon.valid_from and today < coupon.valid_from:
        raise HTTPException(status_code=400, detail="Coupon is not active yet.")
        
    if coupon.valid_upto and today > coupon.valid_upto:
        raise HTTPException(status_code=400, detail="Coupon has expired.")
        
    if coupon.maximum_use > 0 and coupon.used_count >= coupon.maximum_use:
        raise HTTPException(status_code=400, detail="Coupon usage limit reached.")
        
    if order_amount < coupon.min_order_amount:
        raise HTTPException(status_code=400, detail=f"Minimum order amount of {coupon.min_order_amount} required.")
        
    # Calculate discount
    discount = 0.0
    if coupon.discount_type == "Percentage":
        discount = (order_amount * float(coupon.discount_value)) / 100.0
        if coupon.max_discount_amount and discount > float(coupon.max_discount_amount):
            discount = float(coupon.max_discount_amount)
    elif coupon.discount_type == "Fixed Amount":
        discount = float(coupon.discount_value)
        
    # Ensure discount doesn't exceed order amount
    discount = min(discount, order_amount)
    final_amount = max(order_amount - discount, 0.0)
    
    return {
        "valid": True,
        "coupon_code": coupon.coupon_code,
        "coupon_name": coupon.coupon_name,
        "discount_type": coupon.discount_type,
        "discount_value": coupon.discount_value,
        "calculated_discount": round(discount, 2),
        "final_amount": round(final_amount, 2)
    }

@router.delete("/{coupon_id}")
def delete_coupon(
    coupon_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    coupon = db.query(CouponCode).filter(CouponCode.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found.")
    check_doc_permission(db, current_user, "CouponCode", "delete", record=coupon)
        
    db.delete(coupon)
    db.commit()
    return {"detail": "Coupon deleted successfully"}
