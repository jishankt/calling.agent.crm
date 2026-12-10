import asyncio
import json
import logging
import re
import inspect as py_inspect
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Union, Dict, Any, Set

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import StreamingResponse
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_, desc, event, inspect, text

from app import models, schemas
from app.auth import get_current_user, SECRET_KEY, ALGORITHM
from app.database import get_db

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/universal-notifications",
    tags=["Universal Notifications & Reminders"]
)


# ==============================================================================
# 1. SSE (SERVER-SENT EVENTS) REAL-TIME MANAGER
# ==============================================================================

class UniversalSSEManager:
    def __init__(self):
        # Maps normalized lowercased user_email -> list of (asyncio.Queue, asyncio.AbstractEventLoop)
        self._listeners: Dict[str, List[tuple]] = {}
        self._all_queues: List[tuple] = []
        self._main_loop: Optional[asyncio.AbstractEventLoop] = None
        self._shutting_down: bool = False

    def shutdown(self):
        self._shutting_down = True
        for q, loop in list(self._all_queues):
            try:
                if loop and loop.is_running():
                    loop.call_soon_threadsafe(q.put_nowait, None)
                else:
                    q.put_nowait(None)
            except Exception:
                pass

    def set_loop(self, loop: asyncio.AbstractEventLoop):
        self._main_loop = loop

    def subscribe(self, user_email: str, loop: Optional[asyncio.AbstractEventLoop] = None) -> asyncio.Queue:
        norm_email = (user_email or "").strip().lower()
        if loop is None:
            try:
                loop = asyncio.get_running_loop()
            except RuntimeError:
                loop = self._main_loop

        q: asyncio.Queue = asyncio.Queue()
        entry = (q, loop)

        if norm_email:
            if norm_email not in self._listeners:
                self._listeners[norm_email] = []
            self._listeners[norm_email].append(entry)

        self._all_queues.append(entry)
        return q

    def unsubscribe(self, user_email: str, q: asyncio.Queue):
        norm_email = (user_email or "").strip().lower()
        if norm_email in self._listeners:
            self._listeners[norm_email] = [e for e in self._listeners[norm_email] if e[0] is not q]
            if not self._listeners[norm_email]:
                del self._listeners[norm_email]
        self._all_queues = [e for e in self._all_queues if e[0] is not q]

    def _deliver(self, entry: tuple, message: str):
        q, loop = entry
        try:
            if loop and loop.is_running() and not loop.is_closed():
                loop.call_soon_threadsafe(q.put_nowait, message)
            else:
                q.put_nowait(message)
        except Exception as ex:
            logger.debug(f"Error publishing SSE message: {ex}")

    def dispatch_to_user(self, user_email: str, event_type: str, data: Any):
        """Thread-safe instant dispatch callable from any thread or event loop with zero latency."""
        norm_email = (user_email or "").strip().lower()
        if not norm_email:
            return

        listeners = self._listeners.get(norm_email, [])
        if not listeners:
            return

        payload = json.dumps({"type": event_type, "data": data})
        message = f"event: {event_type}\ndata: {payload}\n\n"

        for entry in list(listeners):
            self._deliver(entry, message)

    def broadcast_all(self, event_type: str, data: Any):
        """Broadcasts event to all active sessions across all users."""
        payload = json.dumps({"type": event_type, "data": data})
        message = f"event: {event_type}\ndata: {payload}\n\n"
        for entry in list(self._all_queues):
            self._deliver(entry, message)

    async def broadcast_to_user(self, user_email: str, event_type: str, data: Any):
        """Async convenience method that delegates directly to instant threadsafe dispatch."""
        self.dispatch_to_user(user_email, event_type, data)


sse_manager = UniversalSSEManager()


async def get_user_from_header_or_param(
    request: Request,
    token: Optional[str] = Query(None)
) -> Dict[str, Any]:
    """Helper to authenticate user via either Authorization header or ?token query param."""
    raw_token = None
    auth_header = request.headers.get("Authorization")
    if auth_header and "bearer " in auth_header.lower():
        parts = auth_header.split(" ", 1)
        if len(parts) > 1:
            raw_token = parts[1].strip()
    elif token and token.strip() and token.strip().lower() not in ("null", "undefined"):
        raw_token = token.strip()
    elif "token" in request.query_params and request.query_params["token"].strip() not in ("", "null", "undefined"):
        raw_token = request.query_params["token"].strip()
    elif "access_token" in request.cookies:
        raw_token = request.cookies["access_token"].strip()

    if not raw_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication credentials"
        )

    raw_token = raw_token.strip("\"'")

    try:
        payload = jwt.decode(raw_token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub") or payload.get("email")
        if not email:
            raise HTTPException(status_code=401, detail="Invalid token subject")
        return {
            "email": str(email).strip().lower(),
            "role": payload.get("role"),
            "company_id": payload.get("company_id")
        }
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")



# ==============================================================================
# 2. DOCTYPE ROUTE MAP & UTILITY HELPERS
# ==============================================================================

DOCTYPE_ROUTE_MAP = {
    "lead": "/leadlist?search={id}",
    "customer": "/customers/{id}",
    "contact": "/contacts/{id}",
    "contacts": "/contacts/{id}",
    "opportunity": "/opportunity/{id}",
    "opportunities": "/opportunity/{id}",
    "quotation": "/quotations/{id}",
    "quotations": "/quotations/{id}",
    "supplier quotation": "/supplier-quotations/{id}",
    "supplier_quotation": "/supplier-quotations/{id}",
    "sales order": "/sales-orders/{id}",
    "salesorder": "/sales-orders/{id}",
    "sales_order": "/sales-orders/{id}",
    "purchase order": "/purchase-orders/{id}",
    "purchaseorder": "/purchase-orders/{id}",
    "purchase_order": "/purchase-orders/{id}",
    "purchase receipt": "/purchase-receipts/{id}",
    "purchasereceipt": "/purchase-receipts/{id}",
    "purchase_receipt": "/purchase-receipts/{id}",
    "purchase invoice": "/purchase-invoices/{id}",
    "purchaseinvoice": "/purchase-invoices/{id}",
    "purchase_invoice": "/purchase-invoices/{id}",
    "sales invoice": "/sales-invoices/{id}",
    "salesinvoice": "/sales-invoices/{id}",
    "sales_invoice": "/sales-invoices/{id}",
    "delivery note": "/delivery-notes/{id}",
    "deliverynote": "/delivery-notes/{id}",
    "delivery_note": "/delivery-notes/{id}",
    "payment entry": "/payment-entries/{id}",
    "paymententry": "/payment-entries/{id}",
    "payment_entry": "/payment-entries/{id}",
    "item": "/items/{id}",
    "item master": "/items/{id}",
    "itemmaster": "/items/{id}",
    "item_master": "/items/{id}",
    "stock entry": "/stock-entries/{id}",
    "stockentry": "/stock-entries/{id}",
    "stock_entry": "/stock-entries/{id}",
    "stock ledger": "/stock-ledger",
    "stock_ledger": "/stock-ledger",
    "material request": "/material-requests/{id}",
    "materialrequest": "/material-requests/{id}",
    "material_request": "/material-requests/{id}",
    "project": "/projects/{id}",
    "projects": "/projects/{id}",
    "task": "/calendar?tab=tasks&id={id}",
    "tasks": "/calendar?tab=tasks&id={id}",
    "leadtask": "/calendar?tab=tasks&id={id}",
    "meeting": "/calendar",
    "call": "/calendar",
    "activity": "/calendar",
    "note": "/leadlist",
}


def resolve_doctype_link(doctype: Optional[str], record_id: Optional[str]) -> Optional[str]:
    """Generates the exact frontend navigation URL for a given DocType and record identifier."""
    if not doctype or not record_id:
        return None
    key = doctype.lower().strip()
    pattern = DOCTYPE_ROUTE_MAP.get(key)
    if pattern:
        return pattern.format(id=record_id)
    slug = key.replace(" ", "-")
    return f"/{slug}/{record_id}"


def get_tenant_admin_emails(db: Session) -> List[str]:
    """Helper to fetch admin and manager emails in current tenant scope."""
    try:
        admins = db.query(models.User.email).filter(
            func.lower(models.User.role).in_(["admin", "super_admin", "administrator", "manager", "system manager"])
        ).all()
        return [str(a[0]).strip().lower() for a in admins if a[0]]
    except Exception as ex:
        logger.debug(f"Failed to fetch tenant admins: {ex}")
        return []


def get_or_create_preferences(user_email: str, db: Session) -> models.UniversalNotificationPreference:
    pref = db.query(models.UniversalNotificationPreference).filter(
        models.UniversalNotificationPreference.user_email == user_email
    ).first()
    if not pref:
        pref = models.UniversalNotificationPreference(
            user_email=user_email,
            popup_position="top-right",
            popup_duration=6,
            auto_dismiss=True,
            sound_enabled=True,
            desktop_notifications_enabled=False
        )
        db.add(pref)
        db.commit()
        db.refresh(pref)
    return pref


def calculate_next_occurrence(current_dt: datetime, repeat: str) -> Optional[datetime]:
    if not current_dt:
        current_dt = datetime.now(timezone.utc)
    if repeat == "daily":
        return current_dt + timedelta(days=1)
    elif repeat == "weekly":
        return current_dt + timedelta(weeks=1)
    elif repeat == "monthly":
        return current_dt + timedelta(days=30)
    return None


def is_notification_enabled_by_preference(
    db: Session,
    user_email: str,
    event_category: Optional[str]
) -> bool:
    """Checks whether the recipient user has enabled notifications for this specific event type."""
    if not event_category:
        return True
    try:
        pref = db.query(models.UniversalNotificationPreference).filter(
            models.UniversalNotificationPreference.user_email == user_email
        ).first()
        if not pref:
            return True

        if event_category == "assignment" and not pref.notify_on_assignment:
            return False
        if event_category == "status_change" and not pref.notify_on_status_change:
            return False
        if event_category == "communication" and not pref.notify_on_mentions:
            return False
        return True
    except Exception:
        return True


# ==============================================================================
# 3. CENTRALIZED NOTIFICATION DISPATCHER & SEMANTIC HELPERS
# ==============================================================================

def send_crm_notification(
    db: Session,
    recipient_email: Union[str, List[str]],
    title: str,
    description: Optional[str] = None,
    type: str = "info",
    priority: str = "medium",
    doctype: Optional[str] = None,
    record_id: Optional[str] = None,
    record_title: Optional[str] = None,
    link: Optional[str] = None,
    actor_email: Optional[str] = None,
    event_category: Optional[str] = None,
    is_reminder: bool = False,
    reminder_at: Optional[datetime] = None,
    repeat_interval: str = "none",
    meta_data: Optional[dict] = None,
    skip_actor: bool = False
) -> List[models.UniversalNotificationReminder]:
    """
    Centralized CRM notification dispatcher.
    - Handles recipient user targeting & list of emails
    - Checks user preferences (e.g. notify_on_assignment, notify_on_status_change)
    - Deduplicates identical events within 5 seconds
    - Generates correct navigation link
    - Broadcasts in real-time via SSE to active browser sessions with zero latency
    """
    if not title or not title.strip():
        return []

    if isinstance(recipient_email, str):
        recipients = [r.strip().lower() for r in recipient_email.split(",") if r.strip()]
    elif isinstance(recipient_email, (list, set, tuple)):
        recipients = [str(r).strip().lower() for r in recipient_email if r and str(r).strip()]
    else:
        recipients = []

    if not recipients:
        return []

    final_link = link or resolve_doctype_link(doctype, record_id)
    created_notifications = []
    now_utc = datetime.now(timezone.utc)
    five_sec_ago = now_utc - timedelta(seconds=5)

    for target_user in set(recipients):
        if skip_actor and actor_email and target_user == actor_email.strip().lower() and not is_reminder:
            continue

        if not is_notification_enabled_by_preference(db, target_user, event_category):
            continue

        # Smart deduplication: prevent duplicate alerts for the same user & record event within 10 seconds
        ten_sec_ago = now_utc - timedelta(seconds=10)
        dup_conditions = [
            func.lower(models.UniversalNotificationReminder.user_email) == target_user,
            models.UniversalNotificationReminder.created_at >= ten_sec_ago
        ]
        if record_id and doctype:
            dup_conditions.append(
                or_(
                    models.UniversalNotificationReminder.title == title.strip(),
                    and_(
                        models.UniversalNotificationReminder.doctype == doctype,
                        models.UniversalNotificationReminder.record_id == str(record_id)
                    )
                )
            )
        else:
            dup_conditions.append(models.UniversalNotificationReminder.title == title.strip())

        recent_dup = db.query(models.UniversalNotificationReminder).filter(*dup_conditions).first()
        if recent_dup:
            continue

        new_item = models.UniversalNotificationReminder(
            user_email=target_user,
            created_by_email=actor_email,
            title=title.strip(),
            description=description.strip() if description else None,
            type=type,
            priority=priority,
            status="unread",
            is_reminder=is_reminder,
            reminder_at=reminder_at,
            is_completed=False,
            repeat_interval=repeat_interval or "none",
            doctype=doctype,
            record_id=str(record_id) if record_id else None,
            record_title=record_title,
            link=final_link,
            meta_data=meta_data or {}
        )

        db.add(new_item)
        created_notifications.append(new_item)

    if created_notifications:
        try:
            db.flush()
            for item in created_notifications:
                try:
                    payload = schemas.UniversalNotificationResponse.model_validate(item).model_dump(mode="json")
                    sse_manager.dispatch_to_user(item.user_email, "new_notification", payload)
                except Exception as e:
                    logger.debug(f"SSE dispatch exception: {e}")
        except Exception as ex:
            logger.error(f"Error persisting CRM notification: {ex}")

    return created_notifications


def notify_record_assigned(
    db: Session,
    doctype: str,
    record_id: str,
    record_title: Optional[str],
    assignee_email: str,
    assigner_email: Optional[str] = None,
    priority: str = "high"
):
    """Triggers notification when any CRM record is assigned to a user."""
    if not assignee_email:
        return
    display_title = record_title or record_id
    title = f"{doctype} Assigned: {display_title}"
    by_text = f" by {assigner_email}" if assigner_email else ""
    description = f"You have been assigned to {doctype} '{display_title}'{by_text}."

    send_crm_notification(
        db=db,
        recipient_email=assignee_email,
        title=title,
        description=description,
        type="info",
        priority=priority,
        doctype=doctype,
        record_id=str(record_id),
        record_title=display_title,
        actor_email=assigner_email,
        event_category="assignment",
        skip_actor=False
    )


def notify_record_created(
    db: Session,
    doctype: str,
    record_id: str,
    record_title: Optional[str],
    creator_email: Optional[str] = None,
    recipients: Optional[Union[str, List[str]]] = None,
    priority: str = "medium"
):
    """Triggers notification when an important CRM record is created."""
    target_recipients = recipients or get_tenant_admin_emails(db)
    if not target_recipients:
        return

    display_title = record_title or record_id
    title = f"{doctype} Created Successfully"
    description = f"{display_title}" if display_title and display_title != record_id else f"{doctype} created successfully."

    send_crm_notification(
        db=db,
        recipient_email=target_recipients,
        title=title,
        description=description,
        type="success",
        priority=priority,
        doctype=doctype,
        record_id=str(record_id),
        record_title=display_title,
        actor_email=creator_email,
        event_category="creation",
        skip_actor=True
    )


def notify_status_changed(
    db: Session,
    doctype: str,
    record_id: str,
    record_title: Optional[str],
    old_status: Optional[str],
    new_status: str,
    actor_email: Optional[str] = None,
    target_emails: Optional[Union[str, List[str]]] = None,
    priority: str = "medium"
):
    """Triggers notification when a status or stage updates on a record."""
    if old_status and str(old_status).strip().lower() == str(new_status).strip().lower():
        return

    recipients = target_emails or get_tenant_admin_emails(db)
    if not recipients:
        return

    display_title = record_title or record_id
    title = f"{doctype} Status: {display_title} -> {new_status}"
    from_text = f" from '{old_status}'" if old_status else ""
    by_text = f" by {actor_email}" if actor_email else ""
    description = f"{doctype} '{display_title}' status updated{from_text} to '{new_status}'{by_text}."

    s_lower = new_status.lower()
    notif_type = "info"
    if any(k in s_lower for k in ["approved", "won", "completed", "paid", "submitted", "delivered"]):
        notif_type = "success"
    elif any(k in s_lower for k in ["rejected", "cancelled", "lost", "failed", "overdue"]):
        notif_type = "error"
    elif any(k in s_lower for k in ["pending", "review", "hold", "warning"]):
        notif_type = "warning"

    send_crm_notification(
        db=db,
        recipient_email=recipients,
        title=title,
        description=description,
        type=notif_type,
        priority=priority,
        doctype=doctype,
        record_id=str(record_id),
        record_title=display_title,
        actor_email=actor_email,
        event_category="status_change"
    )


def notify_task_deadline(
    db: Session,
    task_id: str,
    task_title: str,
    assignee_email: str,
    due_date: datetime,
    is_overdue: bool = False
):
    """Schedules or triggers reminder notification for a task deadline."""
    if not assignee_email:
        return
    prefix = "Overdue Task:" if is_overdue else "Upcoming Task Deadline:"
    title = f"{prefix} {task_title}"
    due_str = due_date.strftime("%Y-%m-%d %H:%M") if due_date else "Today"
    description = f"Task '{task_title}' is {('overdue' if is_overdue else 'due')} at {due_str}."

    send_crm_notification(
        db=db,
        recipient_email=assignee_email,
        title=title,
        description=description,
        type="error" if is_overdue else "warning",
        priority="urgent" if is_overdue else "high",
        doctype="Task",
        record_id=str(task_id),
        record_title=task_title,
        is_reminder=True,
        reminder_at=due_date
    )


def notify_stock_alert(
    db: Session,
    item_code: str,
    item_name: Optional[str],
    warehouse_name: str,
    current_qty: float,
    reorder_level: Optional[float] = None
):
    """Triggers urgent/warning notification when an item is low in stock or out of stock."""
    admins = get_tenant_admin_emails(db)
    if not admins:
        return

    is_out_of_stock = float(current_qty) <= 0.0001
    display_item = f"{item_name} ({item_code})" if item_name else item_code

    if is_out_of_stock:
        title = f"Out of Stock: {display_item}"
        description = f"Item '{display_item}' has run OUT OF STOCK in warehouse '{warehouse_name}' (Quantity: {current_qty})."
        notif_type = "error"
        priority = "urgent"
    else:
        title = f"Low Stock Alert: {display_item}"
        reorder_text = f" (Reorder Level: {reorder_level})" if reorder_level is not None else ""
        description = f"Item '{display_item}' has reached low stock in warehouse '{warehouse_name}' with {current_qty} units remaining{reorder_text}."
        notif_type = "warning"
        priority = "high"

    send_crm_notification(
        db=db,
        recipient_email=admins,
        title=title,
        description=description,
        type=notif_type,
        priority=priority,
        doctype="Item",
        record_id=item_code,
        record_title=display_item,
        link=f"/items/{item_code}",
        event_category="alert"
    )


# ==============================================================================
# 4. GLOBAL DYNAMIC RECIPIENT RESOLUTION & AUTOMATIC TRANSACTION LISTENERS
# ==============================================================================

IGNORED_TABLE_NAMES = {
    "universal_notifications_reminders",
    "universal_notification_preferences",
    "user_list_column_preferences",
    "activity_logs",
    "users",
    "notifications",
    "item_attributes",
    "user_groups",
    "user_group_members",
    "companies",
    "system_settings",
    "doctype_alias",
    "doctype_aliases",
    "custom_fields",
    "custom_field",
    "docfields",
    "doctypes",
    "modules",
}

# Standard human-readable overrides for common database tables
TABLE_TO_DOCTYPE = {
    "leads": "Lead",
    "customers": "Customer",
    "contacts": "Contact",
    "opportunities": "Opportunity",
    "quotations": "Quotation",
    "sales_orders": "Sales Order",
    "purchase_orders": "Purchase Order",
    "purchase_receipts": "Purchase Receipt",
    "purchase_invoices": "Purchase Invoice",
    "sales_invoices": "Sales Invoice",
    "delivery_notes": "Delivery Note",
    "payment_entries": "Payment Entry",
    "material_requests": "Material Request",
    "stock_entries": "Stock Entry",
    "projects": "Project",
    "lead_tasks": "Task",
    "lead_events": "Meeting",
    "item_masters": "Item",
    "item_master": "Item",
    "suppliers": "Supplier",
    "supplier_quotations": "Supplier Quotation",
    "pick_lists": "Pick List",
    "delivery_trips": "Delivery Trip",
    "shipping_rules": "Shipping Rule",
    "warehouses": "Warehouse",
    "employees": "Employee",
    "drivers": "Driver",
    "vehicles": "Vehicle",
    "boms": "BOM",
    "work_orders": "Work Order",
    "subcontracting_orders": "Subcontracting Order",
}

ASSIGNMENT_ATTRIBUTES = [
    "assigned_to",
    "assignee",
    "assignees",
    "assigned_user",
    "assigned_users",
    "assigned_to_email",
    "assigned_agent",
    "assigned_buyer",
    "assigned_group",
]

OWNER_ATTRIBUTES = [
    "lead_owner",
    "opportunity_owner",
    "quotation_owner",
    "supplier_owner",
    "account_manager",
    "territory_manager",
    "project_manager",
    "manager",
    "owner",
    "owner_email",
    "sales_person",
    "sales_person_name",
    "salesperson",
    "technician",
    "driver",
    "employee",
    "agent",
    "author",
    "contact_email",
    "created_by",
    "created_by_email",
    "user_email",
    "user",
]

USER_ID_ATTRIBUTES = [
    "owner_id",
    "user_id",
    "created_by_id",
    "assigned_to_id",
    "sales_person_id",
    "parent_sales_person_id",
    "employee_id",
    "driver_id",
    "manager_id",
]

STATUS_ATTRIBUTES = [
    "doc_status",
    "status",
    "stage",
    "workflow_state",
    "state",
    "delivery_status",
    "payment_status",
    "order_status",
]

_USER_ID_TO_EMAIL_CACHE: Dict[int, str] = {}
_MODEL_CACHE: Dict[str, Any] = {}


def resolve_user_id_to_email(db: Optional[Session], user_id: Any) -> Optional[str]:
    """Resolves a foreign key user ID into a normalized email address using DB lookup."""
    if not user_id or db is None:
        return None
    try:
        val_str = str(user_id).strip()
        if "@" in val_str:
            return val_str.lower()
        if not val_str.isdigit():
            return None
        uid = int(val_str)
        if uid in _USER_ID_TO_EMAIL_CACHE:
            return _USER_ID_TO_EMAIL_CACHE[uid]
        from app.models import User
        email = db.query(User.email).filter(User.id == uid).scalar()
        if email:
            email_clean = str(email).strip().lower()
            _USER_ID_TO_EMAIL_CACHE[uid] = email_clean
            return email_clean
    except Exception:
        pass
    return None


def get_model_class_for_doctype(doctype_or_table: str) -> Optional[Any]:
    """
    Dynamically discovers the SQLAlchemy model class for ANY CRM DocType or table name.
    Inspects app.models dynamically without hardcoding individual modules.
    """
    if not doctype_or_table:
        return None
    
    query = str(doctype_or_table).strip()
    cache_key = query.lower()
    if cache_key in _MODEL_CACHE:
        return _MODEL_CACHE[cache_key]

    try:
        import app.models as crm_models
        cleaned = re.sub(r'[^a-zA-Z0-9]', '', query).lower()
        
        classes = []
        for name, cls in py_inspect.getmembers(crm_models, py_inspect.isclass):
            if hasattr(cls, "__tablename__") and getattr(cls, "__tablename__", None):
                classes.append(cls)

        # 1. Direct table match
        for cls in classes:
            tbl = (cls.__tablename__ or "").lower()
            if tbl == query.lower() or tbl == f"public.{query.lower()}":
                _MODEL_CACHE[cache_key] = cls
                return cls

        # 2. Direct class name match
        for cls in classes:
            if cls.__name__.lower() == query.lower():
                _MODEL_CACHE[cache_key] = cls
                return cls

        # 3. Cleaned class name match (e.g. 'Sales Order' -> 'salesorder' == 'SalesOrder')
        for cls in classes:
            c_name = cls.__name__.lower()
            if c_name == cleaned:
                _MODEL_CACHE[cache_key] = cls
                return cls
            if c_name in [f"db{cleaned}", f"{cleaned}db"]:
                _MODEL_CACHE[cache_key] = cls
                return cls

        # 4. Cleaned table name match (e.g. 'sales_orders' -> 'salesorders')
        for cls in classes:
            tbl_clean = re.sub(r'[^a-zA-Z0-9]', '', cls.__tablename__ or '').lower()
            if tbl_clean == cleaned or tbl_clean == f"{cleaned}s" or f"{tbl_clean}s" == cleaned:
                _MODEL_CACHE[cache_key] = cls
                return cls

        # 5. Singular / Plural variation
        if cleaned.endswith("s"):
            singular = cleaned[:-1]
            for cls in classes:
                c_name = cls.__name__.lower()
                tbl_clean = re.sub(r'[^a-zA-Z0-9]', '', cls.__tablename__ or '').lower()
                if c_name == singular or tbl_clean == singular:
                    _MODEL_CACHE[cache_key] = cls
                    return cls
        else:
            plural = f"{cleaned}s"
            for cls in classes:
                c_name = cls.__name__.lower()
                tbl_clean = re.sub(r'[^a-zA-Z0-9]', '', cls.__tablename__ or '').lower()
                if c_name == plural or tbl_clean == plural:
                    _MODEL_CACHE[cache_key] = cls
                    return cls

        # 6. Substring match for common variations (e.g. 'Item' -> 'ItemMaster')
        for cls in classes:
            c_name = cls.__name__.lower()
            if cleaned in c_name or c_name in cleaned:
                _MODEL_CACHE[cache_key] = cls
                return cls

    except Exception as ex:
        logger.debug(f"Dynamic model discovery exception for '{doctype_or_table}': {ex}")

    _MODEL_CACHE[cache_key] = None
    return None


def get_doctype_from_tablename(tablename: str) -> str:
    """Dynamically converts any database table name into a clean, human-readable DocType name."""
    if not tablename:
        return "Record"
    tbl_clean = tablename.lower().strip()
    if tbl_clean.startswith("public."):
        tbl_clean = tbl_clean.replace("public.", "")
    if tbl_clean in TABLE_TO_DOCTYPE:
        return TABLE_TO_DOCTYPE[tbl_clean]

    model_cls = get_model_class_for_doctype(tbl_clean)
    if model_cls:
        cname = model_cls.__name__
        if cname.startswith("DB") and len(cname) > 2:
            cname = cname[2:]
        return re.sub(r'(?<!^)(?=[A-Z])', ' ', cname)

    parts = tbl_clean.split("_")
    cleaned_parts = []
    for i, p in enumerate(parts):
        if i == len(parts) - 1:
            if p.endswith("ies") and len(p) > 3:
                p = p[:-3] + "y"
            elif p.endswith("ses") and len(p) > 3:
                p = p[:-2]
            elif p.endswith("s") and not p.endswith("ss") and len(p) > 2:
                p = p[:-1]
        cleaned_parts.append(p.capitalize())
    return " ".join(cleaned_parts)


def extract_entity_title(obj: Any, doctype: str) -> str:
    """Dynamically extracts the human-readable display title/identifier from ANY CRM model."""
    for attr in [
        "series", "title", "full_name", "customer_name", "supplier_name", "lead_name",
        "opportunity_name", "project_name", "task_name", "item_name", "item_code",
        "voucher_no", "bill_no", "invoice_number", "summary", "subject", "name", "id"
    ]:
        val = getattr(obj, attr, None)
        if val:
            return str(val)
    return str(getattr(obj, "id", doctype or "Record"))


def _collect_emails_from_val(val: Any, target_set: Set[str], db: Optional[Session] = None):
    """Recursive helper to extract valid lowercased emails and resolve user IDs."""
    if not val:
        return
    if isinstance(val, str):
        clean = val.strip()
        if clean.startswith("[") and clean.endswith("]"):
            try:
                items = json.loads(clean)
                for it in items:
                    _collect_emails_from_val(it, target_set, db)
                return
            except Exception:
                pass
        for part in re.split(r'[,; ]+', clean):
            part_clean = part.strip().lower()
            if "@" in part_clean and "." in part_clean and len(part_clean) >= 5:
                target_set.add(part_clean)
        if clean.isdigit() and db:
            resolved = resolve_user_id_to_email(db, clean)
            if resolved:
                target_set.add(resolved)
    elif isinstance(val, (list, set, tuple)):
        for item in val:
            _collect_emails_from_val(item, target_set, db)
    elif isinstance(val, int) and db:
        resolved = resolve_user_id_to_email(db, val)
        if resolved:
            target_set.add(resolved)
    elif hasattr(val, "email") and getattr(val, "email", None):
        e = getattr(val, "email")
        if isinstance(e, str) and "@" in e:
            target_set.add(e.strip().lower())
    elif hasattr(val, "user_email") and getattr(val, "user_email", None):
        e = getattr(val, "user_email")
        if isinstance(e, str) and "@" in e:
            target_set.add(e.strip().lower())
    elif hasattr(val, "user") and getattr(val, "user", None):
        _collect_emails_from_val(getattr(val, "user"), target_set, db)


def extract_dynamic_crm_recipients(
    obj: Any,
    db: Optional[Session] = None,
    creator_email: Optional[str] = None,
    include_admins: bool = True
) -> List[str]:
    """
    Fully dynamic recipient detection for ALL CRM DocTypes.
    Inspects model attributes, columns, relationships, foreign keys, and metadata:
    - Automatically discovers assigned users and teams
    - Automatically discovers owners, managers, and responsible agents
    - Automatically resolves foreign key user IDs to emails via DB
    - Safely incorporates tenant admins and creator email
    """
    detected_emails: Set[str] = set()

    if obj is not None:
        # 1. Check all candidate assignment attributes
        for attr in ASSIGNMENT_ATTRIBUTES:
            val = getattr(obj, attr, None)
            if val:
                _collect_emails_from_val(val, detected_emails, db)

        # 2. Check all candidate owner and responsible user attributes
        for attr in OWNER_ATTRIBUTES:
            val = getattr(obj, attr, None)
            if val:
                _collect_emails_from_val(val, detected_emails, db)

        # 3. Check foreign key user IDs
        for attr in USER_ID_ATTRIBUTES:
            val = getattr(obj, attr, None)
            if val and db:
                resolved = resolve_user_id_to_email(db, val)
                if resolved:
                    detected_emails.add(resolved)

        # 4. Introspect SQLAlchemy model column attributes and relationships
        try:
            insp = inspect(obj)
            # Column attributes
            for col_name in insp.mapper.column_attrs.keys():
                c_lower = col_name.lower()
                if any(k in c_lower for k in ["assign", "owner", "manager", "sales_person", "responsible"]):
                    val = getattr(obj, col_name, None)
                    if val:
                        _collect_emails_from_val(val, detected_emails, db)

            # Relationship properties (e.g. project team members, sales teams, assigned users)
            for rel_name in insp.mapper.relationships.keys():
                r_lower = rel_name.lower()
                if any(k in r_lower for k in ["user", "team", "member", "assign", "owner"]):
                    rel_val = getattr(obj, rel_name, None)
                    if rel_val:
                        if isinstance(rel_val, (list, set, tuple)):
                            for item in rel_val:
                                _collect_emails_from_val(item, detected_emails, db)
                        else:
                            _collect_emails_from_val(rel_val, detected_emails, db)
        except Exception:
            pass

        # 5. Check custom fields or metadata dictionaries
        for dict_attr in ["custom_fields", "meta_data", "details"]:
            dict_val = getattr(obj, dict_attr, None)
            if isinstance(dict_val, dict):
                for k, v in dict_val.items():
                    k_lower = str(k).lower()
                    if any(x in k_lower for x in ["assign", "owner", "email", "user", "responsible"]):
                        _collect_emails_from_val(v, detected_emails, db)

    # 6. Include creator email if available
    if creator_email and "@" in str(creator_email):
        detected_emails.add(str(creator_email).strip().lower())
    elif obj is not None:
        for c_attr in ["created_by", "created_by_email", "user_email", "owner"]:
            c_val = getattr(obj, c_attr, None)
            if c_val and isinstance(c_val, str) and "@" in c_val:
                detected_emails.add(c_val.strip().lower())

    # 7. Include tenant administrators
    if include_admins and db is not None:
        admins = get_tenant_admin_emails(db)
        if admins:
            for admin in admins:
                if admin and "@" in admin:
                    detected_emails.add(admin.strip().lower())

    # Clean, validate, and deduplicate
    final_emails = []
    for email in detected_emails:
        if email and isinstance(email, str):
            clean = email.strip().lower()
            if "@" in clean and "." in clean and " " not in clean and len(clean) >= 5:
                final_emails.append(clean)

    return list(set(final_emails))


def extract_assignee_emails(obj: Any) -> List[str]:
    """Backward compatibility alias for extracting assignees and owners from an object."""
    return extract_dynamic_crm_recipients(obj, include_admins=False)


def resolve_dynamic_crm_recipients(
    db: Session,
    doctype_or_table: str,
    record_id: Any,
    entity_obj: Optional[Any] = None,
    creator_email: Optional[str] = None,
    include_admins: bool = True
) -> List[str]:
    """
    Central dynamic recipient detector for ANY CRM DocType.
    - Resolves the model class and database record dynamically
    - Automatically discovers assigned users, owners, and responsible users
    - No hardcoded module branches or fixed DocType tables
    """
    obj = entity_obj
    if obj is None and record_id is not None and db is not None:
        model_cls = get_model_class_for_doctype(doctype_or_table)
        if model_cls:
            try:
                from sqlalchemy import inspect as sa_inspect
                mapper = sa_inspect(model_cls)
                pk_col = mapper.primary_key[0] if mapper.primary_key else None
                if pk_col is not None:
                    obj = db.query(model_cls).filter(pk_col == record_id).first()
                if not obj and hasattr(model_cls, "id"):
                    obj = db.query(model_cls).filter(model_cls.id == record_id).first()
                if not obj and hasattr(model_cls, "item_code"):
                    obj = db.query(model_cls).filter(model_cls.item_code == str(record_id)).first()
                if not obj and hasattr(model_cls, "name"):
                    obj = db.query(model_cls).filter(model_cls.name == str(record_id)).first()
            except Exception as ex:
                logger.debug(f"Could not load dynamic entity object for {doctype_or_table} {record_id}: {ex}")

    return extract_dynamic_crm_recipients(
        obj=obj,
        db=db,
        creator_email=creator_email,
        include_admins=include_admins
    )


def setup_crm_activity_listeners(session_factory):
    """
    Globally attaches to the SQLAlchemy Session factory to observe database transactions.
    When any CRM record is inserted or updated:
    1. It collects activity events during after_flush.
    2. Once the database commit completes successfully in after_commit, it persists
       the Universal Notification and delivers real-time SSE notifications to target users.
    """
    @event.listens_for(session_factory, "after_flush")
    def receive_after_flush(session, flush_context):
        if "pending_crm_notifications" not in session.info:
            session.info["pending_crm_notifications"] = []

        # 1. NEW INSERTIONS (Dynamic for ALL DocTypes)
        for obj in session.new:
            tablename = getattr(obj, "__tablename__", None)
            if not tablename or tablename in IGNORED_TABLE_NAMES:
                continue

            doctype = get_doctype_from_tablename(tablename)
            if not doctype:
                continue

            record_id = getattr(obj, "id", None) or getattr(obj, "item_code", None)
            if not record_id:
                try:
                    insp = inspect(obj)
                    if insp.mapper.primary_key:
                        record_id = getattr(obj, insp.mapper.primary_key[0].name, None)
                except Exception:
                    pass
            if not record_id:
                continue

            record_title = extract_entity_title(obj, doctype)
            dynamic_recipients = extract_dynamic_crm_recipients(obj, db=session, include_admins=True)
            priority = "high" if getattr(obj, "priority", None) in ["High", "Urgent"] else "medium"
            creator_email = getattr(obj, "created_by", None) or getattr(obj, "owner", None) or getattr(obj, "user_email", None)

            session.info["pending_crm_notifications"].append({
                "action": "CREATE",
                "doctype": doctype,
                "record_id": str(record_id),
                "record_title": record_title,
                "recipients": dynamic_recipients,
                "assignees": dynamic_recipients,
                "creator_email": str(creator_email).strip().lower() if creator_email and "@" in str(creator_email) else None,
                "priority": priority,
                "is_task": "task" in doctype.lower(),
                "due_date": getattr(obj, "due_date", None)
            })

        # 2. UPDATES (Status changes, assignment changes dynamically across ALL DocTypes)
        for obj in session.dirty:
            tablename = getattr(obj, "__tablename__", None)
            if not tablename or tablename in IGNORED_TABLE_NAMES:
                continue

            doctype = get_doctype_from_tablename(tablename)
            if not doctype:
                continue

            record_id = getattr(obj, "id", None) or getattr(obj, "item_code", None)
            if not record_id:
                try:
                    insp = inspect(obj)
                    if insp.mapper.primary_key:
                        record_id = getattr(obj, insp.mapper.primary_key[0].name, None)
                except Exception:
                    pass
            if not record_id:
                continue

            record_title = extract_entity_title(obj, doctype)
            insp = inspect(obj)

            # Check dynamic assignment attributes
            for a_attr in ASSIGNMENT_ATTRIBUTES + ["owner_id", "user_id"]:
                if a_attr in insp.attrs:
                    history = getattr(insp.attrs, a_attr).history
                    if history.has_changes() and history.added:
                        new_val = history.added[0]
                        if new_val:
                            target_assignees = set()
                            _collect_emails_from_val(new_val, target_assignees, db=session)
                            if target_assignees:
                                session.info["pending_crm_notifications"].append({
                                    "action": "ASSIGN",
                                    "doctype": doctype,
                                    "record_id": str(record_id),
                                    "record_title": record_title,
                                    "assignees": list(target_assignees),
                                    "priority": "high"
                                })
                                break

    @event.listens_for(session_factory, "after_commit")
    def receive_after_commit(session):
        pending = session.info.pop("pending_crm_notifications", [])
        if not pending:
            return

        active_schema = getattr(session, "active_schema", "public")
        
        from app.database import SessionLocal
        notif_db = SessionLocal()
        notif_db.active_schema = active_schema
        try:
            notif_db.execute(text(f'SET LOCAL search_path TO "{active_schema}", public'))
            admins = get_tenant_admin_emails(notif_db)

            for evt in pending:
                action = evt["action"]
                doctype = evt["doctype"]
                record_id = evt["record_id"]
                record_title = evt["record_title"]
                assignees = evt.get("assignees", [])
                creator_email = evt.get("creator_email")
                recipients = evt.get("recipients", [])

                if action == "ASSIGN":
                    for email in assignees:
                        notify_record_assigned(
                            db=notif_db,
                            doctype=doctype,
                            record_id=record_id,
                            record_title=record_title,
                            assignee_email=email,
                            priority=evt.get("priority", "high")
                        )
                elif action == "CREATE":
                    all_targets = []
                    if recipients:
                        all_targets.extend(recipients)
                    elif assignees:
                        all_targets.extend(assignees)
                    if admins:
                        all_targets.extend(admins)
                    if creator_email:
                        all_targets.append(creator_email)

                    targets = list({t.strip().lower() for t in all_targets if t and "@" in t})
                    if targets:
                        notify_record_created(
                            db=notif_db,
                            doctype=doctype,
                            record_id=record_id,
                            record_title=record_title,
                            creator_email=creator_email,
                            recipients=targets
                        )
                    if evt.get("is_task") and evt.get("due_date") and (assignees or recipients):
                        due_dt = evt["due_date"]
                        if isinstance(due_dt, datetime) and due_dt > datetime.now(timezone.utc):
                            for email in (assignees or recipients):
                                notify_task_deadline(
                                    db=notif_db,
                                    task_id=record_id,
                                    task_title=record_title,
                                    assignee_email=email,
                                    due_date=due_dt
                                )

            notif_db.commit()
        except Exception as ex:
            notif_db.rollback()
            logger.error(f"[Global CRM Notification Listener Error]: {ex}")
        finally:
            notif_db.close()


# ==============================================================================
# 5. REST API ENDPOINTS
# ==============================================================================

@router.get("")
@router.get("/")
def list_notifications(
    status_filter: Optional[str] = Query(None, alias="status"),
    is_reminder: Optional[bool] = Query(None),
    is_completed: Optional[bool] = Query(None),
    doctype: Optional[str] = Query(None),
    record_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(30, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    now_utc = datetime.now(timezone.utc)
    query = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.user_email == user_email
    )

    if status_filter and status_filter != "all":
        query = query.filter(models.UniversalNotificationReminder.status == status_filter)

    if is_reminder is not None:
        query = query.filter(models.UniversalNotificationReminder.is_reminder == is_reminder)
    else:
        # In 'all' or 'unread' views (when not explicitly filtering by is_reminder),
        # exclude future scheduled reminders that are not due yet!
        query = query.filter(
            or_(
                models.UniversalNotificationReminder.is_reminder == False,
                and_(
                    models.UniversalNotificationReminder.is_reminder == True,
                    models.UniversalNotificationReminder.is_completed == False,
                    or_(
                        and_(models.UniversalNotificationReminder.snooze_until.isnot(None), models.UniversalNotificationReminder.snooze_until <= now_utc),
                        and_(models.UniversalNotificationReminder.snooze_until.is_(None), models.UniversalNotificationReminder.reminder_at <= now_utc)
                    )
                )
            )
        )

    if is_completed is not None:
        query = query.filter(models.UniversalNotificationReminder.is_completed == is_completed)

    if doctype:
        query = query.filter(models.UniversalNotificationReminder.doctype == doctype)
    if record_id:
        query = query.filter(models.UniversalNotificationReminder.record_id == record_id)

    if priority:
        query = query.filter(models.UniversalNotificationReminder.priority == priority)

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                models.UniversalNotificationReminder.title.ilike(term),
                models.UniversalNotificationReminder.description.ilike(term),
                models.UniversalNotificationReminder.record_title.ilike(term),
                models.UniversalNotificationReminder.doctype.ilike(term)
            )
        )

    query = query.order_by(desc(models.UniversalNotificationReminder.created_at))

    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    unread_count = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.user_email == user_email,
        models.UniversalNotificationReminder.status == "unread",
        models.UniversalNotificationReminder.is_reminder == False
    ).count()

    due_reminders_count = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.user_email == user_email,
        models.UniversalNotificationReminder.is_reminder == True,
        models.UniversalNotificationReminder.is_completed == False,
        or_(
            and_(models.UniversalNotificationReminder.snooze_until.isnot(None), models.UniversalNotificationReminder.snooze_until <= now_utc),
            and_(models.UniversalNotificationReminder.snooze_until.is_(None), models.UniversalNotificationReminder.reminder_at <= now_utc)
        )
    ).count()

    return {
        "items": [schemas.UniversalNotificationResponse.model_validate(it) for it in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "unread_count": unread_count,
        "due_reminders_count": due_reminders_count
    }


@router.get("/counts")
def get_badge_counts(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    now_utc = datetime.now(timezone.utc)

    # Unread notifications: only standard notifications (is_reminder == False)
    unread_count = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.user_email == user_email,
        models.UniversalNotificationReminder.status == "unread",
        models.UniversalNotificationReminder.is_reminder == False
    ).count()

    # Due reminders: active reminders whose scheduled or snoozed time has arrived
    due_reminders_count = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.user_email == user_email,
        models.UniversalNotificationReminder.is_reminder == True,
        models.UniversalNotificationReminder.is_completed == False,
        or_(
            and_(models.UniversalNotificationReminder.snooze_until.isnot(None), models.UniversalNotificationReminder.snooze_until <= now_utc),
            and_(models.UniversalNotificationReminder.snooze_until.is_(None), models.UniversalNotificationReminder.reminder_at <= now_utc)
        )
    ).count()

    return {
        "unread": unread_count,
        "due_reminders": due_reminders_count,
        "total_active": unread_count + due_reminders_count
    }


@router.get("/active-popups")
def get_active_popups(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Fetches active popups (due reminders only; eliminates unsolicited background notices)."""
    user_email = current_user.get("email")
    now_utc = datetime.now(timezone.utc)

    due_reminders = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.user_email == user_email,
        models.UniversalNotificationReminder.is_reminder == True,
        models.UniversalNotificationReminder.is_completed == False,
        or_(
            and_(models.UniversalNotificationReminder.snooze_until.isnot(None), models.UniversalNotificationReminder.snooze_until <= now_utc),
            and_(models.UniversalNotificationReminder.snooze_until.is_(None), models.UniversalNotificationReminder.reminder_at <= now_utc)
        )
    ).order_by(desc(models.UniversalNotificationReminder.reminder_at)).limit(5).all()

    all_popups = list({item.id: item for item in due_reminders}.values())

    return [schemas.UniversalNotificationResponse.model_validate(p) for p in all_popups]


# ==============================================================================
# 5. USER PREFERENCES ENDPOINTS
# ==============================================================================

@router.get("/preferences", response_model=schemas.UniversalNotificationPreferenceResponse)
def get_user_preferences(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    return get_or_create_preferences(user_email, db)


@router.put("/preferences", response_model=schemas.UniversalNotificationPreferenceResponse)
def update_user_preferences(
    payload: schemas.UniversalNotificationPreferenceUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    pref = get_or_create_preferences(user_email, db)

    update_data = payload.model_dump(exclude_unset=True)
    for key, val in update_data.items():
        setattr(pref, key, val)

    db.commit()
    db.refresh(pref)
    return pref


# ==============================================================================
# 6. REAL-TIME SSE STREAM ENDPOINT
# ==============================================================================

@router.get("/stream")
async def notification_stream(
    request: Request,
    token: Optional[str] = Query(None)
):
    """Real-time SSE event stream pushing notifications, reminder alarms and status changes with zero latency."""
    user_info = await get_user_from_header_or_param(request, token)
    user_email = (user_info.get("email") or "").strip().lower()

    loop = asyncio.get_running_loop()
    sse_manager.set_loop(loop)
    queue = sse_manager.subscribe(user_email, loop)

    async def event_generator():
        try:
            yield "retry: 5000\n\n"
            yield f"event: connected\ndata: {json.dumps({'message': 'Connected to KyleCRM Universal Notification Stream'})}\n\n"
            while True:
                if sse_manager._shutting_down or await request.is_disconnected():
                    break
                try:
                    message = await asyncio.wait_for(queue.get(), timeout=5.0)
                    if message is None:
                        break
                    yield message
                except asyncio.TimeoutError:
                    yield ": ping\n\n"
        except (asyncio.CancelledError, GeneratorExit):
            pass
        except Exception as e:
            logger.debug(f"SSE stream closed: {e}")
        finally:
            try:
                sse_manager.unsubscribe(user_email, queue)
            except Exception:
                pass

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
            "Content-Type": "text/event-stream",
        }
    )


@router.post("", response_model=schemas.UniversalNotificationResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=schemas.UniversalNotificationResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
async def create_notification(
    payload: schemas.UniversalNotificationCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sender_email = current_user.get("email")
    target_user = payload.user_email.strip() if (payload.user_email and payload.user_email.strip()) else sender_email

    if not payload.title or not payload.title.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Title is required and cannot be empty."
        )

    reminder_at_val = payload.reminder_at
    if payload.is_reminder and not reminder_at_val:
        reminder_at_val = datetime.now(timezone.utc) + timedelta(minutes=30)

    link_val = payload.link or resolve_doctype_link(payload.doctype, payload.record_id)

    initial_status = "unread"
    if payload.is_reminder:
        now_utc = datetime.now(timezone.utc)
        if reminder_at_val:
            rem_chk = reminder_at_val
            if rem_chk.tzinfo is None:
                rem_chk = rem_chk.replace(tzinfo=timezone.utc)
            if rem_chk > now_utc:
                initial_status = "scheduled"

    new_item = models.UniversalNotificationReminder(
        user_email=target_user,
        created_by_email=sender_email,
        title=payload.title.strip(),
        description=payload.description.strip() if payload.description else None,
        type=payload.type or "info",
        priority=payload.priority or "medium",
        status=initial_status,
        is_reminder=bool(payload.is_reminder),
        reminder_at=reminder_at_val,
        is_completed=False,
        repeat_interval=payload.repeat_interval or "none",
        doctype=payload.doctype,
        record_id=payload.record_id,
        record_title=payload.record_title,
        link=link_val,
        meta_data=payload.meta_data
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    response_data = schemas.UniversalNotificationResponse.model_validate(new_item).model_dump(mode="json")
    if new_item.is_reminder:
        # Requirement 1: When a reminder is created and saved, do NOT show any notification or popup. Only save the reminder details.
        # Do not broadcast any notification or popup on reminder creation!
        pass
    else:
        await sse_manager.broadcast_to_user(target_user, "new_notification", response_data)

    return new_item


@router.get("/{notification_id}", response_model=schemas.UniversalNotificationResponse)
def get_notification(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.id == notification_id,
        models.UniversalNotificationReminder.user_email == current_user.get("email")
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Notification not found.")
    return item


@router.put("/{notification_id}", response_model=schemas.UniversalNotificationResponse)
async def update_notification(
    notification_id: str,
    payload: schemas.UniversalNotificationUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    item = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.id == notification_id,
        models.UniversalNotificationReminder.user_email == user_email
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Notification not found.")

    update_data = payload.model_dump(exclude_unset=True)
    for key, val in update_data.items():
        setattr(item, key, val)

    # When updating a reminder with a future time, reset trigger flags and mark status scheduled
    if item.is_reminder and item.reminder_at:
        now_utc = datetime.now(timezone.utc)
        rem_time = item.reminder_at
        if rem_time.tzinfo is None:
            rem_time = rem_time.replace(tzinfo=timezone.utc)
        if rem_time > now_utc:
            item.triggered_at = None
            item.snooze_until = None
            item.is_completed = False
            item.status = "scheduled"

    db.commit()
    db.refresh(item)

    response_data = schemas.UniversalNotificationResponse.model_validate(item).model_dump(mode="json")
    if item.is_reminder:
        # Do not broadcast notification popup when reminder details are updated
        pass
    else:
        await sse_manager.broadcast_to_user(user_email, "update_notification", response_data)

    return item


@router.delete("/{notification_id}")
async def delete_notification(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    item = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.id == notification_id,
        models.UniversalNotificationReminder.user_email == user_email
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Notification not found.")

    db.delete(item)
    db.commit()

    await sse_manager.broadcast_to_user(user_email, "delete_notification", {"id": notification_id})
    return {"message": "Notification deleted successfully."}


@router.post("/{notification_id}/read")
async def mark_as_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    item = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.id == notification_id,
        models.UniversalNotificationReminder.user_email == user_email
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Notification not found.")

    item.status = "read"
    db.commit()

    await sse_manager.broadcast_to_user(user_email, "notification_status", {"id": notification_id, "status": "read"})
    return {"id": notification_id, "status": "read"}


@router.post("/{notification_id}/unread")
async def mark_as_unread(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    item = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.id == notification_id,
        models.UniversalNotificationReminder.user_email == user_email
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Notification not found.")

    item.status = "unread"
    db.commit()

    await sse_manager.broadcast_to_user(user_email, "notification_status", {"id": notification_id, "status": "unread"})
    return {"id": notification_id, "status": "unread"}


@router.post("/{notification_id}/archive")
async def mark_as_archive(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    item = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.id == notification_id,
        models.UniversalNotificationReminder.user_email == user_email
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Notification not found.")

    item.status = "archived"
    db.commit()

    await sse_manager.broadcast_to_user(user_email, "notification_status", {"id": notification_id, "status": "archived"})
    return {"id": notification_id, "status": "archived"}


@router.post("/{notification_id}/reminder-action")
@router.post("/{notification_id}/action")
async def handle_reminder_action(
    notification_id: str,
    payload: schemas.UniversalReminderActionRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    item = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.id == notification_id,
        models.UniversalNotificationReminder.user_email == user_email
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Reminder not found.")

    now_utc = datetime.now(timezone.utc)

    if payload.action == "complete":
        item.is_completed = True
        item.completed_at = now_utc
        item.status = "read"
        item.snooze_until = None

        if item.repeat_interval and item.repeat_interval != "none":
            next_due = calculate_next_occurrence(item.reminder_at or now_utc, item.repeat_interval)
            if next_due:
                next_reminder = models.UniversalNotificationReminder(
                    user_email=user_email,
                    created_by_email=item.created_by_email,
                    title=item.title,
                    description=item.description,
                    type=item.type,
                    priority=item.priority,
                    status="scheduled",
                    is_reminder=True,
                    reminder_at=next_due,
                    is_completed=False,
                    repeat_interval=item.repeat_interval,
                    doctype=item.doctype,
                    record_id=item.record_id,
                    record_title=item.record_title,
                    link=item.link,
                    meta_data=item.meta_data
                )
                db.add(next_reminder)

    elif payload.action == "snooze":
        minutes = payload.snooze_minutes or 10
        item.snooze_until = now_utc + timedelta(minutes=minutes)
        item.snooze_count = (item.snooze_count or 0) + 1
        item.triggered_at = None
        item.status = "scheduled"
        item.is_completed = False

    elif payload.action == "reopen":
        item.is_completed = False
        item.completed_at = None
        item.snooze_until = None
        item.triggered_at = None
        item.status = "unread"

    else:
        raise HTTPException(status_code=400, detail=f"Invalid action '{payload.action}'.")

    db.commit()
    db.refresh(item)

    response_data = schemas.UniversalNotificationResponse.model_validate(item).model_dump(mode="json")
    await sse_manager.broadcast_to_user(user_email, "reminder_action", response_data)

    return response_data


@router.post("/batch")
async def batch_notification_action(
    payload: schemas.BatchNotificationActionRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_email = current_user.get("email")
    query = db.query(models.UniversalNotificationReminder).filter(
        models.UniversalNotificationReminder.user_email == user_email
    )

    if payload.ids and len(payload.ids) > 0:
        query = query.filter(models.UniversalNotificationReminder.id.in_(payload.ids))

    count = 0
    if payload.action == "mark_read":
        count = query.update({"status": "read"}, synchronize_session=False)
    elif payload.action == "mark_unread":
        count = query.update({"status": "unread"}, synchronize_session=False)
    elif payload.action == "archive":
        count = query.update({"status": "archived"}, synchronize_session=False)
    elif payload.action == "delete":
        count = query.delete(synchronize_session=False)
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported batch action '{payload.action}'.")

    db.commit()

    await sse_manager.broadcast_to_user(user_email, "batch_action", {"action": payload.action, "count": count})
    return {"action": payload.action, "affected": count}

