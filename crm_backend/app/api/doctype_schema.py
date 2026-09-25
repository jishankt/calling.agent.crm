import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import inspect
from app.database import get_db
from app import models
from app.meta_models.doctype import DocType
from app.meta_models.doctype_alias import DocTypeAlias
from app.auth import get_current_user

router = APIRouter(tags=["System Schema"])
from typing import Optional

@router.get("/api/system/doctypes")
def get_all_doctypes(fetch_type: Optional[str] = "all", db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """
    Returns a list of DocTypes in the system.
    If fetch_type='dynamic', returns only custom DocTypes. Otherwise returns all.
    Also returns alias mappings for the current company.
    """
    doctype_set = set()
    company_id = current_user.get("company_id") if current_user else None
    
    # 1. Add static SQLAlchemy models
    if fetch_type != "dynamic":
        for name, obj in models.__dict__.items():
            if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
                # Strip "DB" suffix if present
                if name.endswith("DB"):
                    name = name[:-2]
                # Convert 'SalesOrder' to 'Sales Order' and 'UOMMaster' to 'UOM Master'
                s1 = re.sub(r'([a-z])([A-Z])', r'\1 \2', name)
                formatted_name = re.sub(r'([A-Z])([A-Z][a-z])', r'\1 \2', s1)
                doctype_set.add(formatted_name)
            
    # 2. Add dynamic DocTypes from the database
    try:
        dynamic_doctypes = db.query(DocType).all()
        for dt in dynamic_doctypes:
            doctype_set.add(dt.name)
    except Exception:
        # Table might not exist yet during migrations, ignore
        pass
        
    aliases_dict = {}
    if company_id:
        try:
            aliases = db.query(DocTypeAlias).filter(DocTypeAlias.company_id == company_id).all()
            for alias in aliases:
                aliases_dict[alias.name] = alias.alias
        except Exception:
            pass
            
    return {"doctypes": sorted(list(doctype_set)), "aliases": aliases_dict}
def _format_label(name: str) -> str:
    """Convert snake_case to Title Case (e.g., first_name -> First Name)"""
    return " ".join(word.capitalize() for word in name.split("_"))

@router.get("/api/system/schema/{doctype}")
def get_doctype_schema(doctype: str, db: Session = Depends(get_db)):
    """
    Dynamically reflects a SQLAlchemy model and returns a UI-friendly list of fields.
    This replaces hardcoded INITIAL_LAYOUT arrays in the frontend.
    """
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
        
    return {
        "doctype": model_class.__name__, 
        "fields": fields
    }
