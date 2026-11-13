from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from decimal import Decimal

from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.models import (
    User,
    LandedCostVoucher,
    LandedCostPurchaseReceipt,
    LandedCostTaxesAndCharges,
    LandedCostItem
)
from app.schemas import (
    LandedCostVoucherCreate,
    LandedCostVoucherUpdate,
    LandedCostVoucherResponse,
    LandedCostCalculateItemsRequest,
    LandedCostItemResponse,
    LandedCostItemCreate
)

router = APIRouter()

@router.get("/", response_model=List[LandedCostVoucherResponse])
def get_landed_cost_vouchers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "LandedCostVoucher", "read")
    q = db.query(LandedCostVoucher)
    q = filter_query_by_owner(db, current_user, "LandedCostVoucher", q, LandedCostVoucher)
    return q.offset(skip).limit(limit).all()

@router.get("/{id}", response_model=LandedCostVoucherResponse)
def get_landed_cost_voucher(id: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    lcv = db.query(LandedCostVoucher).filter(LandedCostVoucher.id == id).first()
    if not lcv:
        raise HTTPException(status_code=404, detail="Landed Cost Voucher not found")
    check_doc_permission(db, current_user, "LandedCostVoucher", "read", record=lcv)
    return lcv

@router.post("/", response_model=LandedCostVoucherResponse)
def create_landed_cost_voucher(lcv: LandedCostVoucherCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "LandedCostVoucher", "create")
    # Validations
    if lcv.distribute_charges_based_on not in ["Qty", "Amount", "Manually"]:
        raise HTTPException(status_code=400, detail="distribute_charges_based_on must be 'Qty', 'Amount', or 'Manually'")
    
    if lcv.status not in ["Draft", "Submitted", "Cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid status")

    for tc in lcv.taxes_and_charges:
        if tc.amount < 0:
            raise HTTPException(status_code=400, detail="Tax/Charge amount cannot be negative")
            
    for item in lcv.items:
        if item.qty < 0 or item.rate < 0 or item.amount < 0 or item.applicable_charges < 0 or item.valuation_rate < 0:
            raise HTTPException(status_code=400, detail="Item numeric values cannot be negative")

    total_taxes = sum(tc.amount for tc in lcv.taxes_and_charges)
    # allow small float precision diffs
    if abs(total_taxes - lcv.total_taxes_and_charges) > 0.01:
        raise HTTPException(status_code=400, detail="total_taxes_and_charges does not match sum of taxes_and_charges rows")

    db_lcv = LandedCostVoucher(
        series=lcv.series,
        company=lcv.company,
        posting_date=lcv.posting_date,
        distribute_charges_based_on=lcv.distribute_charges_based_on,
        total_taxes_and_charges=lcv.total_taxes_and_charges,
        status="Draft", # Force draft on create
        remarks=lcv.remarks,
        created_by=current_user.get("email")
    )
    db.add(db_lcv)
    db.commit()
    db.refresh(db_lcv)

    for pr in lcv.purchase_receipts:
        db_pr = LandedCostPurchaseReceipt(
            parent_id=db_lcv.id,
            receipt_document_type=pr.receipt_document_type,
            receipt_document=pr.receipt_document,
            supplier=pr.supplier,
            grand_total=pr.grand_total
        )
        db.add(db_pr)

    for tc in lcv.taxes_and_charges:
        db_tc = LandedCostTaxesAndCharges(
            parent_id=db_lcv.id,
            description=tc.description,
            amount=tc.amount
        )
        db.add(db_tc)

    for item in lcv.items:
        db_item = LandedCostItem(
            parent_id=db_lcv.id,
            receipt_document=item.receipt_document,
            item_code=item.item_code,
            qty=item.qty,
            rate=item.rate,
            amount=item.amount,
            applicable_charges=item.applicable_charges,
            valuation_rate=item.valuation_rate
        )
        db.add(db_item)

    db.commit()
    db.refresh(db_lcv)
    return db_lcv

@router.put("/{id}", response_model=LandedCostVoucherResponse)
def update_landed_cost_voucher(id: str, lcv_update: LandedCostVoucherUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_lcv = db.query(LandedCostVoucher).filter(LandedCostVoucher.id == id).first()
    if not db_lcv:
        raise HTTPException(status_code=404, detail="Landed Cost Voucher not found")

    if lcv_update.status is not None and lcv_update.status != db_lcv.status:
        if db_lcv.status == "Draft" and lcv_update.status == "Submitted":
            check_doc_permission(db, current_user, "LandedCostVoucher", "submit", record=db_lcv)
        elif db_lcv.status == "Submitted" and lcv_update.status == "Cancelled":
            check_doc_permission(db, current_user, "LandedCostVoucher", "cancel", record=db_lcv)
        else:
            check_doc_permission(db, current_user, "LandedCostVoucher", "write", record=db_lcv)
    else:
        check_doc_permission(db, current_user, "LandedCostVoucher", "write", record=db_lcv)
        
    if db_lcv.status in ["Submitted", "Cancelled"] and lcv_update.status not in ["Submitted", "Cancelled"]:
        raise HTTPException(status_code=400, detail="Cannot edit a Submitted or Cancelled document")

    # Handle status transition explicitly
    if lcv_update.status is not None and lcv_update.status != db_lcv.status:
        if db_lcv.status == "Draft" and lcv_update.status == "Submitted":
            # Validations for submit
            if not db_lcv.purchase_receipts and (not lcv_update.purchase_receipts if lcv_update.purchase_receipts is not None else True):
                raise HTTPException(status_code=400, detail="Submitted LCV must contain at least one purchase receipt")
            if not db_lcv.items and (not lcv_update.items if lcv_update.items is not None else True):
                raise HTTPException(status_code=400, detail="Submitted LCV must contain at least one item")
            db_lcv.status = "Submitted"
        elif db_lcv.status == "Submitted" and lcv_update.status == "Cancelled":
            db_lcv.status = "Cancelled"
        else:
            raise HTTPException(status_code=400, detail=f"Invalid status transition from {db_lcv.status} to {lcv_update.status}")
    
    if db_lcv.status == "Draft":
        if lcv_update.series is not None: db_lcv.series = lcv_update.series
        if lcv_update.company is not None: db_lcv.company = lcv_update.company
        if lcv_update.posting_date is not None: db_lcv.posting_date = lcv_update.posting_date
        if lcv_update.distribute_charges_based_on is not None: 
            if lcv_update.distribute_charges_based_on not in ["Qty", "Amount", "Manually"]:
                raise HTTPException(status_code=400, detail="distribute_charges_based_on must be 'Qty', 'Amount', or 'Manually'")
            db_lcv.distribute_charges_based_on = lcv_update.distribute_charges_based_on
        if lcv_update.total_taxes_and_charges is not None: db_lcv.total_taxes_and_charges = lcv_update.total_taxes_and_charges
        if lcv_update.remarks is not None: db_lcv.remarks = lcv_update.remarks

        # Update children if provided
        if lcv_update.purchase_receipts is not None:
            db.query(LandedCostPurchaseReceipt).filter(LandedCostPurchaseReceipt.parent_id == id).delete()
            for pr in lcv_update.purchase_receipts:
                db.add(LandedCostPurchaseReceipt(
                    parent_id=id, 
                    receipt_document_type=pr.receipt_document_type,
                    receipt_document=pr.receipt_document, 
                    supplier=pr.supplier,
                    grand_total=pr.grand_total
                ))
        
        if lcv_update.taxes_and_charges is not None:
            db.query(LandedCostTaxesAndCharges).filter(LandedCostTaxesAndCharges.parent_id == id).delete()
            for tc in lcv_update.taxes_and_charges:
                if tc.amount < 0:
                    raise HTTPException(status_code=400, detail="Tax/Charge amount cannot be negative")
                db.add(LandedCostTaxesAndCharges(parent_id=id, description=tc.description, amount=tc.amount))
                
        if lcv_update.items is not None:
            db.query(LandedCostItem).filter(LandedCostItem.parent_id == id).delete()
            for item in lcv_update.items:
                if item.qty < 0 or item.rate < 0 or item.amount < 0 or item.applicable_charges < 0 or item.valuation_rate < 0:
                    raise HTTPException(status_code=400, detail="Item numeric values cannot be negative")
                db.add(LandedCostItem(
                    parent_id=id, receipt_document=item.receipt_document, item_code=item.item_code,
                    qty=item.qty, rate=item.rate, amount=item.amount,
                    applicable_charges=item.applicable_charges, valuation_rate=item.valuation_rate
                ))

    db.commit()
    db.refresh(db_lcv)
    return db_lcv

@router.delete("/{id}")
def delete_landed_cost_voucher(id: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_lcv = db.query(LandedCostVoucher).filter(LandedCostVoucher.id == id).first()
    if not db_lcv:
        raise HTTPException(status_code=404, detail="Landed Cost Voucher not found")
    check_doc_permission(db, current_user, "LandedCostVoucher", "delete", record=db_lcv)
        
    if db_lcv.status == "Submitted":
        raise HTTPException(status_code=400, detail=f"Cannot delete a {db_lcv.status} document")
        
    db.delete(db_lcv)
    db.commit()
    return {"message": "Landed Cost Voucher deleted successfully"}

@router.post("/calculate-items", response_model=List[LandedCostItemCreate])
def calculate_landed_cost_items(req: LandedCostCalculateItemsRequest, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "LandedCostVoucher", "read")
    if req.distribute_charges_based_on not in ["Qty", "Amount", "Manually"]:
        raise HTTPException(status_code=400, detail="distribute_charges_based_on must be 'Qty', 'Amount', or 'Manually'")
        
    total_charges = sum(tc.amount for tc in req.taxes_and_charges)
    if total_charges < 0:
        raise HTTPException(status_code=400, detail="Total charges cannot be negative")
        
    calculated_items = []
    
    if req.distribute_charges_based_on == "Qty":
        total_qty = sum(item.qty for item in req.items)
        if total_qty == 0 and total_charges > 0:
            raise HTTPException(status_code=400, detail="Total Qty is zero, cannot distribute charges")
            
        for item in req.items:
            app_charges = (float(total_charges) * item.qty / total_qty) if total_qty > 0 else 0
            val_rate = item.rate + (app_charges / item.qty if item.qty > 0 else 0)
            
            calculated_items.append(LandedCostItemCreate(
                receipt_document=item.receipt_document,
                item_code=item.item_code,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                applicable_charges=round(app_charges, 2),
                valuation_rate=round(val_rate, 4)
            ))
            
    elif req.distribute_charges_based_on == "Amount":
        total_amount = sum(item.amount for item in req.items)
        if total_amount == 0 and total_charges > 0:
            raise HTTPException(status_code=400, detail="Total Amount is zero, cannot distribute charges")
            
        for item in req.items:
            app_charges = (float(total_charges) * item.amount / total_amount) if total_amount > 0 else 0
            val_rate = item.rate + (app_charges / item.qty if item.qty > 0 else 0)
            
            calculated_items.append(LandedCostItemCreate(
                receipt_document=item.receipt_document,
                item_code=item.item_code,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                applicable_charges=round(app_charges, 2),
                valuation_rate=round(val_rate, 4)
            ))
            
    elif req.distribute_charges_based_on == "Manually":
        num_items = len(req.items)
        if num_items == 0 and total_charges > 0:
            raise HTTPException(status_code=400, detail="No items to distribute charges to")
            
        for item in req.items:
            app_charges = (float(total_charges) / num_items) if num_items > 0 else 0
            val_rate = item.rate + (app_charges / item.qty if item.qty > 0 else 0)
            
            calculated_items.append(LandedCostItemCreate(
                receipt_document=item.receipt_document,
                item_code=item.item_code,
                qty=item.qty,
                rate=item.rate,
                amount=item.amount,
                applicable_charges=round(app_charges, 2),
                valuation_rate=round(val_rate, 4)
            ))
            
    return calculated_items