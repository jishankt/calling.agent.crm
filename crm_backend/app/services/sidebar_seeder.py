from sqlalchemy.orm import Session
from sqlalchemy import text
from app.meta_models.module import Module
from app.meta_models.doctype import DocType
from app.meta_models.sidebar_config import SidebarConfig
import uuid

import json
import os

def load_default_sidebar():
    """Load default sidebar configuration from JSON."""
    base_dir = os.path.dirname(os.path.dirname(__file__))
    file_path = os.path.join(base_dir, "localization", "sidebar", "default.json")
    if os.path.exists(file_path):
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"modules": [], "doctypes": {}}

def seed_default_sidebar(company_id, db: Session):
    """
    Ensure default modules and doctypes exist, then create a SidebarConfig
    for the given company with the default ordering.
    Accepts company_id as UUID or str.
    """
    company_id = str(company_id) if company_id else None  # Normalize to string
    db.execute(text("SET search_path TO public"))
    
    DEFAULT_SIDEBAR = load_default_sidebar()
    
    module_ids = []
    doctype_ids_by_module = {}

    for mod_idx, mod_data in enumerate(DEFAULT_SIDEBAR.get("modules", [])):
        # Ensure module exists
        module = db.query(Module).filter(Module.name == mod_data["name"]).first()
        if not module:
            module = Module(
                name=mod_data["name"],
                label=mod_data["label"],
                icon=mod_data.get("icon"),
                is_system=True,
                sequence=mod_idx * 10
            )
            db.add(module)
            db.flush()
        
        mod_id_str = str(module.id)
        module_ids.append(mod_id_str)
        doctype_ids_by_module[mod_id_str] = []

        # Ensure doctypes for this module exist
        doctypes_data = DEFAULT_SIDEBAR.get("doctypes", {}).get(mod_data["name"], [])
        for dt_idx, dt_data in enumerate(doctypes_data):
            doctype = db.query(DocType).filter(DocType.name == dt_data["name"]).first()
            if not doctype:
                doctype = DocType(
                    name=dt_data["name"],
                    label=dt_data["label"],
                    module_id=module.id,
                    is_system=True,
                    is_active=True,
                    sequence=dt_idx * 10
                )
                db.add(doctype)
                db.flush()
            elif doctype.module_id != module.id:
                doctype.module_id = module.id
                db.flush()
                
            doctype_ids_by_module[mod_id_str].append(str(doctype.id))

    if company_id:
        # Create or update SidebarConfig for the company
        config = db.query(SidebarConfig).filter(SidebarConfig.company_id == company_id).first()
        if not config:
            # New company - seed with defaults
            config = SidebarConfig(
                company_id=company_id,
                module_order=module_ids,
                doctype_order=doctype_ids_by_module
            )
        else:
            # Existing company - ONLY fill in missing keys, never overwrite existing customizations
            if not config.module_order:
                config.module_order = module_ids
            if not config.doctype_order:
                config.doctype_order = doctype_ids_by_module
            else:
                # Add any NEW modules/doctypes that weren't in the config before, but don't touch existing order
                existing_dt_order = dict(config.doctype_order) if config.doctype_order else {}
                updated = False
                for mod_id_str, dt_ids in doctype_ids_by_module.items():
                    if mod_id_str not in existing_dt_order:
                        existing_dt_order[mod_id_str] = dt_ids
                        updated = True
                    else:
                        # Module exists, but might be missing new doctypes
                        current_list = existing_dt_order[mod_id_str]
                        for dt_id in dt_ids:
                            if dt_id not in current_list:
                                current_list.append(dt_id)
                                updated = True
                        existing_dt_order[mod_id_str] = current_list

                if updated:
                    config.doctype_order = existing_dt_order

    # We do not commit here, so the caller (company creation) can commit the whole transaction
    return True
