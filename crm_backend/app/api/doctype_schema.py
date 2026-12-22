import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import inspect
from app.database import get_db
from app import models
from app.meta_models.doctype import DocType
from app.meta_models.doctype_alias import DocTypeAlias
from app.auth import get_current_user
from app.global_customization.company_context import resolve_validated_company_context, apply_company_filter

router = APIRouter(tags=["System Schema"])
from typing import Optional

@router.get("/api/system/doctypes")
def get_all_doctypes(
    fetch_type: Optional[str] = "all",
    exclude_child: bool = False,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    Returns a list of DocTypes in the system.
    If fetch_type='dynamic', returns only custom DocTypes. Otherwise returns all.
    If exclude_child=True, excludes child-table and internal sub-models.
    Also returns alias mappings for the current company.
    """
    doctype_set = set()
    company_id = current_user.get("company_id") if current_user else None

    is_child_fn = None
    if exclude_child:
        try:
            from app.api.role_permissions import is_child_or_internal_model
            is_child_fn = is_child_or_internal_model
        except Exception:
            is_child_fn = None
    
    # 1. Add static SQLAlchemy models
    if fetch_type != "dynamic":
        for name, obj in models.__dict__.items():
            if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
                if is_child_fn and is_child_fn(name):
                    continue
                # Strip "DB" suffix (and "Model"/"Master" when exclude_child=True) if present
                if name.endswith("DB"):
                    name = name[:-2]
                elif exclude_child:
                    for _suf in ("Model", "Master"):
                        if name.endswith(_suf) and len(name) > len(_suf):
                            name = name[:-len(_suf)]
                            break
                # Convert 'SalesOrder' to 'Sales Order' and 'UOMMaster' to 'UOM Master'
                s1 = re.sub(r'([a-z])([A-Z])', r'\1 \2', name)
                formatted_name = re.sub(r'([A-Z])([A-Z][a-z])', r'\1 \2', s1)
                doctype_set.add(formatted_name)
            
    # 2. Add dynamic DocTypes from the database
    try:
        dynamic_doctypes = db.query(DocType).all()
        for dt in dynamic_doctypes:
            if dt.name:
                if is_child_fn and is_child_fn(dt.name):
                    continue
                doctype_set.add(dt.name)
    except Exception:
        # Table might not exist yet during migrations, ignore
        pass

    # 3. Add registered DocTypes from role permissions and tenant models
    try:
        from app.api.role_permissions import get_all_registered_doctypes, get_active_schema
        schema = get_active_schema(db)
        registered = get_all_registered_doctypes(db, schema)
        if is_child_fn:
            registered = [r for r in registered if not is_child_fn(r)]
        doctype_set.update(registered)
    except Exception:
        pass
        
    aliases_dict = {}
    if company_id:
        try:
            aliases = db.query(DocTypeAlias).filter(DocTypeAlias.company_id == company_id).all()
            for alias in aliases:
                aliases_dict[alias.name] = alias.alias
        except Exception:
            pass
            
    if exclude_child:
        dedup_map = {}
        for dt in sorted(list(doctype_set)):
            formatted = dt
            if " " not in formatted and not formatted.isupper():
                s1 = re.sub(r'([a-z])([A-Z])', r'\1 \2', formatted)
                formatted = re.sub(r'([A-Z])([A-Z][a-z])', r'\1 \2', s1)
            key = re.sub(r'[\s_-]+', '', formatted).lower()
            existing = dedup_map.get(key)
            if not existing or (" " in formatted and " " not in existing):
                dedup_map[key] = formatted
        final_doctypes = sorted(dedup_map.values())
    else:
        final_doctypes = sorted(list(doctype_set))

    return {"doctypes": final_doctypes, "aliases": aliases_dict}
def _format_label(name: str) -> str:
    """Convert snake_case to Title Case (e.g., first_name -> First Name)"""
    return " ".join(word.capitalize() for word in name.split("_"))

@router.get("/api/system/schema/{doctype}")
def get_doctype_schema(doctype: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """
    Dynamically reflects a SQLAlchemy model and returns a UI-friendly list of fields.
    This replaces hardcoded INITIAL_LAYOUT arrays in the frontend.
    """
    company_ctx = resolve_validated_company_context(db, current_user)
    company_id = company_ctx["company_id"]
    # 1. Find the SQLAlchemy model dynamically by class name
    model_class = None
    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
            # Normalize names by removing spaces and lowercasing
            clean_doctype = doctype.lower().replace(" ", "")
            clean_model = name.lower()
            if clean_model.endswith("db"):
                clean_model = clean_model[:-2]
                
            if clean_model == clean_doctype or name.lower() == clean_doctype:
                model_class = obj
                break
    
    if not model_class:
        raise HTTPException(status_code=404, detail=f"DocType '{doctype}' not found in database schema.")
        
    try:
        mapper = inspect(model_class)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not inspect model: {str(e)}")

    fields = []
    
    # 2. Iterate through columns and map them to Frontend field types
    for column in mapper.columns:
        fieldtype = "Data"
        col_type = str(column.type).lower()
        
        if "string" in col_type or "varchar" in col_type:
            fieldtype = "Data"
        elif "integer" in col_type:
            fieldtype = "Int"
        elif "float" in col_type or "numeric" in col_type or "decimal" in col_type:
            fieldtype = "Currency" if "revenue" in column.name or "amount" in column.name else "Float"
        elif "boolean" in col_type:
            fieldtype = "Check"
        elif "date" in col_type and "datetime" not in col_type:
            fieldtype = "Date"
        elif "datetime" in col_type or "timestamp" in col_type:
            fieldtype = "Datetime"
        elif "text" in col_type or "json" in col_type:
            fieldtype = "Text Editor" if "description" in column.name else "Text"
            
        options = None
        
        # Define label early so it can be modified
        label = _format_label(column.name)
        
        # 3. Detect Foreign Keys and map them to searchable dropdowns (Link)
        if column.foreign_keys:
            fieldtype = "Link"
            if label.endswith(" Id"):
                label = label[:-3]
            fk = list(column.foreign_keys)[0]
            options = fk.column.table.name  # Gives the target table (e.g. 'companies')

        # Configuration map to restrict dropdowns to ONLY specific frontend fields for any DocType
        UI_FIELDS_MAP = {
            "ItemMaster": {
                "item_code", "item_name", "alternate_name", "description", "image",
                "brand", "model_number", "barcode", "hsn_sac_code", "sku", "tags",
                "qr_code", "status", "item_group_id", "stock_uom_id", "is_stock_item",
                "is_service_item", "is_sales_item", "is_purchase_item", "is_fixed_asset",
                "is_asset_item", "is_manufactured_item", "is_subcontracted_item",
                "disabled", "maintain_stock", "variant_of", "has_variants",
                "end_of_life"
            }
        }

        if model_class.__name__ in UI_FIELDS_MAP:
            if column.name not in UI_FIELDS_MAP[model_class.__name__]:
                continue

        # Exclude internal backend-only fields globally
        if column.name in ['id', 'created_at', 'updated_at', 'company_id']:
            continue

        fields.append({
            "fieldname": column.name,
            "label": label,
            "fieldtype": fieldtype,
            "is_custom": False,
            "options": options,
            "required": not column.nullable and not column.primary_key
        })

    # 4. Fetch any saved form layout directly from database (FormLayout table or fallback to CustomField)
    saved_sections = None
    import json
    try:
        fl_record = apply_company_filter(
            db.query(models.FormLayout).filter(models.FormLayout.doctype == doctype),
            models.FormLayout,
            company_id
        ).first()
        if fl_record and fl_record.layout_json:
            try:
                saved_sections = json.loads(fl_record.layout_json) if isinstance(fl_record.layout_json, str) else fl_record.layout_json
            except Exception:
                pass
    except Exception:
        fl_record = None

    if not saved_sections:
        try:
            layout_name = f"{doctype.lower()}_form_layout"
            layout_record = apply_company_filter(
                db.query(models.CustomField).filter(
                    models.CustomField.doctype == f"{doctype}_form_layout",
                    models.CustomField.fieldname == layout_name
                ),
                models.CustomField,
                company_id
            ).first()
            if layout_record and layout_record.options:
                try:
                    saved_sections = json.loads(layout_record.options)
                except Exception:
                    pass
        except Exception:
            pass

    if isinstance(saved_sections, list):
        # Build lookup of saved field properties (hidden, required, etc.)
        saved_props = {}
        for s in saved_sections:
            for sf in s.get("fields", []):
                fn = (sf.get("fieldname") or "").lower()
                clean_fn = fn.replace("_", "")
                saved_props[fn] = sf
                saved_props[clean_fn] = sf

        for f in fields:
            fn_key = f["fieldname"].lower()
            clean_key = fn_key.replace("_", "")
            matched_sf = saved_props.get(fn_key) or saved_props.get(clean_key)
            if matched_sf:
                if "hidden" in matched_sf:
                    f["hidden"] = bool(matched_sf["hidden"])
                if "required" in matched_sf:
                    f["required"] = bool(matched_sf["required"])
                if "read_only" in matched_sf:
                    f["read_only"] = bool(matched_sf["read_only"])

    # 5. Fetch custom fields for this DocType safely
    custom_field_records = []
    try:
        custom_field_records = apply_company_filter(
            db.query(models.CustomField).filter(models.CustomField.doctype == doctype),
            models.CustomField,
            company_id
        ).order_by(models.CustomField.idx).all()
    except Exception:
        try:
            custom_field_records = apply_company_filter(
                db.query(models.CustomField).filter(models.CustomField.doctype == doctype),
                models.CustomField,
                company_id
            ).all()
        except Exception:
            custom_field_records = []

    custom_fields = [
        {
            "id": cf.id,
            "fieldname": cf.fieldname,
            "label": cf.label,
            "fieldtype": cf.fieldtype,
            "options": cf.options,
            "section": cf.section,
            "is_custom": True,
            "required": False
        }
        for cf in custom_field_records
    ]

    # Fetch property setters for this DocType (Frappe-style property overrides)
    property_setter_records = []
    try:
        property_setter_records = apply_company_filter(
            db.query(models.PropertySetter).filter(models.PropertySetter.doctype == doctype),
            models.PropertySetter,
            company_id
        ).all()
    except Exception:
        pass

    property_setters = [
        {
            "id": ps.id,
            "doctype": ps.doctype,
            "fieldname": ps.fieldname,
            "property": ps.property_name,
            "value": ps.property_value
        }
        for ps in property_setter_records
    ]

    # 6. If no custom layout is saved yet, intelligently group fields into sections on the backend
    sections = saved_sections
    if not sections:
        # 6a. DocType specific default layouts when not yet customized
        clean_name = model_class.__name__.lower()
        if clean_name in ["quotation", "quotationdb"]:
            main_q = []
            pricing_q = []
            terms_q = []
            more_q = []

            for f in fields:
                fn = f["fieldname"].lower()
                if any(k in fn for k in ["price_list", "currency", "exchange_rate", "base_currency", "base_amount", "ignore_pricing", "total_qty", "net_total", "total_taxes", "grand_total", "in_words", "discount", "coupon", "tax_template", "tax_category", "disable_rounded", "shipping_rule", "incoterm"]):
                    pricing_q.append(f)
                elif any(k in fn for k in ["payment_terms", "terms", "term_details"]):
                    terms_q.append(f)
                elif any(k in fn for k in ["status", "docstatus", "opportunity", "territory", "supplier_quotation", "campaign", "source", "medium", "content", "competitor", "lost_reason", "letter_head", "print_heading", "print_language", "group_same_items", "auto_repeat", "amended_from"]):
                    more_q.append(f)
                else:
                    main_q.append(f)

            sections = [
                {
                    "key": "main",
                    "label": "Main Information",
                    "columns": 2,
                    "fields": main_q
                },
                {
                    "key": "shipping",
                    "label": "Shipping & Pricing",
                    "columns": 2,
                    "fields": pricing_q
                },
                {
                    "key": "terms",
                    "label": "Terms & Conditions",
                    "columns": 2,
                    "fields": terms_q
                },
                {
                    "key": "more_info",
                    "label": "More Information",
                    "columns": 2,
                    "fields": more_q
                }
            ]
        elif clean_name in ["opportunity", "opportunitydb"]:
            p1_fields = []
            p2_fields = []
            p3_fields = []
            p4_fields = []

            for f in fields:
                fn = f["fieldname"].lower()
                if any(k in fn for k in ["stage", "probability", "deal_value", "amount", "closing_date", "expected_closing"]):
                    p2_fields.append(f)
                elif any(k in fn for k in ["source", "opportunity_type", "opportunity_owner", "assigned_to", "no_of_employees", "industry", "annual_revenue", "market_segment", "tags"]):
                    p3_fields.append(f)
                elif any(k in fn for k in ["city", "state", "country", "postal", "address", "territory"]):
                    p4_fields.append(f)
                else:
                    p1_fields.append(f)

            sections = [
                {
                    "key": "opp_party",
                    "label": "Opportunity & Party",
                    "columns": 2,
                    "fields": p1_fields
                },
                {
                    "key": "deal_financials",
                    "label": "Deal & Financials",
                    "columns": 2,
                    "fields": p2_fields
                },
                {
                    "key": "org_source",
                    "label": "Organization & Source",
                    "columns": 2,
                    "fields": p3_fields
                },
                {
                    "key": "locations_items",
                    "label": "Locations & Details",
                    "columns": 2,
                    "fields": p4_fields
                }
            ]
        else:
            # Universal fallback section groupings based on semantic field analysis
            main_fields = []
            org_fields = []
            contact_address_fields = []
            other_fields = []

            for f in fields:
                fn = f["fieldname"].lower()
                if any(k in fn for k in ["address", "landmark", "city", "state", "postal", "country", "country_code"]):
                    contact_address_fields.append(f)
                elif any(k in fn for k in ["email", "phone", "mobile", "whatsapp", "website", "primary_contact", "fax"]):
                    contact_address_fields.append(f)
                elif any(k in fn for k in ["org", "company", "annual_revenue", "industry", "territory", "no_of_employees", "market_segment", "currency"]):
                    org_fields.append(f)
                elif any(k in fn for k in ["campaign", "qualified", "disabled", "unsubscribed", "blog_subscriber", "custom_fields", "print_language"]):
                    other_fields.append(f)
                else:
                    main_fields.append(f)

            sections = []
            if main_fields:
                sections.append({
                    "key": "main_info",
                    "label": "Main Information",
                    "columns": 2,
                    "fields": main_fields
                })
            if org_fields:
                sections.append({
                    "key": "organization",
                    "label": "Organization",
                    "columns": 2,
                    "fields": org_fields
                })
            if contact_address_fields:
                sections.append({
                    "key": "address_contacts",
                    "label": "Address & Contacts",
                    "columns": 2,
                    "fields": contact_address_fields
                })
            if other_fields or not sections:
                sections.append({
                    "key": "additional_info",
                    "label": "Additional Information",
                    "columns": 2,
                    "fields": other_fields
                })

    return {
        "doctype": model_class.__name__, 
        "fields": fields,
        "custom_fields": custom_fields,
        "property_setters": property_setters,
        "sections": sections,
        "has_saved_layout": bool(saved_sections)
    }

