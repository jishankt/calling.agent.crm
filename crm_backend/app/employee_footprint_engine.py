"""
Employee Footprint Auto-Capture & Sanitization Engine.

Security guarantees:
- Never stores passwords, tokens, secrets, or authorization headers.
- Never raises exceptions into business endpoints (fail-safe logging).
- Resolves tenant schema safely via SessionLocal / request context.
"""

from datetime import datetime, timezone
import logging
import re
from typing import Any, Optional, Tuple
from sqlalchemy import text
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

SENSITIVE_KEY_PATTERN = re.compile(
    r"(password|passwd|secret|token|authorization|api_key|apikey|cookie|session|credential)",
    re.IGNORECASE,
)

# URL prefix segments -> Canonical DocType
PATH_DOCTYPE_MAP = {
    "leads": "Lead",
    "lead": "Lead",
    "opportunities": "Opportunity",
    "opportunity": "Opportunity",
    "customers": "Customer",
    "customer": "Customer",
    "customer-groups": "CustomerGroup",
    "suppliers": "Supplier",
    "supplier": "Supplier",
    "supplier-groups": "SupplierGroup",
    "supplier-quotations": "SupplierQuotation",
    "quotations": "Quotation",
    "quotation": "Quotation",
    "sales-orders": "SalesOrder",
    "sales-invoices": "SalesInvoice",
    "sales-returns": "SalesReturn",
    "sales-persons": "SalesPerson",
    "purchase-orders": "PurchaseOrder",
    "purchase-invoices": "PurchaseInvoice",
    "purchase-receipts": "PurchaseReceipt",
    "delivery-notes": "DeliveryNote",
    "delivery-trips": "DeliveryTrip",
    "items": "Item",
    "item-groups": "ItemGroup",
    "item-attributes": "ItemAttribute",
    "brands": "Brand",
    "price-lists": "PriceList",
    "warehouses": "Warehouse",
    "warehouse-types": "WarehouseType",
    "stock-entries": "StockEntry",
    "stock-reconciliations": "StockReconciliation",
    "material-requests": "MaterialRequest",
    "pick-lists": "PickList",
    "landed-cost-vouchers": "LandedCostVoucher",
    "boms": "BOM",
    "bom": "BOM",
    "accounts": "Account",
    "bank-accounts": "BankAccount",
    "banks": "Bank",
    "payment-entries": "PaymentEntry",
    "journal-entries": "JournalEntry",
    "cost-centers": "CostCenter",
    "fiscal-years": "FiscalYear",
    "companies": "Company",
    "employees": "Employee",
    "departments": "Department",
    "projects": "Project",
    "tasks": "Task",
    "users": "User",
    "user-groups": "UserGroup",
    "roles": "Role",
    "role-permissions": "RolePermission",
    "user-permissions": "UserPermission",
    "territories": "Territory",
    "campaigns": "Campaign",
    "coupons": "CouponCode",
    "incoterms": "Incoterm",
    "shipping-rules": "ShippingRule",
    "custom-dashboards": "CustomDashboard",
    "dashboard-charts": "DashboardChart",
    "number-cards": "NumberCard",
    "client-scripts": "ClientScript",
    "print-formats": "PrintFormat",
    "reports": "Report",
    "estimations": "Estimation",
    "contacts": "Contact",
    "addresses": "Address",
    "drivers": "Driver",
    "vehicles": "Vehicle",
    "exchange-rates": "ExchangeRate",
    "tax-templates": "TaxTemplate",
    "terms": "TermsAndConditions",
    "pdc": "PDC",
}

SKIP_PATH_PREFIXES = (
    "/api/employee-footprints",
    "/api/activity-logs",
    "/activity-logs",
    "/api/login",
    "/api/logout",
    "/api/auth/",
    "/openapi.json",
    "/docs",
    "/redoc",
)


def extract_client_ip(request: Any) -> Optional[str]:
    try:
        fwd = request.headers.get("x-forwarded-for")
        if fwd:
            return fwd.split(",")[0].strip()[:64]
        if request.client and request.client.host:
            return str(request.client.host)[:64]
    except Exception:
        pass
    return None


def sanitize_description(text_val: Optional[str], max_len: int = 500) -> Optional[str]:
    if not text_val:
        return None
    cleaned = re.sub(r"(Bearer\s+)[A-Za-z0-9\-._~+/]+=*", r"\1[REDACTED]", str(text_val))
    cleaned = re.sub(
        r"([\"']?(?:password|passwd|secret|token|api_key)[\"']?\s*[:=]\s*)[\"']?[^,\s}\]]+[\"']?",
        r"\1[REDACTED]",
        cleaned,
        flags=re.IGNORECASE,
    )
    return cleaned[:max_len]


def infer_doctype_and_action(method: str, path: str) -> Optional[Tuple[str, str, Optional[str]]]:
    """
    Infers `(doctype, activity_type, doc_id)` from an HTTP method & path.
    Returns None if the path should not be auto-logged.
    """
    norm_path = (path or "").split("?")[0].rstrip("/")
    if not norm_path:
        return None

    for prefix in SKIP_PATH_PREFIXES:
        if norm_path.startswith(prefix.rstrip("/")):
            return None

    parts = [p for p in norm_path.split("/") if p]
    if parts and parts[0].lower() == "api":
        parts = parts[1:]
    if not parts:
        return None

    # Handle dynamic documents: /api/dynamic-documents/{doctype}/{id?}
    if parts[0].lower() in ("dynamic-documents", "dynamic"):
        dt = parts[1] if len(parts) > 1 else "DynamicDocument"
        doc_id = parts[2] if len(parts) > 2 and parts[2] not in ("amend", "submit", "cancel") else None
    else:
        seg = parts[0].lower()
        dt = PATH_DOCTYPE_MAP.get(seg)
        if not dt:
            # Convert kebab-case segment to TitleCase DocType
            dt = "".join(w.capitalize() for w in seg.split("-") if w) or "System"
        doc_id = None
        if len(parts) > 1 and parts[1].lower() not in (
            "bulk", "batch-save", "upload", "export", "import", "me", "my-permissions"
        ):
            doc_id = parts[1]

    last_seg = parts[-1].lower()
    m = (method or "GET").upper()
    if last_seg == "amend":
        action = "Amended"
    elif last_seg == "submit":
        action = "Submitted"
    elif last_seg == "cancel":
        action = "Cancelled"
    elif last_seg == "bulk" or "batch" in last_seg:
        action = "Bulk Updated"
    elif m == "POST":
        action = "Created"
    elif m in ("PUT", "PATCH"):
        action = "Updated"
    elif m == "DELETE":
        action = "Deleted"
    else:
        return None

    return dt, action, (doc_id[:120] if doc_id else None)


def resolve_tenant_schema_for_company(
    db: Session, company_id: Optional[str], user_email: Optional[str] = None
) -> Optional[str]:
    """Resolve `comp_*` tenant schema from company_id (numeric or UUID) or user_email."""
    try:
        from app.database import get_known_schemas
        known = [s for s in get_known_schemas(db) if s.startswith("comp_")]
        if not known:
            return None

        if company_id:
            cid_str = str(company_id).strip()
            cand = f"comp_{cid_str}"
            if cand in known:
                return cand
            for s in known:
                try:
                    row = db.execute(
                        text(f'SELECT 1 FROM "{s}".companies WHERE CAST(id AS TEXT) = :cid LIMIT 1'),
                        {"cid": cid_str},
                    ).fetchone()
                    if row:
                        return s
                except Exception:
                    continue

        if user_email:
            email_l = str(user_email).strip().lower()
            for s in known:
                try:
                    row = db.execute(
                        text(f'SELECT 1 FROM "{s}".users WHERE LOWER(email) = :e LIMIT 1'),
                        {"e": email_l},
                    ).fetchone()
                    if row:
                        return s
                except Exception:
                    continue
    except Exception:
        pass
    return None


def record_footprint(
    user_email: str,
    doctype: str,
    activity_type: str,
    doc_id: Optional[str] = None,
    description: Optional[str] = None,
    user_name: Optional[str] = None,
    session_id: Optional[str] = None,
    http_method: Optional[str] = None,
    endpoint: Optional[str] = None,
    ip_address: Optional[str] = None,
    status_code: Optional[int] = None,
    db: Optional[Session] = None,
    schema: Optional[str] = None,
) -> None:
    """
    Safely persists an immutable EmployeeFootprint record.
    Never raises exceptions to avoid disrupting normal requests.
    """
    if not user_email or not str(user_email).strip():
        return

    from app.database import SessionLocal
    from app.models import EmployeeFootprint

    now = datetime.now()
    own_session = False
    target_db = db
    try:
        if target_db is None:
            target_db = SessionLocal()
            own_session = True
            if schema:
                from app.utils import validate_schema_identifier
                safe_schema = validate_schema_identifier(schema)
                target_db.active_schema = safe_schema
                target_db.execute(text(f'SET search_path TO "{safe_schema}", public'))

        entry = EmployeeFootprint(
            user_email=str(user_email).strip().lower()[:255],
            user_name=(str(user_name).strip()[:255] if user_name else None),
            session_id=(str(session_id).strip()[:100] if session_id else None),
            doctype=str(doctype).strip()[:100],
            doc_id=(str(doc_id).strip()[:120] if doc_id else None),
            activity_type=str(activity_type).strip()[:50],
            description=sanitize_description(description),
            http_method=(http_method[:10] if http_method else None),
            endpoint=(endpoint[:255] if endpoint else None),
            ip_address=(ip_address[:64] if ip_address else None),
            status_code=status_code,
            activity_date=now.date(),
            activity_time=now.strftime("%H:%M:%S"),
        )
        target_db.add(entry)
        target_db.commit()
    except Exception as ex:
        logger.debug(f"EmployeeFootprint record skipped: {ex}")
        if own_session and target_db is not None:
            try:
                target_db.rollback()
            except Exception:
                pass
    finally:
        if own_session and target_db is not None:
            try:
                target_db.close()
            except Exception:
                pass
