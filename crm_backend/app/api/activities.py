from fastapi_mail import MessageSchema
from fastapi_mail import FastMail
from fastapi_mail import MessageType
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request, Response, Form, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func, text, create_engine, or_
from typing import Optional, List, Annotated
from uuid import UUID
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
import os
import shutil
import json

from app.database import get_db
from app import database, models, schemas
from app.schemas import *
from app.models import *
from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context
from app.permissions import check_doc_permission
from app.utils import ADMIN_ROLES, get_utc_now, convert_to_utc, get_safe_zoneinfo, sync_user_to_master, UPLOAD_DIR, LEADS_UPLOAD_DIR, log_activity
from app.mail_config import get_mail_config

db_notes = []

router = APIRouter()


@router.get("/api/activities/{entity_type}/{entity_id}")
def get_activities(
    entity_type: str, 
    entity_id: str, 
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get activity log for a specific entity"""
    if entity_type.strip().lower() in ("project", "projects"):
        from app.models import DBProject
        from app.permissions import check_doc_permission
        proj = db.query(DBProject).filter(DBProject.id == int(entity_id)).first() if str(entity_id).isdigit() else db.query(DBProject).filter(DBProject.project_name == entity_id).first()
        if not proj:
            raise HTTPException(status_code=404, detail="Project not found")
        check_doc_permission(db, current_user, "Project", "read", record=proj)
    activities = db.query(ActivityLog).filter(
        ActivityLog.entity_type == entity_type,
        ActivityLog.entity_id == entity_id
    ).order_by(ActivityLog.created_at.desc()).limit(limit).all()
    
    # Convert to list of dicts for JSON serialization
    result = []
    for activity in activities:
        result.append({
            "id": activity.id,
            "action": activity.action,
            "description": activity.description,
            "user_email": activity.user_email,
            "created_at": (
                activity.created_at.isoformat()
                if activity.created_at else None
            )
        })
    
    return result





@router.get("/api/leads/{lead_id}/tasks")
def get_lead_tasks(
    lead_id: str, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Lead", "read")
    # Simple query - return explicit ISO formatted dates
    tasks = db.query(LeadTask).filter(
        LeadTask.lead_id == lead_id
    ).order_by(LeadTask.created_at.desc()).all()
    
    result = []
    for task in tasks:
        due_date_str = None
        if task.due_date:
            # If naive datetime stored from UTC, attach UTC or format with Z
            if task.due_date.tzinfo is None:
                due_date_str = task.due_date.replace(tzinfo=timezone.utc).isoformat()
            else:
                due_date_str = task.due_date.isoformat()

        created_at_str = None
        if task.created_at:
            if task.created_at.tzinfo is None:
                created_at_str = task.created_at.replace(tzinfo=timezone.utc).isoformat()
            else:
                created_at_str = task.created_at.isoformat()

        updated_at_str = None
        if task.updated_at:
            if task.updated_at.tzinfo is None:
                updated_at_str = task.updated_at.replace(tzinfo=timezone.utc).isoformat()
            else:
                updated_at_str = task.updated_at.isoformat()

        result.append({
            "id": task.id,
            "lead_id": task.lead_id,
            "title": task.title,
            "description": task.description,
            "due_date": due_date_str,
            "assigned_to": task.assigned_to,
            "status": task.status,
            "attachments": task.attachments,
            "created_at": created_at_str,
            "updated_at": updated_at_str
        })
    return result



@router.post("/api/leads/{lead_id}/tasks")
def create_lead_task(
    lead_id: str,
    task_data: schemas.LeadTaskCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    user_timezone = task_data.timezone or "Asia/Kolkata"
    
    # Parse due date ONCE here
    due_date_utc = None
    if task_data.due_date:
        try:
            if isinstance(task_data.due_date, str):
                date_str = task_data.due_date
            else:
                date_str = task_data.due_date.isoformat()
            
            naive_dt = datetime.fromisoformat(date_str)
            user_tz = get_safe_zoneinfo(user_timezone)
            aware_dt = naive_dt.replace(tzinfo=user_tz)
            due_date_utc = aware_dt.astimezone(timezone.utc)
            print(f"DEBUG Task date: {date_str} in {user_timezone} -> UTC {due_date_utc}")
        except Exception as e:
            print(f"Task date parsing error: {e}")
            due_date_utc = None
    
    new_task = LeadTask(
        lead_id=lead_id,
        title=task_data.title,
        description=task_data.description,
        due_date=due_date_utc,
        assigned_to=task_data.assigned_to,
        status=task_data.status or "Pending",
        created_at=get_utc_now(),
        updated_at=get_utc_now()
    )
    
    db.add(new_task)

    # In-app notification for assigned user
    if task_data.assigned_to and task_data.assigned_to != current_user.get("email"):
        lead_obj = db.query(Lead).filter(Lead.id == lead_id).first()
        lead_display = getattr(lead_obj, "series", None) or getattr(lead_obj, "full_name", getattr(lead_obj, "id", "Unknown"))
        notification = models.Notification(
            user_email=task_data.assigned_to,
            message=f"You have been assigned a task '{task_data.title}' on Lead: {lead_display}",
            link=f"/leads/{lead_id}"
        )
        db.add(notification)

    db.commit()
    db.refresh(new_task)
    
    assigned_to_name = task_data.assigned_to if task_data.assigned_to else "themselves"
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="TASK",
        description=f"assigned {assigned_to_name} a task: {task_data.title}",
        user_email=current_user.get("email")
    )
    
    # Send email
    import threading

# Send email in background thread (non-blocking)
    if task_data.assigned_to:
        def send_email_background():
            try:
                import re
                import asyncio
                
                lead = db.query(Lead).filter(Lead.id == lead_id).first()
                lead_name = lead.full_name if lead and lead.full_name else "Unknown Lead"
                
                due_date_str = "No due date"
                if due_date_utc:
                    try:
                        user_tz = get_safe_zoneinfo(user_timezone)
                        local_due = due_date_utc.astimezone(user_tz)
                        due_date_str = local_due.strftime("%d %B %Y at %H:%M") + f" ({user_timezone})"
                    except Exception as e:
                        due_date_str = due_date_utc.strftime("%d %B %Y at %H:%M UTC")
                
                assigner_email = current_user.get("email", "System")
                assigner_user = db.query(User).filter(User.email == assigner_email).first()
                assigner_name = f"{assigner_user.first_name} {assigner_user.last_name}".strip() if assigner_user else assigner_email
                
                raw_description = task_data.description or ""
                clean_description = re.sub(r'<[^>]+>', '', raw_description).strip()
                
                task_link = f"http://localhost:5173/leads/{lead_id}"
                
                html = f"""
                <html>
                    <body style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; margin: 0; padding: 0;">
                        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                            <div style="background: #111827; padding: 28px 36px;">
                                <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 600;">KyleCRM</h1>
                            </div>
                            <div style="padding: 36px;">
                                <h2 style="color: #111827; font-size: 22px; margin: 0 0 8px;">You have been assigned a task</h2>
                                <p style="color: #6b7280; margin: 0 0 28px; font-size: 15px;">
                                    {assigner_name} assigned you a new task in KyleCRM.
                                </p>
                                <div style="background: #f9fafb; border: 1px solid #e2e6ea; border-radius: 10px; padding: 24px; margin-bottom: 28px;">
                                    <div style="margin-bottom: 16px;">
                                        <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Task</div>
                                        <div style="font-size: 18px; font-weight: 700; color: #111827;">{task_data.title}</div>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Lead</div>
                                            <div style="font-size: 14px; color: #374151;">{lead_name}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Due Date</div>
                                            <div style="font-size: 14px; color: #374151;">{due_date_str}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Assigned By</div>
                                            <div style="font-size: 14px; color: #374151;">{assigner_name} ({assigner_email})</div>
                                        </div>
                                        {"<div><div style='font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;'>Description</div><div style='font-size: 14px; color: #374151;'>" + clean_description + "</div></div>" if clean_description else ""}
                                    </div>
                                </div>
                                <div style="text-align: center; margin-bottom: 28px;">
                                    <a href="{task_link}" style="display: inline-block; background: #111827; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600;">
                                        View Task in CRM
                                    </a>
                                </div>
                                <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                                    You received this email because you were assigned a task in KyleCRM.
                                </p>
                            </div>
                            <div style="background: #f9fafb; padding: 20px 36px; border-top: 1px solid #e2e6ea;">
                                <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center;">© 2026 KyleCRM · Task Notification</p>
                            </div>
                        </div>
                    </body>
                </html>
                """
                
                message = MessageSchema(
                    subject=f"[KyleCRM] New Task Assigned: {task_data.title}",
                    recipients=[task_data.assigned_to],
                    body=html,
                    subtype=MessageType.html
                )
                
                conf = get_mail_config(db)
                fm = FastMail(conf)
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                loop.run_until_complete(fm.send_message(message))
                loop.close()
                print(f" Task assignment email sent to {task_data.assigned_to}")
                
            except Exception as e:
                print(f" Failed to send task assignment email: {e}")
        
        # Fire and forget - don't wait for email to send
        email_thread = threading.Thread(target=send_email_background, daemon=True)
        email_thread.start()

    due_date_str = None
    if new_task.due_date:
        if new_task.due_date.tzinfo is None:
            due_date_str = new_task.due_date.replace(tzinfo=timezone.utc).isoformat()
        else:
            due_date_str = new_task.due_date.isoformat()

    return {
        "id": new_task.id,
        "lead_id": new_task.lead_id,
        "title": new_task.title,
        "description": new_task.description,
        "due_date": due_date_str,
        "assigned_to": new_task.assigned_to,
        "status": new_task.status,
        "attachments": new_task.attachments,
        "created_at": new_task.created_at.isoformat() if new_task.created_at else None,
        "updated_at": new_task.updated_at.isoformat() if new_task.updated_at else None
    }



@router.patch("/api/tasks/{task_id}/status")
def update_task_status(
    task_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    if not (
        check_doc_permission(db, current_user, "Lead", "write", raise_exception=False)
        or check_doc_permission(db, current_user, "Task", "write", raise_exception=False)
    ):
        raise HTTPException(status_code=403, detail="Not authorized to update task status")
    task = db.query(LeadTask).filter(LeadTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task.status = status
    db.commit()
    
    return {"success": True}



@router.get("/api/leads/{lead_id}/events")
def get_lead_events(
    lead_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Lead", "read")
    lead = db.query(Lead).filter(or_(Lead.id == lead_id, Lead.series == lead_id)).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    events = db.query(LeadEvent).filter(
        or_(LeadEvent.lead_id == lead.id, LeadEvent.lead_id == lead_id)
    ).order_by(LeadEvent.date.desc()).all()
    
    result = []
    for event in events:
        # Format the date in ISO format with timezone info
        date_str = None
        if event.date:
            # Convert UTC datetime to ISO format with timezone
            date_str = event.date.isoformat()
        
        result.append({
            "id": event.id,
            "lead_id": event.lead_id,
            "category": event.category,
            "summary": event.summary,
            "description": event.description,
            "date": date_str,  # Send as ISO string with timezone
            "assigned_to": event.assigned_to,
            "attachments": event.attachments,
            "is_public": event.is_public,
            "google_event_id": event.google_event_id,
            "created_at": event.created_at.isoformat() if event.created_at else None,
            "updated_at": event.updated_at.isoformat() if event.updated_at else None
        })
    
    return result



@router.post("/api/leads/{lead_id}/events", response_model=schemas.LeadEventResponse)
def create_lead_event(
    lead_id: str,
    event_data: schemas.LeadEventCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Verify lead exists (support both UUID id and naming series like CRM-LEAD-2026-07835)
    lead = db.query(Lead).filter(or_(Lead.id == lead_id, Lead.series == lead_id)).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    real_lead_id = lead.id
    
    # Priority 1: Use timezone from request (browser timezone)
    user_timezone = None
    
    if event_data.timezone:
        user_timezone = event_data.timezone
        print(f" Using timezone from request (browser): {user_timezone}")
    else:
        # Priority 2: Get user's timezone from database
        user_email = current_user.get("email") or current_user.get("sub")
        if user_email:
            user = db.query(User).filter(User.email == user_email).first()
            if user and user.timezone:
                user_timezone = user.timezone
                print(f" Using timezone from database: {user_timezone} for user {user_email}")
    
    # Priority 3: Default fallback
    if not user_timezone:
        user_timezone = "Asia/Kolkata"
        print(f" No timezone found, using default: {user_timezone}")
    
    # Convert date to UTC
    event_datetime_utc = None
    if event_data.date:
        try:
            date_str = event_data.date
            naive_dt = datetime.fromisoformat(date_str)
            print(f" Parsed naive datetime: {naive_dt}")
            
            # Make timezone-aware using the detected timezone
            from zoneinfo import ZoneInfo
            user_tz = get_safe_zoneinfo(user_timezone)
            aware_dt = naive_dt.replace(tzinfo=user_tz)
            print(f" Aware datetime in {user_timezone}: {aware_dt}")
            
            # Convert to UTC for storage
            event_datetime_utc = aware_dt.astimezone(timezone.utc)
            print(f" Converted to UTC: {event_datetime_utc}")
            
        except Exception as e:
            print(f" Date parsing error: {e}")
            raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    
    # Handle attachments
    attachments_str = None
    if event_data.attachments:
        if isinstance(event_data.attachments, list):
            attachments_str = ",".join(event_data.attachments)
        elif isinstance(event_data.attachments, str):
            attachments_str = event_data.attachments
    
    # Create new event with proper datetime objects
    new_event = LeadEvent(
        lead_id=real_lead_id,
        category=event_data.category or "Event",
        summary=event_data.summary,
        description=event_data.description,
        date=event_datetime_utc,  # Now storing as datetime object, not string
        assigned_to=event_data.assigned_to,
        attachments=attachments_str,
        is_public=event_data.is_public or False,
        google_event_id=event_data.google_event_id,
        # created_at and updated_at will be auto-set by server_default/onupdate
    )
    
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    
    # Log activity
    assigned_to_name = event_data.assigned_to if event_data.assigned_to else "themselves"
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=real_lead_id,
        action="EVENT",
        description=f"scheduled {assigned_to_name} for an event: {event_data.summary}",
        user_email=current_user.get("email")
    )
    # Send email notification in background
    if event_data.assigned_to:
        def send_event_email_background():
            try:
                conf = get_mail_config(db)
                import re
                import asyncio

                # Format event date for email in user's timezone
                event_date_str = "No date set"
                if event_datetime_utc:
                    try:
                        user_tz = get_safe_zoneinfo(user_timezone)
                        local_event = event_datetime_utc.astimezone(user_tz)
                        event_date_str = local_event.strftime("%d %B %Y at %H:%M") + f" ({user_timezone})"
                    except Exception as e:
                        event_date_str = event_datetime_utc.strftime("%d %B %Y at %H:%M UTC")

                lead_name = lead.full_name if lead and lead.full_name else "Unknown Lead"

                assigner_email = current_user.get("email", "System")
                assigner_user = db.query(User).filter(User.email == assigner_email).first()
                assigner_name = f"{assigner_user.first_name} {assigner_user.last_name}".strip() if assigner_user else assigner_email

                raw_description = event_data.description or ""
                clean_description = re.sub(r'<[^>]+>', '', raw_description).strip()

                event_link = f"http://localhost:5173/leads/{lead_id}"

                # Category badge color
                category_colors = {
                    "Meeting": ("#e8f0fe", "#1a56db"),
                    "Call": ("#e6f7e6", "#0e9f0e"),
                    "Sent/Received Email": ("#fef3e2", "#d97706"),
                    "Event": ("#f3e8ff", "#7e22ce"),
                }
                bg_color, text_color = category_colors.get(event_data.category, ("#f1f3f5", "#6b7280"))

                html = f"""
                <html>
                    <body style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; margin: 0; padding: 0;">
                        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                            <div style="background: #111827; padding: 28px 36px;">
                                <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 600;">KyleCRM</h1>
                            </div>
                            <div style="padding: 36px;">
                                <h2 style="color: #111827; font-size: 22px; margin: 0 0 8px;">You have been scheduled for an event</h2>
                                <p style="color: #6b7280; margin: 0 0 28px; font-size: 15px;">
                                    {assigner_name} scheduled you for a new event in KyleCRM.
                                </p>
                                <div style="background: #f9fafb; border: 1px solid #e2e6ea; border-radius: 10px; padding: 24px; margin-bottom: 28px;">
                                    <div style="margin-bottom: 16px;">
                                        <span style="display: inline-block; padding: 4px 12px; background: {bg_color}; color: {text_color}; font-size: 12px; font-weight: 600; border-radius: 6px; margin-bottom: 12px;">
                                            {event_data.category or "Event"}
                                        </span>
                                        <div style="font-size: 18px; font-weight: 700; color: #111827;">{event_data.summary}</div>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Lead</div>
                                            <div style="font-size: 14px; color: #374151;">{lead_name}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Date & Time</div>
                                            <div style="font-size: 14px; color: #374151;">{event_date_str}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Scheduled By</div>
                                            <div style="font-size: 14px; color: #374151;">{assigner_name} ({assigner_email})</div>
                                        </div>
                                        {"<div><div style='font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;'>Description</div><div style='font-size: 14px; color: #374151;'>" + clean_description + "</div></div>" if clean_description else ""}
                                    </div>
                                </div>
                                <div style="text-align: center; margin-bottom: 28px;">
                                    <a href="{event_link}" style="display: inline-block; background: #111827; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600;">
                                        View Event in CRM
                                    </a>
                                </div>
                                <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                                    You received this email because you were scheduled for an event in KyleCRM.
                                </p>
                            </div>
                            <div style="background: #f9fafb; padding: 20px 36px; border-top: 1px solid #e2e6ea;">
                                <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center;">© 2026 KyleCRM · Event Notification</p>
                            </div>
                        </div>
                    </body>
                </html>
                """

                message = MessageSchema(
                    subject=f"[KyleCRM] New Event Scheduled: {event_data.summary}",
                    recipients=[event_data.assigned_to],
                    body=html,
                    subtype=MessageType.html
                )

                fm = FastMail(conf)
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                loop.run_until_complete(fm.send_message(message))
                loop.close()
                print(f" Event notification email sent to {event_data.assigned_to}")

            except Exception as e:
                print(f" Failed to send event notification email: {e}")

        import threading
        email_thread = threading.Thread(target=send_event_email_background, daemon=True)
        email_thread.start()
    
    return new_event



@router.put("/api/events/{event_id}", response_model=schemas.LeadEventResponse)
def update_event(
    event_id: int,
    event_data: schemas.LeadEventUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    event = db.query(LeadEvent).filter(LeadEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Update only provided fields
    update_data = event_data.model_dump(exclude_unset=True)
    
    # Convert date if present (using user's timezone)
    if 'date' in update_data and update_data['date']:
        try:
            # Get user's timezone
            user_timezone = "Asia/Kolkata"  # default
            if current_user and current_user.get("email"):
                user = db.query(User).filter(User.email == current_user.get("email")).first()
                if user and user.timezone:
                    user_timezone = user.timezone
            
            # Parse and convert to UTC
            naive_dt = datetime.fromisoformat(update_data['date'])
            user_tz = get_safe_zoneinfo(user_timezone)
            aware_dt = naive_dt.replace(tzinfo=user_tz)
            update_data['date'] = aware_dt.astimezone(timezone.utc)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    
    # Handle attachments conversion if present
    if 'attachments' in update_data and update_data['attachments']:
        if isinstance(update_data['attachments'], list):
            update_data['attachments'] = ",".join(update_data['attachments'])
    
    for key, value in update_data.items():
        setattr(event, key, value)
    
    db.commit()
    db.refresh(event)
    
    return event



@router.delete("/api/events/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    print(f"Deleting event with ID: {event_id}")
    
    event = db.query(LeadEvent).filter(LeadEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    event_summary = event.summary
    lead_id = event.lead_id
    assigned_to = event.assigned_to
    event_category = event.category
    
    # Get lead details for email
    lead = db.query(models.Lead).filter(models.Lead.id == lead_id).first()
    lead_name = lead.full_name if lead and lead.full_name else "Unknown Lead"
    # If linked to a Google Calendar event, attempt to delete from Google Calendar first
    if event.google_event_id:
        user_email = current_user.get("email") or current_user.get("sub")
        user = db.query(User).filter(User.email == user_email).first()
        if user:
            from app.api.gcal import get_valid_google_access_token, GCAL_EVENTS_ENDPOINT
            import urllib.request, urllib.error
            access_token = get_valid_google_access_token(user, db)
            if access_token:
                try:
                    url = f"{GCAL_EVENTS_ENDPOINT}/{event.google_event_id}"
                    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {access_token}"}, method="DELETE")
                    with urllib.request.urlopen(req) as resp:
                        pass
                    print(f"Successfully deleted event {event.google_event_id} from Google Calendar")
                except urllib.error.HTTPError as e:
                    if e.code != 404 and e.code != 410: # Ignore if already deleted on Google
                        print(f"Failed to delete Google Calendar event: {e.read().decode('utf-8')}")
                        raise HTTPException(status_code=e.code, detail=f"Failed to delete Google Calendar event: {e.reason}")
                except Exception as ex:
                    print(f"Failed to delete Google Calendar event: {ex}")
                    raise HTTPException(status_code=500, detail=f"Failed to delete Google Calendar event: {str(ex)}")

    db.delete(event)
    db.commit()
    
    # Log activity for event deletion
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="EVENT_DELETE",
        description=f"removed event '{event_summary}' scheduled for {assigned_to}",
        user_email=current_user.get("email")
    )
    
    # Send email notification in background
    if assigned_to:
        import threading
        import asyncio
        
        # Fetch details before db session closes
        assigner_email = current_user.get("email", "System")
        assigner_user = db.query(User).filter(User.email == assigner_email).first()
        assigner_name = f"{assigner_user.first_name} {assigner_user.last_name}".strip() if assigner_user else assigner_email
        
        def send_event_deletion_email_background(bg_lead_name, bg_assigner_name, bg_assigner_email):
            try:
                conf = get_mail_config(db)
                event_link = f"http://localhost:5173/leads/{lead_id}"
                
                # Category badge color
                category_colors = {
                    "Meeting": ("#e8f0fe", "#1a56db"),
                    "Call": ("#e6f7e6", "#0e9f0e"),
                    "Sent/Received Email": ("#fef3e2", "#d97706"),
                    "Event": ("#f3e8ff", "#7e22ce"),
                }
                bg_color, text_color = category_colors.get(event_category, ("#f1f3f5", "#6b7280"))
                
                html = f"""
                <html>
                    <body style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; margin: 0; padding: 0;">
                        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                            <div style="background: #dc2626; padding: 28px 36px;">
                                <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 600;">KyleCRM</h1>
                            </div>
                            <div style="padding: 36px;">
                                <h2 style="color: #111827; font-size: 22px; margin: 0 0 8px;">Event Removed</h2>
                                <p style="color: #6b7280; margin: 0 0 28px; font-size: 15px;">
                                    An event you were scheduled for has been removed from KyleCRM.
                                </p>
                                <div style="background: #f9fafb; border: 1px solid #e2e6ea; border-radius: 10px; padding: 24px; margin-bottom: 28px;">
                                    <div style="margin-bottom: 16px;">
                                        <span style="display: inline-block; padding: 4px 12px; background: {bg_color}; color: {text_color}; font-size: 12px; font-weight: 600; border-radius: 6px; margin-bottom: 12px;">
                                            {event_category or "Event"}
                                        </span>
                                        <div style="font-size: 18px; font-weight: 700; color: #111827;">{event_summary}</div>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Lead</div>
                                            <div style="font-size: 14px; color: #374151;">{bg_lead_name}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Removed By</div>
                                            <div style="font-size: 14px; color: #374151;">{bg_assigner_name} ({bg_assigner_email})</div>
                                        </div>
                                    </div>
                                </div>
                                <div style="text-align: center; margin-bottom: 28px;">
                                    <a href="{event_link}" style="display: inline-block; background: #111827; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600;">
                                        View Lead in CRM
                                    </a>
                                </div>
                                <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                                    This event has been removed from the system. No action is required.
                                </p>
                            </div>
                            <div style="background: #f9fafb; padding: 20px 36px; border-top: 1px solid #e2e6ea;">
                                <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center;">© 2026 KyleCRM · Event Notification</p>
                            </div>
                        </div>
                    </body>
                </html>
                """
                
                message = MessageSchema(
                    subject=f"[KyleCRM] Event Removed: {event_summary}",
                    recipients=[assigned_to],
                    body=html,
                    subtype=MessageType.html
                )
                
                fm = FastMail(conf)
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                loop.run_until_complete(fm.send_message(message))
                loop.close()
                print(f" Event deletion email sent to {assigned_to}")
                
            except Exception as e:
                print(f" Failed to send event deletion email: {e}")
        
        email_thread = threading.Thread(target=send_event_deletion_email_background, args=(lead_name, assigner_name, assigner_email), daemon=True)
        email_thread.start()
    
    return {"success": True, "message": f"Event '{event_summary}' deleted successfully"}



@router.delete("/api/leads/{lead_id}/tasks/{task_id}")
def delete_lead_task(
    lead_id: str,
    task_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return _delete_lead_task_record(task_id=task_id, db=db, current_user=current_user)


def _delete_lead_task_record(
    task_id: int,
    db: Session,
    current_user: dict,
):
    task = db.query(LeadTask).filter(LeadTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task_title = task.title
    lead_id = task.lead_id
    assigned_to = task.assigned_to
    
    # Get lead details for email
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    lead_name = lead.full_name if lead and lead.full_name else "Unknown Lead"
    
    db.delete(task)
    db.commit()
    
    # Log activity for task deletion
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=lead_id,
        action="TASK_DELETE",
        description=f"removed task '{task_title}' assigned to {assigned_to}",
        user_email=current_user.get("email")
    )
    
    # Send email notification in background
    if assigned_to:
        import threading
        import asyncio
        import re
        
        def send_task_deletion_email_background():
            try:
                assigner_email = current_user.get("email", "System")
                assigner_user = db.query(User).filter(User.email == assigner_email).first()
                assigner_name = f"{assigner_user.first_name} {assigner_user.last_name}".strip() if assigner_user else assigner_email
                
                task_link = f"http://localhost:5173/leads/{lead_id}"
                
                html = f"""
                <html>
                    <body style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; margin: 0; padding: 0;">
                        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                            <div style="background: #dc2626; padding: 28px 36px;">
                                <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 600;">KyleCRM</h1>
                            </div>
                            <div style="padding: 36px;">
                                <h2 style="color: #111827; font-size: 22px; margin: 0 0 8px;">Task Removed</h2>
                                <p style="color: #6b7280; margin: 0 0 28px; font-size: 15px;">
                                    A task assigned to you has been removed from KyleCRM.
                                </p>
                                <div style="background: #f9fafb; border: 1px solid #e2e6ea; border-radius: 10px; padding: 24px; margin-bottom: 28px;">
                                    <div style="margin-bottom: 16px;">
                                        <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Task</div>
                                        <div style="font-size: 18px; font-weight: 700; color: #111827;">{task_title}</div>
                                    </div>
                                    <div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Lead</div>
                                            <div style="font-size: 14px; color: #374151;">{lead_name}</div>
                                        </div>
                                        <div style="margin-bottom: 12px;">
                                            <div style="font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Removed By</div>
                                            <div style="font-size: 14px; color: #374151;">{assigner_name} ({assigner_email})</div>
                                        </div>
                                    </div>
                                </div>
                                <div style="text-align: center; margin-bottom: 28px;">
                                    <a href="{task_link}" style="display: inline-block; background: #111827; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600;">
                                        View Lead in CRM
                                    </a>
                                </div>
                                <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                                    This task has been removed from the system. No action is required.
                                </p>
                            </div>
                            <div style="background: #f9fafb; padding: 20px 36px; border-top: 1px solid #e2e6ea;">
                                <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center;">© 2026 KyleCRM · Task Notification</p>
                            </div>
                        </div>
                    </body>
                </html>
                """
                
                message = MessageSchema(
                    subject=f"[KyleCRM] Task Removed: {task_title}",
                    recipients=[assigned_to],
                    body=html,
                    subtype=MessageType.html
                )
                
                conf = get_mail_config(db)
                fm = FastMail(conf)
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                loop.run_until_complete(fm.send_message(message))
                loop.close()
                print(f" Task deletion email sent to {assigned_to}")
                
            except Exception as e:
                print(f" Failed to send task deletion email: {e}")
        
        email_thread = threading.Thread(target=send_task_deletion_email_background, daemon=True)
        email_thread.start()
    
    return {"success": True, "message": f"Task '{task_title}' deleted successfully"}



@router.put("/api/events/{event_id}", response_model=schemas.LeadEventResponse)
def update_event(
    event_id: int,
    event_data: schemas.LeadEventUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    event = db.query(LeadEvent).filter(LeadEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Update only provided fields
    update_data = event_data.model_dump(exclude_unset=True)
    
    # Convert date if present
    if 'date' in update_data and update_data['date']:
        try:
            if 'T' in update_data['date']:
                update_data['date'] = datetime.fromisoformat(update_data['date'])
            else:
                update_data['date'] = datetime.strptime(update_data['date'], "%Y-%m-%d %H:%M:%S")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    
    # Handle attachments conversion if present
    if 'attachments' in update_data and update_data['attachments']:
        if isinstance(update_data['attachments'], list):
            update_data['attachments'] = ",".join(update_data['attachments'])
    
    for key, value in update_data.items():
        setattr(event, key, value)
    
    db.commit()
    db.refresh(event)
    
    return event



@router.get("/api/notes/{parent_type}/{parent_id}", response_model=List[schemas.NoteResponse])
async def get_notes(
    parent_type: str,
    parent_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, parent_type, "read")
    return [n for n in db_notes if n.parent_type == parent_type and n.parent_id == parent_id]



@router.post("/api/notes/{parent_type}/{parent_id}", response_model=schemas.NoteResponse)
async def create_note(
    parent_type: str,
    parent_id: str,
    note_in: schemas.NoteCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_note = NoteModel(
        subject=note_in.subject,
        content=note_in.content,
        parent_type=parent_type,
        parent_id=parent_id,
        user_email=current_user.get("email")  # ← CHANGE from "sub" to "email"
    )
    db_notes.append(new_note)

    # Log activity for note creation
    if parent_type == "Lead":
        snippet = f"{note_in.subject + ': ' if note_in.subject else ''}{note_in.content[:50]}"
        log_activity(
            db=db,
            entity_type="Lead",
            entity_id=parent_id,
            action="NOTE",
            description=f"added a note: {snippet}{'...' if len(note_in.content) > 50 else ''}",
            user_email=current_user.get("email")  # ← CHANGE from "sub" to "email"
        )

    return new_note



@router.put("/api/notes/{note_id}", response_model=schemas.NoteResponse)
async def update_note(
    note_id: UUID,
    note_in: schemas.NoteCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    for n in db_notes:
        if n.id == note_id:
            if n.parent_type:
                check_doc_permission(db, current_user, n.parent_type, "write")
            if hasattr(n, 'subject') or note_in.subject is not None:
                n.subject = note_in.subject
            n.content = note_in.content
            return n
    raise HTTPException(status_code=404, detail="Note not found")



@router.delete("/api/notes/{note_id}")
async def delete_note(
    note_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    global db_notes
    note_to_delete = next((n for n in db_notes if n.id == note_id), None)

    if not note_to_delete:
        raise HTTPException(status_code=404, detail="Note not found")

    note_content = note_to_delete.content

    # Log activity for note deletion
    log_activity(
        db=db,
        entity_type="Lead",
        entity_id=note_to_delete.parent_id,
        action="NOTE_DELETE",
        description=f"deleted a note: {note_content[:50]}{'...' if len(note_content) > 50 else ''}",
        user_email=current_user.get("email")  # ← CHANGE from "sub" to "email"
    )

    db_notes[:] = [n for n in db_notes if n.id != note_id]
    return {"status": "deleted"}



@router.get("/api/events/all", response_model=List[schemas.LeadEventResponse])
async def get_all_events(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    events = db.query(LeadEvent).all()
    return events



@router.get("/api/leads/{lead_id}/events", response_model=List[schemas.LeadEventResponse])
async def get_lead_events(
    lead_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    events = db.query(LeadEvent).filter(
        LeadEvent.lead_id == lead_id
    ).order_by(LeadEvent.date.desc()).all()
    return events