from pydantic import BaseModel, UUID4
from typing import Optional

class ModuleBase(BaseModel):
    name: str
    label: str
    icon: Optional[str] = None
    sequence: Optional[int] = 0
    is_system: Optional[bool] = False

class ModuleCreate(ModuleBase):
    pass

class ModuleUpdate(BaseModel):
    name: Optional[str] = None
    label: Optional[str] = None
    icon: Optional[str] = None
    sequence: Optional[int] = None
    is_system: Optional[bool] = None

class ModuleOut(ModuleBase):
    id: UUID4

    class Config:
        from_attributes = True

class ModuleReorder(BaseModel):
    module_ids: list[str]

class DoctypeReorder(BaseModel):
    doctype_ids: list[str]
