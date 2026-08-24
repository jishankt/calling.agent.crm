"""
Report API — CRUD endpoints
  POST   /api/reports/           create
  GET    /api/reports/           list all
  GET    /api/reports/{id}       get single
  PUT    /api/reports/{id}       update
  DELETE /api/reports/{id}       delete
"""

from typing import List
import os
import json
import re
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

        for idx, filter_item in enumerate(report_data.filters):
            db.add(models.ReportFilter(
                report_id=db_report.id,
                label=filter_item.label,
                fieldname=filter_item.fieldname,
                fieldtype=filter_item.fieldtype,
                options=filter_item.options,
                mandatory=filter_item.mandatory,
                idx=idx
            ))

        for idx, col_item in enumerate(report_data.columns):
            db.add(models.ReportColumn(
                report_id=db_report.id,
                label=col_item.label,
                fieldname=col_item.fieldname,
                fieldtype=col_item.fieldtype,
                width=col_item.width,
                idx=idx
            ))

        db.commit()
        db.refresh(db_report)
        
        # Scaffolding for Standard Reports
        if db_report.is_standard == "Yes":
            module_name = (db_report.module or "core").lower().replace(" ", "_")
            report_slug = db_report.report_name.lower().replace(" ", "_")
            
            # Base directory for standard reports
            base_dir = os.path.join("app", "standard_reports", module_name, report_slug)
            os.makedirs(base_dir, exist_ok=True)
            
            # 1. Generate .json
            json_path = os.path.join(base_dir, f"{report_slug}.json")
            if not os.path.exists(json_path):
                report_dict = {
                    "report_name": db_report.report_name,
                    "ref_doctype": db_report.ref_doctype,
                    "module": db_report.module,
                    "is_standard": "Yes",
                    "columns": [{"label": c.label, "fieldname": c.fieldname, "fieldtype": c.fieldtype} for c in db_report.columns],
                    "filters": [{"label": f.label, "fieldname": f.fieldname, "fieldtype": f.fieldtype} for f in db_report.filters]
                }
                with open(json_path, "w", encoding="utf-8") as f:
                    json.dump(report_dict, f, indent=4)
                    
            # 2. Generate .py
            py_path = os.path.join(base_dir, f"{report_slug}.py")
            if not os.path.exists(py_path):
                py_content = f'''def execute(filters=None, db=None):
    # Define columns
    columns = [
        {{"label": "Id", "fieldname": "id", "fieldtype": "Int", "width": "auto"}}
    ]
    
    # Fetch/Calculate data
    data = []
    
    return columns, data
'''
                with open(py_path, "w", encoding="utf-8") as f:
                    f.write(py_content)
                    
            # 3. Generate .js
            js_path = os.path.join(base_dir, f"{report_slug}.js")
            if not os.path.exists(js_path):
                js_content = f'''// Custom Frontend Logic for {db_report.report_name}
export default {{
    filters: [],
    onload: function(report) {{
        // Logic to run when report loads
    }},
    formatter: function(value, row, column, data, default_formatter) {{
        // Custom cell formatting logic
        return default_formatter(value, row, column, data);
    }}
}};
'''
                with open(js_path, "w", encoding="utf-8") as f:
                    f.write(js_content)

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

        # Replace filters
        db.query(models.ReportFilter).filter(models.ReportFilter.report_id == report_id).delete()
        for idx, filter_item in enumerate(report_data.filters):
            db.add(models.ReportFilter(
                report_id=report_id,
                label=filter_item.label,
                fieldname=filter_item.fieldname,
                fieldtype=filter_item.fieldtype,
                options=filter_item.options,
                mandatory=filter_item.mandatory,
                idx=idx
            ))

        # Replace columns
        db.query(models.ReportColumn).filter(models.ReportColumn.report_id == report_id).delete()
        for idx, col_item in enumerate(report_data.columns):
            db.add(models.ReportColumn(
                report_id=report_id,
                label=col_item.label,
                fieldname=col_item.fieldname,
                fieldtype=col_item.fieldtype,
                width=col_item.width,
                idx=idx
            ))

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


from fastapi import Request

@router.get("/api/reports/execute/{report_name}")
def execute_report(report_name: str, request: Request, db: Session = Depends(get_db)):
    report = db.query(models.Report).filter(models.Report.report_name == report_name).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    # Standard Report Execution
    if report.is_standard == "Yes":
        module_name = (report.module or "core").lower().replace(" ", "_")
        report_slug = report.report_name.lower().replace(" ", "_")
        
        py_path = os.path.join("app", "standard_reports", module_name, report_slug, f"{report_slug}.py")
        if os.path.exists(py_path):
            import importlib.util
            import sys
            
            spec = importlib.util.spec_from_file_location(report_slug, py_path)
            report_module = importlib.util.module_from_spec(spec)
            sys.modules[report_slug] = report_module
            spec.loader.exec_module(report_module)
            
            # Execute the python script
            query_params = dict(request.query_params)
            try:
                columns, data = report_module.execute(filters=query_params, db=db)
            except Exception as e:
                raise HTTPException(status_code=500, detail=f"Error executing python script: {str(e)}")
            
            # For standard reports, use the columns defined in the script
            # and the filters defined in the database/json configuration
            db_filters = []
            for f in report.filters:
                db_filters.append({
                    "label": f.label,
                    "fieldname": f.fieldname,
                    "fieldtype": f.fieldtype,
                    "options": f.options,
                    "mandatory": f.mandatory
                })
                
            if hasattr(report_module, "get_filters"):
                try:
                    db_filters = report_module.get_filters()
                except Exception:
                    pass
                
            return {
                "report_name": report.report_name,
                "filters": db_filters,
                "columns": columns,
                "data": data
            }

        
    doctype = report.ref_doctype.replace(" ", "")
    model_class = None
    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
            if name.lower() == doctype.lower():
                model_class = obj
                break
                
    if not model_class:
        raise HTTPException(status_code=404, detail=f"DocType '{report.ref_doctype}' not found")

    query = db.query(model_class)
    
    # Apply dynamic filters from request query params
    query_params = dict(request.query_params)
    for key, value in query_params.items():
        if not value:
            continue
            
        if key.startswith("from_"):
            actual_col = key[5:]
            if hasattr(model_class, actual_col):
                column = getattr(model_class, actual_col)
                query = query.filter(column >= value)
        elif key.startswith("to_"):
            actual_col = key[3:]
            if hasattr(model_class, actual_col):
                column = getattr(model_class, actual_col)
                query = query.filter(column <= value)
        else:
            if hasattr(model_class, key):
                column = getattr(model_class, key)
                # Basic string matching if value has %
                if "%" in value:
                    query = query.filter(column.ilike(value))
                else:
                    query = query.filter(column == value)
                 
    data = query.all()
    
    # Auto-generate columns and filters from model_class
    auto_columns = []
    auto_filters = []
    
    important_filter_fields = {
        "date", "customer", "company", "company_tax_id", "doc_status", 
        "status", "assigned_to", "cost_center", "project", "name", "id", "payment_due_date"
    }
    
    for col in model_class.__table__.columns:
        # Map python type to fieldtype
        col_type = str(col.type).lower()
        fieldtype = "Data"
        if "date" in col_type:
            fieldtype = "Date"
        elif col.name.lower() == "id" or col.name.lower().endswith("_id"):
            fieldtype = "Int" if "int" in col_type else "Data"
        elif "float" in col_type or "numeric" in col_type or "int" in col_type:
            fieldtype = "Currency" # Or Int/Float, but Currency is fine for numbers
        elif "boolean" in col_type:
            fieldtype = "Check"
            
        auto_columns.append({
            "label": col.name.replace("_", " ").title(),
            "fieldname": col.name,
            "fieldtype": fieldtype,
            "width": "auto"
        })
        
        if col.name.lower() in important_filter_fields:
            if fieldtype == "Date":
                auto_filters.append({
                    "label": f"From {col.name.replace('_', ' ').title()}",
                    "fieldname": f"from_{col.name}",
                    "fieldtype": "Date",
                    "options": "",
                    "mandatory": False
                })
                auto_filters.append({
                    "label": f"To {col.name.replace('_', ' ').title()}",
                    "fieldname": f"to_{col.name}",
                    "fieldtype": "Date",
                    "options": "",
                    "mandatory": False
                })
            else:
                auto_filters.append({
                    "label": col.name.replace("_", " ").title(),
                    "fieldname": col.name,
                    "fieldtype": fieldtype,
                    "options": "",
                    "mandatory": False
                })
    
    return {
        "report_name": report.report_name,
        "filters": auto_filters,
        "columns": auto_columns,
        "data": data
    }