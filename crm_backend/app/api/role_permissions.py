from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import text, func
from sqlalchemy.exc import IntegrityError
from typing import List, Optional, Dict, Any
import logging
import re
import inspect
from pydantic import BaseModel, Field

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.utils import ADMIN_ROLES, validate_schema_identifier, resolve_tenant_schema
from app.meta_models.doctype import DocType as MetaDocType

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/role-permissions",
    tags=["Role Permissions Manager"],
)

STANDARD_DOCTYPES = [
    'Account', 'Address', 'Bank', 'BankAccount', 'BankAccountSubtype', 'BankAccountType',
    'Batch', 'BOM', 'Brand', 'Campaign', 'Company', 'Contact', 'CostCenter', 'Country', 'CouponCode',  # [BRAND_DOCTYPE_EDIT] Added Brand
    'Currency', 'Customer', 'CustomerGroup', 'DeliveryNote', 'DeliveryTrip', 'Department',
    'Driver', 'DriverLicenseCategory', 'EmailAccount', 'EmailDomain', 'Employee', 'EmployeeFootprint',
    'Estimation', 'EstimationBasedOn', 'ExchangeRate', 'FiscalYear', 'Gender', 'GLEntry', 'Incoterm', 'Industry',
    'Item', 'ItemAttribute', 'ItemGroup', 'JournalEntry', 'JournalEntryTemplate',
    'LandedCostVoucher', 'Lead', 'LeaveBlockList', 'MarketSegment', 'MaterialRequest',
    'ModeOfPayment', 'Opportunity', 'OpportunityType', 'PaymentEntry', 'PaymentTerm',
    'PaymentTermsTemplate', 'PickList', 'PriceList', 'PrintFormat', 'Project',
    'ProjectTemplate', 'ProjectType', 'PurchaseInvoice', 'PurchaseOrder', 'PurchaseReceipt',
    'PurchaseTaxesTemplate', 'Quotation', 'SalesInvoice', 'SalesOrder', 'SalesPerson',
    'SalesReturn', 'SalesStage', 'SalesTaxesTemplate', 'Salutation', 'SerialNo', 'ShippingRule', 'Source',
    'State', 'StockEntry', 'StockEntryType', 'StockLedgerEntry', 'StockReconciliation', 'SubcontractingOrder',
    'Supplier', 'SupplierGroup', 'SupplierQuotation', 'TaxCategory', 'TaxTemplate',
    'TermsAndConditions', 'Territory', 'Task', 'UOM', 'User', 'UserGroup', 'UserPermission', 'Vehicle',
    'Warehouse', 'WarehouseType', 'WorkOrder'
]

SUPPORTED_ACTIONS = ["read", "write", "create", "delete", "submit", "cancel"]
UNSUPPORTED_ACTIONS = [
    {"name": "select", "label": "Select", "status": "unsupported", "detail": "DocType-level select not implemented; maps to read"},
    {"name": "print", "label": "Print", "status": "unsupported", "detail": "Controlled via print formats; backend permission check not implemented"},
    {"name": "email", "label": "Email", "status": "unsupported", "detail": "Email permissions not enforced at DocType level"},
    {"name": "report", "label": "Report", "status": "unsupported", "detail": "Managed via report_roles table"},
    {"name": "import", "label": "Import", "status": "unsupported", "detail": "Data import permissions not enforced at DocType level"},
    {"name": "export", "label": "Export", "status": "unsupported", "detail": "Export restrictions not enforced at DocType level"},
    {"name": "share", "label": "Share", "status": "unsupported", "detail": "Document sharing permissions not implemented"},
    {"name": "amend", "label": "Amend", "status": "unsupported", "detail": "Document amendment follows submit/write permissions"}
]


def get_active_schema(db: Session) -> str:
    """Resolve and validate the active schema for the current request's tenant."""
    raw_schema = getattr(db, "active_schema", None) or db.execute(text("SELECT current_schema()")).scalar() or "public"
    return validate_schema_identifier(raw_schema)



def require_admin(current_user: dict, db: Optional[Session] = None):
    """Enforce administrator-only authorization using effective-role resolution."""
    from app.permissions import is_admin_user, resolve_user_effective_roles

    if db is not None:
        email = current_user.get("email") or current_user.get("sub")
        effective_roles = resolve_user_effective_roles(
            db,
            user_role=current_user.get("role"),
            user_email=email,
            jwt_roles=current_user.get("roles"),
        )
        allowed = is_admin_user(effective_roles)
    else:
        allowed = is_admin_user(current_user.get("roles")) or is_admin_user(current_user.get("role"))

    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators are authorized to manage role permissions."
        )


CHILD_EXCLUDE_SUFFIXES = (
    'Item', 'Items', 'Tax', 'Taxes', 'Schedule', 'Schedules', 'Team', 'AccountDB',
    'Detail', 'Details', 'Mapping', 'Mappings', 'Target', 'Targets', 'Filter', 'Filters',
    'Column', 'Columns', 'Stop', 'Stops', 'Date', 'Dates', 'Allowed', 'Row', 'Rows',
    'Balance', 'Balances', 'Log', 'Logs', 'AuditLog', 'AuditLogs', 'Setting', 'Settings',
    'Permission', 'Permissions', 'Setter', 'Setters', 'Series', 'Qualification',
    'Qualifications', 'History', 'Experience', 'Experiences', 'Conversion', 'Conversions',
    'Barcode', 'Barcodes', 'Default', 'Defaults', 'Social', 'Socials', 'Phone', 'Phones',
    'Attachment', 'Attachments', 'Tag', 'Tags', 'Event', 'Events', 'Approver', 'Approvers',
    'Advance', 'Operation', 'Operations'
)

CHILD_EXCLUDE_EXACT = {
    'Base', 'OldCostCenter', 'TabSeries', 'TrialExtensionRequest',
    'AddressLink', 'ItemTableDetails', 'ItemVariantAttribute', 'ItemAutoReorder',
    'CustomerBankAccount', 'CustomerContact', 'CustomerAddress', 'CustomerDocument',
    'CustomerGroupCreditLimit', 'SupplierAccount', 'SupplierDocument', 'DBProjectUser',
    'FiscalYearCompanyDB', 'SalesInvoiceAdvance',
    'LandedCostPurchaseReceipt', 'LandedCostTaxesAndCharges', 'ContactPhoneModel',
    'ContactSocialModel', 'EmployeeHistoryInCompany', 'LeadTask', 'ProjectTemplateTask',
    'ReportRole', 'ReportColumn', 'ReportFilter', 'JournalEntryAccountDB',
    'JournalEntryTemplateAccountDB',
    'CustomField', 'FormLayout', 'FileRecord', 'DriverLicenseCategory', 'DBProject',
    'PaymentEntryReference', 'RegionCountry', 'TerritoryCountry',
    'ShippingRuleCondition', 'ShippingRuleCountry',
    'UniversalNotificationPreference', 'UniversalNotificationReminder'
}


def is_child_or_internal_model(name: str) -> bool:
    """Return True if a model/DocType name represents a child table or internal sub-model."""
    if not name:
        return False
    compact = name.replace(" ", "")
    if compact in CHILD_EXCLUDE_EXACT:
        return True
    clean = compact
    if clean.startswith('DB') and len(clean) > 2:
        clean = clean[2:]
    for s in ['Master', 'DB', 'Model']:
        if clean.endswith(s) and len(clean) > len(s):
            clean = clean[:-len(s)]
            break
    if clean in CHILD_EXCLUDE_EXACT:
        return True
    return any(clean.endswith(suf) and len(clean) > len(suf) for suf in CHILD_EXCLUDE_SUFFIXES)


def get_dynamic_model_doctypes() -> set:
    """
    Intelligently discover standalone master and transaction DocTypes from
    SQLAlchemy models in app.models, automatically excluding child/sub-tables,
    junction rows, and technical logs/settings.
    """
    discovered = set()
    for name, obj in inspect.getmembers(models, inspect.isclass):
        if not hasattr(obj, '__tablename__'):
            continue
        if name in CHILD_EXCLUDE_EXACT:
            continue

        clean = name
        if clean.startswith('DB'):
            clean = clean[2:]
        for s in ['Master', 'DB', 'Model']:
            if clean.endswith(s) and len(clean) > len(s):
                clean = clean[:-len(s)]
                break

        if any(clean.endswith(suf) for suf in CHILD_EXCLUDE_SUFFIXES) or clean in CHILD_EXCLUDE_EXACT:
            continue

        discovered.add(clean)

    return discovered


def get_all_registered_doctypes(db: Session, schema: str) -> List[str]:
    """
    Get all unique DocTypes from:
    1. public.doctypes table
    2. STANDARD_DOCTYPES list
    3. Dynamic model discovery (app.models standalone masters)
    4. Existing role_permissions in the active tenant schema
    Deduplicates normalized aliases, preferring human-readable spaced names.
    """
    doctype_set = set(STANDARD_DOCTYPES)

    # 1. Dynamically discovered standalone DocTypes from models
    try:
        doctype_set.update(get_dynamic_model_doctypes())
    except Exception as ex:
        logger.warning(f"Dynamic DocType discovery encountered warning: {ex}")

    # 1. Fetch from public.doctypes
    try:
        public_dts = db.execute(text("SELECT name FROM public.doctypes")).fetchall()
        for dt in public_dts:
            if dt[0] and dt[0].strip():
                doctype_set.add(dt[0].strip())
    except Exception as ex:
        logger.warning(f"Failed to query public.doctypes: {ex}")

    # 2. Fetch existing from active tenant schema role_permissions
    try:
        safe_schema = validate_schema_identifier(schema)
        existing_dts = db.execute(text(f'SELECT DISTINCT doctype FROM "{safe_schema}".role_permissions')).fetchall()
        for dt in existing_dts:
            if dt[0] and dt[0].strip():
                doctype_set.add(dt[0].strip())
    except Exception as ex:
        logger.warning(f"Failed to query {schema}.role_permissions doctypes: {ex}")

    # Deduplicate normalized aliases, preferring spaced names over unspaced (e.g. 'Sales Order' over 'SalesOrder')
    canonical_doctypes = {}
    for dt in doctype_set:
        key = re.sub(r'[\s_\-]+', '', dt.lower())
        existing = canonical_doctypes.get(key)
        if not existing:
            canonical_doctypes[key] = dt
        else:
            if ' ' in dt and ' ' not in existing:
                canonical_doctypes[key] = dt

    return sorted(list(canonical_doctypes.values()), key=lambda s: s.lower())


def get_tenant_roles(db: Session, schema: str) -> List[str]:
    """Fetch all roles available in the tenant from roles table + ADMIN_ROLES fallback."""
    role_set = set(ADMIN_ROLES)
    try:
        roles_in_db = db.query(models.Role).all()
        for r in roles_in_db:
            if r.role_name and r.role_name.strip():
                role_set.add(r.role_name.strip())
    except Exception as ex:
        logger.warning(f"Could not query roles table in {schema}: {ex}")

    # Also check distinct role_names in role_permissions
    try:
        safe_schema = validate_schema_identifier(schema)
        existing_roles = db.execute(text(f'SELECT DISTINCT role_name FROM "{safe_schema}".role_permissions')).fetchall()
        for r in existing_roles:
            if r[0] and r[0].strip():
                role_set.add(r[0].strip())
    except Exception:
        pass

    return sorted(list(role_set), key=lambda s: s.lower())


def rule_to_dict(p: models.RolePermission) -> dict:
    # only_if_creator is true if owner restriction applies to core operations
    only_if_creator = bool(p.read_if_owner or p.write_if_owner or p.delete_if_owner)
    return {
        "id": p.id,
        "role_name": p.role_name,
        "doctype": p.doctype,
        "permlevel": 0,
        "only_if_creator": only_if_creator,
        "can_read": bool(p.can_read),
        "can_write": bool(p.can_write),
        "can_create": bool(p.can_create),
        "can_delete": bool(p.can_delete),
        "can_submit": bool(p.can_submit),
        "can_cancel": bool(p.can_cancel),
        "read_if_owner": bool(p.read_if_owner),
        "write_if_owner": bool(p.write_if_owner),
        "create_if_owner": bool(p.create_if_owner),
        "delete_if_owner": bool(p.delete_if_owner),
        "submit_if_owner": bool(p.submit_if_owner),
        "cancel_if_owner": bool(p.cancel_if_owner),
        "created_at": p.created_at.isoformat() if p.created_at else None
    }


# -------------------------------------------------------------
# Schemas
# -------------------------------------------------------------
class RuleCreateRequest(BaseModel):
    role_name: str
    doctype: str
    company_id: Optional[str] = None
    can_read: bool = False
    can_write: bool = False
    can_create: bool = False
    can_delete: bool = False
    can_submit: bool = False
    can_cancel: bool = False
    only_if_creator: bool = False
    read_if_owner: bool = False
    write_if_owner: bool = False
    create_if_owner: bool = False
    delete_if_owner: bool = False
    submit_if_owner: bool = False
    cancel_if_owner: bool = False


class RuleUpdateRequest(BaseModel):
    can_read: Optional[bool] = None
    can_write: Optional[bool] = None
    can_create: Optional[bool] = None
    can_delete: Optional[bool] = None
    can_submit: Optional[bool] = None
    can_cancel: Optional[bool] = None
    only_if_creator: Optional[bool] = None
    read_if_owner: Optional[bool] = None
    write_if_owner: Optional[bool] = None
    create_if_owner: Optional[bool] = None
    delete_if_owner: Optional[bool] = None
    submit_if_owner: Optional[bool] = None
    cancel_if_owner: Optional[bool] = None


class BatchSavePayload(BaseModel):
    doctype: str
    company_id: Optional[str] = None
    updates: Optional[List[Dict[str, Any]]] = []
    additions: Optional[List[RuleCreateRequest]] = []
    deletions: Optional[List[int]] = []


# -------------------------------------------------------------
# Endpoints
# -------------------------------------------------------------

@router.get("/my-permissions")
def get_my_resolved_permissions(
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Resolve all effective roles and OR-merged DocType permissions for the logged-in user
    in the active tenant schema. Available to any authenticated user.
    """
    from app.permissions import resolve_user_effective_roles, get_resolved_permissions, is_admin_user

    schema = resolve_tenant_schema(db, current_user, company_id) if company_id else get_active_schema(db)
    email = current_user.get("email") or current_user.get("sub")
    effective_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=email,
        jwt_roles=current_user.get("roles"),
    )
    doctypes = get_all_registered_doctypes(db, schema)
    permissions = get_resolved_permissions(db, effective_roles, include_doctypes=doctypes)

    return {
        "email": email,
        "role": effective_roles[0] if effective_roles else current_user.get("role"),
        "roles": effective_roles,
        "is_admin": is_admin_user(effective_roles),
        "schema": schema,
        "permissions": permissions,
    }


@router.get("/doctypes")
def list_available_doctypes(
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Returns all registered and standard DocTypes for the selector.
    Requires administrator authorization.
    """
    require_admin(current_user, db)
    schema = resolve_tenant_schema(db, current_user, company_id)
    doctypes = get_all_registered_doctypes(db, schema)
    return {"doctypes": doctypes}


@router.get("")
@router.get("/")
def get_doctype_permissions(
    doctype: Optional[str] = Query(None, description="DocType to get rules for"),
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Retrieve all permission rules for a specific DocType in the active tenant.
    Requires administrator authorization.
    Returns:
    - selected doctype
    - existing rules
    - all available roles in tenant
    - supported and unsupported actions metadata
    """
    require_admin(current_user, db)
    schema = resolve_tenant_schema(db, current_user, company_id)

    if not doctype or not doctype.strip():
        # Return summary of available doctypes and all roles
        all_dts = get_all_registered_doctypes(db, schema)
        all_roles = get_tenant_roles(db, schema)
        return {
            "doctype": None,
            "rules": [],
            "all_doctypes": all_dts,
            "all_roles": all_roles,
            "supported_actions": SUPPORTED_ACTIONS,
            "unsupported_actions": UNSUPPORTED_ACTIONS
        }

    clean_dt = doctype.strip()
    
    import re
    norm_dt = re.sub(r'[\s_\-]+', '', clean_dt.lower())
    
    # Query all permission rules for this doctype (matching exact or unspaced/spaced alias)
    all_rules = db.query(models.RolePermission).order_by(models.RolePermission.role_name.asc()).all()
    matching_rules = [
        r for r in all_rules
        if r.doctype and re.sub(r'[\s_\-]+', '', r.doctype.strip().lower()) == norm_dt
    ]
    
    # Deduplicate rules by role_name (prefer exact match or keep latest)
    seen_roles = set()
    rules = []
    for r in matching_rules:
        r_key = (r.role_name or "").strip().lower()
        if r_key not in seen_roles:
            seen_roles.add(r_key)
            rules.append(r)

    all_roles = get_tenant_roles(db, schema)

    return {
        "doctype": clean_dt,
        "rules": [rule_to_dict(r) for r in rules],
        "all_roles": all_roles,
        "supported_actions": SUPPORTED_ACTIONS,
        "unsupported_actions": UNSUPPORTED_ACTIONS
    }


@router.post("", status_code=status.HTTP_201_CREATED)
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_permission_rule(
    payload: RuleCreateRequest,
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new permission rule for a role and DocType.
    Requires administrator authorization.
    Validates role, DocType, and uniqueness.
    """
    require_admin(current_user, db)
    target_cid = payload.company_id or company_id
    schema = resolve_tenant_schema(db, current_user, target_cid)

    role_name = payload.role_name.strip() if payload.role_name else ""
    doctype = payload.doctype.strip() if payload.doctype else ""

    if not role_name:
        raise HTTPException(status_code=400, detail="Role name cannot be empty.")
    if not doctype:
        raise HTTPException(status_code=400, detail="DocType cannot be empty.")

    # Validate role exists in tenant (case-insensitive)
    tenant_roles = get_tenant_roles(db, schema)
    matched_role = next((r for r in tenant_roles if r.lower() == role_name.lower()), None)
    admin_match = next((a for a in ADMIN_ROLES if a.lower() == role_name.lower()), None)
    if not matched_role and not admin_match:
        raise HTTPException(
            status_code=400,
            detail=f"Role '{role_name}' is not a recognized role in this organization."
        )
    role_name = matched_role or admin_match or role_name

    # Validate DocType exists
    all_dts = get_all_registered_doctypes(db, schema)
    dt_match = next((d for d in all_dts if d.lower() == doctype.lower()), None)
    if not dt_match:
        raise HTTPException(
            status_code=400,
            detail=f"DocType '{doctype}' is not a valid registered DocType."
        )
    doctype = dt_match

    # Check for duplicate (case-insensitive)
    existing = db.query(models.RolePermission).filter(
        func.lower(models.RolePermission.role_name) == role_name.lower(),
        func.lower(models.RolePermission.doctype) == doctype.lower()
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A permission rule for Role '{role_name}' and DocType '{doctype}' already exists."
        )

    # Determine ownership flags: if only_if_creator is set, apply to all owner flags
    read_owner = payload.read_if_owner or payload.only_if_creator
    write_owner = payload.write_if_owner or payload.only_if_creator
    create_owner = payload.create_if_owner or payload.only_if_creator
    delete_owner = payload.delete_if_owner or payload.only_if_creator
    submit_owner = payload.submit_if_owner or payload.only_if_creator
    cancel_owner = payload.cancel_if_owner or payload.only_if_creator

    new_rule = models.RolePermission(
        role_name=role_name,
        doctype=doctype,
        can_read=payload.can_read,
        can_write=payload.can_write,
        can_create=payload.can_create,
        can_delete=payload.can_delete,
        can_submit=payload.can_submit,
        can_cancel=payload.can_cancel,
        read_if_owner=read_owner,
        write_if_owner=write_owner,
        create_if_owner=create_owner,
        delete_if_owner=delete_owner,
        submit_if_owner=submit_owner,
        cancel_if_owner=cancel_owner,
    )

    try:
        db.add(new_rule)
        db.commit()
        db.refresh(new_rule)
        return rule_to_dict(new_rule)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A permission rule for Role '{role_name}' and DocType '{doctype}' already exists."
        )
    except Exception as ex:
        db.rollback()
        logger.error(f"Error creating permission rule: {ex}")
        raise HTTPException(status_code=500, detail="Failed to create permission rule.")


@router.put("/rules/{rule_id}")
@router.put("/{rule_id}")
def update_permission_rule(
    rule_id: int,
    payload: RuleUpdateRequest,
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Update an existing permission rule by ID in the active tenant.
    Requires administrator authorization.
    """
    require_admin(current_user, db)
    schema = resolve_tenant_schema(db, current_user, company_id)

    rule = db.query(models.RolePermission).filter(
        models.RolePermission.id == rule_id
    ).first()
    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Permission rule with ID {rule_id} not found."
        )

    if payload.can_read is not None:
        rule.can_read = payload.can_read
    if payload.can_write is not None:
        rule.can_write = payload.can_write
    if payload.can_create is not None:
        rule.can_create = payload.can_create
    if payload.can_delete is not None:
        rule.can_delete = payload.can_delete
    if payload.can_submit is not None:
        rule.can_submit = payload.can_submit
    if payload.can_cancel is not None:
        rule.can_cancel = payload.can_cancel

    # Handle ownership flags
    if payload.only_if_creator is not None:
        val = payload.only_if_creator
        rule.read_if_owner = val
        rule.write_if_owner = val
        rule.create_if_owner = val
        rule.delete_if_owner = val
        rule.submit_if_owner = val
        rule.cancel_if_owner = val

    if payload.read_if_owner is not None:
        rule.read_if_owner = payload.read_if_owner
    if payload.write_if_owner is not None:
        rule.write_if_owner = payload.write_if_owner
    if payload.create_if_owner is not None:
        rule.create_if_owner = payload.create_if_owner
    if payload.delete_if_owner is not None:
        rule.delete_if_owner = payload.delete_if_owner
    if payload.submit_if_owner is not None:
        rule.submit_if_owner = payload.submit_if_owner
    if payload.cancel_if_owner is not None:
        rule.cancel_if_owner = payload.cancel_if_owner

    try:
        db.commit()
        db.refresh(rule)
        return rule_to_dict(rule)
    except Exception as ex:
        db.rollback()
        logger.error(f"Error updating permission rule {rule_id}: {ex}")
        raise HTTPException(status_code=500, detail="Failed to update permission rule.")


@router.delete("/rules/{rule_id}")
@router.delete("/{rule_id}")
def delete_permission_rule(
    rule_id: int,
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Delete a permission rule by ID in the active tenant.
    Requires administrator authorization.
    """
    require_admin(current_user, db)
    schema = resolve_tenant_schema(db, current_user, company_id)

    rule = db.query(models.RolePermission).filter(
        models.RolePermission.id == rule_id
    ).first()
    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Permission rule with ID {rule_id} not found."
        )

    try:
        db.delete(rule)
        db.commit()
        return {"success": True, "message": f"Permission rule {rule_id} deleted successfully."}
    except Exception as ex:
        db.rollback()
        logger.error(f"Error deleting permission rule {rule_id}: {ex}")
        raise HTTPException(status_code=500, detail="Failed to delete permission rule.")


@router.post("/batch-save")
def batch_save_permissions(
    payload: BatchSavePayload,
    company_id: Optional[str] = Query(None, description="Tenant company ID (Super Admin only)"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Atomic batch save for DocType permissions:
    Executes all additions, updates, and deletions in a single transaction.
    Rolls back completely if any operation fails.
    """
    require_admin(current_user, db)
    target_cid = payload.company_id or company_id
    schema = resolve_tenant_schema(db, current_user, target_cid)

    doctype = payload.doctype.strip() if payload.doctype else ""
    if not doctype:
        raise HTTPException(status_code=400, detail="DocType cannot be empty.")

    norm_dt = re.sub(r'[\s_\-]+', '', doctype.lower())

    try:
        # 1. Process deletions
        if payload.deletions:
            for rule_id in payload.deletions:
                rule = db.query(models.RolePermission).filter(
                    models.RolePermission.id == rule_id
                ).first()
                if rule and rule.doctype and re.sub(r'[\s_\-]+', '', rule.doctype.strip().lower()) == norm_dt:
                    db.delete(rule)

        # 2. Process additions
        if payload.additions:
            tenant_roles = get_tenant_roles(db, schema)
            tenant_roles_lower = {r.lower(): r for r in tenant_roles}
            admin_roles_lower = {a.lower(): a for a in ADMIN_ROLES}

            for add_item in payload.additions:
                r_name = add_item.role_name.strip()
                if not r_name:
                    raise HTTPException(status_code=400, detail="Role name cannot be empty.")

                # Validate role exists in tenant Role Master or is an administrative role (case-insensitive)
                matched_role = tenant_roles_lower.get(r_name.lower()) or admin_roles_lower.get(r_name.lower())
                if not matched_role:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Role '{r_name}' is not a recognized role in this organization."
                    )
                r_name = matched_role

                # Check duplicate (case-insensitive across aliases)
                all_existing = db.query(models.RolePermission).filter(
                    func.lower(models.RolePermission.role_name) == r_name.lower()
                ).all()
                existing = next((cand for cand in all_existing if cand.doctype and re.sub(r'[\s_\-]+', '', cand.doctype.strip().lower()) == norm_dt), None)
                if existing:
                    existing.doctype = doctype
                    for field in ["can_read", "can_write", "can_create", "can_delete", "can_submit", "can_cancel"]:
                        val = getattr(add_item, field, None)
                        if val is not None:
                            setattr(existing, field, bool(val))
                    if add_item.only_if_creator is not None:
                        val = bool(add_item.only_if_creator)
                        existing.read_if_owner = val
                        existing.write_if_owner = val
                        existing.delete_if_owner = val
                        existing.create_if_owner = val
                        existing.submit_if_owner = val
                        existing.cancel_if_owner = val
                else:
                    read_owner = add_item.read_if_owner or add_item.only_if_creator
                    write_owner = add_item.write_if_owner or add_item.only_if_creator
                    create_owner = add_item.create_if_owner or add_item.only_if_creator
                    delete_owner = add_item.delete_if_owner or add_item.only_if_creator
                    submit_owner = add_item.submit_if_owner or add_item.only_if_creator
                    cancel_owner = add_item.cancel_if_owner or add_item.only_if_creator

                    new_perm = models.RolePermission(
                        role_name=r_name,
                        doctype=doctype,
                        can_read=add_item.can_read,
                        can_write=add_item.can_write,
                        can_create=add_item.can_create,
                        can_delete=add_item.can_delete,
                        can_submit=add_item.can_submit,
                        can_cancel=add_item.can_cancel,
                        read_if_owner=read_owner,
                        write_if_owner=write_owner,
                        create_if_owner=create_owner,
                        delete_if_owner=delete_owner,
                        submit_if_owner=submit_owner,
                        cancel_if_owner=cancel_owner,
                    )
                    db.add(new_perm)

        # 3. Process updates
        if payload.updates:
            for upd in payload.updates:
                rule_id = upd.get("id")
                if not rule_id:
                    continue
                rule = db.query(models.RolePermission).filter(
                    models.RolePermission.id == rule_id
                ).first()
                if not rule:
                    continue
                if rule.doctype and re.sub(r'[\s_\-]+', '', rule.doctype.strip().lower()) != norm_dt:
                    continue

                rule.doctype = doctype  # synchronize to canonical selected doctype

                for field in ["can_read", "can_write", "can_create", "can_delete", "can_submit", "can_cancel",
                              "read_if_owner", "write_if_owner", "create_if_owner", "delete_if_owner",
                              "submit_if_owner", "cancel_if_owner"]:
                    if field in upd and upd[field] is not None:
                        setattr(rule, field, bool(upd[field]))

                if "only_if_creator" in upd and upd["only_if_creator"] is not None:
                    val = bool(upd["only_if_creator"])
                    rule.read_if_owner = val
                    rule.write_if_owner = val
                    rule.delete_if_owner = val
                    rule.create_if_owner = val
                    rule.submit_if_owner = val
                    rule.cancel_if_owner = val

                # Clean up any conflicting duplicate alias rows for this role & doctype
                alias_rows = db.query(models.RolePermission).filter(
                    models.RolePermission.id != rule.id,
                    func.lower(models.RolePermission.role_name) == rule.role_name.lower()
                ).all()
                for ar in alias_rows:
                    if ar.doctype and re.sub(r'[\s_\-]+', '', ar.doctype.strip().lower()) == norm_dt:
                        db.delete(ar)

        db.commit()

        # Re-fetch rules for doctype across aliases
        all_tenant_rules = db.query(models.RolePermission).order_by(models.RolePermission.role_name.asc()).all()
        updated_rules = [
            r for r in all_tenant_rules
            if r.doctype and re.sub(r'[\s_\-]+', '', r.doctype.strip().lower()) == norm_dt
        ]

        return {
            "success": True,
            "message": f"Successfully updated permissions for {doctype}.",
            "rules": [rule_to_dict(r) for r in updated_rules]
        }

    except HTTPException:
        db.rollback()
        raise
    except IntegrityError as ex:
        db.rollback()
        raise HTTPException(status_code=409, detail=f"Database integrity conflict during save: {str(ex)}")
    except Exception as ex:
        db.rollback()
        logger.error(f"Batch save failed: {ex}")
        raise HTTPException(status_code=500, detail=f"Transaction rolled back due to error: {str(ex)}")

