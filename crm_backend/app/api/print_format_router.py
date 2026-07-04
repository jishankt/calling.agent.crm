# app/api/print_format_router.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
import app.models as models

from pydantic import BaseModel
from typing import Optional

class PrintFormatCreate(BaseModel):
    format_name: str
    doc_type: str
    is_enabled: bool = True
    custom_html: Optional[str] = None

router = APIRouter(prefix="/api/print-format", tags=["Universal Print Format Core"])

@router.post("/setup-create")
def create_print_format(payload: PrintFormatCreate, db: Session = Depends(get_db)):
    # Check for existing format name to avoid unique constraint error
    existing = db.query(models.PrintFormat).filter(models.PrintFormat.format_name == payload.format_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Print format with this name already exists")
        
    new_format = models.PrintFormat(
        format_name=payload.format_name,
        doc_type=payload.doc_type,
        is_enabled=payload.is_enabled,
        custom_html=payload.custom_html
    )
    db.add(new_format)
    db.commit()
    db.refresh(new_format)
    return new_format

@router.get("/details/{format_id}")
def get_print_format_details(format_id: int, db: Session = Depends(get_db)):
    template = db.query(models.PrintFormat).filter(models.PrintFormat.id == format_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Print format not found")
    return template

@router.put("/update/{format_id}")
def update_print_format(format_id: int, payload: PrintFormatCreate, db: Session = Depends(get_db)):
    template = db.query(models.PrintFormat).filter(models.PrintFormat.id == format_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Print format not found")
        
    # Check name collision
    existing = db.query(models.PrintFormat).filter(models.PrintFormat.format_name == payload.format_name, models.PrintFormat.id != format_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Print format with this name already exists")
        
    template.format_name = payload.format_name
    template.doc_type = payload.doc_type
    template.is_enabled = payload.is_enabled
    template.custom_html = payload.custom_html
    db.commit()
    db.refresh(template)
    return template

@router.get("/list")
def list_all_print_formats(db: Session = Depends(get_db)):
    """Returns all print formats across all system modules."""
    return db.query(models.PrintFormat).all()

@router.get("/layouts/{doctype}")
def list_available_formats_for_doctype(doctype: str, db: Session = Depends(get_db)):
    """Returns all enabled printing formats linked to a specific DocType."""
    return db.query(models.PrintFormat).filter(
        models.PrintFormat.doc_type == doctype,
        models.PrintFormat.is_enabled == True
    ).all()

@router.get("/render/{format_id}/{record_id}")
def render_custom_print_format(format_id: int, record_id: str, db: Session = Depends(get_db)):
    """
    Fetches the targeted data record and merges its properties 
    directly into the custom HTML template layout.
    """
    # 1. Fetch the print template configuration
    template = db.query(models.PrintFormat).filter(models.PrintFormat.id == format_id).first()
    if not template or not template.is_enabled:
        raise HTTPException(status_code=404, detail="Print format configuration record not found or disabled.")

    # 2. Dynamically look up the target model table
    model_class = getattr(models, template.doc_type.strip().capitalize(), None)
    if not model_class:
        raise HTTPException(status_code=404, detail="Target business module entity class not found.")

    # 3. Retrieve row entry parameters
    record = db.query(model_class).filter(model_class.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Target record entry not found.")

    # 4. Convert model properties into a clean dictionary map
    data_map = {col.name: getattr(record, col.name, "") for col in model_class.__table__.columns}

    # 5. Fallback template if custom_html is left empty
    compiled_html = template.custom_html
    if not compiled_html:
        # Fallback layout if no custom HTML is written
        fields_str = "".join([f"<p><b>{k.upper()}:</b> {v}</p>" for k, v in data_map.items()])
        compiled_html = f"<div><h1>{template.doc_type} Summary</h1>{fields_str}</div>"
    else:
        # 6. Parse placeholders inside your HTML blocks safely using Jinja2
        try:
            from jinja2 import Template
            jinja_template = Template(compiled_html)
            compiled_html = jinja_template.render(doc=data_map, **data_map)
        except Exception as e:
            raise HTTPException(
                status_code=400, 
                detail=f"Template formatting error: {str(e)}"
            )

    return {"id": record_id, "html": compiled_html}