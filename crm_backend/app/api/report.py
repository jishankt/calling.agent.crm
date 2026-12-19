"""
Report API — CRUD endpoints
  POST   /api/reports/           create
  GET    /api/reports/           list all
  GET    /api/reports/{id}       get single
  PUT    /api/reports/{id}       update
  DELETE /api/reports/{id}       delete
"""

from datetime import date
from typing import List, Optional
import os
import json
import re
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session
from sqlalchemy import text

from app import models, schemas
from app.database import get_db, SessionLocal
from app.auth import get_current_user
from app.permissions import check_doc_permission
from app.services.accounting_report_service import (
    get_accounts_payable_report,
    get_accounts_receivable_report,
)

ADMIN_ROLES = ["Administrator", "System Manager", "super_admin", "admin"]

router = APIRouter()


@router.get("/api/reports/accounts-payable")
def accounts_payable_report(
    report_date: Optional[date] = Query(None, description="Report as-of date (YYYY-MM-DD)"),
    party: Optional[str] = Query(None, description="Filter by supplier"),
    cost_center: Optional[str] = Query(None, description="Filter by cost center"),
    payable_account: Optional[str] = Query(None, description="Filter by payable account"),
    ageing_based_on: str = Query("Due Date", description="Ageing basis: 'Due Date' or 'Posting Date'"),
    ageing_range: Optional[str] = Query(None, description="Comma-separated ageing thresholds, e.g. '30,60,90,120'"),
    group_by_supplier: bool = Query(False, description="Group rows by supplier"),
    in_party_currency: bool = Query(False, description="Display amounts in party/transaction currency"),
    limit: int = Query(500, ge=1, le=5000),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Report", "read")
    try:
        return get_accounts_payable_report(
            db=db,
            report_date=report_date,
            party=party,
            cost_center=cost_center,
            payable_account=payable_account,
            ageing_based_on=ageing_based_on,
            ageing_range=ageing_range,
            group_by_supplier=group_by_supplier,
            in_party_currency=in_party_currency,
            limit=limit,
            offset=offset,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/api/reports/accounts-receivable")
def accounts_receivable_report(
    report_date: Optional[date] = Query(None, description="Report as-of date (YYYY-MM-DD)"),
    party: Optional[str] = Query(None, description="Filter by customer"),
    cost_center: Optional[str] = Query(None, description="Filter by cost center"),
    receivable_account: Optional[str] = Query(None, description="Filter by receivable account"),
    ageing_based_on: str = Query("Due Date", description="Ageing basis: 'Due Date' or 'Posting Date'"),
    ageing_range: Optional[str] = Query(None, description="Comma-separated ageing thresholds, e.g. '30,60,90,120'"),
    group_by_customer: bool = Query(False, description="Group rows by customer"),
    in_party_currency: bool = Query(False, description="Display amounts in party/transaction currency"),
    limit: int = Query(500, ge=1, le=5000),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Report", "read")
    try:
        return get_accounts_receivable_report(
            db=db,
            report_date=report_date,
            party=party,
            cost_center=cost_center,
            receivable_account=receivable_account,
            ageing_based_on=ageing_based_on,
            ageing_range=ageing_range,
            group_by_customer=group_by_customer,
            in_party_currency=in_party_currency,
            limit=limit,
            offset=offset,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/api/reports/", response_model=schemas.ReportResponse, status_code=201)
def create_report(report_data: schemas.ReportCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_role = current_user.get("role")
    if user_role not in ["Administrator", "System Manager", "super_admin", "admin"]:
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
def list_reports(request: Request, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        from sqlalchemy.orm import joinedload
        user_role = current_user.get("role")
        user_id = current_user.get("user_id") or current_user.get("id")

        reports = db.query(models.Report).options(
            joinedload(models.Report.roles),
            joinedload(models.Report.filters),
            joinedload(models.Report.columns),
        ).order_by(models.Report.id.desc()).all()

        # Ensure standard seeded reports exist in the active tenant schema
        from app.seed_reports import REPORTS_DATA, seed_reports
        existing_names = {r.report_name for r in reports}
        if any(item["report_name"] not in existing_names for item in REPORTS_DATA):
            try:
                seed_reports(db)
                reports = db.query(models.Report).options(
                    joinedload(models.Report.roles),
                    joinedload(models.Report.filters),
                    joinedload(models.Report.columns),
                ).order_by(models.Report.id.desc()).all()
            except Exception:
                db.rollback()

        # If reports are empty and user is admin/super_admin, scan schemas to find report definitions
        if not reports and user_role in ADMIN_ROLES:
            db_scan = SessionLocal()
            try:
                # Try user's own comp schema first
                if user_id:
                    try:
                        db_scan.execute(text(f'SET search_path TO "comp_{user_id}", public'))
                        reports = db_scan.query(models.Report).options(
                            joinedload(models.Report.roles),
                            joinedload(models.Report.filters),
                            joinedload(models.Report.columns),
                        ).order_by(models.Report.id.desc()).all()
                        for r in reports:
                            _ = r.roles, r.filters, r.columns
                    except Exception:
                        db_scan.rollback()

                # If still no reports, scan ALL comp_ schemas to find definitions (strictly for super_admin)
                if not reports and user_role == "super_admin":
                    db_scan.execute(text("SET search_path TO public"))
                    schemas_res = db_scan.execute(text(
                        "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' ORDER BY schema_name"
                    )).fetchall()
                    for row in schemas_res:
                        schema = row[0]
                        try:
                            db_scan.execute(text(f'SET search_path TO "{schema}", public'))
                            schema_reports = db_scan.query(models.Report).options(
                                joinedload(models.Report.roles),
                                joinedload(models.Report.filters),
                                joinedload(models.Report.columns),
                            ).order_by(models.Report.id.desc()).all()
                            if schema_reports:
                                for r in schema_reports:
                                    _ = r.roles, r.filters, r.columns
                                reports = schema_reports
                                break
                        except Exception:
                            db_scan.rollback()
                            continue
            finally:
                db_scan.close()

        if user_role in ADMIN_ROLES:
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
    from sqlalchemy.orm import joinedload
    user_role = current_user.get("role")
    user_id = current_user.get("user_id") or current_user.get("id")

    report = db.query(models.Report).options(
        joinedload(models.Report.roles),
        joinedload(models.Report.filters),
        joinedload(models.Report.columns),
    ).filter(models.Report.id == report_id).first()

    # If report not found and user is admin/super_admin, scan schemas to find report definition
    if not report and user_role in ADMIN_ROLES:
        db_scan = SessionLocal()
        try:
            # Try user's own comp schema first
            if user_id:
                try:
                    db_scan.execute(text(f'SET search_path TO "comp_{user_id}", public'))
                    report = db_scan.query(models.Report).options(
                        joinedload(models.Report.roles),
                        joinedload(models.Report.filters),
                        joinedload(models.Report.columns),
                    ).filter(models.Report.id == report_id).first()
                except Exception:
                    db_scan.rollback()

            # If still not found, scan ALL comp_ schemas
            if not report and user_role == "super_admin":
                db_scan.execute(text("SET search_path TO public"))
                schemas_res = db_scan.execute(text(
                    "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' ORDER BY schema_name"
                )).fetchall()
                for row in schemas_res:
                    schema = row[0]
                    try:
                        db_scan.execute(text(f'SET search_path TO "{schema}", public'))
                        schema_report = db_scan.query(models.Report).options(
                            joinedload(models.Report.roles),
                            joinedload(models.Report.filters),
                            joinedload(models.Report.columns),
                        ).filter(models.Report.id == report_id).first()
                        if schema_report:
                            report = schema_report
                            break
                    except Exception:
                        db_scan.rollback()
                        continue
        finally:
            db_scan.close()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    if user_role not in ADMIN_ROLES:
        report_roles = [r.role for r in report.roles]
        if "All" not in report_roles and user_role not in report_roles:
            raise HTTPException(status_code=403, detail="You do not have permission to access this report")
            
    return report


@router.put("/api/reports/{report_id}", response_model=schemas.ReportResponse)
def update_report(report_id: int, report_data: schemas.ReportCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_role = current_user.get("role")
    if user_role not in ["Administrator", "System Manager", "super_admin", "admin"]:
        raise HTTPException(status_code=403, detail="Only administrators can update reports")
    try:
        if user_role == "super_admin":
            db_scan = SessionLocal()
            found_schema = None
            try:
                db_scan.execute(text("SET search_path TO public"))
                schemas_res = db_scan.execute(text(
                    "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' ORDER BY schema_name"
                )).fetchall()
                for row in schemas_res:
                    schema = row[0]
                    try:
                        db_scan.execute(text(f'SET search_path TO "{schema}", public'))
                        schema_report = db_scan.query(models.Report).filter(models.Report.id == report_id).first()
                        if schema_report:
                            found_schema = schema
                            break
                    except Exception:
                        db_scan.rollback()
            finally:
                db_scan.close()
            
            if found_schema:
                db.execute(text(f'SET search_path TO "{found_schema}", public'))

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
    if user_role not in ["Administrator", "System Manager", "super_admin", "admin"]:
        raise HTTPException(status_code=403, detail="Only administrators can delete reports")
    try:
        if user_role == "super_admin":
            db_scan = SessionLocal()
            found_schema = None
            try:
                db_scan.execute(text("SET search_path TO public"))
                schemas_res = db_scan.execute(text(
                    "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' ORDER BY schema_name"
                )).fetchall()
                for row in schemas_res:
                    schema = row[0]
                    try:
                        db_scan.execute(text(f'SET search_path TO "{schema}", public'))
                        schema_report = db_scan.query(models.Report).filter(models.Report.id == report_id).first()
                        if schema_report:
                            found_schema = schema
                            break
                    except Exception:
                        db_scan.rollback()
            finally:
                db_scan.close()
            
            if found_schema:
                db.execute(text(f'SET search_path TO "{found_schema}", public'))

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

@router.get("/api/reports/available_fields/{doctype}")
def get_available_fields(
    doctype: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get available fields dynamically from model class or docfields."""
    if not (
        check_doc_permission(db, current_user, "Report", "read", raise_exception=False)
        or check_doc_permission(db, current_user, doctype, "read", raise_exception=False)
    ):
        raise HTTPException(status_code=403, detail=f"Not authorized to view fields for {doctype}")
    doctype_clean = doctype.replace(" ", "")
    model_class = None
    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
            if name.lower() == doctype_clean.lower():
                model_class = obj
                break
                
    if not model_class:
        raise HTTPException(status_code=404, detail=f"DocType '{doctype}' not found")
        
    auto_columns = []
    for col in model_class.__table__.columns:
        col_type = str(col.type).lower()
        fieldtype = "Data"
        if "date" in col_type:
            fieldtype = "Date"
        elif col.name.lower() == "id" or col.name.lower().endswith("_id"):
            fieldtype = "Int" if "int" in col_type else "Data"
        elif "float" in col_type or "numeric" in col_type or "int" in col_type:
            if any(x in col.name.lower() for x in ["qty", "quantity", "percentage", "points"]):
                fieldtype = "Float" if "float" in col_type or "numeric" in col_type else "Int"
            else:
                fieldtype = "Currency"
        elif "boolean" in col_type:
            fieldtype = "Check"
            
        auto_columns.append({
            "label": col.name.replace("_", " ").title(),
            "fieldname": col.name,
            "fieldtype": fieldtype,
            "width": "auto"
        })
        
    # Find child table relationships
    from sqlalchemy import inspect
    mapper = inspect(model_class)
    for rel in mapper.relationships:
        if rel.uselist:  # One-to-many relationship (child table)
            child_model = rel.mapper.class_
            for col in child_model.__table__.columns:
                # Skip typical foreign keys or primary keys for cleaner UI
                if col.name == 'id' or col.name.endswith('_id'):
                    continue
                    
                col_type = str(col.type).lower()
                fieldtype = "Data"
                if "date" in col_type:
                    fieldtype = "Date"
                elif "float" in col_type or "numeric" in col_type or "int" in col_type:
                    if any(x in col.name.lower() for x in ["qty", "quantity", "percentage", "points"]):
                        fieldtype = "Float" if "float" in col_type or "numeric" in col_type else "Int"
                    else:
                        fieldtype = "Currency"
                elif "boolean" in col_type:
                    fieldtype = "Check"
                
                label_prefix = rel.key.replace('_', ' ').title()
                col_label = col.name.replace('_', ' ').title()
                
                auto_columns.append({
                    "label": f"{label_prefix} - {col_label}",
                    "fieldname": f"{rel.key}.{col.name}",
                    "fieldtype": fieldtype,
                    "width": "auto"
                })
        
    # Inject dynamic tax columns as main-row fields
    if doctype_clean.lower() == "salesinvoice":
        tax_accounts = db.query(models.SalesInvoiceTax.account_head).filter(models.SalesInvoiceTax.account_head != None).distinct().all()
        for (acc,) in tax_accounts:
            if acc:
                safe_fieldname = "dynamic_tax_" + "".join(e for e in acc.lower().replace(" ", "_") if e.isalnum() or e == "_")
                auto_columns.append({
                    "label": f"{acc} (Tax)",
                    "fieldname": safe_fieldname,
                    "fieldtype": "Currency",
                    "width": "auto"
                })
    elif doctype_clean.lower() == "purchaseinvoice":
        tax_accounts = db.query(models.PurchaseInvoiceTax.account_head).filter(models.PurchaseInvoiceTax.account_head != None).distinct().all()
        for (acc,) in tax_accounts:
            if acc:
                safe_fieldname = "dynamic_tax_" + "".join(e for e in acc.lower().replace(" ", "_") if e.isalnum() or e == "_")
                auto_columns.append({
                    "label": f"{acc} (Tax)",
                    "fieldname": safe_fieldname,
                    "fieldtype": "Currency",
                    "width": "auto"
                })
    elif doctype_clean.lower() == "stockledgerentry":
        extra_fields = [
            {"label": "Item Name", "fieldname": "item_name", "fieldtype": "Data", "width": "auto"},
            {"label": "Item Group", "fieldname": "item_group", "fieldtype": "Link", "options": "Item Group", "width": "auto"},
            {"label": "Brand", "fieldname": "brand", "fieldtype": "Data", "width": "auto"},
            {"label": "Description", "fieldname": "description", "fieldtype": "Data", "width": "auto"},
            {"label": "Stock UOM", "fieldname": "stock_uom", "fieldtype": "Link", "options": "UOM", "width": "auto"},
            {"label": "In Qty", "fieldname": "in_qty", "fieldtype": "Float", "width": "auto"},
            {"label": "Out Qty", "fieldname": "out_qty", "fieldtype": "Float", "width": "auto"},
            {"label": "Avg Rate (Balance Stock)", "fieldname": "avg_rate", "fieldtype": "Currency", "width": "auto"},
            {"label": "Valuation Rate", "fieldname": "valuation_rate", "fieldtype": "Currency", "width": "auto"},
            {"label": "Batch", "fieldname": "batch_no", "fieldtype": "Data", "width": "auto"},
            {"label": "Serial No", "fieldname": "serial_no", "fieldtype": "Data", "width": "auto"},
            {"label": "Serial and Batch Bundle", "fieldname": "serial_and_batch_bundle", "fieldtype": "Data", "width": "auto"},
            {"label": "Project", "fieldname": "project", "fieldtype": "Link", "options": "Project", "width": "auto"}
        ]
        existing_fieldnames = {c["fieldname"] for c in auto_columns}
        for ef in extra_fields:
            if ef["fieldname"] not in existing_fieldnames:
                auto_columns.append(ef)

    return auto_columns


@router.get("/api/reports/execute/{report_name}")
def execute_report(report_name: str, request: Request, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    from sqlalchemy.orm import joinedload
    check_doc_permission(db, current_user, "Report", "read")
    user_role = current_user.get("role")
    user_id = current_user.get("user_id") or current_user.get("id")

    if report_name == "Trial Balance":
        from app.standard_reports.accounts.trial_balance.trial_balance import execute as execute_tb
        qp = dict(request.query_params)
        columns, data = execute_tb(filters=qp, db=db)
        filters_def = [
            {"label": "Company", "fieldname": "company", "fieldtype": "Link", "options": "Company", "mandatory": False},
            {"label": "Fiscal Year", "fieldname": "fiscal_year", "fieldtype": "Link", "options": "Fiscal Year", "mandatory": False},
            {"label": "From Date", "fieldname": "from_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "To Date", "fieldname": "to_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Link", "options": "Cost Center", "mandatory": False},
            {"label": "Project", "fieldname": "project", "fieldtype": "Link", "options": "Project", "mandatory": False},
            {"label": "Finance Book", "fieldname": "finance_book", "fieldtype": "Data", "options": "", "mandatory": False},
            {"label": "Currency", "fieldname": "presentation_currency", "fieldtype": "Link", "options": "Currency", "mandatory": False},
            {"label": "With Period Closing Entry For Opening Balances", "fieldname": "with_period_closing_entry_for_opening", "fieldtype": "Check", "options": "", "mandatory": False, "default": 1},
            {"label": "Period Closing Entry For Current Period", "fieldname": "with_period_closing_entry_for_current_period", "fieldtype": "Check", "options": "", "mandatory": False, "default": 1},
            {"label": "Show Zero Values", "fieldname": "show_zero_values", "fieldtype": "Check", "options": "", "mandatory": False, "default": 0},
            {"label": "Show Unclosed Fiscal Year's P&L Balances", "fieldname": "show_unclosed_fy_pl_balances", "fieldtype": "Check", "options": "", "mandatory": False, "default": 0},
            {"label": "Include Default FB Entries", "fieldname": "include_default_fb_entries", "fieldtype": "Check", "options": "", "mandatory": False, "default": 1},
            {"label": "Show Net Values in Opening and Closing Columns", "fieldname": "show_net_values", "fieldtype": "Check", "options": "", "mandatory": False, "default": 1},
            {"label": "Show Group Accounts", "fieldname": "show_group_accounts", "fieldtype": "Check", "options": "", "mandatory": False, "default": 1},
        ]
        return {
            "id": None,
            "ref_doctype": "GL Entry",
            "report_name": "Trial Balance",
            "filters": filters_def,
            "columns": columns,
            "data": data,
        }

    if report_name == "Cash Flow":
        from app.standard_reports.accounts.cash_flow.cash_flow import execute as execute_cash_flow
        qp = dict(request.query_params)
        columns, data = execute_cash_flow(filters=qp, db=db)
        net_ops = next((r["period_value"] for r in data if r.get("account") == "Net Cash from Operations"), 0.0)
        net_inv = next((r["period_value"] for r in data if r.get("account") == "Net Cash from Investing"), 0.0)
        net_fin = next((r["period_value"] for r in data if r.get("account") == "Net Cash from Financing"), 0.0)
        net_chg = next((r["period_value"] for r in data if r.get("account") == "Net Change in Cash"), 0.0)
        report_summary = [
            {"label": "Cash Flow from Operations", "value": net_ops, "indicator": "green" if net_ops >= 0 else "red"},
            {"label": "Cash Flow from Investing", "value": net_inv, "indicator": "default"},
            {"label": "Cash Flow from Financing", "value": net_fin, "indicator": "default"},
            {"label": "Net Change in Cash", "value": net_chg, "indicator": "green" if net_chg >= 0 else "red"},
        ]
        filters_def = [
            {"label": "Company", "fieldname": "company", "fieldtype": "Link", "options": "Company", "mandatory": False},
            {"label": "Filter Based On", "fieldname": "filter_based_on", "fieldtype": "Select", "options": "Fiscal Year\nDate Range", "mandatory": False},
            {"label": "From Fiscal Year", "fieldname": "from_fiscal_year", "fieldtype": "Link", "options": "Fiscal Year", "mandatory": False},
            {"label": "To Fiscal Year", "fieldname": "to_fiscal_year", "fieldtype": "Link", "options": "Fiscal Year", "mandatory": False},
            {"label": "Start Date", "fieldname": "period_start_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "End Date", "fieldname": "period_end_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "Periodicity", "fieldname": "periodicity", "fieldtype": "Select", "options": "Monthly\nQuarterly\nHalf-Yearly\nYearly", "mandatory": False},
            {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Link", "options": "Cost Center", "mandatory": False},
            {"label": "Project", "fieldname": "project", "fieldtype": "Link", "options": "Project", "mandatory": False},
            {"label": "Include Default FB Entries", "fieldname": "include_default_book_entries", "fieldtype": "Check", "options": "", "mandatory": False, "default": 1},
            {"label": "Show Opening and Closing Balance", "fieldname": "show_opening_and_closing_balance", "fieldtype": "Check", "options": "", "mandatory": False, "default": 0},
        ]
        return {
            "id": None,
            "ref_doctype": "Account",
            "report_name": "Cash Flow",
            "filters": filters_def,
            "columns": columns,
            "data": data,
            "report_summary": report_summary,
        }

    if report_name == "Profit and Loss Statement":
        from app.standard_reports.accounts.profit_and_loss_statement.profit_and_loss_statement import execute as execute_pl
        qp = dict(request.query_params)
        columns, data = execute_pl(filters=qp, db=db)
        total_income = next((r["period_value"] for r in data if r.get("account") == "Total Income (Credit)"), 0.0)
        total_expense = next((r["period_value"] for r in data if r.get("account") == "Total Expense (Debit)"), 0.0)
        net_profit = total_income - total_expense
        report_summary = [
            {"label": "Total Income This Year", "value": total_income, "indicator": "default"},
            {"label": "Total Expense This Year", "value": total_expense, "indicator": "default"},
            {"label": "Profit This Year", "value": net_profit, "indicator": "green" if net_profit >= 0 else "red"},
        ]
        filters_def = [
            {"label": "Company", "fieldname": "company", "fieldtype": "Link", "options": "Company", "mandatory": False},
            {"label": "Finance Book", "fieldname": "finance_book", "fieldtype": "Data", "options": "", "mandatory": False},
            {"label": "Filter Based On", "fieldname": "filter_based_on", "fieldtype": "Select", "options": "Fiscal Year\nDate Range", "mandatory": False},
            {"label": "From Fiscal Year", "fieldname": "from_fiscal_year", "fieldtype": "Link", "options": "Fiscal Year", "mandatory": False},
            {"label": "To Fiscal Year", "fieldname": "to_fiscal_year", "fieldtype": "Link", "options": "Fiscal Year", "mandatory": False},
            {"label": "Start Date", "fieldname": "period_start_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "End Date", "fieldname": "period_end_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "Periodicity", "fieldname": "periodicity", "fieldtype": "Select", "options": "Monthly\nQuarterly\nHalf-Yearly\nYearly", "mandatory": False},
            {"label": "Currency", "fieldname": "presentation_currency", "fieldtype": "Link", "options": "Currency", "mandatory": False},
            {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Link", "options": "Cost Center", "mandatory": False},
            {"label": "Project", "fieldname": "project", "fieldtype": "Link", "options": "Project", "mandatory": False},
            {"label": "Report View", "fieldname": "selected_view", "fieldtype": "Select", "options": "Report View\nGrowth View\nMargin View", "mandatory": False},
            {"label": "Accumulated Values", "fieldname": "accumulated_values", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Include Default FB Entries", "fieldname": "include_default_book_entries", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Show zero values", "fieldname": "show_zero_values", "fieldtype": "Check", "options": "", "mandatory": False},
        ]
        return {
            "id": None,
            "ref_doctype": "Account",
            "report_name": "Profit and Loss Statement",
            "filters": filters_def,
            "columns": columns,
            "data": data,
            "report_summary": report_summary,
        }

    if report_name == "General Ledger":
        from app.standard_reports.accounts.general_ledger.general_ledger import execute as execute_general_ledger
        qp = dict(request.query_params)
        columns, data = execute_general_ledger(filters=qp, db=db)
        filters_def = [
            {"label": "Company", "fieldname": "company", "fieldtype": "Link", "options": "Company", "mandatory": False},
            {"label": "Finance Book", "fieldname": "finance_book", "fieldtype": "Data", "options": "", "mandatory": False},
            {"label": "From Date", "fieldname": "from_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "To Date", "fieldname": "to_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "Account", "fieldname": "account", "fieldtype": "Data", "options": "", "mandatory": False},
            {"label": "Voucher No", "fieldname": "voucher_no", "fieldtype": "Data", "options": "", "mandatory": False},
            {"label": "Against Voucher No", "fieldname": "against_voucher_no", "fieldtype": "Data", "options": "", "mandatory": False},
            {"label": "Party Type", "fieldname": "party_type", "fieldtype": "Select", "options": "Customer\nSupplier", "mandatory": False},
            {"label": "Party", "fieldname": "party", "fieldtype": "Data", "options": "", "mandatory": False},
            {"label": "Categorize by", "fieldname": "group_by", "fieldtype": "Select", "options": "Categorize by Voucher (Consolidated)\nCategorize by Account\nCategorize by Party", "mandatory": False},
            {"label": "Currency", "fieldname": "currency", "fieldtype": "Link", "options": "Currency", "mandatory": False},
            {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Link", "options": "Cost Center", "mandatory": False},
            {"label": "Project", "fieldname": "project", "fieldtype": "Link", "options": "Project", "mandatory": False},
            {"label": "Consider Accounting Dimensions", "fieldname": "include_dimensions", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Show Opening Entries", "fieldname": "show_opening_entries", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Include Default FB Entries", "fieldname": "include_default_book_entries", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Show Cancelled Entries", "fieldname": "show_cancelled_entries", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Show Net Values in Party Account", "fieldname": "show_net_values_in_party_account", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Show Credit / Debit in Company Currency", "fieldname": "show_amount_in_company_currency", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Add Columns in Transaction Currency", "fieldname": "add_values_in_transaction_currency", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Show Remarks", "fieldname": "show_remarks", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Ignore Exchange Rate Revaluation and Gain / Loss Journals", "fieldname": "ignore_err", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Ignore System Generated Credit / Debit Notes", "fieldname": "ignore_cr_dr_notes", "fieldtype": "Check", "options": "", "mandatory": False},
        ]
        return {
            "id": None,
            "ref_doctype": "Journal Entry",
            "report_name": "General Ledger",
            "filters": filters_def,
            "columns": columns,
            "data": data,
        }

    if report_name == "Balance Sheet":
        from app.standard_reports.accounts.balance_sheet.balance_sheet import execute as execute_balance_sheet
        qp = dict(request.query_params)
        columns, data = execute_balance_sheet(filters=qp, db=db)
        total_asset = next((r["period_value"] for r in data if r.get("account") == "Total Asset (Debit)"), 0.0)
        total_liab = next((r["period_value"] for r in data if r.get("account") == "Total Liability (Credit)"), 0.0)
        total_eq = next((r["period_value"] for r in data if r.get("account") == "Total Equity (Credit)"), 0.0)
        provisional_pl = total_asset - (total_liab + total_eq)
        report_summary = [
            {"label": "Total Asset", "value": total_asset, "indicator": "default"},
            {"label": "Total Liability", "value": total_liab, "indicator": "default"},
            {"label": "Total Equity", "value": total_eq, "indicator": "default"},
            {"label": "Provisional Profit / Loss (Credit)", "value": provisional_pl, "indicator": "green" if provisional_pl >= 0 else "red"},
        ]
        filters_def = [
            {"label": "Company", "fieldname": "company", "fieldtype": "Link", "options": "Company", "mandatory": False},
            {"label": "Finance Book", "fieldname": "finance_book", "fieldtype": "Data", "options": "", "mandatory": False},
            {"label": "Filter Based On", "fieldname": "filter_based_on", "fieldtype": "Select", "options": "Fiscal Year\nDate Range", "mandatory": False},
            {"label": "From Fiscal Year", "fieldname": "from_fiscal_year", "fieldtype": "Link", "options": "Fiscal Year", "mandatory": False},
            {"label": "To Fiscal Year", "fieldname": "to_fiscal_year", "fieldtype": "Link", "options": "Fiscal Year", "mandatory": False},
            {"label": "Start Date", "fieldname": "period_start_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "End Date", "fieldname": "period_end_date", "fieldtype": "Date", "options": "", "mandatory": False},
            {"label": "Periodicity", "fieldname": "periodicity", "fieldtype": "Select", "options": "Monthly\nQuarterly\nHalf-Yearly\nYearly", "mandatory": False},
            {"label": "Currency", "fieldname": "presentation_currency", "fieldtype": "Link", "options": "Currency", "mandatory": False},
            {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Link", "options": "Cost Center", "mandatory": False},
            {"label": "Project", "fieldname": "project", "fieldtype": "Link", "options": "Project", "mandatory": False},
            {"label": "Report View", "fieldname": "selected_view", "fieldtype": "Select", "options": "Report View\nGrowth View\nMargin View", "mandatory": False},
            {"label": "Accumulated Values", "fieldname": "accumulated_values", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Include Default FB Entries", "fieldname": "include_default_book_entries", "fieldtype": "Check", "options": "", "mandatory": False},
            {"label": "Show zero values", "fieldname": "show_zero_values", "fieldtype": "Check", "options": "", "mandatory": False},
        ]
        return {
            "id": None,
            "ref_doctype": "Account",
            "report_name": "Balance Sheet",
            "filters": filters_def,
            "columns": columns,
            "data": data,
            "report_summary": report_summary,
        }

    if report_name in ("Accounts Payable", "Accounts Receivable"):
        qp = dict(request.query_params)
        r_date = None
        if qp.get("report_date"):
            try:
                r_date = date.fromisoformat(qp["report_date"])
            except ValueError:
                r_date = None
        if report_name == "Accounts Payable":
            res = get_accounts_payable_report(
                db=db,
                report_date=r_date,
                party=qp.get("party") or None,
                cost_center=qp.get("cost_center") or None,
                payable_account=qp.get("payable_account") or None,
                ageing_based_on=qp.get("ageing_based_on") or "Due Date",
                ageing_range=qp.get("ageing_range") or None,
                group_by_supplier=str(qp.get("group_by_supplier", "")).lower() in ("true", "1"),
                in_party_currency=str(qp.get("in_party_currency", "")).lower() in ("true", "1"),
            )
            filters_def = [
                {"label": "Report Date", "fieldname": "report_date", "fieldtype": "Date", "options": "", "mandatory": False},
                {"label": "Supplier", "fieldname": "party", "fieldtype": "Data", "options": "", "mandatory": False},
                {"label": "Payable Account", "fieldname": "payable_account", "fieldtype": "Data", "options": "", "mandatory": False},
                {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Data", "options": "", "mandatory": False},
                {"label": "Group by Supplier", "fieldname": "group_by_supplier", "fieldtype": "Check", "options": "", "mandatory": False},
            ]
            ref_doctype = "Purchase Invoice"
        else:
            res = get_accounts_receivable_report(
                db=db,
                report_date=r_date,
                party=qp.get("party") or None,
                cost_center=qp.get("cost_center") or None,
                receivable_account=qp.get("receivable_account") or None,
                ageing_based_on=qp.get("ageing_based_on") or "Due Date",
                ageing_range=qp.get("ageing_range") or None,
                group_by_customer=str(qp.get("group_by_customer", "")).lower() in ("true", "1"),
                in_party_currency=str(qp.get("in_party_currency", "")).lower() in ("true", "1"),
            )
            filters_def = [
                {"label": "Report Date", "fieldname": "report_date", "fieldtype": "Date", "options": "", "mandatory": False},
                {"label": "Customer", "fieldname": "party", "fieldtype": "Data", "options": "", "mandatory": False},
                {"label": "Receivable Account", "fieldname": "receivable_account", "fieldtype": "Data", "options": "", "mandatory": False},
                {"label": "Cost Center", "fieldname": "cost_center", "fieldtype": "Data", "options": "", "mandatory": False},
                {"label": "Group by Customer", "fieldname": "group_by_customer", "fieldtype": "Check", "options": "", "mandatory": False},
            ]
            ref_doctype = "Sales Invoice"

        col_defs = [
            {
                "label": c,
                "fieldname": (
                    f"range_{c.lower().replace('-', '_')}"
                    if c in ("0-30", "31-60", "61-90", "91-120", "121-Above")
                    else c.lower().replace(" (", "_").replace(")", "").replace("-", "_").replace(" ", "_")
                ),
                "fieldtype": "Currency" if c in ("Invoiced Amount", "Paid Amount", "Debit Note", "Credit Note", "Outstanding Amount", "0-30", "31-60", "61-90", "91-120", "121-Above") else "Data",
                "width": "auto",
            }
            for c in res.get("columns", [])
        ]

        return {
            "id": None,
            "ref_doctype": ref_doctype,
            "report_name": report_name,
            "filters": filters_def,
            "columns": col_defs,
            "data": res.get("data", []),
        }

    report = db.query(models.Report).options(
        joinedload(models.Report.roles),
        joinedload(models.Report.filters),
        joinedload(models.Report.columns),
    ).filter(models.Report.report_name == report_name).first()

    # If report not found and user is admin/super_admin, scan schemas to find report definition
    if not report and user_role in ADMIN_ROLES:
        db_scan = SessionLocal()
        try:
            # Try user's own comp schema first
            if user_id:
                try:
                    db_scan.execute(text(f'SET search_path TO "comp_{user_id}", public'))
                    report = db_scan.query(models.Report).options(
                        joinedload(models.Report.roles),
                        joinedload(models.Report.filters),
                        joinedload(models.Report.columns),
                    ).filter(models.Report.report_name == report_name).first()
                except Exception:
                    db_scan.rollback()

            # If still not found, scan ALL comp_ schemas
            if not report and user_role == "super_admin":
                db_scan.execute(text("SET search_path TO public"))
                schemas_res = db_scan.execute(text(
                    "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' ORDER BY schema_name"
                )).fetchall()
                for row in schemas_res:
                    schema = row[0]
                    try:
                        db_scan.execute(text(f'SET search_path TO "{schema}", public'))
                        schema_report = db_scan.query(models.Report).options(
                            joinedload(models.Report.roles),
                            joinedload(models.Report.filters),
                            joinedload(models.Report.columns),
                        ).filter(models.Report.report_name == report_name).first()
                        if schema_report:
                            report = schema_report
                            break
                    except Exception:
                        db_scan.rollback()
                        continue
        finally:
            db_scan.close()
            
        # We DO NOT apply the found schema to the main database session. 
        # This forces the report to execute against the public schema, returning empty data.

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

        
    # Standard Report Execution
    if report.is_standard == "Yes":
        module_name = (report.module or "core").lower().replace(" ", "_")
        report_slug = report.report_name.lower().replace(" ", "_")
        
        import os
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

            db_columns = []
            for c in getattr(report, "columns", []):
                db_columns.append({
                    "label": getattr(c, "label", ""),
                    "fieldname": getattr(c, "fieldname", ""),
                    "fieldtype": getattr(c, "fieldtype", ""),
                    "width": getattr(c, "width", "auto")
                })
                
            if db_columns:
                # The user explicitly defined columns in the Report Builder.
                # We should ONLY use the columns they selected.
                # We enrich them with standard labels/widths if they are standard columns.
                standard_col_map = {c.get("fieldname"): c for c in columns if isinstance(c, dict)}
                standard_col_order = {c.get("fieldname"): i for i, c in enumerate(columns) if isinstance(c, dict)}
                
                final_columns = []
                for db_c in db_columns:
                    field = db_c.get("fieldname")
                    if field in standard_col_map:
                        final_columns.append(standard_col_map[field])
                    else:
                        final_columns.append(db_c)
                        
                # Sort final_columns to respect the standard report's crafted order
                final_columns.sort(key=lambda c: standard_col_order.get(c.get("fieldname"), 999999))
            else:
                final_columns = columns if columns else []
                
            return {
                "id": getattr(report, "id", None),
                "report_name": getattr(report, "report_name", report_name),
                "ref_doctype": getattr(report, "ref_doctype", ""),
                "filters": db_filters,
                "columns": final_columns if final_columns else db_columns,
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
                 
    # Find required relationships from requested columns
    from sqlalchemy.orm import joinedload
    required_rels = set()
    if report.columns:
        for c in report.columns:
            if '.' in c.fieldname:
                rel_name = c.fieldname.split('.')[0]
                required_rels.add(rel_name)
                
    for rel_name in required_rels:
        if hasattr(model_class, rel_name):
            query = query.options(joinedload(getattr(model_class, rel_name)))
                 
    raw_data = query.all()
    
    # Flatten the data if child collections exist
    data = []
    for record in raw_data:
        child_collections = {}
        for rel in required_rels:
            if hasattr(record, rel):
                collection = getattr(record, rel)
                # Ensure it's a list (collection)
                if isinstance(collection, list):
                    child_collections[rel] = collection
                    
        # Determine max rows needed for this record based on child collections
        max_rows = 1
        for col_list in child_collections.values():
            if len(col_list) > max_rows:
                max_rows = len(col_list)
                
        # Generate rows
        for i in range(max_rows):
            row_dict = {}
            # Always include all model columns so client-side Edit Columns has data immediately
            for col in model_class.__table__.columns:
                row_dict[col.name] = getattr(record, col.name, None)
            # Also map any configured/child columns
            cols_to_map = report.columns if report.columns else []
            if cols_to_map:
                for c in cols_to_map:
                    if '.' in c.fieldname:
                        rel, child_col = c.fieldname.split('.', 1)
                        if rel in child_collections:
                            collection = child_collections[rel]
                            if i < len(collection):
                                val = getattr(collection[i], child_col, None)
                                if (child_col == 'quantity' or child_col == 'qty') and (val is None or float(val) == 0.0):
                                    amt = getattr(collection[i], 'amount', 0.0)
                                    rate = getattr(collection[i], 'rate', 1.0)
                                    if amt and rate and float(rate) > 0:
                                        val = round(float(amt) / float(rate), 2)
                                row_dict[c.fieldname] = val
                            else:
                                row_dict[c.fieldname] = None
                        else:
                            row_dict[c.fieldname] = None
                    else:
                        if c.fieldname.startswith("dynamic_tax_"):
                            tax_val = 0.0
                            tax_collection = getattr(record, "taxes", None) or getattr(record, "sales_taxes", None) or getattr(record, "purchase_taxes", None)
                            if tax_collection:
                                for t in tax_collection:
                                    if hasattr(t, 'account_head') and t.account_head:
                                        t_safe = "dynamic_tax_" + "".join(e for e in t.account_head.lower().replace(" ", "_") if e.isalnum() or e == "_")
                                        if t_safe == c.fieldname:
                                            tax_val += float(getattr(t, 'amount', 0.0) or 0.0)
                            row_dict[c.fieldname] = tax_val
                        else:
                            row_dict[c.fieldname] = getattr(record, c.fieldname, None)
            data.append(row_dict)
    
    # Auto-generate columns and filters from model_class
    auto_columns = []
    auto_filters = []
    
    important_filter_fields = {
        "date", "customer", "company", "territory", 
        "status", "assigned_to", "cost_center", "project", "name", "id", "payment_due_date"
    }
    
    for col in model_class.__table__.columns:
        if col.name == "company_tax_id":
            continue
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
    
    db_filters = []
    for f in getattr(report, "filters", []):
        db_filters.append({
            "label": getattr(f, "label", ""),
            "fieldname": getattr(f, "fieldname", ""),
            "fieldtype": getattr(f, "fieldtype", ""),
            "options": getattr(f, "options", ""),
            "mandatory": getattr(f, "mandatory", False)
        })

    db_columns = []
    for c in getattr(report, "columns", []):
        db_columns.append({
            "label": getattr(c, "label", ""),
            "fieldname": getattr(c, "fieldname", ""),
            "fieldtype": getattr(c, "fieldtype", ""),
            "width": getattr(c, "width", "auto")
        })
    
    return {
        "id": getattr(report, "id", None),
        "ref_doctype": getattr(report, "ref_doctype", None),
        "report_name": getattr(report, "report_name", report_name),
        "filters": db_filters if db_filters else auto_filters,
        "columns": db_columns if db_columns else auto_columns,
        "data": data
    }
