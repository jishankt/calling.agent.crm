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
from app.meta_schemas.module import ModuleCreate, ModuleUpdate, ModuleOut, ModuleReorder, DoctypeReorder, TenantDoctypeUpdate

router = APIRouter(prefix="/api/modules", tags=["Modules"])

@router.get("/", response_model=List[ModuleOut])
def get_modules(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """List all modules."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    
    company_id = current_user.get("company_id")
    config = db.query(SidebarConfig).filter(SidebarConfig.company_id == company_id).first() if company_id else None
    hidden_doctypes = config.hidden_doctypes if config and config.hidden_doctypes else []

    if company_id:
        modules = db.query(Module).filter(
            Module.name != "unassigned",
            (Module.is_system == True) | (Module.name.startswith(f"{company_id}_"))
        ).order_by(Module.sequence).all()
    else:
        modules = db.query(Module).filter(
            Module.name != "unassigned", 
            Module.is_system == True
        ).order_by(Module.sequence).all()
        
    # Load ALL doctypes — tenant can re-activate inactive ones by assigning them
    doctypes = db.query(DocType).order_by(DocType.sequence).all()
    
    dt_order_dict = config.doctype_order if config and config.doctype_order else {}
    mapped_dt_ids = set()
    for ids in dt_order_dict.values():
        mapped_dt_ids.update(ids)

    result = []
    for mod in modules:
        mod_id_str = str(mod.id)
        if mod_id_str in dt_order_dict:
            # Tenant has an explicit mapping — this is the definitive list
            dt_ids = dt_order_dict[mod_id_str]
            mod_doctypes = [dt for dt in doctypes if str(dt.id) in dt_ids]
            mod_doctypes.sort(key=lambda dt: dt_ids.index(str(dt.id)))
        else:
            # No tenant mapping yet — fall back to global active doctypes
            mod_doctypes = [dt for dt in doctypes if dt.is_active and str(dt.module_id) == mod_id_str and str(dt.id) not in mapped_dt_ids and str(dt.id) not in hidden_doctypes]

        display_name = mod.name.replace(f"{company_id}_", "", 1) if company_id and mod.name.startswith(f"{company_id}_") else mod.name
        mod_dict = {
            "id": mod.id,
            "name": display_name,
            "label": mod.label,
            "icon": mod.icon,
            "sequence": mod.sequence,
            "is_system": mod.is_system,
            "doctypes": [{"id": dt.id, "name": dt.name, "label": dt.label, "route": dt.route, "icon": dt.icon, "is_single": dt.is_single} 
                         for dt in mod_doctypes]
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
    if company_id:
        all_modules = db.query(Module).filter(
            Module.name != "unassigned",
            (Module.is_system == True) | (Module.name.startswith(f"{company_id}_"))
        ).order_by(Module.sequence).all()
    else:
        all_modules = db.query(Module).filter(
            Module.name != "unassigned",
            Module.is_system == True
        ).order_by(Module.sequence).all()
        
    # Load all doctypes — we filter per-module below
    all_doctypes = db.query(DocType).order_by(DocType.sequence).all()
    active_doctypes = [dt for dt in all_doctypes if dt.is_active]
    
    # Optional sorting maps based on tenant config
    mod_order_list = config.module_order if config and config.module_order else []
    dt_order_dict = config.doctype_order if config and config.doctype_order else {}
    hidden_doctypes = config.hidden_doctypes if config and config.hidden_doctypes else []

    mapped_dt_ids = set()
    for ids in dt_order_dict.values():
        mapped_dt_ids.update(ids)

    # Sort modules: Those in module_order by their index, others appended at the end keeping their default order
    if mod_order_list:
        all_modules.sort(key=lambda m: mod_order_list.index(str(m.id)) if str(m.id) in mod_order_list else len(mod_order_list) + m.sequence)

    sidebar_data = []
    
    for mod in all_modules:
        mod_id_str = str(mod.id)
        if mod_id_str in dt_order_dict:
            dt_ids = dt_order_dict[mod_id_str]
            # Use all_doctypes so tenant-mapped inactive ones show up
            doctypes = [dt for dt in all_doctypes if str(dt.id) in dt_ids]
            doctypes.sort(key=lambda dt: dt_ids.index(str(dt.id)))
        else:
            # Fallback: only active, non-mapped doctypes belonging to this module
            doctypes = [dt for dt in active_doctypes if dt.module_id == mod.id and str(dt.id) not in mapped_dt_ids and str(dt.id) not in hidden_doctypes]
            
        # Include modules that have active doctypes or are system modules
        if doctypes or mod.is_system:
            display_name = mod.name.replace(f"{company_id}_", "", 1) if company_id and mod.name.startswith(f"{company_id}_") else mod.name
            sidebar_data.append({
                "id": str(mod.id),
                "name": display_name,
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
def get_module(module_id: uuid.UUID, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Get a single module by ID."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_module = db.query(Module).filter(Module.id == module_id).first()
    if not db_module:
        raise HTTPException(status_code=404, detail="Module not found")
        
    company_id = current_user.get("company_id")
    config = db.query(SidebarConfig).filter(SidebarConfig.company_id == company_id).first() if company_id else None
    
    # Strip prefix for display
    if company_id and db_module.name.startswith(f"{company_id}_"):
        db_module.name = db_module.name.replace(f"{company_id}_", "", 1)
        
    if config and config.doctype_order:
        dt_order_dict = config.doctype_order
        mapped_dt_ids = set()
        for ids in dt_order_dict.values():
            mapped_dt_ids.update(ids)
            
        # Load ALL doctypes so tenant-mapped ones appear even if globally inactive
        all_doctypes = db.query(DocType).all()
        hidden_doctypes = config.hidden_doctypes if config.hidden_doctypes else []
        
        mod_id_str = str(db_module.id)
        if mod_id_str in dt_order_dict:
            # Tenant has an explicit mapping — this is the definitive list
            dt_ids = dt_order_dict[mod_id_str]
            mod_doctypes = [dt for dt in all_doctypes if str(dt.id) in dt_ids]
            mod_doctypes.sort(key=lambda dt: dt_ids.index(str(dt.id)))
            db_module.doctypes = mod_doctypes
        else:
            # No tenant mapping yet — fall back to global module_id assignment
            hidden_doctypes = config.hidden_doctypes if config.hidden_doctypes else []
            mod_doctypes = [dt for dt in all_doctypes if str(dt.module_id) == mod_id_str and str(dt.id) not in mapped_dt_ids and str(dt.id) not in hidden_doctypes]
            db_module.doctypes = mod_doctypes
            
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
        
    current_order = dict(config.doctype_order) if config.doctype_order else {}
    
    # Find which module in the tenant's doctype_order currently owns these doctypes
    # (Can't use dt.module_id since tenant mapping overrides global module assignment)
    first_id = reorder.doctype_ids[0] if reorder.doctype_ids else None
    owning_module_id = None
    if first_id:
        for mod_id_str, dt_ids in current_order.items():
            if first_id in dt_ids:
                owning_module_id = mod_id_str
                break
        
        # Fallback: use the global module_id if not found in tenant mapping
        if not owning_module_id:
            try:
                first_uid = uuid.UUID(first_id)
                dt = db.query(DocType).filter(DocType.id == first_uid).first()
                if dt:
                    owning_module_id = str(dt.module_id)
            except ValueError:
                pass
    
    if owning_module_id:
        current_order[owning_module_id] = reorder.doctype_ids
        config.doctype_order = current_order
        flag_modified(config, "doctype_order")

    db.commit()
    return {"message": "Doctypes reordered successfully for tenant"}

@router.post("/", response_model=ModuleOut)
def create_module(module: ModuleCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Create a new module."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    
    company_id = current_user.get("company_id")
    if company_id:
        # Prefix the name to ensure global uniqueness while keeping it tenant-isolated
        module.name = f"{company_id}_{module.name}"
        
    existing = db.query(Module).filter(Module.name == module.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="A module with this name already exists.")
        
    db_module = Module(**module.model_dump())
    db.add(db_module)
    db.commit()
    db.refresh(db_module)
    return db_module

@router.put("/{module_id}", response_model=ModuleOut)
def update_module(module_id: uuid.UUID, module: ModuleUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Update an existing module."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_module = db.query(Module).filter(Module.id == module_id).first()
    if not db_module:
        raise HTTPException(status_code=404, detail="Module not found")
        
    company_id = current_user.get("company_id")
    if not db_module.is_system and company_id and not db_module.name.startswith(f"{company_id}_"):
        raise HTTPException(status_code=403, detail="Not authorized to edit this module")
        
    # Re-apply the tenant prefix if it's a custom module
    if not db_module.is_system and company_id and module.name:
        module.name = f"{company_id}_{module.name}"
        
    for key, value in module.model_dump(exclude_unset=True).items():
        setattr(db_module, key, value)
        
    db.commit()
    db.refresh(db_module)
    return db_module

@router.delete("/{module_id}")
def delete_module(module_id: uuid.UUID, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Delete a module."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    db_module = db.query(Module).filter(Module.id == module_id).first()
    if not db_module:
        raise HTTPException(status_code=404, detail="Module not found")
        
    company_id = current_user.get("company_id")
    if not db_module.is_system and company_id and not db_module.name.startswith(f"{company_id}_"):
        raise HTTPException(status_code=403, detail="Not authorized to delete this module")
        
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

@router.post("/{module_id}/tenant-doctypes")
def update_tenant_doctypes(module_id: uuid.UUID, update_data: TenantDoctypeUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Update which doctypes belong to this module for a specific tenant."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))

    company_id = current_user.get("company_id")
    if not company_id:
        raise HTTPException(status_code=400, detail="Company ID not found in token")

    config = db.query(SidebarConfig).filter(SidebarConfig.company_id == company_id).first()
    if not config:
        config = SidebarConfig(company_id=company_id)
        db.add(config)
        db.commit()
        db.refresh(config)

    selected_names = set(update_data.selected_doctypes)
    selected_uuids = []

    # 1. Process all selected names
    for dt_name in selected_names:
        # Check if it exists globally
        existing_dt = db.query(DocType).filter(DocType.name == dt_name).first()
        if existing_dt:
            # Re-activate it when the tenant explicitly assigns it
            existing_dt.is_active = True
            selected_uuids.append(str(existing_dt.id))
        else:
            # Register new system doctype
            new_dt = DocType(
                name=dt_name,
                label=dt_name,
                module_id=module_id,
                is_system=True,
                is_active=True
            )
            db.add(new_dt)
            db.flush() # flush to get the ID without committing
            selected_uuids.append(str(new_dt.id))

    # 2. Update the tenant's doctype_order mapping
    current_order = dict(config.doctype_order) if config.doctype_order else {}
    
    # Remove these newly selected doctypes from any OTHER module's order to prevent duplicates
    for mod_str, dt_ids in current_order.items():
        if mod_str != str(module_id):
            current_order[mod_str] = [uid for uid in dt_ids if uid not in selected_uuids]

    # Assign them exactly to this module
    current_order[str(module_id)] = selected_uuids

    config.doctype_order = current_order
    flag_modified(config, "doctype_order")
    db.commit()

    return {"message": "Tenant doctypes mapped successfully"}
