import json
import os
import re
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy import or_, text
from sqlalchemy.orm import Session
import httpx

from app import models
from app.auth import get_current_user
from app.database import get_db

router = APIRouter(prefix="/api/voice", tags=["Voice Agent"])


def _verify_voice_token(authorization: Optional[str] = Header(None)):
    expected = os.getenv("VOICE_CRM_TOKEN", "kyle-voice-crm-token-2026")
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing Bearer token")
    token = authorization.split(" ", 1)[1].strip()
    if token != expected:
        raise HTTPException(status_code=403, detail="Invalid voice CRM token")
    return token


def _resolve_tenant_schema(db: Session, called_number: Optional[str] = None) -> str:
    """Resolve tenant schema from called number mapping, env default, or first comp_* schema."""
    default_schema = os.getenv("VOICE_DEFAULT_SCHEMA", "").strip()
    if default_schema and re.fullmatch(r"(?:public|comp_[A-Za-z0-9_]+)", default_schema):
        db.active_schema = default_schema
        db.execute(text(f'SET search_path TO "{default_schema}", public'))
        return default_schema

    row = db.execute(
        text(
            "SELECT schema_name FROM information_schema.schemata "
            "WHERE schema_name LIKE 'comp_%' ORDER BY schema_name ASC LIMIT 1"
        )
    ).first()
    schema = row[0] if row else "public"
    db.active_schema = schema
    db.execute(text(f'SET search_path TO "{schema}", public'))
    return schema


def _normalize_phone(phone: str) -> str:
    digits = re.sub(r"\D", "", phone or "")
    return digits[-10:] if len(digits) >= 10 else digits


class VoiceTicketCreate(BaseModel):
    customer_id: Optional[str] = None
    phone: Optional[str] = ""
    issue: str


class VoiceTaskCreate(BaseModel):
    customer_id: Optional[str] = None
    phone: Optional[str] = ""
    when: str = ""


class VoiceCallLogCreate(BaseModel):
    call_sid: Optional[str] = ""
    phone: Optional[str] = ""
    duration: int = 0
    customer_id: Optional[str] = None
    transcript: List[Dict[str, Any]] = []
    summary: Optional[str] = ""
    disposition: Optional[str] = ""


@router.get("/customer")
def get_voice_customer(
    phone: str,
    x_called_number: Optional[str] = Header(None),
    _: str = Depends(_verify_voice_token),
    db: Session = Depends(get_db),
):
    """Lookup a Customer or Lead by last 10 digits of phone number."""
    _resolve_tenant_schema(db, x_called_number)
    norm = _normalize_phone(phone)
    if not norm:
        return {}

    pattern = f"%{norm}"
    customer = (
        db.query(models.Customer)
        .filter(
            or_(
                models.Customer.mobile_no.ilike(pattern),
                models.Customer.phone_no.ilike(pattern),
                models.Customer.primary_contact_number.ilike(pattern),
                models.Customer.whatsapp_no.ilike(pattern),
            )
        )
        .first()
    )
    if customer:
        return {
            "id": customer.id,
            "name": customer.full_name or customer.customer_name,
            "type": "customer",
        }

    lead = (
        db.query(models.Lead)
        .filter(
            or_(
                models.Lead.mobile_no.ilike(pattern),
                models.Lead.phone.ilike(pattern),
                models.Lead.primary_contact_number.ilike(pattern),
                models.Lead.whatsapp.ilike(pattern),
            )
        )
        .first()
    )
    if lead:
        return {
            "id": lead.id,
            "name": lead.full_name or f"{lead.first_name} {lead.last_name or ''}".strip(),
            "type": "lead",
        }

    return {}


@router.get("/orders/{cid}")
def get_voice_orders(
    cid: str,
    x_called_number: Optional[str] = Header(None),
    _: str = Depends(_verify_voice_token),
    db: Session = Depends(get_db),
):
    """Return recent sales orders for a customer or lead ID."""
    _resolve_tenant_schema(db, x_called_number)

    customer = db.query(models.Customer).filter(models.Customer.id == cid).first()
    filters = [models.SalesOrder.customer == cid, models.SalesOrder.lead_id == cid]
    if customer:
        filters.append(models.SalesOrder.customer == customer.customer_name)
        if customer.full_name:
            filters.append(models.SalesOrder.customer == customer.full_name)

    orders = (
        db.query(models.SalesOrder)
        .filter(or_(*filters))
        .order_by(models.SalesOrder.id.desc())
        .limit(5)
        .all()
    )
    return [
        {
            "order_no": o.series or str(o.id),
            "status": o.doc_status or "Draft",
            "delivery_date": str(o.delivery_date) if o.delivery_date else None,
            "grand_total": float(o.grand_total or 0),
        }
        for o in orders
    ]


@router.post("/tickets")
def create_voice_ticket(
    data: VoiceTicketCreate,
    x_called_number: Optional[str] = Header(None),
    _: str = Depends(_verify_voice_token),
    db: Session = Depends(get_db),
):
    """Create a follow-up task / support ticket from a voice call."""
    _resolve_tenant_schema(db, x_called_number)
    entity_id = data.customer_id or _normalize_phone(data.phone or "") or "unknown"

    task = models.LeadTask(
        lead_id=entity_id,
        title="AI Voice Support Ticket",
        description=f"Phone: {data.phone or 'N/A'}\nIssue: {data.issue}",
        status="Pending",
    )
    db.add(task)
    db.flush()

    activity = models.ActivityLog(
        entity_type="Lead",
        entity_id=entity_id,
        action="AI_VOICE_TICKET",
        description=f"Created Ticket T-{task.id}: {data.issue}",
        user_email="ai-voice-agent@system",
    )
    db.add(activity)
    db.commit()
    db.refresh(task)

    return {"ticket_no": f"T-{task.id}", "id": task.id}


@router.post("/tasks")
def create_voice_callback_task(
    data: VoiceTaskCreate,
    x_called_number: Optional[str] = Header(None),
    _: str = Depends(_verify_voice_token),
    db: Session = Depends(get_db),
):
    """Create a callback task from a voice call."""
    _resolve_tenant_schema(db, x_called_number)
    entity_id = data.customer_id or _normalize_phone(data.phone or "") or "unknown"

    task = models.LeadTask(
        lead_id=entity_id,
        title="AI Voice Callback",
        description=f"Callback requested: {data.when or 'ASAP'}\nPhone: {data.phone or 'N/A'}",
        status="Pending",
    )
    db.add(task)
    db.flush()

    activity = models.ActivityLog(
        entity_type="Lead",
        entity_id=entity_id,
        action="AI_VOICE_CALLBACK",
        description=f"Scheduled Callback (Task #{task.id}): {data.when or 'ASAP'}",
        user_email="ai-voice-agent@system",
    )
    db.add(activity)
    db.commit()
    db.refresh(task)

    return {"task_id": task.id, "when": data.when}


@router.post("/calls")
def log_voice_call(
    data: VoiceCallLogCreate,
    x_called_number: Optional[str] = Header(None),
    _: str = Depends(_verify_voice_token),
    db: Session = Depends(get_db),
):
    """Log completed AI voice call transcript, AI summary, and update Lead disposition."""
    _resolve_tenant_schema(db, x_called_number)
    entity_id = data.customer_id or _normalize_phone(data.phone or "") or "unknown"

    if data.customer_id and data.disposition:
        lead = db.query(models.Lead).filter(models.Lead.id == data.customer_id).first()
        if lead:
            lead.disposition = data.disposition

    summary_lines = [f"{m.get('role', 'unknown')}: {m.get('content', '')}" for m in data.transcript]
    header = (
        f"AI Voice Call ({data.call_sid or 'N/A'}) | Phone: {data.phone or 'N/A'} | "
        f"Duration: {data.duration}s"
    )
    if data.disposition:
        header += f" | Disposition: {data.disposition}"
    if data.summary:
        header += f"\nSummary: {data.summary}"
    description = header + "\n" + "\n".join(summary_lines)

    activity = models.ActivityLog(
        entity_type="Lead" if data.customer_id else "VoiceCall",
        entity_id=entity_id,
        action="AI_VOICE_CALL",
        description=description,
        user_email="ai-voice-agent@system",
    )
    db.add(activity)
    db.commit()
    db.refresh(activity)

    return {"ok": True, "activity_id": activity.id}


# ─── CRM Frontend Endpoints (JWT-authenticated) ──────────────────────────────

VOICE_AGENT_URL = os.getenv("VOICE_AGENT_URL", "http://127.0.0.1:8001").rstrip("/")


@router.get("/logs")
def get_voice_call_logs(
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """List recent AI voice call & ticket logs for the current tenant."""
    logs = (
        db.query(models.ActivityLog)
        .filter(models.ActivityLog.action.in_(["AI_VOICE_CALL", "AI_VOICE_TICKET", "AI_VOICE_CALLBACK"]))
        .order_by(models.ActivityLog.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": log.id,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "action": log.action,
            "description": log.description,
            "user_email": log.user_email,
            "created_at": log.created_at.isoformat() if log.created_at else None,
        }
        for log in logs
    ]


@router.post("/sim/start")
async def sim_start(
    data: Dict[str, Any],
    current_user: dict = Depends(get_current_user),
):
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(f"{VOICE_AGENT_URL}/test/start", json=data)
        r.raise_for_status()
        return r.json()


@router.post("/sim/message")
async def sim_message(
    data: Dict[str, Any],
    current_user: dict = Depends(get_current_user),
):
    async with httpx.AsyncClient(timeout=60) as client:
        r = await client.post(f"{VOICE_AGENT_URL}/test/message", json=data)
        r.raise_for_status()
        return r.json()


@router.post("/sim/audio")
async def sim_audio(
    data: Dict[str, Any],
    current_user: dict = Depends(get_current_user),
):
    async with httpx.AsyncClient(timeout=90) as client:
        r = await client.post(f"{VOICE_AGENT_URL}/test/audio", json=data)
        r.raise_for_status()
        return r.json()


@router.post("/sim/end")
async def sim_end(
    data: Dict[str, Any],
    current_user: dict = Depends(get_current_user),
):
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(f"{VOICE_AGENT_URL}/test/end", json=data)
        r.raise_for_status()
        return r.json()
