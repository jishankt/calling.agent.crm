from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified
from sqlalchemy import text
from typing import List
import uuid

from app.database import get_db
from app.auth import get_current_user
from app.meta_models.module import Module
from app.meta_models.doctype import DocType
from app.meta_models.sidebar_config import SidebarConfig
from app.meta_schemas.module import ModuleCreate, ModuleUpdate, ModuleOut, ModuleReorder, DoctypeReorder

router = APIRouter(prefix="/api/modules", tags=["Modules"])

@router.get("/", response_model=List[ModuleOut])
def get_modules(db: Session = Depends(get_db)):
    """List all modules."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    modules = db.query(Module).filter(Module.name != "unassigned").order_by(Module.sequence).all()
    doctypes = db.query(DocType).filter(DocType.is_active == True).order_by(DocType.sequence).all()
    
    result = []
    for mod in modules:
        mod_dict = {
            "id": mod.id,
            "name": mod.name,
            "label": mod.label,
            "icon": mod.icon,
            "sequence": mod.sequence,
            "is_system": mod.is_system,
            "doctypes": [{"id": dt.id, "name": dt.name, "label": dt.label, "route": dt.route, "icon": dt.icon, "is_single": dt.is_single} for dt in doctypes if str(dt.module_id) == str(mod.id)]
        }
        result.append(mod_dict)
        
    return result

@router.get("/sidebar")
def get_sidebar(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Fetch structured data for the dynamic sidebar."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    
    company_id = current_user.get("company_id")
    config = db.query(SidebarConfig).filter(SidebarConfig.company_id == company_id).first() if company_id else None

    # Fetch global default ordered lists
    all_modules = db.query(Module).filter(Module.name != "unassigned").order_by(Module.sequence).all()
    all_doctypes = db.query(DocType).filter(DocType.is_active == True).order_by(DocType.sequence).all()
    
    # Optional sorting maps based on tenant config
    mod_order_list = config.module_order if config and config.module_order else []
    dt_order_dict = config.doctype_order if config and config.doctype_order else {}

    # Sort modules: Those in module_order by their index, others appended at the end keeping their default order
    if mod_order_list:
        all_modules.sort(key=lambda m: mod_order_list.index(str(m.id)) if str(m.id) in mod_order_list else len(mod_order_list) + m.sequence)

    sidebar_data = []
    
    for mod in all_modules:
        doctypes = [dt for dt in all_doctypes if dt.module_id == mod.id]
        
        # Sort doctypes within this module based on tenant config
        dt_order_list = dt_order_dict.get(str(mod.id), [])
        if dt_order_list:
            doctypes.sort(key=lambda dt: dt_order_list.index(str(dt.id)) if str(dt.id) in dt_order_list else len(dt_order_list) + dt.sequence)
        
        # Include modules that have active doctypes or are system modules
        if doctypes or mod.is_system:
            sidebar_data.append({
                "id": str(mod.id),
                "name": mod.name,
                "label": mod.label,
                "icon": mod.icon,
                "doctypes": [{
                    "id": str(dt.id),
                    "name": dt.name,
                    "label": dt.label,
                    "route": dt.route,
                    "icon": dt.icon,
                    "is_single": dt.is_single
                } for dt in doctypes]
            })
            
    return {
        "is_customized": bool(mod_order_list or dt_order_dict),
        "data": sidebar_data
    }

@router.get("/{module_id}", response_model=ModuleOut)
def get_module(module_id: uuid.UUID, db: Session = Depends(get_db)):
    """Get a single module by ID."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_module = db.query(Module).filter(Module.id == module_id).first()
    if not db_module:
        raise HTTPException(status_code=404, detail="Module not found")
    return db_module

@router.post("/reorder")
def reorder_modules(reorder: ModuleReorder, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Reorder modules based on a list of IDs (Tenant Specific)."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    
    company_id = current_user.get("company_id")
    if not company_id:
        raise HTTPException(status_code=400, detail="Company ID not found in token")

    config = db.query(SidebarConfig).filter(SidebarConfig.company_id == company_id).first()
    if not config:
        config = SidebarConfig(company_id=company_id)
        db.add(config)
    
    config.module_order = reorder.module_ids
    flag_modified(config, "module_order")
    
    db.commit()
    return {"message": "Modules reordered successfully for tenant"}

@router.post("/reorder-doctypes")
def reorder_doctypes(reorder: DoctypeReorder, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Reorder doctypes based on a list of IDs (Tenant Specific)."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))

    if not reorder.doctype_ids:
        return {"message": "Nothing to reorder"}

    company_id = current_user.get("company_id")
    if not company_id:
        raise HTTPException(status_code=400, detail="Company ID not found in token")

    config = db.query(SidebarConfig).filter(SidebarConfig.company_id == company_id).first()
    if not config:
        config = SidebarConfig(company_id=company_id)
        db.add(config)
        
    # We need to know which module these doctypes belong to. 
    # Just grab the module_id from the first doctype ID passed in.
    try:
        first_uid = uuid.UUID(reorder.doctype_ids[0])
        dt = db.query(DocType).filter(DocType.id == first_uid).first()
        if dt:
            mod_id_str = str(dt.module_id)
            current_order = dict(config.doctype_order) if config.doctype_order else {}
            current_order[mod_id_str] = reorder.doctype_ids
            config.doctype_order = current_order
            flag_modified(config, "doctype_order")
    except ValueError:
        pass

    db.commit()
    return {"message": "Doctypes reordered successfully for tenant"}

@router.post("/", response_model=ModuleOut)
def create_module(module: ModuleCreate, db: Session = Depends(get_db)):
    """Create a new module."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    existing = db.query(Module).filter(Module.name == module.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="A module with this name already exists.")
        
    db_module = Module(**module.model_dump())
    db.add(db_module)
    db.commit()
    db.refresh(db_module)
    return db_module

@router.put("/{module_id}", response_model=ModuleOut)
def update_module(module_id: uuid.UUID, module: ModuleUpdate, db: Session = Depends(get_db)):
    """Update an existing module."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_module = db.query(Module).filter(Module.id == module_id).first()
    if not db_module:
        raise HTTPException(status_code=404, detail="Module not found")
        
    for key, value in module.model_dump(exclude_unset=True).items():
        setattr(db_module, key, value)
        
    db.commit()
    db.refresh(db_module)
    return db_module

@router.delete("/{module_id}")
def delete_module(module_id: uuid.UUID, db: Session = Depends(get_db)):
    """Delete a module."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_module = db.query(Module).filter(Module.id == module_id).first()
    if not db_module:
        raise HTTPException(status_code=404, detail="Module not found")
        
    # Check if module has associated doctypes
    associated_doctypes = db.query(DocType).filter(DocType.module_id == module_id).all()
    if associated_doctypes:
        # Find or create a fallback module for orphaned doctypes
        fallback = db.query(Module).filter(Module.name == "unassigned").first()
        if not fallback:
            fallback = Module(name="unassigned", label="Unassigned", is_system=True, sequence=999)
            db.add(fallback)
            db.commit()
            db.refresh(fallback)
            
        for dt in associated_doctypes:
            dt.module_id = fallback.id
            dt.is_active = False  # Keep them hidden
            
        db.commit()
        
    db.delete(db_module)
    db.commit()
    return {"message": "Module deleted successfully"}
