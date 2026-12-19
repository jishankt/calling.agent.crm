from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.permissions import check_doc_permission
from app.api.naming_series import make_autoname
from datetime import datetime

router = APIRouter()

@router.post("/", response_model=schemas.EstimationResponse)
def create_estimation(estimation: schemas.EstimationCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    check_doc_permission(db, current_user, "Estimation", "create")
    if estimation.status == "Submitted":
        check_doc_permission(db, current_user, "Estimation", "submit")
    try:
        print("UVICORN DB ENGINE URL:", db.get_bind().url)
        generated_id = make_autoname(estimation.estimation_id, db) if estimation.estimation_id and '#' in estimation.estimation_id else estimation.estimation_id
        db_estimation = models.Estimation(
            estimation_id=generated_id,
            based_on=estimation.based_on,
            quotation_id=estimation.quotation_id,
            date=estimation.date,
            status=estimation.status,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.add(db_estimation)
        db.commit()
        db.refresh(db_estimation)

        for detail in estimation.quotation_details:
            db_detail = models.EstimationQuotationDetail(
                estimation_id=db_estimation.id,
                item=detail.item,
                description=detail.description,
                qty=detail.qty,
                rate=detail.rate,
                amount=detail.amount
            )
            db.add(db_detail)
        db.commit()
        db.refresh(db_estimation)

        return db_estimation
    except Exception as e:
        db.rollback()
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/", response_model=List[schemas.EstimationResponse])
def read_estimations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    check_doc_permission(db, current_user, "Estimation", "read")
    estimations = db.query(models.Estimation).offset(skip).limit(limit).all()
    return estimations

@router.get("/{id}", response_model=schemas.EstimationResponse)
def read_estimation(id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    estimation = db.query(models.Estimation).filter(models.Estimation.id == id).first()
    if not estimation:
        raise HTTPException(status_code=404, detail="Estimation not found")
    check_doc_permission(db, current_user, "Estimation", "read", record=estimation)
    return estimation

@router.put("/{id}", response_model=schemas.EstimationResponse)
def update_estimation(id: int, estimation: schemas.EstimationUpdate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    db_estimation = db.query(models.Estimation).filter(models.Estimation.id == id).first()
    if not db_estimation:
        raise HTTPException(status_code=404, detail="Estimation not found")

    old_status = db_estimation.status
    new_status = estimation.status if estimation.status is not None else old_status
    if old_status != "Submitted" and new_status == "Submitted":
        check_doc_permission(db, current_user, "Estimation", "submit", record=db_estimation)
    elif old_status == "Submitted" and new_status == "Cancelled":
        check_doc_permission(db, current_user, "Estimation", "cancel", record=db_estimation)
    elif old_status == "Cancelled" and new_status == "Draft":
        check_doc_permission(db, current_user, "Estimation", "amend", record=db_estimation)
    else:
        check_doc_permission(db, current_user, "Estimation", "write", record=db_estimation)

    if estimation.estimation_id is not None:
        if '#' in estimation.estimation_id:
            db_estimation.estimation_id = make_autoname(estimation.estimation_id, db)
        else:
            db_estimation.estimation_id = estimation.estimation_id
    if estimation.based_on is not None:
        db_estimation.based_on = estimation.based_on
    if hasattr(estimation, 'quotation_id') and estimation.quotation_id is not None:
        db_estimation.quotation_id = estimation.quotation_id
    if estimation.date is not None:
        db_estimation.date = estimation.date
    if estimation.status is not None:
        db_estimation.status = estimation.status
    db_estimation.updated_at = datetime.utcnow()

    if estimation.quotation_details is not None:
        db.query(models.EstimationQuotationDetail).filter(models.EstimationQuotationDetail.estimation_id == id).delete()
        for detail in estimation.quotation_details:
            db_detail = models.EstimationQuotationDetail(
                estimation_id=id,
                item=detail.item,
                description=detail.description,
                qty=detail.qty,
                rate=detail.rate,
                amount=detail.amount
            )
            db.add(db_detail)

    db.commit()
    db.refresh(db_estimation)
    return db_estimation

@router.delete("/{id}")
def delete_estimation(id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    db_estimation = db.query(models.Estimation).filter(models.Estimation.id == id).first()
    if not db_estimation:
        raise HTTPException(status_code=404, detail="Estimation not found")
    check_doc_permission(db, current_user, "Estimation", "delete", record=db_estimation)
    db.delete(db_estimation)
    db.commit()
    return {"ok": True}
