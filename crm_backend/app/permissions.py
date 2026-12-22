from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, text, or_
from typing import Any, Optional, List, Dict
import re
from .models import RolePermission, User

ADMIN_ROLES = ["super_admin", "superadmin", "admin", "System Admin", "Administrator"]
_ADMIN_ROLES_LOWER = {a.lower() for a in ADMIN_ROLES}

CANONICAL_DOCTYPES: Dict[str, str] = {
    "salesorder": "SalesOrder",
    "sales order": "SalesOrder",
    "sales_order": "SalesOrder",
    "salesinvoice": "SalesInvoice",
    "sales invoice": "SalesInvoice",
    "sales_invoice": "SalesInvoice",
    "purchaseorder": "PurchaseOrder",
    "purchase order": "PurchaseOrder",
    "purchase_order": "PurchaseOrder",
    "purchaseinvoice": "PurchaseInvoice",
    "purchase invoice": "PurchaseInvoice",
    "purchase_invoice": "PurchaseInvoice",
    "purchasereceipt": "PurchaseReceipt",
    "purchase receipt": "PurchaseReceipt",
    "purchase_receipt": "PurchaseReceipt",
    "deliverynote": "DeliveryNote",
    "delivery note": "DeliveryNote",
    "delivery_note": "DeliveryNote",
    "salesreturn": "SalesReturn",
    "sales return": "SalesReturn",
    "sales_return": "SalesReturn",
    "supplierquotation": "SupplierQuotation",
    "supplier quotation": "SupplierQuotation",
    "supplier_quotation": "SupplierQuotation",
    "materialrequest": "MaterialRequest",
    "material request": "MaterialRequest",
    "material_request": "MaterialRequest",
    "quotation": "Quotation",
    "opportunity": "Opportunity",
    "customer": "Customer",
    "customergroup": "CustomerGroup",
    "customer group": "CustomerGroup",
    "customer_group": "CustomerGroup",
    "supplier": "Supplier",
    "suppliergroup": "SupplierGroup",
    "supplier group": "SupplierGroup",
    "supplier_group": "SupplierGroup",
    "lead": "Lead",
    "item": "Item",
    "itemattribute": "ItemAttribute",
    "item attribute": "ItemAttribute",
    "item_attribute": "ItemAttribute",
    "itemgroup": "ItemGroup",
    "item group": "ItemGroup",
    "item_group": "ItemGroup",
    "bom": "BOM",
    "picklist": "PickList",
    "pick list": "PickList",
    "pick_list": "PickList",
    "landedcostvoucher": "LandedCostVoucher",
    "landed cost voucher": "LandedCostVoucher",
    "landed_cost_voucher": "LandedCostVoucher",
    "stockentry": "StockEntry",
    "stock entry": "StockEntry",
    "stock_entry": "StockEntry",
    "stockreconciliation": "StockReconciliation",
    "stock reconciliation": "StockReconciliation",
    "stock_reconciliation": "StockReconciliation",
    "uom": "UOM",
    "warehouse": "Warehouse",
    "warehousetype": "WarehouseType",
    "warehouse type": "WarehouseType",
    "warehouse_type": "WarehouseType",
    "paymententry": "PaymentEntry",
    "payment entry": "PaymentEntry",
    "payment_entry": "PaymentEntry",
    "journalentry": "JournalEntry",
    "journal entry": "JournalEntry",
    "journal_entry": "JournalEntry",
    "journalentrytemplate": "JournalEntryTemplate",
    "journal entry template": "JournalEntryTemplate",
    "journal_entry_template": "JournalEntryTemplate",
    "bank": "Bank",
    "bankaccount": "BankAccount",
    "bank account": "BankAccount",
    "bank_account": "BankAccount",
    "bankaccounttype": "BankAccountType",
    "bank account type": "BankAccountType",
    "bank_account_type": "BankAccountType",
    "bankaccountsubtype": "BankAccountSubtype",
    "bank account subtype": "BankAccountSubtype",
    "bank_account_subtype": "BankAccountSubtype",
    "costcenter": "CostCenter",
    "cost center": "CostCenter",
    "cost_center": "CostCenter",
    "fiscalyear": "FiscalYear",
    "fiscal year": "FiscalYear",
    "fiscal_year": "FiscalYear",
    "employee": "Employee",
    "department": "Department",
    "project": "Project",
    "projecttype": "ProjectType",
    "project type": "ProjectType",
    "project_type": "ProjectType",
    "projecttemplate": "ProjectTemplate",
    "project template": "ProjectTemplate",
    "project_template": "ProjectTemplate",
    "salesperson": "SalesPerson",
    "sales person": "SalesPerson",
    "sales_person": "SalesPerson",
    "territory": "Territory",
    "pricelist": "PriceList",
    "price list": "PriceList",
    "price_list": "PriceList",
    "modeofpayment": "ModeOfPayment",
    "mode of payment": "ModeOfPayment",
    "mode_of_payment": "ModeOfPayment",
    "paymentterm": "PaymentTerm",
    "payment term": "PaymentTerm",
    "payment_term": "PaymentTerm",
    "paymenttermstemplate": "PaymentTermsTemplate",
    "payment terms template": "PaymentTermsTemplate",
    "payment_terms_template": "PaymentTermsTemplate",
    "taxcategory": "TaxCategory",
    "tax category": "TaxCategory",
    "tax_category": "TaxCategory",
    "salestaxestemplate": "SalesTaxesTemplate",
    "sales taxes template": "SalesTaxesTemplate",
    "sales_taxes_template": "SalesTaxesTemplate",
    "purchasetaxestemplate": "PurchaseTaxesTemplate",
    "purchase taxes template": "PurchaseTaxesTemplate",
    "purchase_taxes_template": "PurchaseTaxesTemplate",
    "termsandconditions": "TermsAndConditions",
    "terms and conditions": "TermsAndConditions",
    "terms_and_conditions": "TermsAndConditions",
    "currency": "Currency",
    "exchangerate": "ExchangeRate",
    "exchange rate": "ExchangeRate",
    "exchange_rate": "ExchangeRate",
    "company": "Company",
    "user": "User",
    "userpermission": "UserPermission",
    "user permission": "UserPermission",
    "user_permission": "UserPermission",
    "employeefootprint": "EmployeeFootprint",
    "employee footprint": "EmployeeFootprint",
    "employee_footprint": "EmployeeFootprint",
    "role": "Role",
    "account": "Account",
    "vehicle": "Vehicle",
    "driver": "Driver",
    "deliverytrip": "DeliveryTrip",
    "delivery trip": "DeliveryTrip",
    "delivery_trip": "DeliveryTrip",
    "salesstage": "SalesStage",
    "sales stage": "SalesStage",
    "sales_stage": "SalesStage",
    "opportunitytype": "OpportunityType",
    "opportunity type": "OpportunityType",
    "opportunity_type": "OpportunityType",
    "leaveblocklist": "LeaveBlockList",
    "leave block list": "LeaveBlockList",
    "leave_block_list": "LeaveBlockList",
    "batch": "Batch",
    "serialno": "SerialNo",
    "serial no": "SerialNo",
    "serial_no": "SerialNo",
    "workorder": "WorkOrder",
    "work order": "WorkOrder",
    "work_order": "WorkOrder",
    "subcontractingorder": "SubcontractingOrder",
    "subcontracting order": "SubcontractingOrder",
    "subcontracting_order": "SubcontractingOrder",
    "couponcode": "CouponCode",
    "coupon code": "CouponCode",
    "coupon_code": "CouponCode",
    "coupon": "CouponCode",
    "coupons": "CouponCode",
    "incoterm": "Incoterm",
    "incoterms": "Incoterm",
    "shippingrule": "ShippingRule",
    "shipping rule": "ShippingRule",
    "shipping_rule": "ShippingRule",
    "shipping rules": "ShippingRule",
    "estimation": "Estimation",
    "estimationbasedon": "EstimationBasedOn",
    "estimation based on": "EstimationBasedOn",
    "estimation_based_on": "EstimationBasedOn",
    "driverlicensecategory": "DriverLicenseCategory",
    "driver license category": "DriverLicenseCategory",
    "driver_license_category": "DriverLicenseCategory",
    "dataimport": "DataImport",
    "data import": "DataImport",
    "data_import": "DataImport",
    "stockentrytype": "StockEntryType",
    "stock entry type": "StockEntryType",
    "stock_entry_type": "StockEntryType",
    "stockledgerentry": "StockLedgerEntry",
    "stock ledger entry": "StockLedgerEntry",
    "stock_ledger_entry": "StockLedgerEntry",
    "glentry": "GLEntry",
    "gl entry": "GLEntry",
    "gl_entry": "GLEntry",
    "taxtemplate": "TaxTemplate",
    "tax template": "TaxTemplate",
    "tax_template": "TaxTemplate",
    "printformat": "PrintFormat",
    "print format": "PrintFormat",
    "print_format": "PrintFormat",
    "emailaccount": "EmailAccount",
    "email account": "EmailAccount",
    "email_account": "EmailAccount",
    "emaildomain": "EmailDomain",
    "email domain": "EmailDomain",
    "email_domain": "EmailDomain",
    "usergroup": "UserGroup",
    "user group": "UserGroup",
    "user_group": "UserGroup",
    "task": "Task",
    "tasks": "Task",
    "crm_task": "Task",
}

DOC_OWNER_FIELDS: Dict[str, List[str]] = {
    "Account": ["created_by"],
    "SalesOrder": ["assigned_to"],
    "SalesInvoice": ["owner", "assigned_to"],
    "Quotation": ["quotation_owner", "assigned_to"],
    "Opportunity": ["opportunity_owner", "assigned_to"],
    "DeliveryNote": ["assigned_to"],
    "SalesReturn": ["assigned_to"],
    "PurchaseOrder": ["assigned_to"],
    "PurchaseInvoice": ["assigned_to"],
    "PurchaseReceipt": ["assigned_to"],
    "SupplierQuotation": ["assigned_to"],
    "MaterialRequest": ["assigned_to", "created_by"],
    "Customer": ["created_by", "customer_owner", "account_manager"],
    "Supplier": ["supplier_owner"],
    "Lead": ["lead_owner", "assigned_to"],
    "StockEntry": ["assigned_to", "created_by"],
    "StockReconciliation": ["assigned_to", "created_by"],
    "BOM": ["assigned_to", "created_by"],
    "PickList": ["assigned_to", "created_by"],
    "LandedCostVoucher": ["assigned_to", "created_by"],
    "PaymentEntry": ["assigned_to", "created_by"],
    "JournalEntry": ["assigned_to", "created_by"],
    # DBProject has no assigned_to/created_by/project_manager columns yet;
    # keep empty so owner-restricted queries fail closed until Phase 2 schema migration.
    "Project": [],
    "Task": [],
    "Employee": ["user_id", "email"],
    "Vehicle": ["owner_email"],
}


def get_canonical_doctype(doctype: str) -> str:
    """Return the standardized PascalCase DocType name."""
    if not doctype:
        return ""
    stripped = doctype.strip()
    return CANONICAL_DOCTYPES.get(stripped.lower(), stripped)


def get_doctype_variants(doctype: str) -> List[str]:
    """Return common representations of a DocType (with space, without space, lower, etc.)."""
    if not doctype:
        return []
    canon = get_canonical_doctype(doctype)
    variants = {doctype.strip(), canon}
    spaced = re.sub(r'([a-z])([A-Z])', r'\1 \2', canon)
    variants.add(spaced)
    variants.add(canon.lower())
    variants.add(spaced.lower())
    variants.add(canon.replace(' ', ''))
    variants.add(canon.replace(' ', '').lower())
    return [v for v in variants if v]


def normalize_roles(roles=None, fallback_role: str = None) -> list:
    """Return a deduplicated list of non-empty role names while preserving order."""
    normalized = []
    seen = set()

    def _add(item):
        if isinstance(item, str):
            val = item.strip()
            if val and val.lower() not in seen:
                seen.add(val.lower())
                normalized.append(val)

    _add(fallback_role)

    if isinstance(roles, (list, tuple, set)):
        for r in roles:
            _add(r)
    elif isinstance(roles, str):
        _add(roles)

    return normalized


def is_admin_user(roles) -> bool:
    """Return True if any role in `roles` (string or sequence) is a privileged admin role."""
    if not roles:
        return False
    if isinstance(roles, str):
        return roles.strip().lower() in _ADMIN_ROLES_LOWER
    return any(isinstance(r, str) and r.strip().lower() in _ADMIN_ROLES_LOWER for r in roles)


def get_user_roles(db: Session, user_email: str) -> list:
    """Get all roles for a user from the database (combining primary and secondary roles)."""
    if not user_email:
        return []
    user = db.query(User).filter(func.lower(User.email) == user_email.strip().lower()).first()
    if not user:
        return []

    return normalize_roles(user.roles if isinstance(user.roles, list) else None, user.role)


def resolve_user_effective_roles(
    db: Session,
    user_role: str = None,
    user_email: str = None,
    jwt_roles: list = None,
) -> list:
    """Resolve effective roles for a user, preferring live tenant DB assignments when available."""
    if user_email:
        db_roles = get_user_roles(db, user_email)
        if db_roles:
            return db_roles
    return normalize_roles(jwt_roles, user_role)


def _full_admin_doctype_perms() -> dict:
    return {
        "create": True,
        "read": True,
        "write": True,
        "delete": True,
        "submit": True,
        "cancel": True,
        "amend": True,
        "report": True,
        "import": True,
        "export": True,
        "print": True,
        "share": True,
        "if_owner": False,
        "read_if_owner": False,
        "write_if_owner": False,
        "delete_if_owner": False,
    }


def get_resolved_permissions(
    db: Session,
    effective_roles: list,
    include_doctypes: list = None,
) -> dict:
    """Resolve effective OR-merged permissions per DocType for the given roles in the current tenant."""
    doctypes = []
    seen_dt = set()
    for dt in (include_doctypes or []):
        if isinstance(dt, str) and dt.strip() and dt.strip().lower() not in seen_dt:
            seen_dt.add(dt.strip().lower())
            doctypes.append(dt.strip())

    if is_admin_user(effective_roles):
        return {dt: _full_admin_doctype_perms() for dt in doctypes}

    lower_roles = [r.strip().lower() for r in (effective_roles or []) if isinstance(r, str) and r.strip()]
    if not lower_roles:
        return {}

    rows = db.query(RolePermission).filter(
        func.lower(RolePermission.role_name).in_(lower_roles)
    ).all()

    by_doctype = {}
    import re
    canonical_name = {re.sub(r'[\s_\-]+', '', dt.lower()): dt for dt in doctypes}
    for row in rows:
        if not row.doctype:
            continue
        key = re.sub(r'[\s_\-]+', '', row.doctype.strip().lower())
        canonical_name.setdefault(key, row.doctype.strip())
        by_doctype.setdefault(key, []).append(row)

    resolved = {}
    actions = ("create", "read", "write", "delete", "submit", "cancel", "report", "import", "export", "print", "share")
    for key, dt_rows in by_doctype.items():
        perms = {}
        for act in actions:
            col = f"can_{act}"
            perms[act] = any(bool(getattr(r, col, False)) for r in dt_rows)

        for owner_act in ("read", "write", "delete"):
            allowed = perms[owner_act]
            has_unrestricted = any(
                bool(getattr(r, f"can_{owner_act}", False))
                and not bool(getattr(r, f"{owner_act}_if_owner", False) or getattr(r, "if_owner", False))
                for r in dt_rows
            )
            perms[f"{owner_act}_if_owner"] = bool(allowed and not has_unrestricted)

        perms["if_owner"] = bool(
            perms["read_if_owner"] or perms["write_if_owner"] or perms["delete_if_owner"]
        )
        perms["amend"] = bool(perms.get("write") or perms.get("create"))
        canon = canonical_name[key]
        resolved[canon] = perms
        for r in dt_rows:
            if r.doctype and r.doctype != canon:
                resolved[r.doctype] = perms

    return resolved


def has_permission(
    db: Session,
    role: str,  # kept for backward compatibility
    doctype: str,
    action: str,
    owner_email: str = None,
    current_user_email: str = None,
    roles: list = None,  # new — pass full roles list if available
) -> bool:
    # Build the effective roles list (prefer live DB when current_user_email is given and explicit roles omitted)
    if roles:
        effective_roles = normalize_roles(roles, role)
    else:
        effective_roles = resolve_user_effective_roles(
            db,
            user_role=role,
            user_email=current_user_email,
        )

    # Super Admins have full access — if ANY role is admin, allow
    if is_admin_user(effective_roles):
        return True

    # Case-insensitive role matching
    lower_roles = [r.lower() for r in effective_roles if r]
    if not lower_roles:
        return False

    # Collect all permissions across all roles (single query using in_ with func.lower)
    canon_dt = get_canonical_doctype(doctype)
    dt_variants = [v.lower() for v in get_doctype_variants(canon_dt or doctype)]

    all_perms = db.query(RolePermission).filter(
        func.lower(RolePermission.role_name).in_(lower_roles),
        func.lower(RolePermission.doctype).in_(dt_variants)
    ).all()

    if not all_perms:
        return False

    # Merge permissions with OR logic — if ANY role allows the action, it's allowed
    permission_map = {
        "create": any(bool(getattr(p, "can_create", False)) for p in all_perms),
        "read":   any(bool(getattr(p, "can_read", False))   for p in all_perms),
        "write":  any(bool(getattr(p, "can_write", False))  for p in all_perms),
        "delete": any(bool(getattr(p, "can_delete", False)) for p in all_perms),
        "submit": any(bool(getattr(p, "can_submit", False)) for p in all_perms),
        "cancel": any(bool(getattr(p, "can_cancel", False)) for p in all_perms),
        "report": any(bool(getattr(p, "can_report", False)) for p in all_perms),
        "import": any(bool(getattr(p, "can_import", False)) for p in all_perms),
        "export": any(bool(getattr(p, "can_export", False)) for p in all_perms),
        "print":  any(bool(getattr(p, "can_print", False))  for p in all_perms),
        "share":  any(bool(getattr(p, "can_share", False))  for p in all_perms),
    }

    if action == "amend":
        action_allowed = permission_map.get("write", False) or permission_map.get("create", False)
    else:
        action_allowed = permission_map.get(action, False)

    if not action_allowed:
        return False

    # Check owner restrictions — user is restricted ONLY IF ALL granting roles restrict it
    if owner_email and current_user_email:
        # If at least one granting role does NOT require ownership, access is unrestricted
        has_unrestricted_grant = any(
            bool(getattr(p, f"can_{action}", False))
            and not bool(getattr(p, f"{action}_if_owner", False) or getattr(p, "if_owner", False))
            for p in all_perms
        )

        owner_parts = [e.strip().lower() for e in str(owner_email).split(',') if e.strip()]
        user_idents = [current_user_email.strip().lower()]
        try:
            user_obj = db.query(User).filter(func.lower(User.email) == current_user_email.lower()).first()
            if user_obj:
                if user_obj.first_name:
                    user_idents.append(user_obj.first_name.strip().lower())
                full_n = f"{user_obj.first_name or ''} {user_obj.last_name or ''}".strip().lower()
                if full_n:
                    user_idents.append(full_n)
                user_idents.append(str(user_obj.id))
        except Exception:
            pass

        is_owner = any(ident in owner_parts for ident in user_idents)

        if not has_unrestricted_grant and not is_owner:
            return False

    return True


def get_record_owner(record: Any, doctype: str = None) -> Optional[str]:
    """Extract owner email/identifier from a model instance or dict using explicit owner fields."""
    if not record:
        return None
    canon = get_canonical_doctype(doctype) if doctype else None
    fields = (DOC_OWNER_FIELDS.get(canon, []) if canon else []) + ["owner", "assigned_to", "created_by"]

    for f in fields:
        val = getattr(record, f, None) if not isinstance(record, dict) else record.get(f)
        if val and isinstance(val, str) and val.strip():
            return val.strip()
    return None


def check_doc_permission(
    db: Session,
    current_user: Any,
    doctype: str,
    action: str,
    record: Any = None,
    owner_email: str = None,
    raise_exception: bool = True
) -> bool:
    """
    Centralized authorization helper.
    Validates whether current_user is authorized to perform `action` on `doctype`.
    Automatically extracts user credentials, roles, and ownership info.
    Raises HTTPException(403) on denial if raise_exception is True.
    """
    if not current_user:
        if raise_exception:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
        return False

    canon_dt = get_canonical_doctype(doctype)

    # Extract credentials from dict or object
    if isinstance(current_user, dict):
        user_email = current_user.get("email") or current_user.get("sub")
        user_role = current_user.get("role")
        jwt_roles = current_user.get("roles")
    else:
        user_email = getattr(current_user, "email", None) or getattr(current_user, "sub", None)
        user_role = getattr(current_user, "role", None)
        jwt_roles = getattr(current_user, "roles", None)

    resolved_owner = owner_email
    if not resolved_owner and record is not None:
        resolved_owner = get_record_owner(record, canon_dt)

    allowed = has_permission(
        db=db,
        role=user_role,
        doctype=canon_dt,
        action=action,
        owner_email=resolved_owner,
        current_user_email=user_email,
        roles=jwt_roles
    )

    if not allowed and raise_exception:
        action_verb = {
            "read": "view",
            "write": "edit",
            "create": "create",
            "delete": "delete",
            "submit": "submit",
            "cancel": "cancel"
        }.get(action, action)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"You do not have permission to {action_verb} {canon_dt} records."
        )

    # Enforce ERPNext-style User Permissions on single record access (non-admin)
    if allowed and record is not None:
        try:
            eff_roles = resolve_user_effective_roles(
                db, user_role=user_role, user_email=user_email, jwt_roles=jwt_roles
            )
            if not is_admin_user(eff_roles):
                from app.user_permission_engine import check_user_permission_on_record
                idents = [i for i in [user_email] if i]
                up_ok, up_reason = check_user_permission_on_record(
                    db=db,
                    user_identifiers=idents,
                    doctype=canon_dt,
                    record=record,
                    canon_fn=get_canonical_doctype,
                )
                if not up_ok:
                    if raise_exception:
                        raise HTTPException(
                            status_code=status.HTTP_403_FORBIDDEN,
                            detail=up_reason or f"User Permission denied for {canon_dt}.",
                        )
                    return False
        except HTTPException:
            raise
        except Exception:
            pass

    return allowed


def is_owner_restricted(db: Session, current_user: Any, doctype: str, action: str = "read") -> bool:
    """
    Returns True if the user has permission for the action ONLY when they are the owner.
    Returns False if the user has unrestricted permission across all records (or is admin).
    """
    if not current_user:
        return True

    if isinstance(current_user, dict):
        user_email = current_user.get("email") or current_user.get("sub")
        user_role = current_user.get("role")
        jwt_roles = current_user.get("roles")
    else:
        user_email = getattr(current_user, "email", None) or getattr(current_user, "sub", None)
        user_role = getattr(current_user, "role", None)
        jwt_roles = getattr(current_user, "roles", None)

    effective_roles = resolve_user_effective_roles(
        db, user_role=user_role, user_email=user_email, jwt_roles=jwt_roles
    )

    if is_admin_user(effective_roles):
        return False

    lower_roles = [r.lower() for r in effective_roles if r]
    if not lower_roles:
        return True

    canon_dt = get_canonical_doctype(doctype)
    dt_variants = [v.lower() for v in get_doctype_variants(canon_dt or doctype)]

    all_perms = db.query(RolePermission).filter(
        func.lower(RolePermission.role_name).in_(lower_roles),
        func.lower(RolePermission.doctype).in_(dt_variants)
    ).all()

    # If any role grants unrestricted access for this action, user is not owner-restricted
    has_unrestricted_grant = any(
        bool(getattr(p, f"can_{action}", False))
        and not bool(getattr(p, f"{action}_if_owner", False) or getattr(p, "if_owner", False))
        for p in all_perms
    )
    return not has_unrestricted_grant


def filter_query_by_owner(*args, **kwargs):
    """
    Applies role permission enforcement to a query:
    1. Checks if the user is authorized for the action on the DocType (raises 403 if denied).
    2. If the user has unrestricted permission (or is admin), returns the unmodified query.
    3. If the user only has `if_owner` permission, filters the query to records matching the user's identifiers.

    Supports both calling signatures:
    Signature A: (query, model, db, current_user, doctype, action="read")
    Signature B: (db, current_user, doctype, query, model, action="read")
    """
    if len(args) >= 3 and isinstance(args[0], Session):
        db = args[0]
        current_user = args[1]
        doctype = args[2]
        query = args[3] if len(args) > 3 else kwargs.get("query")
        model = args[4] if len(args) > 4 else kwargs.get("model")
        action = args[5] if len(args) > 5 else kwargs.get("action", "read")
    elif "db" in kwargs and isinstance(kwargs["db"], Session):
        db = kwargs["db"]
        current_user = kwargs.get("current_user")
        doctype = kwargs.get("doctype")
        query = kwargs.get("query", args[0] if len(args) > 0 else None)
        model = kwargs.get("model", args[1] if len(args) > 1 else None)
        action = kwargs.get("action", "read")
    else:
        query = args[0] if len(args) > 0 else kwargs.get("query")
        model = args[1] if len(args) > 1 else kwargs.get("model")
        db = args[2] if len(args) > 2 else kwargs.get("db")
        current_user = args[3] if len(args) > 3 else kwargs.get("current_user")
        doctype = args[4] if len(args) > 4 else kwargs.get("doctype")
        action = args[5] if len(args) > 5 else kwargs.get("action", "read")
    # 1. Authorize user for action
    check_doc_permission(db, current_user, doctype, action, raise_exception=True)

    # 1b. Apply ERPNext-style User Permission filters for non-admin users
    try:
        if isinstance(current_user, dict):
            _up_email = current_user.get("email") or current_user.get("sub")
            _up_role = current_user.get("role")
            _up_roles = current_user.get("roles")
            _up_id = current_user.get("user_id") or current_user.get("id")
        else:
            _up_email = getattr(current_user, "email", None) or getattr(current_user, "sub", None)
            _up_role = getattr(current_user, "role", None)
            _up_roles = getattr(current_user, "roles", None)
            _up_id = getattr(current_user, "user_id", None) or getattr(current_user, "id", None)

        _eff_roles = resolve_user_effective_roles(
            db, user_role=_up_role, user_email=_up_email, jwt_roles=_up_roles
        )
        if not is_admin_user(_eff_roles):
            from app.user_permission_engine import apply_user_permission_filters
            _idents = [str(x) for x in (_up_email, _up_id) if x]
            query = apply_user_permission_filters(
                query=query,
                model=model,
                db=db,
                user_identifiers=_idents,
                doctype=doctype,
                canon_fn=get_canonical_doctype,
            )
    except Exception:
        pass

    # 2. Check if ownership restriction applies
    if not is_owner_restricted(db, current_user, doctype, action):
        return query

    # 3. Apply owner filtering
    if isinstance(current_user, dict):
        user_email = current_user.get("email") or current_user.get("sub")
    else:
        user_email = getattr(current_user, "email", None) or getattr(current_user, "sub", None)

    user_email = (user_email or "").strip().lower()
    user_idents = [user_email] if user_email else []

    try:
        if user_email:
            u = db.query(User).filter(func.lower(User.email) == user_email).first()
            if u:
                if u.first_name and u.first_name.strip():
                    user_idents.append(u.first_name.strip().lower())
                full_n = f"{u.first_name or ''} {u.last_name or ''}".strip().lower()
                if full_n and full_n not in user_idents:
                    user_idents.append(full_n)
                user_idents.append(str(u.id))
    except Exception:
        pass

    if not user_idents:
        return query.filter(text("1=0"))

    canon_dt = get_canonical_doctype(doctype)
    owner_fields = DOC_OWNER_FIELDS.get(canon_dt, [])

    valid_cols = []
    for f in owner_fields:
        if hasattr(model, f):
            valid_cols.append(getattr(model, f))

    if not valid_cols:
        for f in ["owner", "assigned_to", "created_by"]:
            if hasattr(model, f) and getattr(model, f) not in valid_cols:
                valid_cols.append(getattr(model, f))

    if not valid_cols:
        # Model has no owner field to filter on; since user is strictly owner-restricted, deny all
        return query.filter(text("1=0"))

    conds = [func.lower(col).in_(user_idents) for col in valid_cols]
    return query.filter(or_(*conds))
