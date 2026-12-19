from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission
from app.models import EstimationBasedOn
from app.schemas import EstimationBasedOnCreate, EstimationBasedOnResponse

router = APIRouter(
    prefix="/api/estimation-based-on",
    tags=["Estimation Based On"]
)

@router.get("/lookup")
def lookup_estimation_based_on(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    allowed = (
        check_doc_permission(db, current_user, "EstimationBasedOn", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "Estimation", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "Estimation", "create", raise_exception=False)
        or check_doc_permission(db, current_user, "Estimation", "write", raise_exception=False)
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="Not authorized to look up Estimation Based On types")
    return [{"id": r.id, "name": r.name} for r in db.query(EstimationBasedOn).order_by(EstimationBasedOn.name.asc()).all()]

@router.get("/", response_model=List[EstimationBasedOnResponse])
def get_all_estimation_based_on(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "EstimationBasedOn", "read")
    return db.query(EstimationBasedOn).all()

@router.get("/{type_id}", response_model=EstimationBasedOnResponse)
def get_estimation_based_on(
    type_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_type = db.query(EstimationBasedOn).filter(EstimationBasedOn.id == type_id).first()
    if not db_type:
        raise HTTPException(status_code=404, detail="Type not found")
    check_doc_permission(db, current_user, "EstimationBasedOn", "read", record=db_type)
    return db_type

@router.post("/", response_model=EstimationBasedOnResponse)
def create_estimation_based_on(
    data: EstimationBasedOnCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "EstimationBasedOn", "create")
    existing = db.query(EstimationBasedOn).filter(EstimationBasedOn.name == data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Type already exists")
    
    new_type = EstimationBasedOn(name=data.name)
    db.add(new_type)
    db.commit()
    db.refresh(new_type)
    return new_type

@router.put("/{type_id}", response_model=EstimationBasedOnResponse)
def update_estimation_based_on(
    type_id: int,
    data: EstimationBasedOnCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_type = db.query(EstimationBasedOn).filter(EstimationBasedOn.id == type_id).first()
    if not db_type:
        raise HTTPException(status_code=404, detail="Type not found")
    check_doc_permission(db, current_user, "EstimationBasedOn", "write", record=db_type)
    clean_name = (data.name or "").strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Type Name is required")
    existing = db.query(EstimationBasedOn).filter(
        EstimationBasedOn.name == clean_name,
        EstimationBasedOn.id != type_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Type already exists")
    setattr(db_type, "name", clean_name)
    db.commit()
    db.refresh(db_type)
    return db_type

@router.delete("/{type_id}")
def delete_estimation_based_on(
    type_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_type = db.query(EstimationBasedOn).filter(EstimationBasedOn.id == type_id).first()
    if not db_type:
        raise HTTPException(status_code=404, detail="Type not found")
    check_doc_permission(db, current_user, "EstimationBasedOn", "delete", record=db_type)
    
    db.delete(db_type)
    db.commit()
    return {"message": "Type deleted successfully"}
