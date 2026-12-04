from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.auth import get_current_user
from app.permissions import check_doc_permission
from app.services import payment_reconciliation_service as svc

router = APIRouter(prefix="/payment-reconciliation", tags=["Payment Reconciliation"])


class AllocationItem(BaseModel):
    payment_entry_id: int
    reference_doctype: str
    reference_name: str
    allocated_amount: float


class AllocateRequest(BaseModel):
    invoices: List[dict]
    payments: List[dict]


class ReconcileRequest(BaseModel):
    party_type: str
    party: str
    allocations: List[AllocationItem]


@router.get("/unreconciled")
def get_unreconciled(
    party_type: str = Query(...),
    party: str = Query(...),
    company: Optional[str] = Query(None),
    account: Optional[str] = Query(None),
    default_advance_account: Optional[str] = Query(None),
    from_date: Optional[str] = Query(None),
    to_date: Optional[str] = Query(None),
    from_invoice_date: Optional[str] = Query(None),
    to_invoice_date: Optional[str] = Query(None),
    from_payment_date: Optional[str] = Query(None),
    to_payment_date: Optional[str] = Query(None),
    min_invoice_amount: Optional[float] = Query(None),
    max_invoice_amount: Optional[float] = Query(None),
    min_payment_amount: Optional[float] = Query(None),
    max_payment_amount: Optional[float] = Query(None),
    invoice_limit: Optional[int] = Query(None, ge=1, le=500),
    payment_limit: Optional[int] = Query(None, ge=1, le=500),
    bank_cash_account: Optional[str] = Query(None),
    cost_center: Optional[str] = Query(None),
    project: Optional[str] = Query(None),
    invoice_no: Optional[str] = Query(None),
    payment_no: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Payment Entry", "read")
    return svc.get_unreconciled_entries(
        db=db,
        party_type=party_type,
        party=party,
        company=company,
        account=account,
        default_advance_account=default_advance_account,
        from_date=from_date,
        to_date=to_date,
        from_invoice_date=from_invoice_date,
        to_invoice_date=to_invoice_date,
        from_payment_date=from_payment_date,
        to_payment_date=to_payment_date,
        min_invoice_amount=min_invoice_amount,
        max_invoice_amount=max_invoice_amount,
        min_payment_amount=min_payment_amount,
        max_payment_amount=max_payment_amount,
        invoice_limit=invoice_limit,
        payment_limit=payment_limit,
        bank_cash_account=bank_cash_account,
        cost_center=cost_center,
        project=project,
        invoice_no=invoice_no,
        payment_no=payment_no,
    )


@router.post("/allocate")
def allocate(
    payload: AllocateRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Payment Entry", "read")
    return {"allocations": svc.allocate_fifo(payload.invoices, payload.payments)}


@router.post("/reconcile")
def reconcile(
    payload: ReconcileRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Payment Entry", "write")
    try:
        return svc.reconcile_allocations(
            db=db,
            party_type=payload.party_type,
            party=payload.party,
            allocations=[a.model_dump() for a in payload.allocations],
        )
    except ValueError as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history")
def get_history(
    party_type: Optional[str] = Query(None),
    party: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Payment Entry", "read")
    q = db.query(models.PaymentReconciliationLog)
    if party_type:
        q = q.filter(models.PaymentReconciliationLog.party_type == party_type)
    if party:
        q = q.filter(models.PaymentReconciliationLog.party == party)
    total = q.count()
    rows = q.order_by(models.PaymentReconciliationLog.id.desc()).offset(skip).limit(limit).all()
    return {
        "total": total,
        "items": [
            {
                "id": r.id,
                "company": r.company,
                "party_type": r.party_type,
                "party": r.party,
                "payment_entry_id": r.payment_entry_id,
                "reference_doctype": r.reference_doctype,
                "reference_name": r.reference_name,
                "allocated_amount": float(r.allocated_amount or 0),
                "action": r.action,
                "created_by": r.created_by,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ],
    }


@router.post("/{log_id}/unreconcile")
def unreconcile(
    log_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Payment Entry", "write")
    try:
        return svc.unreconcile_log_entry(db=db, log_id=log_id)
    except ValueError as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
