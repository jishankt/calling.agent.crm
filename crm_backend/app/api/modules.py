from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List
import uuid

from app.database import get_db
from app.meta_models.module import Module
from app.meta_models.doctype import DocType
from app.meta_schemas.module import ModuleCreate, ModuleUpdate, ModuleOut, ModuleReorder, DoctypeReorder

router = APIRouter(prefix="/api/modules", tags=["Modules"])

@router.get("/", response_model=List[ModuleOut])
def get_modules(db: Session = Depends(get_db)):
    """List all modules."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    return db.query(Module).filter(Module.name != "unassigned").order_by(Module.sequence).all()

@router.get("/sidebar")
def get_sidebar(db: Session = Depends(get_db)):
    """Fetch structured data for the dynamic sidebar."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    modules = db.query(Module).filter(Module.name != "unassigned").order_by(Module.sequence).all()
    sidebar_data = []
    
    for mod in modules:
        doctypes = db.query(DocType).filter(
            DocType.module_id == mod.id,
            DocType.is_active == True
        ).order_by(DocType.sequence).all()
        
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
            
    return sidebar_data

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
def reorder_modules(reorder: ModuleReorder, db: Session = Depends(get_db)):
    """Reorder modules based on a list of IDs."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    for i, mod_id in enumerate(reorder.module_ids):
        try:
            uid = uuid.UUID(mod_id)
            db.query(Module).filter(Module.id == uid).update({"sequence": i})
        except ValueError:
            pass # Invalid UUID string
    db.commit()
    return {"message": "Modules reordered successfully"}

@router.post("/reorder-doctypes")
def reorder_doctypes(reorder: DoctypeReorder, db: Session = Depends(get_db)):
    """Reorder doctypes based on a list of IDs."""
    db.active_schema = "public"
    db.execute(text("SET search_path TO public"))
    for i, dt_id in enumerate(reorder.doctype_ids):
        try:
            uid = uuid.UUID(dt_id)
            db.query(DocType).filter(DocType.id == uid).update({"sequence": i})
        except ValueError:
            pass # Invalid UUID string
    db.commit()
    return {"message": "Doctypes reordered successfully"}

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
