from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import DocumentNamingSetup
from pydantic import BaseModel

router = APIRouter()

class NamingSetupRequest(BaseModel):
    doctype: str
    series_list: str

@router.get("/api/naming-series-setup/{doctype}")
def get_naming_series(doctype: str, db: Session = Depends(get_db)):
    record = db.query(DocumentNamingSetup).filter(DocumentNamingSetup.doctype == doctype).first()
    if not record:
        return {"doctype": doctype, "series_list": f"{doctype[:3].upper()}-.YYYY.-.#####"}
    return {"doctype": doctype, "series_list": record.series_list}

@router.post("/api/naming-series-setup/update")
def update_naming_series(payload: NamingSetupRequest, db: Session = Depends(get_db)):
    record = db.query(DocumentNamingSetup).filter(DocumentNamingSetup.doctype == payload.doctype).first()
    if record:
        record.series_list = payload.series_list
    else:
        record = DocumentNamingSetup(doctype=payload.doctype, series_list=payload.series_list)
        db.add(record)
    db.commit()
    return {"status": "success", "message": "Naming series updated"}