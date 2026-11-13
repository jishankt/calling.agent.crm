from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import SessionLocal
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/fiscal-years", tags=["Fiscal Year"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=schemas.FiscalYear)
def create_fiscal_year(
    fiscal_year: schemas.FiscalYearCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "FiscalYear", "create")
    db_fy = models.FiscalYearDB(
        year_name=fiscal_year.year_name,
        disabled=fiscal_year.disabled,
        is_short_long_year=fiscal_year.is_short_long_year,
        year_start_date=fiscal_year.year_start_date,
        year_end_date=fiscal_year.year_end_date,
    )
    for c in fiscal_year.companies:
        db_fy.companies.append(models.FiscalYearCompanyDB(company=c.company))

    db.add(db_fy)
    db.commit()
    db.refresh(db_fy)
    return db_fy


@router.get("/", response_model=List[schemas.FiscalYear])
def list_fiscal_years(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "FiscalYear", "read")
    query = db.query(models.FiscalYearDB)
    query = filter_query_by_owner(db, current_user, "FiscalYear", query, models.FiscalYearDB)
    return query.offset(skip).limit(limit).all()


@router.get("/{fiscal_year_id}", response_model=schemas.FiscalYear)
def read_fiscal_year(
    fiscal_year_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    fy = db.query(models.FiscalYearDB).filter(models.FiscalYearDB.id == fiscal_year_id).first()
    if not fy:
        raise HTTPException(status_code=404, detail="Fiscal Year not found")
    check_doc_permission(db, current_user, "FiscalYear", "read", record=fy)
    return fy


@router.put("/{fiscal_year_id}", response_model=schemas.FiscalYear)
def update_fiscal_year(
    fiscal_year_id: int,
    fiscal_year: schemas.FiscalYearCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_fy = db.query(models.FiscalYearDB).filter(models.FiscalYearDB.id == fiscal_year_id).first()
    if not db_fy:
        raise HTTPException(status_code=404, detail="Fiscal Year not found")
    check_doc_permission(db, current_user, "FiscalYear", "write", record=db_fy)

    db_fy.year_name = fiscal_year.year_name
    db_fy.disabled = fiscal_year.disabled
    db_fy.is_short_long_year = fiscal_year.is_short_long_year
    db_fy.year_start_date = fiscal_year.year_start_date
    db_fy.year_end_date = fiscal_year.year_end_date

    db.query(models.FiscalYearCompanyDB).filter(
        models.FiscalYearCompanyDB.fiscal_year_id == fiscal_year_id
    ).delete()
    db_fy.companies = [models.FiscalYearCompanyDB(company=c.company) for c in fiscal_year.companies]

    db.commit()
    db.refresh(db_fy)
    return db_fy


@router.delete("/{fiscal_year_id}")
def delete_fiscal_year(
    fiscal_year_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_fy = db.query(models.FiscalYearDB).filter(models.FiscalYearDB.id == fiscal_year_id).first()
    if not db_fy:
        raise HTTPException(status_code=404, detail="Fiscal Year not found")
    check_doc_permission(db, current_user, "FiscalYear", "delete", record=db_fy)
    db.delete(db_fy)
    db.commit()
    return {"detail": "Deleted successfully"}