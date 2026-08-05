from pydantic import BaseModel, UUID4, ConfigDict
from typing import Optional

class DocFieldBase(BaseModel):
    fieldname: str
    fieldtype: str
    label: str
    reqd: bool = False
    options: Optional[str] = None
    default_value: Optional[str] = None
    read_only: bool = False
    hidden: bool = False
    sequence: int = 0
    description: Optional[str] = None

class DocFieldCreate(DocFieldBase):
    doctype_id: UUID4

class DocFieldUpdate(BaseModel):
    fieldname: Optional[str] = None
    fieldtype: Optional[str] = None
    label: Optional[str] = None
    reqd: Optional[bool] = None
    options: Optional[str] = None
    default_value: Optional[str] = None
    read_only: Optional[bool] = None
    hidden: Optional[bool] = None
    sequence: Optional[int] = None
    description: Optional[str] = None

class DocFieldOut(DocFieldBase):
    id: UUID4
    doctype_id: UUID4

    model_config = ConfigDict(from_attributes=True)
