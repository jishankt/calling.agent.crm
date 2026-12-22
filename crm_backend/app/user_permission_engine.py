"""
ERPNext / Frappe-compatible User Permission Evaluation & Query Filtering Engine.

Core Semantics:
1. Opt-in per `allow` DocType: If a user has NO UserPermission rows for `allow`,
   that DocType is not restricted for that user.
2. OR within the same `allow` DocType: Multiple allowed `for_value` entries for
   the same `allow` DocType grant access to ANY of those values.
3. AND across different `allow` DocTypes: If a user has restrictions on both
   `Company` and `Territory`, a target record linking to both must satisfy BOTH.
4. `apply_to_all_doctypes` vs `applicable_for`:
   - If `apply_to_all_doctypes` is True, the rule applies to `allow` itself AND
     every DocType that has a link/reference column to `allow`.
   - If `apply_to_all_doctypes` is False, the rule applies ONLY when
     `applicable_for` matches the target DocType.
5. `hide_descendants`:
   - For hierarchical/tree DocTypes, when `hide_descendants` is False, child
     nodes of an allowed parent node are also allowed. When True, only the
     exact `for_value` is allowed.
6. Admin bypass: Administrators (`ADMIN_ROLES`) bypass User Permission filters.
"""

from typing import Any, Dict, List, Optional, Set, Tuple
import logging
import re
from sqlalchemy import func, or_, Integer, BigInteger, SmallInteger, String, cast
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

# Known link column mappings from `allow` DocType -> candidate columns on target models
ALLOW_LINK_COLUMNS: Dict[str, List[str]] = {
    "Company": ["company", "company_id", "company_name"],
    "Customer": ["customer", "customer_id", "customer_name", "party_name"],
    "Supplier": ["supplier", "supplier_id", "supplier_name"],
    "Territory": ["territory", "territory_id"],
    "Warehouse": ["warehouse", "set_warehouse", "source_warehouse", "target_warehouse", "default_warehouse"],
    "CostCenter": ["cost_center", "cost_center_id"],
    "Department": ["department", "department_id"],
    "Project": ["project", "project_id"],
    "SalesPerson": ["sales_person", "sales_person_id"],
    "PriceList": ["price_list", "selling_price_list", "buying_price_list"],
    "Lead": ["lead", "lead_id", "erp_lead_id"],
    "Opportunity": ["opportunity", "opportunity_id"],
    "Item": ["item_code", "item_id", "item_name"],
    "ItemGroup": ["item_group"],
    "CustomerGroup": ["customer_group"],
    "SupplierGroup": ["supplier_group"],
    "Account": ["account", "account_id", "debit_to", "credit_to"],
    "User": ["owner", "assigned_to", "user_id", "email"],
    "Campaign": ["campaign", "campaign_id"],
    "Source": ["source", "lead_source"],
    "Brand": ["brand", "brand_name"],
    "Country": ["country"],
    "State": ["state"],
    "Currency": ["currency"],
    "Bank": ["bank", "bank_name"],
    "BankAccount": ["bank_account", "bank_account_id"],
    "Employee": ["employee", "employee_id"],
    "Vehicle": ["vehicle", "vehicle_id"],
    "Driver": ["driver", "driver_id"],
}

# Primary identifier columns when querying the `allow` DocType itself
DIRECT_ID_COLUMNS: Dict[str, List[str]] = {
    "Company": ["id", "company_name", "name"],
    "Customer": ["id", "customer_code", "customer_name", "name"],
    "Supplier": ["id", "supplier_name", "name"],
    "Territory": ["id", "territory_name", "name"],
    "Warehouse": ["id", "warehouse_name", "name"],
    "CostCenter": ["id", "cost_center_name", "name"],
    "Department": ["id", "department_name", "name"],
    "Project": ["id", "project_name", "name"],
    "SalesPerson": ["id", "sales_person_name", "name"],
    "PriceList": ["id", "price_list_name", "name"],
    "Lead": ["id", "erp_lead_id", "lead_name", "name"],
    "Opportunity": ["id", "opportunity_name", "name"],
    "Item": ["id", "item_code", "item_name", "name"],
    "ItemGroup": ["id", "item_group_name", "name"],
    "CustomerGroup": ["id", "customer_group_name", "name"],
    "SupplierGroup": ["id", "supplier_group_name", "name"],
    "Account": ["id", "account_name", "name"],
    "User": ["id", "email", "username"],
    "Campaign": ["id", "campaign_name", "name"],
    "Brand": ["id", "brand_name", "name"],
    "Employee": ["id", "employee_name", "name"],
}

# Tree DocTypes: canonical DocType -> (model_name, name_attr, parent_attr)
TREE_DOCTYPE_CONFIG: Dict[str, Tuple[str, str, str]] = {
    "Territory": ("Territory", "territory_name", "parent_territory"),
    "CostCenter": ("CostCenter", "cost_center_name", "parent_cost_center"),
    "Department": ("Department", "department_name", "parent_department"),
    "Account": ("Account", "account_name", "parent_account"),
    "ItemGroup": ("ItemGroup", "item_group_name", "parent_item_group"),
    "CustomerGroup": ("CustomerGroup", "customer_group_name", "parent_customer_group"),
    "Warehouse": ("Warehouse", "warehouse_name", "parent_warehouse"),
    "SalesPerson": ("SalesPersonDB", "sales_person_name", "parent_sales_person_id"),
}


def _to_snake(name: str) -> str:
    s1 = re.sub(r"(.)([A-Z][a-z]+)", r"\1_\2", name.strip())
    return re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", s1).lower()


def _is_int_column(col: Any) -> bool:
    try:
        return isinstance(col.type, (Integer, BigInteger, SmallInteger))
    except Exception:
        return False


def _expand_tree_descendants(
    db: Session, allow_dt: str, seed_values: List[str]
) -> Set[str]:
    """Safely expand child/descendant values for hierarchical tree DocTypes."""
    expanded: Set[str] = {str(v).strip() for v in seed_values if v is not None and str(v).strip()}
    cfg = TREE_DOCTYPE_CONFIG.get(allow_dt)
    if not cfg or not expanded:
        return expanded

    try:
        from app import models
        model_name, name_attr, parent_attr = cfg
        tree_model = getattr(models, model_name, None)
        if not tree_model or not hasattr(tree_model, parent_attr) or not hasattr(tree_model, name_attr):
            return expanded

        rows = db.query(tree_model).all()
        children_by_parent: Dict[str, List[str]] = {}
        for r in rows:
            p_val = getattr(r, parent_attr, None)
            n_val = getattr(r, name_attr, None) or getattr(r, "name", None)
            id_val = getattr(r, "id", None)
            if p_val is not None:
                p_key = str(p_val).strip().lower()
                if n_val:
                    children_by_parent.setdefault(p_key, []).append(str(n_val).strip())
                if id_val is not None:
                    children_by_parent.setdefault(p_key, []).append(str(id_val).strip())

        queue = list(expanded)
        visited = {v.lower() for v in expanded}
        while queue:
            curr = queue.pop(0)
            for child in children_by_parent.get(curr.lower(), []):
                if child.lower() not in visited:
                    visited.add(child.lower())
                    expanded.add(child)
                    queue.append(child)
    except Exception as ex:
        logger.debug(f"Tree descendant expansion skipped for {allow_dt}: {ex}")

    return expanded


def get_applicable_user_permissions(
    db: Session,
    user_identifiers: List[str],
    target_doctype: str,
    canon_fn: Any,
) -> Dict[str, Set[str]]:
    """
    Returns `{ canonical_allow_doctype: { allowed_value_1, allowed_value_2, ... } }`
    for all UserPermission rules that apply to `target_doctype`.
    """
    from app.models import UserPermission

    clean_idents = [str(u).strip().lower() for u in user_identifiers if u and str(u).strip()]
    if not clean_idents:
        return {}

    try:
        rows = (
            db.query(UserPermission)
            .filter(func.lower(UserPermission.user).in_(clean_idents))
            .all()
        )
    except Exception as ex:
        logger.debug(f"UserPermission lookup skipped: {ex}")
        return {}

    if not rows:
        return {}

    canon_target = canon_fn(target_doctype) or target_doctype
    grouped: Dict[str, Dict[str, Any]] = {}

    for row in rows:
        allow_canon = canon_fn(row.allow) or row.allow
        applies = bool(row.apply_to_all_doctypes)
        if not applies and row.applicable_for:
            app_canon = canon_fn(row.applicable_for) or row.applicable_for
            applies = app_canon.lower() == canon_target.lower()
        if not applies:
            continue

        bucket = grouped.setdefault(allow_canon, {"exact": set(), "expand": set()})
        val = str(row.for_value).strip()
        if not val:
            continue
        if row.hide_descendants:
            bucket["exact"].add(val)
        else:
            bucket["expand"].add(val)

    result: Dict[str, Set[str]] = {}
    for allow_canon, data in grouped.items():
        allowed_vals = set(data["exact"])
        if data["expand"]:
            if allow_canon in TREE_DOCTYPE_CONFIG:
                allowed_vals.update(_expand_tree_descendants(db, allow_canon, list(data["expand"])))
            else:
                allowed_vals.update(data["expand"])
        if allowed_vals:
            result[allow_canon] = allowed_vals

    return result


def _get_candidate_column_names(allow_dt: str, target_dt: str) -> List[str]:
    """Return candidate attribute/column names corresponding to `allow_dt` on `target_dt`."""
    if allow_dt.lower() == target_dt.lower():
        return list(DIRECT_ID_COLUMNS.get(allow_dt, ["id", "name"]))

    candidates = list(ALLOW_LINK_COLUMNS.get(allow_dt, []))
    snake = _to_snake(allow_dt)
    for fallback in (snake, f"{snake}_id", f"{snake}_name"):
        if fallback not in candidates:
            candidates.append(fallback)
    return candidates


def _get_candidate_columns(model: Any, allow_dt: str, target_dt: str) -> List[Any]:
    """Return SQLAlchemy column objects on `model` that correspond to `allow_dt`."""
    if model is None:
        return []

    candidates = _get_candidate_column_names(allow_dt, target_dt)
    cols = []
    seen = set()
    for col_name in candidates:
        if col_name in seen:
            continue
        if hasattr(model, col_name):
            attr = getattr(model, col_name)
            if hasattr(attr, "type"):
                cols.append(attr)
                seen.add(col_name)
    return cols


def apply_user_permission_filters(
    query: Any,
    model: Any,
    db: Session,
    user_identifiers: List[str],
    doctype: str,
    canon_fn: Any,
) -> Any:
    """
    Applies ERPNext User Permission filters to a SQLAlchemy query.
    AND across different `allow` DocTypes, OR within values of the same `allow` DocType.
    Never crashes if a column type or schema differs.
    """
    if query is None or model is None:
        return query

    canon_target = canon_fn(doctype) or doctype
    if canon_target.lower() == "userpermission":
        return query

    applicable = get_applicable_user_permissions(db, user_identifiers, canon_target, canon_fn)
    if not applicable:
        return query

    for allow_dt, allowed_vals in applicable.items():
        cols = _get_candidate_columns(model, allow_dt, canon_target)
        if not cols:
            continue

        lower_vals = [v.lower() for v in allowed_vals]
        int_vals = []
        for v in allowed_vals:
            try:
                int_vals.append(int(v))
            except (ValueError, TypeError):
                pass

        col_conds = []
        for col in cols:
            if _is_int_column(col):
                if int_vals:
                    col_conds.append(col.in_(int_vals))
            else:
                col_conds.append(func.lower(cast(col, String)).in_(lower_vals))

        if col_conds:
            query = query.filter(or_(*col_conds))

    return query


def check_user_permission_on_record(
    db: Session,
    user_identifiers: List[str],
    doctype: str,
    record: Any,
    canon_fn: Any,
) -> Tuple[bool, Optional[str]]:
    """
    Validates whether `record` satisfies all applicable User Permissions for the user.
    Returns `(True, None)` if allowed, or `(False, reason)` if denied.
    """
    if record is None:
        return True, None

    canon_target = canon_fn(doctype) or doctype
    if canon_target.lower() == "userpermission":
        return True, None

    applicable = get_applicable_user_permissions(db, user_identifiers, canon_target, canon_fn)
    if not applicable:
        return True, None

    for allow_dt, allowed_vals in applicable.items():
        col_names = _get_candidate_column_names(allow_dt, canon_target)
        if not col_names:
            continue

        lower_vals = {v.lower() for v in allowed_vals}
        record_values = []
        for col_name in col_names:
            val = record.get(col_name) if isinstance(record, dict) else getattr(record, col_name, None)
            if val is not None and str(val).strip() != "":
                record_values.append(str(val).strip())

        if not record_values:
            continue

        if not any(rv.lower() in lower_vals for rv in record_values):
            return (
                False,
                f"Insufficient User Permission: you are not permitted to access {canon_target} for {allow_dt} '{record_values[0]}'.",
            )

    return True, None
