import logging
import uuid
from typing import List, Optional
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, and_

from app.database import get_db
from app.models import (
    ShippingRule,
    ShippingRuleCondition,
    ShippingRuleCountry,
    Company,
    Account,
    CostCenter,
    DBProject,
    CountryMaster,
)
from app.schemas import (
    ShippingRuleCreate,
    ShippingRuleUpdate,
    ShippingRuleResponse,
    ShippingRuleConditionCreate,
    ShippingRuleCountryCreate,
    ShippingRuleListResponse,
)
from app.auth import get_current_user
from app.permissions import check_doc_permission, is_admin_user, normalize_roles

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/shipping-rules", tags=["Shipping Rules"])


def _get_user_email(current_user) -> Optional[str]:
    if isinstance(current_user, dict):
        return current_user.get("email")
    return getattr(current_user, "email", None)


def _get_user_role(current_user) -> Optional[str]:
    if isinstance(current_user, dict):
        return current_user.get("role")
    return getattr(current_user, "role", None)


def _get_user_company_id(current_user) -> Optional[str]:
    if isinstance(current_user, dict):
        return current_user.get("company_id")
    return getattr(current_user, "company_id", None)


def _is_admin(role: Optional[str]) -> bool:
    if not role:
        return False
    return role.lower() in ["admin", "super_admin", "superadmin", "system admin", "administrator"]


def _validate_foreign_keys(
    company_id: str,
    shipping_account_id: str,
    cost_center_id: int,
    project_id: Optional[int],
    db: Session,
):
    """Validate that foreign keys point to existing records."""
    # 1. Company
    comp = db.query(Company).filter(Company.id == company_id).first()
    if not comp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Company with ID '{company_id}' not found.",
        )

    # 2. Shipping Account
    acct = db.query(Account).filter(Account.id == shipping_account_id).first()
    if not acct:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Shipping Account with ID '{shipping_account_id}' not found.",
        )
    if acct.company and acct.company != company_id and acct.company != comp.company_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Shipping Account '{shipping_account_id}' does not belong to company '{company_id}'.",
        )

    # 3. Cost Center
    cc = db.query(CostCenter).filter(CostCenter.id == cost_center_id).first()
    if not cc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cost Center with ID '{cost_center_id}' not found.",
        )

    # 4. Project (optional)
    if project_id is not None:
        proj = db.query(DBProject).filter(DBProject.id == project_id).first()
        if not proj:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Project with ID '{project_id}' not found.",
            )


def _validate_conditions(conditions_data: List[ShippingRuleConditionCreate]):
    """Validate condition ranges and ensure no overlaps."""
    if not conditions_data:
        return

    # Check each condition bounds
    for idx, c in enumerate(conditions_data):
        from_val = float(c.from_value or 0.0)
        to_val = float(c.to_value) if c.to_value is not None else None
        if to_val is not None and to_val < from_val:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Condition row {idx + 1}: To Value ({to_val}) must be greater than or equal to From Value ({from_val}).",
            )
        if float(c.shipping_amount or 0.0) < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Condition row {idx + 1}: Shipping Amount cannot be negative.",
            )

    # Sort conditions by from_value to check overlapping
    sorted_conds = sorted(conditions_data, key=lambda c: float(c.from_value or 0.0))
    for i in range(1, len(sorted_conds)):
        prev = sorted_conds[i - 1]
        curr = sorted_conds[i]

        prev_from = float(prev.from_value or 0.0)
        prev_to = float(prev.to_value) if prev.to_value is not None else None
        curr_from = float(curr.from_value or 0.0)
        curr_to = float(curr.to_value) if curr.to_value is not None else None

        if prev_to is None or curr_from < prev_to:
            prev_to_str = str(prev_to) if prev_to is not None else "unlimited"
            curr_to_str = str(curr_to) if curr_to is not None else "unlimited"
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Condition range [{curr_from}, {curr_to_str}] overlaps with condition range [{prev_from}, {prev_to_str}].",
            )


def _validate_and_resolve_countries(
    countries_data: List[ShippingRuleCountryCreate], db: Session
) -> List[dict]:
    """Validate that countries exist in CountryMaster and ensure no duplicates."""
    resolved = []
    seen_country_ids = set()

    for idx, c in enumerate(countries_data):
        country_id = c.country_id
        country_name = c.country_name.strip() if c.country_name else None

        country_rec = None
        if country_id is not None:
            country_rec = db.query(CountryMaster).filter(CountryMaster.id == country_id).first()
            if not country_rec:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Country with ID '{country_id}' not found.",
                )
            country_name = country_rec.country_name
        elif country_name:
            country_rec = (
                db.query(CountryMaster)
                .filter(CountryMaster.country_name.ilike(country_name))
                .first()
            )
            if not country_rec:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Country with name '{country_name}' not found.",
                )
            country_id = country_rec.id
            country_name = country_rec.country_name
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Country row {idx + 1} must specify either country_id or country_name.",
            )

        if country_id in seen_country_ids:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Duplicate country '{country_name}' (ID: {country_id}) in Valid for Countries.",
            )
        seen_country_ids.add(country_id)

        resolved.append({
            "id": c.id,
            "country_id": country_id,
            "country_name": country_name,
            "row_order": c.row_order if c.row_order is not None else (idx + 1),
        })

    return resolved


def _format_shipping_rule(rule: ShippingRule) -> ShippingRuleResponse:
    """Format a ShippingRule ORM model into ShippingRuleResponse with enriched names."""
    company_name = rule.company.company_name if rule.company else None
    shipping_account_name = rule.shipping_account.account_name if rule.shipping_account else None
    cost_center_name = (
        getattr(rule.cost_center, "costCenterName", None)
        or getattr(rule.cost_center, "cost_center_name", None)
        if rule.cost_center
        else None
    )
    project_name = rule.project.project_name if rule.project else None

    # Condition rows
    conditions_resp = [
        {
            "id": cond.id,
            "shipping_rule_id": cond.shipping_rule_id,
            "from_value": float(cond.from_value or 0.0),
            "to_value": float(cond.to_value) if cond.to_value is not None else None,
            "shipping_amount": float(cond.shipping_amount or 0.0),
            "row_order": cond.row_order,
            "created_at": cond.created_at,
            "updated_at": cond.updated_at,
        }
        for cond in rule.conditions
    ]

    # Country rows
    countries_resp = [
        {
            "id": cnt.id,
            "shipping_rule_id": cnt.shipping_rule_id,
            "country_id": cnt.country_id,
            "country_name": cnt.country_name or (cnt.country.country_name if cnt.country else None),
            "row_order": cnt.row_order,
            "created_at": cnt.created_at,
            "updated_at": cnt.updated_at,
        }
        for cnt in rule.countries
    ]

    return ShippingRuleResponse(
        id=rule.id,
        shipping_rule_label=rule.shipping_rule_label,
        shipping_rule_type=rule.shipping_rule_type,
        disabled=rule.disabled,
        company_id=rule.company_id,
        shipping_account_id=rule.shipping_account_id,
        cost_center_id=rule.cost_center_id,
        project_id=rule.project_id,
        calculate_based_on=rule.calculate_based_on,
        shipping_amount=float(rule.shipping_amount or 0.0),
        company_name=company_name,
        shipping_account_name=shipping_account_name,
        cost_center_name=cost_center_name,
        project_name=project_name,
        created_by=rule.created_by,
        created_at=rule.created_at,
        updated_at=rule.updated_at,
        conditions=conditions_resp,
        countries=countries_resp,
        valid_for_countries=countries_resp,
        shipping_rule_conditions=conditions_resp,
    )


# ──────────────────────────────────────────────────────────────
# 1. CREATE SHIPPING RULE
# ──────────────────────────────────────────────────────────────

@router.post("", response_model=ShippingRuleResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=ShippingRuleResponse, status_code=status.HTTP_201_CREATED)
def create_shipping_rule(
    data: ShippingRuleCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)
    user_email = _get_user_email(current_user)
    check_doc_permission(db, current_user, "ShippingRule", "create")

    # 1. Company scoping check
    user_company = _get_user_company_id(current_user)
    effective_roles = normalize_roles(getattr(current_user, "roles", None) if not isinstance(current_user, dict) else current_user.get("roles"), user_role)
    if user_company and not is_admin_user(effective_roles):
        if data.company_id != user_company:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"You do not have permission to create rules for company '{data.company_id}'.",
            )

    # 2. Validate foreign keys
    _validate_foreign_keys(
        company_id=data.company_id,
        shipping_account_id=data.shipping_account_id,
        cost_center_id=data.cost_center_id,
        project_id=data.project_id,
        db=db,
    )

    # 3. Check duplicate label for company
    existing_rule = (
        db.query(ShippingRule)
        .filter(
            ShippingRule.shipping_rule_label == data.shipping_rule_label.strip(),
            ShippingRule.company_id == data.company_id,
        )
        .first()
    )
    if existing_rule:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Shipping Rule with label '{data.shipping_rule_label}' already exists for this company.",
        )

    # 4. Validate conditions
    _validate_conditions(data.conditions or [])

    # 5. Validate & resolve countries
    resolved_countries = _validate_and_resolve_countries(data.countries or [], db)

    try:
        rule_id = str(uuid.uuid4())
        new_rule = ShippingRule(
            id=rule_id,
            shipping_rule_label=data.shipping_rule_label.strip(),
            shipping_rule_type=data.shipping_rule_type,
            disabled=data.disabled,
            company_id=data.company_id,
            shipping_account_id=data.shipping_account_id,
            cost_center_id=data.cost_center_id,
            project_id=data.project_id,
            calculate_based_on=data.calculate_based_on,
            shipping_amount=data.shipping_amount,
            created_by=user_email,
        )
        db.add(new_rule)
        db.flush()

        # Add condition rows
        for idx, cond in enumerate(data.conditions or []):
            db.add(
                ShippingRuleCondition(
                    id=cond.id or str(uuid.uuid4()),
                    shipping_rule_id=rule_id,
                    from_value=cond.from_value,
                    to_value=cond.to_value,
                    shipping_amount=cond.shipping_amount,
                    row_order=cond.row_order if cond.row_order is not None else (idx + 1),
                )
            )

        # Add country rows
        for idx, cnt in enumerate(resolved_countries):
            db.add(
                ShippingRuleCountry(
                    id=cnt["id"] or str(uuid.uuid4()),
                    shipping_rule_id=rule_id,
                    country_id=cnt["country_id"],
                    country_name=cnt["country_name"],
                    row_order=cnt["row_order"],
                )
            )

        db.commit()
        db.expire_all()

        # Reload with joined relationships
        saved_rule = (
            db.query(ShippingRule)
            .options(
                joinedload(ShippingRule.company),
                joinedload(ShippingRule.shipping_account),
                joinedload(ShippingRule.cost_center),
                joinedload(ShippingRule.project),
                joinedload(ShippingRule.conditions),
                joinedload(ShippingRule.countries),
            )
            .filter(ShippingRule.id == rule_id)
            .first()
        )
        return _format_shipping_rule(saved_rule)

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating Shipping Rule: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create Shipping Rule: {str(e)}",
        )


# ──────────────────────────────────────────────────────────────
# 2. LIST SHIPPING RULES
# ──────────────────────────────────────────────────────────────

@router.get("/lookup")
def lookup_shipping_rules(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    allowed = any(
        check_doc_permission(db, current_user, dt, act, raise_exception=False)
        for dt, act in (
            ("ShippingRule", "read"),
            ("Quotation", "read"),
            ("Quotation", "create"),
            ("SalesOrder", "read"),
            ("SalesOrder", "create"),
            ("PurchaseOrder", "read"),
            ("PurchaseOrder", "create"),
            ("PurchaseReceipt", "read"),
            ("PurchaseReceipt", "create"),
            ("PurchaseInvoice", "read"),
            ("PurchaseInvoice", "create"),
            ("DeliveryNote", "read"),
            ("DeliveryNote", "create"),
        )
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="You do not have permission to view ShippingRule lookup.")
    rules = db.query(ShippingRule).filter(ShippingRule.disabled == False).order_by(ShippingRule.shipping_rule_label.asc()).all()
    return [
        {
            "id": r.id,
            "shipping_rule_label": r.shipping_rule_label,
            "shipping_rule_type": r.shipping_rule_type,
            "calculate_based_on": r.calculate_based_on,
            "shipping_amount": r.shipping_amount,
            "company_id": r.company_id,
        }
        for r in rules
    ]


@router.get("", response_model=List[ShippingRuleResponse])
@router.get("/", response_model=List[ShippingRuleResponse])
def list_shipping_rules(
    search: Optional[str] = Query(None, description="Search by label, ID, or company"),
    shipping_rule_type: Optional[str] = Query(None, description="Filter by rule type (Selling, Buying)"),
    calculate_based_on: Optional[str] = Query(None, description="Filter by calculation method"),
    disabled: Optional[bool] = Query(None, description="Filter by disabled status"),
    company_id: Optional[str] = Query(None, description="Filter by company ID"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)
    check_doc_permission(db, current_user, "ShippingRule", "read")

    query = db.query(ShippingRule).options(
        joinedload(ShippingRule.company),
        joinedload(ShippingRule.shipping_account),
        joinedload(ShippingRule.cost_center),
        joinedload(ShippingRule.project),
        joinedload(ShippingRule.conditions),
        joinedload(ShippingRule.countries),
    )

    # Scoping by user company if not admin
    user_company = _get_user_company_id(current_user)
    if user_company and not _is_admin(user_role):
        query = query.filter(ShippingRule.company_id == user_company)
    elif company_id:
        query = query.filter(ShippingRule.company_id == company_id)

    # Filters
    if shipping_rule_type:
        query = query.filter(ShippingRule.shipping_rule_type.ilike(shipping_rule_type.strip()))
    if calculate_based_on:
        query = query.filter(ShippingRule.calculate_based_on.ilike(calculate_based_on.strip()))
    if disabled is not None:
        query = query.filter(ShippingRule.disabled == disabled)

    # Search
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                ShippingRule.id.ilike(term),
                ShippingRule.shipping_rule_label.ilike(term),
                ShippingRule.shipping_rule_type.ilike(term),
                ShippingRule.calculate_based_on.ilike(term),
                ShippingRule.company_id.ilike(term),
            )
        )

    rules = query.order_by(ShippingRule.created_at.desc()).offset(skip).limit(limit).all()

    # Deduplicate in case joinedload produced cartesian duplicates
    seen = set()
    result = []
    for r in rules:
        if r.id not in seen:
            seen.add(r.id)
            result.append(_format_shipping_rule(r))
    return result


# ──────────────────────────────────────────────────────────────
# 3. GET SINGLE SHIPPING RULE
# ──────────────────────────────────────────────────────────────

@router.get("/{shipping_rule_id}", response_model=ShippingRuleResponse)
def get_shipping_rule(
    shipping_rule_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)

    rule = (
        db.query(ShippingRule)
        .options(
            joinedload(ShippingRule.company),
            joinedload(ShippingRule.shipping_account),
            joinedload(ShippingRule.cost_center),
            joinedload(ShippingRule.project),
            joinedload(ShippingRule.conditions),
            joinedload(ShippingRule.countries),
        )
        .filter(ShippingRule.id == shipping_rule_id)
        .first()
    )

    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Shipping Rule '{shipping_rule_id}' not found.",
        )
    check_doc_permission(db, current_user, "ShippingRule", "read", record=rule)

    # Company scoping
    user_company = _get_user_company_id(current_user)
    if user_company and not _is_admin(user_role):
        if rule.company_id != user_company:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to view this Shipping Rule.",
            )

    return _format_shipping_rule(rule)


# ──────────────────────────────────────────────────────────────
# 4. UPDATE SHIPPING RULE
# ──────────────────────────────────────────────────────────────

def _apply_shipping_rule_update(
    shipping_rule_id: str,
    data: ShippingRuleUpdate,
    db: Session,
    current_user,
) -> ShippingRuleResponse:
    user_role = _get_user_role(current_user)

    rule = (
        db.query(ShippingRule)
        .options(
            joinedload(ShippingRule.conditions),
            joinedload(ShippingRule.countries),
        )
        .filter(ShippingRule.id == shipping_rule_id)
        .first()
    )

    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Shipping Rule '{shipping_rule_id}' not found.",
        )
    check_doc_permission(db, current_user, "ShippingRule", "write", record=rule)

    # Scoping
    user_company = _get_user_company_id(current_user)
    if user_company and not _is_admin(user_role):
        if rule.company_id != user_company:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to modify this Shipping Rule.",
            )

    # Determine effective company_id, account, cost_center, project for foreign key validation
    effective_company_id = data.company_id if data.company_id is not None else rule.company_id
    effective_account_id = data.shipping_account_id if data.shipping_account_id is not None else rule.shipping_account_id
    effective_cost_center_id = data.cost_center_id if data.cost_center_id is not None else rule.cost_center_id
    effective_project_id = data.project_id if data.project_id is not None else rule.project_id

    _validate_foreign_keys(
        company_id=effective_company_id,
        shipping_account_id=effective_account_id,
        cost_center_id=effective_cost_center_id,
        project_id=effective_project_id,
        db=db,
    )

    # Check duplicate label if changed
    effective_label = data.shipping_rule_label.strip() if data.shipping_rule_label else rule.shipping_rule_label
    if effective_label != rule.shipping_rule_label or effective_company_id != rule.company_id:
        existing = (
            db.query(ShippingRule)
            .filter(
                ShippingRule.shipping_rule_label == effective_label,
                ShippingRule.company_id == effective_company_id,
                ShippingRule.id != shipping_rule_id,
            )
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Shipping Rule with label '{effective_label}' already exists for company '{effective_company_id}'.",
            )

    try:
        # Update parent fields
        if data.shipping_rule_label is not None:
            rule.shipping_rule_label = data.shipping_rule_label.strip()
        if data.shipping_rule_type is not None:
            rule.shipping_rule_type = data.shipping_rule_type
        if data.disabled is not None:
            rule.disabled = data.disabled
        if data.company_id is not None:
            rule.company_id = data.company_id
        if data.shipping_account_id is not None:
            rule.shipping_account_id = data.shipping_account_id
        if data.cost_center_id is not None:
            rule.cost_center_id = data.cost_center_id
        if data.project_id is not None:
            rule.project_id = data.project_id
        if data.calculate_based_on is not None:
            rule.calculate_based_on = data.calculate_based_on
        if data.shipping_amount is not None:
            rule.shipping_amount = data.shipping_amount

        # Update conditions (stable child IDs: update matching, insert new, delete removed)
        if data.conditions is not None:
            _validate_conditions(data.conditions)
            existing_conds = {c.id: c for c in rule.conditions}
            incoming_cond_ids = set()

            for idx, c_in in enumerate(data.conditions):
                row_order = c_in.row_order if c_in.row_order is not None else (idx + 1)
                if c_in.id and c_in.id in existing_conds:
                    # Update existing row
                    cond_obj = existing_conds[c_in.id]
                    cond_obj.from_value = c_in.from_value
                    cond_obj.to_value = c_in.to_value
                    cond_obj.shipping_amount = c_in.shipping_amount
                    cond_obj.row_order = row_order
                    incoming_cond_ids.add(c_in.id)
                else:
                    # Add new row
                    new_cond = ShippingRuleCondition(
                        id=c_in.id or str(uuid.uuid4()),
                        shipping_rule_id=rule.id,
                        from_value=c_in.from_value,
                        to_value=c_in.to_value,
                        shipping_amount=c_in.shipping_amount,
                        row_order=row_order,
                    )
                    db.add(new_cond)
                    incoming_cond_ids.add(new_cond.id)

            # Delete removed condition rows
            for cid, c_obj in existing_conds.items():
                if cid not in incoming_cond_ids:
                    db.delete(c_obj)

        # Update countries (stable child IDs: update matching, insert new, delete removed)
        if data.countries is not None:
            resolved_countries = _validate_and_resolve_countries(data.countries, db)
            existing_countries = {c.id: c for c in rule.countries}
            incoming_country_ids = set()

            for idx, c_res in enumerate(resolved_countries):
                cid = c_res.get("id")
                row_order = c_res.get("row_order") or (idx + 1)
                if cid and cid in existing_countries:
                    # Update existing row
                    cnt_obj = existing_countries[cid]
                    cnt_obj.country_id = c_res["country_id"]
                    cnt_obj.country_name = c_res["country_name"]
                    cnt_obj.row_order = row_order
                    incoming_country_ids.add(cid)
                else:
                    # Add new row
                    new_country = ShippingRuleCountry(
                        id=cid or str(uuid.uuid4()),
                        shipping_rule_id=rule.id,
                        country_id=c_res["country_id"],
                        country_name=c_res["country_name"],
                        row_order=row_order,
                    )
                    db.add(new_country)
                    incoming_country_ids.add(new_country.id)

            # Delete removed country rows
            for cid, c_obj in existing_countries.items():
                if cid not in incoming_country_ids:
                    db.delete(c_obj)

        db.commit()
        db.expire_all()

        # Reload with joined relationships
        refreshed = (
            db.query(ShippingRule)
            .options(
                joinedload(ShippingRule.company),
                joinedload(ShippingRule.shipping_account),
                joinedload(ShippingRule.cost_center),
                joinedload(ShippingRule.project),
                joinedload(ShippingRule.conditions),
                joinedload(ShippingRule.countries),
            )
            .filter(ShippingRule.id == shipping_rule_id)
            .first()
        )
        return _format_shipping_rule(refreshed)

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error updating Shipping Rule '{shipping_rule_id}': {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to update Shipping Rule: {str(e)}",
        )


@router.put("/{shipping_rule_id}", response_model=ShippingRuleResponse)
def update_shipping_rule(
    shipping_rule_id: str,
    data: ShippingRuleUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return _apply_shipping_rule_update(shipping_rule_id, data, db, current_user)


@router.patch("/{shipping_rule_id}", response_model=ShippingRuleResponse)
def patch_shipping_rule(
    shipping_rule_id: str,
    data: ShippingRuleUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return _apply_shipping_rule_update(shipping_rule_id, data, db, current_user)


# ──────────────────────────────────────────────────────────────
# 5. DELETE SHIPPING RULE
# ──────────────────────────────────────────────────────────────

@router.delete("/{shipping_rule_id}")
def delete_shipping_rule(
    shipping_rule_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_role = _get_user_role(current_user)

    rule = db.query(ShippingRule).filter(ShippingRule.id == shipping_rule_id).first()
    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Shipping Rule '{shipping_rule_id}' not found.",
        )
    check_doc_permission(db, current_user, "ShippingRule", "delete", record=rule)

    # Scoping
    user_company = _get_user_company_id(current_user)
    if user_company and not _is_admin(user_role):
        if rule.company_id != user_company:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to delete this Shipping Rule.",
            )

    try:
        # Delete parent (SQLAlchemy cascade and ondelete="CASCADE" deletes child conditions and countries)
        db.delete(rule)
        db.commit()
        return {
            "status": "success",
            "message": f"Shipping Rule '{shipping_rule_id}' deleted successfully.",
        }
    except Exception as e:
        db.rollback()
        logger.error(f"Error deleting Shipping Rule '{shipping_rule_id}': {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to delete Shipping Rule: {str(e)}",
        )
