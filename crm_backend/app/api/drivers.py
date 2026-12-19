from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission

from app.api.naming_series import make_autoname

router = APIRouter()

@router.post("/api/drivers", response_model=schemas.DriverResponse)
def create_driver(driver: schemas.DriverCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Driver", "create")
    generated_series = make_autoname(driver.series, db) if driver.series and '#' in driver.series else driver.series
    
    db_driver = models.Driver(
        series=generated_series,
        full_name=driver.full_name,
        status=driver.status,
        transporter=driver.transporter,
        employee=driver.employee,
        cellphone_number=driver.cellphone_number,
        address=driver.address,
        license_number=driver.license_number,
        issuing_date=driver.issuing_date,
        expiry_date=driver.expiry_date,
    )
    db.add(db_driver)
    db.commit()
    db.refresh(db_driver)
    
    for cat in driver.categories:
        db_cat = models.DriverLicenseCategory(
            driver_id=db_driver.id,
            driver_licence_class=cat.driver_licence_class,
            description=cat.description,
            issuing_date=cat.issuing_date,
            expiry_date=cat.expiry_date
        )
        db.add(db_cat)
        
    db.commit()
    db.refresh(db_driver)
    return db_driver

@router.get("/api/drivers/lookup")
def lookup_drivers(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    allowed = (
        check_doc_permission(db, current_user, "Driver", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "DeliveryTrip", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "DeliveryTrip", "create", raise_exception=False)
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="You do not have permission to view Driver lookup records.")
    drivers = db.query(models.Driver).all()
    return [{"id": d.id, "full_name": d.full_name, "address": d.address} for d in drivers]

@router.get("/api/drivers", response_model=List[schemas.DriverResponse])
def get_drivers(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "Driver", "read")
    return db.query(models.Driver).all()

@router.get("/api/drivers/{driver_id}", response_model=schemas.DriverResponse)
def get_driver(driver_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not db_driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    check_doc_permission(db, current_user, "Driver", "read", record=db_driver)
    return db_driver

@router.put("/api/drivers/{driver_id}", response_model=schemas.DriverResponse)
def update_driver(driver_id: int, driver_update: schemas.DriverUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not db_driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    check_doc_permission(db, current_user, "Driver", "write", record=db_driver)
        
    update_data = driver_update.dict(exclude_unset=True, exclude={"categories"})
    for key, value in update_data.items():
        setattr(db_driver, key, value)
        
    if driver_update.categories is not None:
        db.query(models.DriverLicenseCategory).filter(models.DriverLicenseCategory.driver_id == driver_id).delete()
        for cat in driver_update.categories:
            db_cat = models.DriverLicenseCategory(
                driver_id=driver_id,
                driver_licence_class=cat.driver_licence_class,
                description=cat.description,
                issuing_date=cat.issuing_date,
                expiry_date=cat.expiry_date
            )
            db.add(db_cat)
            
    db.commit()
    db.refresh(db_driver)
    return db_driver

@router.delete("/api/drivers/{driver_id}")
def delete_driver(driver_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not db_driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    check_doc_permission(db, current_user, "Driver", "delete", record=db_driver)
    db.delete(db_driver)
    db.commit()
    return {"message": "Driver deleted successfully"}