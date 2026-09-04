from pydantic import BaseModel, UUID4
from typing import Optional

class DocTypeBase(BaseModel):
    name: str
    label: str
    module_id: Optional[UUID4] = None
    route: Optional[str] = None
    icon: Optional[str] = None
    is_system: bool = False
    is_custom: bool = False
    is_single: bool = False
    table_name: Optional[str] = None
    backend_model: Optional[str] = None
    frontend_component: Optional[str] = None
    is_active: bool = True
    sequence: int = 0
    description: Optional[str] = None

class DocTypeCreate(DocTypeBase):
    pass

class DocTypeUpdate(BaseModel):
    name: Optional[str] = None
    label: Optional[str] = None
    module_id: Optional[UUID4] = None
    route: Optional[str] = None
    icon: Optional[str] = None
    is_system: Optional[bool] = None
    is_custom: Optional[bool] = None
    is_single: Optional[bool] = None
    table_name: Optional[str] = None
    backend_model: Optional[str] = None
    frontend_component: Optional[str] = None
    is_active: Optional[bool] = None
    sequence: Optional[int] = None
    description: Optional[str] = None

class DocTypeOut(DocTypeBase):
    id: UUID4

    class Config:
        from_attributes = True
