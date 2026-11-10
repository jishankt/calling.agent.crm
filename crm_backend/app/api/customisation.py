from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.database import get_db
from app.auth import get_current_user
from app.services.customisation_service import resolve_doctype_customisation

router = APIRouter(prefix="/api/customisation", tags=["Customisation Engine"])


class FieldMetadata(BaseModel):
    fieldname: str
    label: str
    fieldtype: str
    options: Optional[str] = None
    is_custom: bool = False
    required: bool = False
    hidden: bool = False
    read_only: bool = False
    default_value: Optional[Any] = None
    placeholder: Optional[str] = None
    custom_column: Optional[str] = None


class SectionMetadata(BaseModel):
    key: str
    label: str
    columns: int = 2
    hidden: bool = False
    read_only: bool = False
    mandatory: bool = False
    is_custom: bool = False
    fields: List[Dict[str, Any]] = []


class CapabilitiesMetadata(BaseModel):
    supports_custom_fields_persistence: bool
    has_custom_fields_column: bool
    is_item_master: bool = False


class CustomisationResolveResponse(BaseModel):
    doctype: str
    metadata_version: int = 1
    fields: List[Dict[str, Any]]
    custom_fields: List[Dict[str, Any]]
    sections: List[Dict[str, Any]]
    property_overrides: Dict[str, Dict[str, Any]]
    layout: Optional[Any] = None
    has_saved_layout: bool
    capabilities: CapabilitiesMetadata


@router.get("/resolve/{doctype}", response_model=CustomisationResolveResponse)
def resolve_customisation(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """
    Central API Resolver:
    Resolves standard schema, custom fields, PropertySetter overrides, and saved layout
    for any DocType within the authenticated user's tenant schema.
    """
    if not doctype or not doctype.strip():
        raise HTTPException(status_code=400, detail="DocType parameter cannot be empty.")

    resolved = resolve_doctype_customisation(doctype=doctype.strip(), db=db, current_user=current_user)
    return resolved
