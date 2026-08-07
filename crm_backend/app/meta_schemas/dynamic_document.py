from pydantic import BaseModel
from typing import Dict, Any
from uuid import UUID

class DynamicDocumentCreate(BaseModel):
    doctype: str
    data: Dict[str, Any]

class DynamicDocumentUpdate(BaseModel):
    data: Dict[str, Any]

class DynamicDocumentOut(BaseModel):
    id: UUID
    doctype: str
    data: Dict[str, Any]

    class Config:
        from_attributes = True
