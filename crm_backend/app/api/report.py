"""
Report API — CRUD endpoints
  POST   /api/reports/           create
  GET    /api/reports/           list all
  GET    /api/reports/{id}       get single
  PUT    /api/reports/{id}       update
  DELETE /api/reports/{id}       delete
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user

router = APIRouter()


@router.post("/api/reports/", response_model=schemas.ReportResponse, status_code=201)
def create_report(report_data: schemas.ReportCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_role = current_user.get("role")
    if user_role not in ["Administrator", "System Manager"]:
        raise HTTPException(status_code=403, detail="Only administrators can create reports")
    try:
        db_report = models.Report(
            report_name=report_data.report_name,
            report_type=report_data.report_type or "Report Builder",
            ref_doctype=report_data.ref_doctype,
            reference_report=report_data.reference_report,
            is_standard=report_data.is_standard or "No",
            module=report_data.module,
            disabled=report_data.disabled or False,
            prepared_report=report_data.prepared_report if report_data.prepared_report is not None else True,
            add_translate_data=report_data.add_translate_data or False,
            timeout=report_data.timeout or 1500,
            assigned_to=report_data.assigned_to,
            tags=report_data.tags,
            doc_status=report_data.doc_status or "Draft",
        )
        db.add(db_report)
        db.flush()

        for role_item in report_data.roles:
            if role_item.role:
                db.add(models.ReportRole(report_id=db_report.id, role=role_item.role))

        db.commit()
        db.refresh(db_report)
        return db_report
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error creating report: {str(e)}")


@router.get("/api/reports/", response_model=List[schemas.ReportResponse])
def list_reports(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        user_role = current_user.get("role")
        reports = db.query(models.Report).order_by(models.Report.id.desc()).all()
        
        if user_role in ["Administrator", "System Manager"]:
            return reports
            
        allowed_reports = []
        for report in reports:
            report_roles = [r.role for r in report.roles]
            if "All" in report_roles or user_role in report_roles:
                allowed_reports.append(report)
                
        return allowed_reports
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching reports: {str(e)}")


@router.get("/api/reports/{report_id}", response_model=schemas.ReportResponse)
def get_report(report_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    report = db.query(models.Report).filter(models.Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    user_role = current_user.get("role")
    if user_role not in ["Administrator", "System Manager"]:
        report_roles = [r.role for r in report.roles]
        if "All" not in report_roles and user_role not in report_roles:
            raise HTTPException(status_code=403, detail="You do not have permission to access this report")
            
    return report


@router.put("/api/reports/{report_id}", response_model=schemas.ReportResponse)
def update_report(report_id: int, report_data: schemas.ReportCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_role = current_user.get("role")
    if user_role not in ["Administrator", "System Manager"]:
        raise HTTPException(status_code=403, detail="Only administrators can update reports")
    try:
        db_report = db.query(models.Report).filter(models.Report.id == report_id).first()
        if not db_report:
            raise HTTPException(status_code=404, detail="Report not found")

        db_report.report_name = report_data.report_name
        db_report.report_type = report_data.report_type or "Report Builder"
        db_report.ref_doctype = report_data.ref_doctype
        db_report.reference_report = report_data.reference_report
        db_report.is_standard = report_data.is_standard or "No"
        db_report.module = report_data.module
        db_report.disabled = report_data.disabled or False
        db_report.prepared_report = report_data.prepared_report if report_data.prepared_report is not None else True
        db_report.add_translate_data = report_data.add_translate_data or False
        db_report.timeout = report_data.timeout or 1500
        db_report.assigned_to = report_data.assigned_to
        db_report.tags = report_data.tags
        if report_data.doc_status:
            db_report.doc_status = report_data.doc_status

        # Replace roles
        db.query(models.ReportRole).filter(models.ReportRole.report_id == report_id).delete()
        for role_item in report_data.roles:
            if role_item.role:
                db.add(models.ReportRole(report_id=report_id, role=role_item.role))

        db.commit()
        db.refresh(db_report)
        return db_report
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error updating report: {str(e)}")


@router.delete("/api/reports/{report_id}", status_code=200)
def delete_report(report_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_role = current_user.get("role")
    if user_role not in ["Administrator", "System Manager"]:
        raise HTTPException(status_code=403, detail="Only administrators can delete reports")
    try:
        db_report = db.query(models.Report).filter(models.Report.id == report_id).first()
        if not db_report:
            raise HTTPException(status_code=404, detail="Report not found")
        db.delete(db_report)
        db.commit()
        return {"message": "Report deleted successfully", "id": report_id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error deleting report: {str(e)}")