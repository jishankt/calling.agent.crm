from sqlalchemy.orm import Session
from sqlalchemy import text
from app.meta_models.module import Module
from app.meta_models.doctype import DocType
from app.meta_models.sidebar_config import SidebarConfig
import uuid

# Define the default sidebar order
DEFAULT_SIDEBAR = {
    "modules": [
        {"name": "crm", "label": "CRM", "icon": "Briefcase"},
        {"name": "sales", "label": "Sales", "icon": "TrendingUp"},
        {"name": "purchase", "label": "Purchase", "icon": "ShoppingCart"},
        {"name": "team", "label": "Team", "icon": "Users"},
        {"name": "accounting", "label": "Accounting", "icon": "Grid"}
    ],
    "doctypes": {
        "crm": [
            {"name": "Lead", "label": "Lead"},
            {"name": "Opportunity", "label": "Opportunity"}
        ],
        "sales": [
            {"name": "Customer", "label": "Customer"},
            {"name": "Customer Group", "label": "Customer Group"},
            {"name": "Sales Order", "label": "Sales Order"},
            {"name": "Delivery Note", "label": "Delivery Note"},
            {"name": "Sales Invoice", "label": "Sales Invoice"},
            {"name": "Quotation", "label": "Quotation"},
            {"name": "Supplier Quotation", "label": "Supplier Quotation"}
        ],
        "purchase": [
            {"name": "Supplier", "label": "Supplier"},
            {"name": "Purchase Order", "label": "Purchase Order"},
            {"name": "Purchase Receipt", "label": "Purchase Receipt"},
            {"name": "Purchase Invoice", "label": "Purchase Invoice"}
        ],
        "team": [
            {"name": "User", "label": "User"},
            {"name": "Employee", "label": "Employee"},
            {"name": "Sales Person", "label": "Sales Person"}
        ],
        "accounting": []
    }
}

def seed_default_sidebar(company_id: str, db: Session):
    """
    Ensure default modules and doctypes exist, then create a SidebarConfig
    for the given company with the default ordering.
    """
    db.execute(text("SET search_path TO public"))
    
    module_ids = []
    doctype_ids_by_module = {}

    for mod_idx, mod_data in enumerate(DEFAULT_SIDEBAR["modules"]):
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
        doctypes_data = DEFAULT_SIDEBAR["doctypes"].get(mod_data["name"], [])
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

    # Create or update SidebarConfig for the company
    config = db.query(SidebarConfig).filter(SidebarConfig.company_id == company_id).first()
    if not config:
        config = SidebarConfig(
            company_id=company_id,
            module_order=module_ids,
            doctype_order=doctype_ids_by_module
        )
        db.add(config)
    else:
        config.module_order = module_ids
        config.doctype_order = doctype_ids_by_module

    # We do not commit here, so the caller (company creation) can commit the whole transaction
    return True
