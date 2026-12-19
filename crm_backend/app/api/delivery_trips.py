from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission

from app.api.naming_series import make_autoname

router = APIRouter(
    prefix="/api/delivery-trips",
    tags=["Delivery Trips"]
)

@router.post("/", response_model=schemas.DeliveryTripResponse, status_code=status.HTTP_201_CREATED)
def create_delivery_trip(trip: schemas.DeliveryTripCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "DeliveryTrip", "create")
    if getattr(trip, "status", None) == "Submitted":
        check_doc_permission(db, current_user, "DeliveryTrip", "submit")
    generated_series = make_autoname(trip.series, db) if trip.series and '#' in trip.series else trip.series
    
    db_trip = models.DeliveryTrip(
        series=generated_series,
        company=trip.company,
        driver=trip.driver,
        vehicle=trip.vehicle,
        driver_address=trip.driver_address,
        departure_time=trip.departure_time,
        initial_email_notification_sent=trip.initial_email_notification_sent,
        status=trip.status,
        amended_from=trip.amended_from
    )
    db.add(db_trip)
    db.commit()
    db.refresh(db_trip)
    
    for stop in trip.stops:
        db_stop = models.DeliveryTripStop(
            trip_id=db_trip.id,
            customer=stop.customer,
            address_name=stop.address_name,
            locked=stop.locked,
            delivery_note=stop.delivery_note,
            estimated_arrival=stop.estimated_arrival
        )
        db.add(db_stop)
    
    db.commit()
    db.refresh(db_trip)
    return db_trip

@router.get("/count-by-delivery-note/{delivery_note_id}")
def count_trips_by_delivery_note(delivery_note_id: str, request: Request = None, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "DeliveryTrip", "read")
    from sqlalchemy import text
    schema = getattr(db, 'active_schema', 'public')
    query_str = f"""
        SELECT count(DISTINCT dts.trip_id) FROM {schema}.delivery_trip_stops dts
        JOIN {schema}.delivery_trips dt ON dt.id = dts.trip_id
        WHERE dt.status = 'Submitted'
          AND (
              dts.delivery_note = :dn_id 
              OR dts.delivery_note IN (SELECT id::text FROM {schema}.delivery_notes WHERE series = :dn_id)
              OR dts.delivery_note IN (SELECT series FROM {schema}.delivery_notes WHERE id::text = :dn_id)
          )
    """
    result = db.execute(text(query_str), {"dn_id": delivery_note_id}).scalar()
    return {"count": result or 0}

@router.get("/", response_model=List[schemas.DeliveryTripResponse])
def get_delivery_trips(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "DeliveryTrip", "read")
    return db.query(models.DeliveryTrip).offset(skip).limit(limit).all()

@router.get("/{trip_id}", response_model=schemas.DeliveryTripResponse)
def get_delivery_trip(trip_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_trip = db.query(models.DeliveryTrip).filter(models.DeliveryTrip.id == trip_id).first()
    if not db_trip:
        raise HTTPException(status_code=404, detail="Delivery Trip not found")
    check_doc_permission(db, current_user, "DeliveryTrip", "read", record=db_trip)
    return db_trip

@router.put("/{trip_id}", response_model=schemas.DeliveryTripResponse)
def update_delivery_trip(trip_id: int, trip_update: schemas.DeliveryTripUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_trip = db.query(models.DeliveryTrip).filter(models.DeliveryTrip.id == trip_id).first()
    if not db_trip:
        raise HTTPException(status_code=404, detail="Delivery Trip not found")

    update_data = trip_update.dict(exclude_unset=True)
    new_status = update_data.get("status")
    is_submitting = new_status == "Submitted" and db_trip.status != "Submitted"
    is_cancelling = new_status == "Cancelled" and db_trip.status == "Submitted"
    is_amending = new_status == "Draft" and db_trip.status == "Cancelled"

    if is_submitting:
        check_doc_permission(db, current_user, "DeliveryTrip", "submit", record=db_trip)
    elif is_cancelling:
        check_doc_permission(db, current_user, "DeliveryTrip", "cancel", record=db_trip)
    elif is_amending:
        check_doc_permission(db, current_user, "DeliveryTrip", "amend", record=db_trip)
    else:
        check_doc_permission(db, current_user, "DeliveryTrip", "write", record=db_trip)

    stops_data = update_data.pop("stops", None)
    
    for key, value in update_data.items():
        setattr(db_trip, key, value)
        
    if stops_data is not None:
        db.query(models.DeliveryTripStop).filter(models.DeliveryTripStop.trip_id == trip_id).delete()
        for stop in stops_data:
            db_stop = models.DeliveryTripStop(
                trip_id=trip_id,
                customer=stop.get("customer"),
                address_name=stop.get("address_name"),
                locked=stop.get("locked", False),
                delivery_note=stop.get("delivery_note"),
                estimated_arrival=stop.get("estimated_arrival")
            )
            db.add(db_stop)
            
    db.commit()
    db.refresh(db_trip)
    return db_trip

@router.delete("/{trip_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_delivery_trip(trip_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_trip = db.query(models.DeliveryTrip).filter(models.DeliveryTrip.id == trip_id).first()
    if not db_trip:
        raise HTTPException(status_code=404, detail="Delivery Trip not found")
    check_doc_permission(db, current_user, "DeliveryTrip", "delete", record=db_trip)
        
    db.delete(db_trip)
    db.commit()
    return None

@router.post("/{trip_id}/amend", response_model=schemas.DeliveryTripResponse)
def amend_delivery_trip(trip_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    db_trip = db.query(models.DeliveryTrip).filter(models.DeliveryTrip.id == trip_id).first()
    if not db_trip:
        raise HTTPException(status_code=404, detail="Delivery Trip not found")
    check_doc_permission(db, current_user, "DeliveryTrip", "amend", record=db_trip)
    if db_trip.status != "Cancelled":
        raise HTTPException(status_code=400, detail="Only Cancelled Delivery Trips can be amended")
        
    db_trip.status = "Draft"
    db.commit()
    db.refresh(db_trip)
    
    return db_trip