from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from typing import List

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

@router.get("/", response_model=List[schemas.NotificationResponse])
def get_notifications(
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    print("GET NOTIFICATIONS CALLED, ACTIVE SCHEMA IS:", getattr(db, 'active_schema', 'UNKNOWN'))
    email = current_user.get("email")
    notifications = db.query(models.Notification).filter(
        models.Notification.user_email == email
    ).order_by(models.Notification.created_at.desc()).limit(20).all()
    return notifications

@router.post("/{notification_id}/read")
def mark_read(
    request: Request,
    notification_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    email = current_user.get("email")
    notification = db.query(models.Notification).filter(
        models.Notification.id == notification_id,
        models.Notification.user_email == email
    ).first()
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    notification.is_read = True
    db.commit()
    return {"message": "Success"}

@router.post("/read-all")
def mark_all_read(
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    email = current_user.get("email")
    db.query(models.Notification).filter(
        models.Notification.user_email == email,
        models.Notification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"message": "Success"}
