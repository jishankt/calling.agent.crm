# app/api/print_format_router.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import inspect as sa_inspect
from pydantic import BaseModel, field_validator
from typing import Optional, Any, Dict, List, Union
import re

from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission
import app.models as models

ALLOWED_PAGE_SIZES = {"A4", "A3", "A5", "Letter", "Legal"}
ALLOWED_ORIENTATIONS = {"portrait", "landscape"}
ALLOWED_CATEGORIES = {"Modern", "Classic", "Minimal", "Corporate", "Custom", "Standard"}


class PrintFormatCreate(BaseModel):
    format_name: str
    doc_type: str
    is_enabled: bool = True
    is_default: bool = False

    # Layout & Code
    design_json: Optional[Union[Dict[str, Any], List[Any]]] = None
    custom_html: Optional[str] = None
    custom_css: Optional[str] = None

    # Header & Footer
    header_html: Optional[str] = None
    footer_html: Optional[str] = None
    letter_head_id: Optional[int] = None

    # Page Settings
    page_size: Optional[str] = "A4"
    orientation: Optional[str] = "portrait"
    margin_top: Optional[float] = 10.0
    margin_bottom: Optional[float] = 10.0
    margin_left: Optional[float] = 10.0
    margin_right: Optional[float] = 10.0

    # Typography
    google_font: Optional[str] = None
    font_family: Optional[str] = "Inter, sans-serif"
    font_size: Optional[int] = 12

    # Display Settings
    show_page_number: Optional[bool] = True
    show_section_headings: Optional[bool] = True
    align_labels_right: Optional[bool] = False
    show_line_breaks_after_sections: Optional[bool] = False

    # Template Information
    template_category: Optional[str] = "Custom"
    description: Optional[str] = None
    preview_image: Optional[str] = None

    @field_validator("page_size")
    @classmethod
    def validate_page_size(cls, v):
        if v is None:
            return "A4"
        if v not in ALLOWED_PAGE_SIZES:
            raise ValueError(f"page_size must be one of {sorted(ALLOWED_PAGE_SIZES)}")
        return v

    @field_validator("orientation")
    @classmethod
    def validate_orientation(cls, v):
        if v is None:
            return "portrait"
        low = v.lower()
        if low not in ALLOWED_ORIENTATIONS:
            raise ValueError(f"orientation must be one of {sorted(ALLOWED_ORIENTATIONS)}")
        return low

    @field_validator("margin_top", "margin_bottom", "margin_left", "margin_right")
    @classmethod
    def validate_margin(cls, v):
        if v is None:
            return 10.0
        if v < 0 or v > 100:
            raise ValueError("margin values must be between 0 and 100 mm")
        return v

    @field_validator("font_size")
    @classmethod
    def validate_font_size(cls, v):
        if v is None:
            return 12
        if v < 6 or v > 72:
            raise ValueError("font_size must be between 6 and 72")
        return v

    @field_validator("template_category")
    @classmethod
    def validate_template_category(cls, v):
        if v is None:
            return "Custom"
        if v not in ALLOWED_CATEGORIES:
            raise ValueError(f"template_category must be one of {sorted(ALLOWED_CATEGORIES)}")
        return v


router = APIRouter(prefix="/api/print-format", tags=["Universal Print Format Core"])


def _normalize_dt(name: str) -> str:
    return re.sub(r"[\s_\-]+", "", (name or "").strip().lower())


def _resolve_model_class(doc_type: str):
    """Resolve a DocType string (e.g. 'Sales Order', 'Purchase Invoice') to its SQLAlchemy model."""
    target = _normalize_dt(doc_type)
    if not target:
        return None

    for attr_name, obj in models.__dict__.items():
        if isinstance(obj, type) and issubclass(obj, models.Base) and obj is not models.Base:
            candidates = {attr_name.lower()}
            if attr_name.endswith("DB"):
                candidates.add(attr_name[:-2].lower())
            if target in candidates:
                return obj
    return None


def _row_to_dict(obj: Any) -> Dict[str, Any]:
    if obj is None:
        return {}
    mapper = sa_inspect(obj.__class__)
    data = {col.key: getattr(obj, col.key, None) for col in mapper.column_attrs}
    cf = data.get("custom_fields")
    if isinstance(cf, dict):
        for k, v in cf.items():
            data.setdefault(k, v)
    return data


def _serialize_record(record: Any, model_class: Any, db: Session, current_user: dict) -> Dict[str, Any]:
    data_map = _row_to_dict(record)

    # Serialize child-table / linked relationships
    mapper = sa_inspect(model_class)
    for rel in mapper.relationships:
        if rel.key in ("items", "taxes", "payment_schedules", "addresses", "contacts", "sales_team", "advances"):
            try:
                val = getattr(record, rel.key, None)
                if isinstance(val, list):
                    data_map[rel.key] = [_row_to_dict(item) for item in val]
                elif val is not None:
                    data_map[rel.key] = _row_to_dict(val)
            except Exception:
                pass

    # Resolve linked Customer / Lead / Supplier UUIDs to human-readable names for print templates
    cust_val = data_map.get("customer")
    cust_obj = None
    if cust_val and model_class is not models.Customer:
        if data_map.get("quotation_to") != "Lead":
            cust_obj = db.query(models.Customer).filter(models.Customer.id == str(cust_val)).first()
        if cust_obj and cust_obj.customer_name:
            data_map.setdefault("customer_id", cust_val)
            data_map.setdefault("customer_name", cust_obj.customer_name)
            data_map["customer"] = cust_obj.customer_name
        else:
            # Quotation (and similar docs) can store a Lead ID in `customer` when quotation_to == 'Lead'
            lead_obj = db.query(models.Lead).filter(models.Lead.id == str(cust_val)).first()
            if lead_obj:
                lead_display = lead_obj.full_name or " ".join(
                    p for p in (lead_obj.first_name, lead_obj.middle_name, lead_obj.last_name) if p
                ) or lead_obj.organization_name
                if lead_display:
                    data_map.setdefault("customer_id", cust_val)
                    data_map.setdefault("customer_name", lead_display)
                    data_map.setdefault("lead_name", lead_display)
                    data_map["customer"] = lead_display
                if not data_map.get("customer_address"):
                    lead_parts = [getattr(lead_obj, f, None) for f in ("address_line_1", "address_line_2", "city", "state", "country")]
                    lead_addr = ", ".join(str(p).strip() for p in lead_parts if p and str(p).strip())
                    if lead_addr:
                        data_map["customer_address"] = lead_addr
                        data_map.setdefault("address", lead_addr)
    elif model_class is models.Customer:
        cust_obj = record

    lead_name_val = data_map.get("lead_name")
    if lead_name_val and model_class is not models.Lead:
        lead_obj2 = db.query(models.Lead).filter(models.Lead.id == str(lead_name_val)).first()
        if lead_obj2:
            lead_display2 = lead_obj2.full_name or " ".join(
                p for p in (lead_obj2.first_name, lead_obj2.middle_name, lead_obj2.last_name) if p
            ) or lead_obj2.organization_name
            if lead_display2:
                data_map["lead_name"] = lead_display2

    if cust_obj and not data_map.get("customer_address"):
        addr_obj = (
            db.query(models.CustomerAddress)
            .filter(models.CustomerAddress.customer_id == str(cust_obj.id))
            .order_by(models.CustomerAddress.is_primary_address.desc(), models.CustomerAddress.is_billing_address.desc())
            .first()
        )
        if addr_obj:
            parts = [addr_obj.building_name, addr_obj.street, addr_obj.area, addr_obj.city, addr_obj.state, addr_obj.postal_code, addr_obj.country]
            formatted_addr = ", ".join(str(p).strip() for p in parts if p and str(p).strip())
            if formatted_addr:
                data_map["customer_address"] = formatted_addr
                data_map.setdefault("address", formatted_addr)

    supp_val = data_map.get("supplier")
    if supp_val and model_class is not models.Supplier and str(supp_val).isdigit():
        supp_obj = db.query(models.Supplier).filter(models.Supplier.id == int(supp_val)).first()
        if supp_obj and supp_obj.supplier_name:
            data_map.setdefault("supplier_id", supp_val)
            data_map.setdefault("supplier_name", supp_obj.supplier_name)
            data_map["supplier"] = supp_obj.supplier_name

    # Resolve User IDs or emails -> display name
    for user_field in ("assigned_to", "owner", "lead_owner", "quotation_owner", "opportunity_owner", "account_manager", "assigned_buyer", "created_by", "updated_by"):
        u_val = data_map.get(user_field)
        if u_val:
            u_obj = None
            if str(u_val).isdigit():
                u_obj = db.query(models.User).filter(models.User.id == int(u_val)).first()
            elif "@" in str(u_val):
                u_obj = db.query(models.User).filter(models.User.email == str(u_val)).first()
            if u_obj:
                full_name = " ".join(p for p in (u_obj.first_name, u_obj.middle_name, u_obj.last_name) if p)
                if full_name:
                    data_map[user_field] = full_name

    # Resolve Warehouse IDs -> warehouse_name
    for wh_field in ("set_target_warehouse", "set_source_warehouse", "rejected_warehouse", "warehouse", "default_warehouse", "default_in_transit_warehouse", "parent_warehouse"):
        wh_val = data_map.get(wh_field)
        if wh_val and model_class is not models.Warehouse:
            wh_obj = db.query(models.Warehouse).filter(models.Warehouse.id == str(wh_val)).first()
            if wh_obj and wh_obj.warehouse_name:
                data_map[wh_field] = wh_obj.warehouse_name

    # Resolve Account IDs -> account_name
    for acc_field in ("account_paid_from", "account_paid_to", "account", "redemption_account", "default_payable_account"):
        acc_val = data_map.get(acc_field)
        if acc_val and model_class is not models.Account:
            acc_obj = db.query(models.Account).filter(models.Account.id == str(acc_val)).first()
            if acc_obj and acc_obj.account_name:
                data_map[acc_field] = acc_obj.account_name

    # Resolve Territory / Customer Group IDs
    terr_val = data_map.get("territory")
    if terr_val and model_class is not models.Territory and str(terr_val).isdigit():
        terr_obj = db.query(models.Territory).filter(models.Territory.id == int(terr_val)).first()
        if terr_obj and terr_obj.territory_name:
            data_map["territory"] = terr_obj.territory_name

    cg_val = data_map.get("customer_group") or data_map.get("customer_group_id")
    if cg_val and model_class is not models.CustomerGroup and str(cg_val).isdigit():
        cg_obj = db.query(models.CustomerGroup).filter(models.CustomerGroup.id == int(cg_val)).first()
        if cg_obj and cg_obj.group_name:
            data_map["customer_group"] = cg_obj.group_name

    # Resolve linked Sales Order / Purchase Order IDs -> series
    so_val = data_map.get("sales_order")
    if so_val and str(so_val).isdigit():
        so_obj = db.query(models.SalesOrder).filter(models.SalesOrder.id == int(so_val)).first()
        if so_obj and so_obj.series:
            data_map["sales_order"] = so_obj.series

    po_val = data_map.get("purchase_order")
    if po_val and str(po_val).isdigit():
        po_obj = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == int(po_val)).first()
        if po_obj and po_obj.series:
            data_map["purchase_order"] = po_obj.series

    # Normalize common date & total/tax aliases across doctypes
    resolved_date = data_map.get("date") or data_map.get("current_date") or data_map.get("posting_date") or data_map.get("opportunity_date") or data_map.get("transaction_date")
    if resolved_date is not None:
        data_map.setdefault("date", resolved_date)
        data_map.setdefault("transaction_date", resolved_date)

    if data_map.get("total_taxes") is None and data_map.get("total_taxes_and_charges") is not None:
        data_map["total_taxes"] = data_map["total_taxes_and_charges"]
    if data_map.get("net_total") is None:
        for alt in ("subtotal", "total", "base_amount"):
            if data_map.get(alt) is not None:
                data_map["net_total"] = data_map[alt]
                break
    if data_map.get("total") is None:
        for alt in ("net_total", "grand_total", "base_amount"):
            if data_map.get(alt) is not None:
                data_map["total"] = data_map[alt]
                break
    if data_map.get("grand_total") is None:
        for alt in ("rounded_total", "total", "paid_amount", "received_amount"):
            if data_map.get(alt) is not None:
                data_map["grand_total"] = data_map[alt]
                break

    # Attach Company context for headers/footers/logos
    company_name = data_map.get("company") or current_user.get("company_name")
    company_obj = None
    if company_name:
        company_obj = db.query(models.Company).filter(models.Company.company_name == company_name).first()
    if not company_obj:
        company_obj = db.query(models.Company).first()
    if company_obj:
        data_map["company_info"] = _row_to_dict(company_obj)

    return data_map


@router.post("/setup-create")
def create_print_format(
    payload: PrintFormatCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Print Format", "create")

    existing = db.query(models.PrintFormat).filter(models.PrintFormat.format_name == payload.format_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Print format with this name already exists")

    if payload.is_default:
        db.query(models.PrintFormat).filter(
            models.PrintFormat.doc_type == payload.doc_type,
            models.PrintFormat.is_default == True,
        ).update({"is_default": False})

    new_format = models.PrintFormat(**payload.model_dump())
    db.add(new_format)
    db.commit()
    db.refresh(new_format)
    return new_format


@router.get("/details/{format_id}")
def get_print_format_details(
    format_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Print Format", "read")
    template = db.query(models.PrintFormat).filter(models.PrintFormat.id == format_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Print format not found")
    return template


@router.put("/update/{format_id}")
def update_print_format(
    format_id: int,
    payload: PrintFormatCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Print Format", "write")
    template = db.query(models.PrintFormat).filter(models.PrintFormat.id == format_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Print format not found")

    existing = db.query(models.PrintFormat).filter(
        models.PrintFormat.format_name == payload.format_name,
        models.PrintFormat.id != format_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Print format with this name already exists")

    if payload.is_default:
        db.query(models.PrintFormat).filter(
            models.PrintFormat.doc_type == payload.doc_type,
            models.PrintFormat.id != format_id,
            models.PrintFormat.is_default == True,
        ).update({"is_default": False})

    for key, value in payload.model_dump().items():
        setattr(template, key, value)
    db.commit()
    db.refresh(template)
    return template


@router.delete("/delete/{format_id}")
def delete_print_format(
    format_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Print Format", "delete")
    template = db.query(models.PrintFormat).filter(models.PrintFormat.id == format_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Print format not found")
    db.delete(template)
    db.commit()
    return {"message": "Print format deleted successfully"}


@router.get("/list")
def list_all_print_formats(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Returns all print formats across all system modules."""
    check_doc_permission(db, current_user, "Print Format", "read")
    return db.query(models.PrintFormat).order_by(models.PrintFormat.id.desc()).all()


@router.get("/layouts/{doctype}")
def list_available_formats_for_doctype(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Returns all enabled printing formats linked to a specific DocType, default first."""
    check_doc_permission(db, current_user, "Print Format", "read")
    return db.query(models.PrintFormat).filter(
        models.PrintFormat.doc_type == doctype,
        models.PrintFormat.is_enabled == True,
    ).order_by(models.PrintFormat.is_default.desc(), models.PrintFormat.id.asc()).all()


def _inline_local_upload_images(html: str) -> str:
    if not html:
        return html
    import os, re, base64, mimetypes

    def _repl(match):
        quote = match.group(1)
        rel_path = match.group(2)
        disk_rel = rel_path[len("/api/"):] if rel_path.startswith("/api/") else rel_path.lstrip("/")
        if not os.path.exists(disk_rel):
            return match.group(0)
        mime, _ = mimetypes.guess_type(disk_rel)
        if not mime:
            mime = "image/png"
        try:
            with open(disk_rel, "rb") as f:
                b64 = base64.b64encode(f.read()).decode("ascii")
            return f'src={quote}data:{mime};base64,{b64}{quote}'
        except OSError:
            return match.group(0)

    return re.sub(r'src=(["\'])((?:/api)?/uploads/[^"\']+)\1', _repl, html)


class _JinjaDoc(dict):
    def __getattribute__(self, name):
        if not name.startswith("_") and dict.__contains__(self, name):
            val = dict.__getitem__(self, name)
            if isinstance(val, dict):
                return _JinjaDoc(val)
            if isinstance(val, list):
                return [_JinjaDoc(x) if isinstance(x, dict) else x for x in val]
            return val
        return super().__getattribute__(name)


@router.get("/render/{format_id}/{record_id}")
def render_custom_print_format(
    format_id: int,
    record_id: str,
    letter_head_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    Fetches the targeted data record (with child tables, custom fields, and company info)
    and merges its properties into the custom HTML/Jinja2 template layout.
    """
    template = db.query(models.PrintFormat).filter(models.PrintFormat.id == format_id).first()
    if not template or not template.is_enabled:
        raise HTTPException(status_code=404, detail="Print format configuration record not found or disabled.")

    model_class = _resolve_model_class(template.doc_type)
    if not model_class:
        raise HTTPException(status_code=404, detail=f"Target business module '{template.doc_type}' not found.")

    pk_col = sa_inspect(model_class).primary_key[0]
    lookup_id: Any = record_id
    if pk_col.type.python_type is int:
        try:
            lookup_id = int(record_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid record ID format.")

    record = db.query(model_class).filter(pk_col == lookup_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Target record entry not found.")

    check_doc_permission(db, current_user, template.doc_type, "read", record=record)

    data_map = _serialize_record(record, model_class, db, current_user)

    compiled_html = template.custom_html
    if not compiled_html:
        fields_str = "".join(
            f"<p><b>{k.upper()}:</b> {v}</p>"
            for k, v in data_map.items()
            if not isinstance(v, (list, dict))
        )
        compiled_html = f"<div><h1>{template.doc_type} Summary</h1>{fields_str}</div>"
    else:
        try:
            from jinja2 import Template
            jinja_template = Template(compiled_html)
            compiled_html = jinja_template.render(doc=_JinjaDoc(data_map), **data_map)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Template formatting error: {str(e)}")

    # Resolve applicable Letter Head (explicit param > format.letter_head_id > tenant default)
    active_lh = None
    if letter_head_id == "none":
        active_lh = None
    elif letter_head_id:
        try:
            lh_int = int(letter_head_id)
            active_lh = db.query(models.LetterHead).filter(
                models.LetterHead.id == lh_int,
                models.LetterHead.is_disabled == False,
            ).first()
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid letter_head_id")
    elif template.letter_head_id:
        active_lh = db.query(models.LetterHead).filter(
            models.LetterHead.id == template.letter_head_id,
            models.LetterHead.is_disabled == False,
        ).first()
    else:
        active_lh = db.query(models.LetterHead).filter(
            models.LetterHead.is_default == True,
            models.LetterHead.is_disabled == False,
        ).first()

    if active_lh:
        from app.api.letter_head_router import _compile_section_html
        lh_hdr = _compile_section_html(
            active_lh.header_type, active_lh.header_image, active_lh.header_html,
            active_lh.image_height, active_lh.image_width, active_lh.image_alignment,
        )
        lh_ftr = _compile_section_html(
            active_lh.footer_type, active_lh.footer_image, active_lh.footer_html,
            active_lh.footer_height, active_lh.footer_width, active_lh.footer_alignment,
        )
        hdr_block = f'<div class="lh-header" style="margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;">{lh_hdr}</div>' if lh_hdr else ""
        ftr_block = f'<div class="lh-footer" style="margin-top:18px;padding-top:10px;border-top:1px solid #e2e8f0;">{lh_ftr}</div>' if lh_ftr else ""
        compiled_html = f"{hdr_block}{compiled_html}{ftr_block}"

    if template.custom_css:
        compiled_html = f"<style>{template.custom_css}</style>{compiled_html}"

    return {"id": record_id, "html": compiled_html, "letter_head_id": active_lh.id if active_lh else None}


# ==============================================================================
# PHASE 3: DYNAMIC DOCUMENT FIELD DISCOVERY
# ==============================================================================

SENSITIVE_FIELD_KEYWORDS = {
    "password", "hashed_password", "secret", "token",
    "google_refresh_token", "google_access_token", "api_key",
}
ALLOWED_CHILD_RELATIONSHIPS = (
    "items", "taxes", "payment_schedules", "addresses", "contacts", "sales_team", "advances"
)
CALCULATED_FIELD_NAMES = {
    "total_qty", "net_total", "total_taxes", "grand_total", "in_words",
    "base_amount", "total", "total_amount", "outstanding_amount", "paid_amount",
    "deal_value", "total_advance",
}


def _is_sensitive_field(name: str) -> bool:
    low = (name or "").lower()
    return any(kw in low for kw in SENSITIVE_FIELD_KEYWORDS)


def _format_label(name: str) -> str:
    return " ".join(w.capitalize() for w in (name or "").split("_") if w)


def _col_type_to_str(col_type: Any) -> str:
    t = str(col_type).upper()
    if "INT" in t:
        return "Int"
    if "FLOAT" in t or "NUMERIC" in t or "DECIMAL" in t:
        return "Currency/Float"
    if "BOOL" in t:
        return "Check"
    if "DATETIME" in t or "TIMESTAMP" in t:
        return "Datetime"
    if "DATE" in t:
        return "Date"
    if "JSON" in t:
        return "JSON"
    if "TEXT" in t:
        return "Text"
    return "Data"


def _discover_fields_for_doctype(doctype: str, db: Session) -> Dict[str, Any]:
    model_class = _resolve_model_class(doctype)
    if not model_class:
        raise HTTPException(status_code=404, detail=f"DocType '{doctype}' not found.")

    mapper = sa_inspect(model_class)
    standard_fields: List[Dict[str, Any]] = []
    calculated_fields: List[Dict[str, Any]] = []
    custom_fields_list: List[Dict[str, Any]] = []
    linked_fields: List[Dict[str, Any]] = []
    child_tables: List[Dict[str, Any]] = []

    # 1. Standard & Calculated fields from SQLAlchemy columns
    for col in mapper.columns:
        if _is_sensitive_field(col.name) or col.name == "custom_fields":
            continue
        is_calc = col.name in CALCULATED_FIELD_NAMES
        entry = {
            "label": _format_label(col.name),
            "fieldname": col.name,
            "fieldtype": _col_type_to_str(col.type),
            "category": "Calculated" if is_calc else "Standard",
            "token": f"{{{{ doc.{col.name} }}}}",
            "description": f"{'Calculated' if is_calc else 'Standard'} field on {doctype}",
            "is_custom": False,
            "is_child_table": False,
            "relationship_name": None,
            "is_printable": True,
            "is_table_usable": False,
        }
        if is_calc:
            calculated_fields.append(entry)
        else:
            standard_fields.append(entry)

    # 2. Custom fields from CustomField table
    try:
        cf_rows = db.query(models.CustomField).filter(models.CustomField.dt == doctype).all()
        for cf in cf_rows:
            if _is_sensitive_field(cf.fieldname):
                continue
            custom_fields_list.append({
                "label": cf.label or _format_label(cf.fieldname),
                "fieldname": cf.fieldname,
                "fieldtype": cf.fieldtype or "Data",
                "category": "Custom",
                "token": f"{{{{ doc.{cf.fieldname} }}}}",
                "description": f"Custom field on {doctype}",
                "is_custom": True,
                "is_child_table": False,
                "relationship_name": None,
                "is_printable": True,
                "is_table_usable": False,
            })
    except Exception:
        pass

    # 3. Safe Linked Document Fields (Company Info)
    company_cols = ["company_name", "abbr", "default_currency", "country", "tax_id", "company_website"]
    for c_col in company_cols:
        linked_fields.append({
            "label": f"Company {_format_label(c_col)}",
            "fieldname": f"company_info.{c_col}",
            "fieldtype": "Data",
            "category": "Company",
            "token": f"{{{{ doc.company_info.{c_col} }}}}",
            "description": f"Linked Company {c_col}",
            "is_custom": False,
            "is_child_table": False,
            "relationship_name": "company_info",
            "is_printable": True,
            "is_table_usable": False,
        })

    # 4. Child Table Relationships (allowlisted)
    for rel in mapper.relationships:
        if rel.key not in ALLOWED_CHILD_RELATIONSHIPS:
            continue
        child_model = rel.mapper.class_
        child_cols = []
        for c_col in sa_inspect(child_model).columns:
            if _is_sensitive_field(c_col.name) or c_col.name in ("id", "custom_fields"):
                continue
            child_cols.append({
                "label": _format_label(c_col.name),
                "fieldname": c_col.name,
                "fieldtype": _col_type_to_str(c_col.type),
                "category": "Child Table Column",
                "token": f"{{{{ row.{c_col.name} }}}}",
                "description": f"Column on {rel.key}",
                "is_custom": False,
                "is_child_table": True,
                "relationship_name": rel.key,
                "is_printable": True,
                "is_table_usable": True,
            })
        child_tables.append({
            "label": _format_label(rel.key),
            "fieldname": rel.key,
            "fieldtype": "Table",
            "category": "Child Table",
            "token": f"{{{{ doc.{rel.key} }}}}",
            "description": f"Child table '{rel.key}' on {doctype}",
            "is_custom": False,
            "is_child_table": True,
            "relationship_name": rel.key,
            "is_printable": True,
            "is_table_usable": True,
            "columns": child_cols,
        })

    return {
        "doctype": doctype,
        "standard_fields": standard_fields,
        "custom_fields": custom_fields_list,
        "calculated_fields": calculated_fields,
        "linked_fields": linked_fields,
        "child_tables": child_tables,
    }


@router.get("/available-doctypes")
def get_available_print_doctypes(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Reuses doctype_schema.get_all_doctypes and attaches template counts per DocType."""
    from app.api.doctype_schema import get_all_doctypes
    from app.services.print_templates import get_template_counts_by_doctype
    res = get_all_doctypes(fetch_type="static", db=db, current_user=current_user)
    counts = get_template_counts_by_doctype()
    # Filter out obvious child-table DocTypes from standalone selection
    child_suffixes = ("Item", "Tax", "Taxes", "Payment Schedule", "Detail", "Row", "Stop", "Condition", "Country", "Scrap Item", "Operation")
    filtered = [dt for dt in res.get("doctypes", []) if not dt.endswith(child_suffixes)]
    return {"doctypes": filtered, "aliases": res.get("aliases", {}), "template_counts": counts}


@router.get("/fields/{doctype}")
def get_print_format_fields(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, doctype, "read")
    return _discover_fields_for_doctype(doctype, db)


@router.get("/fields/{doctype}/children")
def get_print_format_child_fields(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, doctype, "read")
    data = _discover_fields_for_doctype(doctype, db)
    return {"doctype": doctype, "child_tables": data["child_tables"]}


@router.get("/fields/{doctype}/sample-data")
def get_print_format_sample_data(
    doctype: str,
    record_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, doctype, "read")
    model_class = _resolve_model_class(doctype)
    if not model_class:
        raise HTTPException(status_code=404, detail=f"DocType '{doctype}' not found.")

    if record_id:
        pk_col = sa_inspect(model_class).primary_key[0]
        lookup_id: Any = record_id
        if pk_col.type.python_type is int:
            try:
                lookup_id = int(record_id)
            except ValueError:
                raise HTTPException(status_code=400, detail="Invalid record ID format.")
        record = db.query(model_class).filter(pk_col == lookup_id).first()
        if not record:
            raise HTTPException(status_code=404, detail="Record not found.")
        check_doc_permission(db, current_user, doctype, "read", record=record)
        data = _serialize_record(record, model_class, db, current_user)
        return {k: v for k, v in data.items() if not _is_sensitive_field(k)}

    # Synthetic safe sample data
    schema_info = _discover_fields_for_doctype(doctype, db)
    sample: Dict[str, Any] = {}
    for f in schema_info["standard_fields"] + schema_info["calculated_fields"] + schema_info["custom_fields"]:
        ft = f["fieldtype"]
        if ft == "Int":
            sample[f["fieldname"]] = 1
        elif ft == "Currency/Float":
            sample[f["fieldname"]] = 1000.0
        elif ft == "Check":
            sample[f["fieldname"]] = False
        elif ft in ("Date", "Datetime"):
            sample[f["fieldname"]] = "2026-01-01"
        else:
            sample[f["fieldname"]] = f"Sample {f['label']}"

    sample["company_info"] = {
        "company_name": current_user.get("company_name") or "Sample Company",
        "abbr": "SC",
        "default_currency": "INR",
        "country": "India",
        "tax_id": "27AABCU9603R1ZM",
    }
    for ct in schema_info["child_tables"]:
        row = {}
        for col in ct["columns"]:
            row[col["fieldname"]] = 100.0 if col["fieldtype"] == "Currency/Float" else (1 if col["fieldtype"] == "Int" else f"Sample {col['label']}")
        sample[ct["fieldname"]] = [row]
    return sample


# ==============================================================================
# PHASE 4: TEMPLATE GALLERY & FROM-TEMPLATE CREATION
# ==============================================================================

class FromTemplateCreate(BaseModel):
    template_id: str
    doc_type: str
    format_name: str
    is_default: bool = False


@router.get("/templates")
def get_print_templates(
    doctype: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Print Format", "read")
    from app.services.print_templates import list_templates, TEMPLATE_CATEGORIES
    return {
        "categories": TEMPLATE_CATEGORIES,
        "templates": list_templates(doctype=doctype, category=category, search=search),
    }


@router.get("/templates/{template_id}/preview")
def preview_print_template(
    template_id: str,
    doctype: Optional[str] = None,
    record_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Print Format", "read")
    from app.services.print_templates import get_template_by_id
    tpl = get_template_by_id(template_id)
    if not tpl:
        raise HTTPException(status_code=404, detail="Template not found")

    target_dt = doctype or tpl["doc_type"]
    data_map = get_print_format_sample_data(doctype=target_dt, record_id=record_id, db=db, current_user=current_user)

    try:
        from jinja2 import Template
        jinja_doc = _JinjaDoc(data_map)
        compiled_body = Template(tpl["custom_html"]).render(doc=jinja_doc, **data_map)
        compiled_header = Template(tpl.get("header_html") or "").render(doc=jinja_doc, **data_map)
        compiled_footer = Template(tpl.get("footer_html") or "").render(doc=jinja_doc, **data_map)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Template preview error: {str(e)}")

    full_html = f"<style>{tpl.get('custom_css', '')}</style>{compiled_header}{compiled_body}{compiled_footer}"
    return {"template_id": template_id, "doc_type": target_dt, "html": full_html, "template": tpl}


@router.post("/from-template")
def create_print_format_from_template(
    payload: FromTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Print Format", "create")
    from app.services.print_templates import get_template_by_id
    tpl = get_template_by_id(payload.template_id)
    if not tpl:
        raise HTTPException(status_code=404, detail="Template not found")

    existing = db.query(models.PrintFormat).filter(models.PrintFormat.format_name == payload.format_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Print format with this name already exists")

    if payload.is_default:
        db.query(models.PrintFormat).filter(
            models.PrintFormat.doc_type == payload.doc_type,
            models.PrintFormat.is_default == True,
        ).update({"is_default": False})

    new_format = models.PrintFormat(
        format_name=payload.format_name,
        doc_type=payload.doc_type,
        is_enabled=True,
        is_default=payload.is_default,
        design_json=tpl.get("design_json"),
        custom_html=tpl.get("custom_html"),
        custom_css=tpl.get("custom_css"),
        header_html=tpl.get("header_html"),
        footer_html=tpl.get("footer_html"),
        page_size=tpl.get("page_size", "A4"),
        orientation=tpl.get("orientation", "portrait"),
        margin_top=tpl.get("margin_top", 10.0),
        margin_bottom=tpl.get("margin_bottom", 10.0),
        margin_left=tpl.get("margin_left", 10.0),
        margin_right=tpl.get("margin_right", 10.0),
        font_family=tpl.get("font_family", "Inter, sans-serif"),
        font_size=tpl.get("font_size", 12),
        template_category=tpl.get("category", "Custom"),
        description=tpl.get("description"),
    )
    db.add(new_format)
    db.commit()
    db.refresh(new_format)
    return new_format


# ==============================================================================
# PHASE 6 & 7: LIVE RECORD LIST & SERVER-SIDE PDF GENERATION
# ==============================================================================

@router.get("/records/{doctype}")
def list_sample_records_for_doctype(
    doctype: str,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Returns permission-filtered records for Live Preview record selector."""
    from app.permissions import filter_query_by_owner
    model_class = _resolve_model_class(doctype)
    if not model_class:
        raise HTTPException(status_code=404, detail=f"DocType '{doctype}' not found.")

    query = filter_query_by_owner(db.query(model_class), model_class, db, current_user, doctype, "read")
    rows = query.limit(limit).all()
    results = []
    for r in rows:
        label = (
            getattr(r, "series", None)
            or getattr(r, "title", None)
            or getattr(r, "customer_name", None)
            or getattr(r, "first_name", None)
            or str(getattr(r, "id", ""))
        )
        results.append({"id": str(getattr(r, "id")), "label": str(label)})
    return results


@router.post("/generate-pdf/{format_id}/{record_id}")
def generate_print_format_pdf(
    format_id: int,
    record_id: str,
    letter_head_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Renders a PrintFormat with live record data and returns a multi-page vector PDF."""
    from fastapi.responses import Response
    from app.services.pdf_service import generate_pdf_bytes

    check_doc_permission(db, current_user, "Print Format", "read")
    template = db.query(models.PrintFormat).filter(models.PrintFormat.id == format_id).first()
    if not template or not template.is_enabled:
        raise HTTPException(status_code=404, detail="Print format not found or disabled.")

    model_class = _resolve_model_class(template.doc_type)
    if not model_class:
        raise HTTPException(status_code=404, detail=f"Target module '{template.doc_type}' not found.")

    pk_col = sa_inspect(model_class).primary_key[0]
    lookup_id: Any = record_id
    if pk_col.type.python_type is int:
        try:
            lookup_id = int(record_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid record ID format.")

    record = db.query(model_class).filter(pk_col == lookup_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Target record not found.")

    check_doc_permission(db, current_user, template.doc_type, "read", record=record)
    data_map = _serialize_record(record, model_class, db, current_user)

    from jinja2 import Template
    jinja_doc = _JinjaDoc(data_map)
    try:
        body_html = Template(template.custom_html or "").render(doc=jinja_doc, **data_map)
        # Visual Designer formats already embed header/footer inside custom_html;
        # only use template.header_html/footer_html in Playwright margins for raw HTML formats.
        header_html = "" if template.design_json else Template(template.header_html or "").render(doc=jinja_doc, **data_map)
        footer_html = "" if template.design_json else Template(template.footer_html or "").render(doc=jinja_doc, **data_map)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Template render error: {str(e)}")

    m_top = template.margin_top if template.margin_top is not None else 10.0
    m_bottom = template.margin_bottom if template.margin_bottom is not None else 10.0

    # Resolve applicable Letter Head for PDF header_template & footer_template
    active_lh = None
    if letter_head_id == "none":
        active_lh = None
    elif letter_head_id:
        try:
            active_lh = db.query(models.LetterHead).filter(
                models.LetterHead.id == int(letter_head_id),
                models.LetterHead.is_disabled == False,
            ).first()
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid letter_head_id")
    elif template.letter_head_id:
        active_lh = db.query(models.LetterHead).filter(
            models.LetterHead.id == template.letter_head_id,
            models.LetterHead.is_disabled == False,
        ).first()
    else:
        active_lh = db.query(models.LetterHead).filter(
            models.LetterHead.is_default == True,
            models.LetterHead.is_disabled == False,
        ).first()

    if active_lh:
        from app.api.letter_head_router import _compile_section_html
        lh_hdr = _compile_section_html(
            active_lh.header_type, active_lh.header_image, active_lh.header_html,
            active_lh.image_height, active_lh.image_width, active_lh.image_alignment,
        )
        lh_ftr = _compile_section_html(
            active_lh.footer_type, active_lh.footer_image, active_lh.footer_html,
            active_lh.footer_height, active_lh.footer_width, active_lh.footer_alignment,
        )
        if lh_hdr:
            header_html = lh_hdr
            hdr_px = float(active_lh.image_height or 80) if active_lh.header_type == "image" else 60.0
            m_top = max(m_top, round(hdr_px * 0.2646 + 18.0, 1))
        if lh_ftr:
            footer_html = lh_ftr
            ftr_px = float(active_lh.footer_height or 50) if active_lh.footer_type == "image" else 40.0
            m_bottom = max(m_bottom, round(ftr_px * 0.2646 + 14.0, 1))

    try:
        pdf_bytes = generate_pdf_bytes(
            body_html=_inline_local_upload_images(body_html),
            custom_css=template.custom_css or "",
            header_html=_inline_local_upload_images(header_html),
            footer_html=_inline_local_upload_images(footer_html),
            page_size=template.page_size or "A4",
            orientation=template.orientation or "portrait",
            margin_top=m_top,
            margin_right=template.margin_right if template.margin_right is not None else 10.0,
            margin_bottom=m_bottom,
            margin_left=template.margin_left if template.margin_left is not None else 10.0,
            show_page_number=template.show_page_number if template.show_page_number is not None else True,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")

    filename = f"{template.doc_type.replace(' ', '_')}_{record_id}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
