from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db

from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(
    prefix="/api/vehicles",
    tags=["Vehicles"]
)

@router.get("/lookup")
def lookup_vehicles(request: Request, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    allowed = (
        check_doc_permission(db, current_user, "Vehicle", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "DeliveryTrip", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "DeliveryTrip", "create", raise_exception=False)
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="You do not have permission to view Vehicle lookup records.")
    vehicles = db.query(models.Vehicle).all()
    return [{"id": v.id, "license_plate": v.license_plate, "make": v.make, "model": v.model} for v in vehicles]

@router.get("/", response_model=List[schemas.VehicleResponse])
def get_vehicles(request: Request, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        query = filter_query_by_owner(db, current_user, "Vehicle", db.query(models.Vehicle), models.Vehicle, action="read")
        return query.all()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/", response_model=schemas.VehicleResponse)
def create_vehicle(vehicle: schemas.VehicleCreate, request: Request, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        check_doc_permission(db, current_user, "Vehicle", "create")
        db_vehicle = models.Vehicle(**vehicle.model_dump())
        db.add(db_vehicle)
        db.commit()
        db.refresh(db_vehicle)
        return db_vehicle
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{id}", response_model=schemas.VehicleResponse)
def get_vehicle(id: int, request: Request, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    vehicle = db.query(models.Vehicle).filter(models.Vehicle.id == id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    check_doc_permission(db, current_user, "Vehicle", "read", record=vehicle)
    return vehicle

@router.put("/{id}", response_model=schemas.VehicleResponse)
def update_vehicle(id: int, vehicle: schemas.VehicleUpdate, request: Request, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        db_vehicle = db.query(models.Vehicle).filter(models.Vehicle.id == id).first()
        if not db_vehicle:
            raise HTTPException(status_code=404, detail="Vehicle not found")
        check_doc_permission(db, current_user, "Vehicle", "write", record=db_vehicle)
        
        for key, value in vehicle.model_dump().items():
            setattr(db_vehicle, key, value)
            
        db.commit()
        db.refresh(db_vehicle)
        return db_vehicle
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{id}")
def delete_vehicle(id: int, request: Request, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        db_vehicle = db.query(models.Vehicle).filter(models.Vehicle.id == id).first()
        if not db_vehicle:
            raise HTTPException(status_code=404, detail="Vehicle not found")
        check_doc_permission(db, current_user, "Vehicle", "delete", record=db_vehicle)
            
        db.delete(db_vehicle)
        db.commit()
        return {"detail": "Vehicle deleted successfully"}
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))