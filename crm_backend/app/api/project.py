from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified
from app.database import get_db
from app.models import DBProject, DBProjectUser
from app.schemas import ProjectCreate
from sqlalchemy import text
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

router = APIRouter()

@router.post("/api/create-project", status_code=status.HTTP_201_CREATED)
async def create_project(payload: ProjectCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        check_doc_permission(db, current_user, "Project", "create")
        resolved_series = make_autoname(payload.series or "PROJ-.####", db)
        # Create Main Project Entity mapped from matching attributes
        new_project = DBProject(
            series=resolved_series,
            from_template=payload.fromTemplate,
            project_name=payload.projectName,
            expected_start_date=payload.expectedStartDate,
            status=payload.status,
            expected_end_date=payload.expectedEndDate,
            project_type=payload.projectType,
            priority=payload.priority,
            is_active=payload.isActive,
            department=payload.department,
            percent_complete_method=payload.percentCompleteMethod,
            customer=payload.customer,
            sales_order=payload.salesOrder,
            notes=payload.notes,
            estimated_cost=payload.estimatedCost,
            default_cost_center=payload.defaultCostCenter,
            company=payload.company,
            collect_progress=payload.collectProgress,
            holiday_list=payload.holidayList if payload.collectProgress else None,
            frequency_to_collect_progress=payload.frequencyToCollectProgress if payload.collectProgress else "Hourly",
            from_time=payload.fromTime if payload.collectProgress else None,
            to_time=payload.toTime if payload.collectProgress else None,
            subject=payload.subject if payload.collectProgress else None,
            message=payload.message if payload.collectProgress else None,
            custom_fields=payload.custom_fields or {},
        )
        
        db.add(new_project)
        db.flush()
        
        for u in payload.users:
            if not u.user.strip():
                continue
            new_user = DBProjectUser(
                project_id=new_project.id,
                user=u.user,
                full_name=u.fullName,
                view_attachments=u.viewAttachments
            )
            db.add(new_user)
            
        db.commit()
        
        return {"status": "success", "project_id": new_project.id, "message": "Project fully configured."}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database save error failure tracking logic details: {str(e)}"
        )



@router.get("/api/projects", status_code=status.HTTP_200_OK)
async def get_all_projects(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        check_doc_permission(db, current_user, "Project", "read")
        query = db.query(DBProject)
        query = filter_query_by_owner(db, current_user, "Project", query, DBProject)
        projects = query.order_by(DBProject.id.desc()).all()
        return projects
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching projects: {str(e)}"
        )


@router.get("/api/projects/{project_id}", status_code=status.HTTP_200_OK)
async def get_project_by_id(project_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    project = db.query(DBProject).filter(DBProject.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {project_id} not found"
        )
    check_doc_permission(db, current_user, "Project", "read", record=project)
        
    users = db.query(DBProjectUser).filter(DBProjectUser.project_id == project_id).all()
    
    project_data = {
        "id": project.id,
        "series": project.series,
        "fromTemplate": project.from_template,
        "projectName": project.project_name,
        "expectedStartDate": project.expected_start_date,
        "status": project.status,
        "expectedEndDate": project.expected_end_date,
        "projectType": project.project_type,
        "priority": project.priority,
        "isActive": project.is_active,
        "department": project.department,
        "percentCompleteMethod": project.percent_complete_method,
        "customer": project.customer,
        "salesOrder": project.sales_order,
        "notes": project.notes,
        "estimatedCost": project.estimated_cost,
        "defaultCostCenter": project.default_cost_center,
        "company": project.company,
        "collectProgress": project.collect_progress,
        "holidayList": project.holiday_list,
        "frequencyToCollectProgress": project.frequency_to_collect_progress,
        "fromTime": project.from_time,
        "toTime": project.to_time,
        "subject": project.subject,
        "message": project.message,
        "custom_fields": project.custom_fields or {},
        "users": [
            {
                "id": u.id, 
                "user": u.user, 
                "fullName": u.full_name, 
                "viewAttachments": u.view_attachments
            } for u in users
        ]
    }
    
    return project_data



@router.put("/api/projects/{project_id}", status_code=status.HTTP_200_OK)
async def update_project(project_id: int, payload: ProjectCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        project = db.query(DBProject).filter(DBProject.id == project_id).first()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        check_doc_permission(db, current_user, "Project", "write", record=project)
            
        project.series = payload.series
        project.from_template = payload.fromTemplate
        project.project_name = payload.projectName
        project.expected_start_date = payload.expectedStartDate
        project.status = payload.status
        project.expected_end_date = payload.expectedEndDate
        project.project_type = payload.projectType
        project.priority = payload.priority
        project.is_active = payload.isActive
        project.department = payload.department
        project.percent_complete_method = payload.percentCompleteMethod
        project.customer = payload.customer
        project.sales_order = payload.salesOrder
        project.notes = payload.notes
        project.estimated_cost = payload.estimatedCost
        project.default_cost_center = payload.defaultCostCenter
        project.company = payload.company
        project.collect_progress = payload.collectProgress
        
        project.holiday_list = payload.holidayList if payload.collectProgress else None
        project.frequency_to_collect_progress = payload.frequencyToCollectProgress if payload.collectProgress else "Hourly"
        project.from_time = payload.fromTime if payload.collectProgress else None
        project.to_time = payload.toTime if payload.collectProgress else None
        project.subject = payload.subject if payload.collectProgress else None
        project.message = payload.message if payload.collectProgress else None
        project.custom_fields = payload.custom_fields or {}
        flag_modified(project, "custom_fields")


        db.query(DBProjectUser).filter(DBProjectUser.project_id == project_id).delete()
        
        for u in payload.users:
            if not u.user.strip():
                continue
            new_user = DBProjectUser(
                project_id=project.id,
                user=u.user,
                full_name=u.fullName,
                view_attachments=u.viewAttachments
            )
            db.add(new_user)
            
        db.commit()
        return {"status": "success", "message": "Project updated successfully."}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail=f"Update failed: {str(e)}"
        )

@router.delete("/api/projects/{project_id}", status_code=status.HTTP_200_OK)
async def delete_project(project_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    try:
        project = db.query(DBProject).filter(DBProject.id == project_id).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project with ID {project_id} not found"
            )
        check_doc_permission(db, current_user, "Project", "delete", record=project)
            
        db.query(DBProjectUser).filter(DBProjectUser.project_id == project_id).delete()
        db.delete(project)
        db.commit()
        return {"status": "success", "message": "Project deleted successfully."}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Delete failed: {str(e)}"
        )


@router.get("/api/projects-dashboard")
def get_project_dashboard(
    status: str = None,
    priority: str = None,
    project_type: str = None,
    department: str = None,
    customer: str = None,
    from_date: str = None,
    to_date: str = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    from datetime import date, datetime
    from collections import Counter, defaultdict

    check_doc_permission(db, current_user, "Project", "read")
    query = db.query(DBProject)
    query = filter_query_by_owner(db, current_user, "Project", query, DBProject)

    if status and status != "All":
        query = query.filter(DBProject.status == status)
    if priority and priority != "All":
        query = query.filter(DBProject.priority == priority)
    if project_type and project_type != "All":
        query = query.filter(DBProject.project_type == project_type)
    if department and department != "All":
        query = query.filter(DBProject.department == department)
    if customer:
        query = query.filter(DBProject.customer.ilike(f"%{customer}%"))
    if from_date:
        query = query.filter(DBProject.expected_start_date >= from_date)
    if to_date:
        query = query.filter(DBProject.expected_end_date <= to_date)

    projects = query.order_by(DBProject.id.desc()).all()
    today_str = date.today().isoformat()

    total_projects = len(projects)
    open_count = 0
    completed_count = 0
    cancelled_count = 0
    overdue_count = 0
    total_estimated_cost = 0.0

    status_counts = Counter()
    priority_counts = Counter()
    type_counts = Counter()
    department_counts = Counter()
    monthly_counts = defaultdict(lambda: {"month": "", "created": 0, "completed": 0})

    project_rows = []
    for p in projects:
        st = (p.status or "Open").strip()
        pr = (p.priority or "Medium").strip()
        pt = (p.project_type or "Unassigned").strip()
        dept = (p.department or "Unassigned").strip()
        est = float(p.estimated_cost or 0)
        total_estimated_cost += est

        status_counts[st] += 1
        priority_counts[pr] += 1
        type_counts[pt] += 1
        department_counts[dept] += 1

        st_lower = st.lower()
        if st_lower == "completed":
            completed_count += 1
        elif st_lower == "cancelled":
            cancelled_count += 1
        else:
            open_count += 1

        end_str = str(p.expected_end_date or "")[:10]
        is_overdue = bool(end_str and end_str < today_str and st_lower not in ("completed", "cancelled"))
        if is_overdue:
            overdue_count += 1

        created_val = getattr(p, "created_at", None)
        month_key = created_val.strftime("%Y-%m") if created_val else (str(p.expected_start_date or "")[:7] or "Unknown")
        if month_key != "Unknown":
            monthly_counts[month_key]["month"] = month_key
            monthly_counts[month_key]["created"] += 1
            if st_lower == "completed":
                monthly_counts[month_key]["completed"] += 1

        project_rows.append({
            "id": p.id,
            "series": p.series,
            "project_name": p.project_name,
            "customer": p.customer,
            "status": st,
            "priority": pr,
            "project_type": p.project_type,
            "department": p.department,
            "expected_start_date": str(p.expected_start_date) if p.expected_start_date else None,
            "expected_end_date": str(p.expected_end_date) if p.expected_end_date else None,
            "estimated_cost": est,
            "is_overdue": is_overdue,
        })

    return {
        "kpis": {
            "total_projects": total_projects,
            "open_projects": open_count,
            "completed_projects": completed_count,
            "cancelled_projects": cancelled_count,
            "overdue_projects": overdue_count,
            "total_estimated_cost": round(total_estimated_cost, 2),
        },
        "by_status": [{"name": k, "value": v} for k, v in status_counts.items()],
        "by_priority": [{"name": k, "value": v} for k, v in priority_counts.items()],
        "by_project_type": [{"name": k, "value": v} for k, v in type_counts.items()],
        "by_department": [{"name": k, "value": v} for k, v in department_counts.items()],
        "monthly_trend": sorted(monthly_counts.values(), key=lambda x: x["month"]),
        "projects": project_rows,
    }


@router.get("/api/projects/{project_id}/connections")
def get_project_connections(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Project", "read")
    project = db.query(DBProject).filter(DBProject.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    pname = (project.project_name or "").strip()
    pid_str = str(project_id)

    def _count_and_recent(table_name: str, name_col: str = "series", extra_where: str = ""):
        try:
            where_clause = f"(project = :pname OR project = :pid)"
            if extra_where:
                where_clause = f"({where_clause}) AND ({extra_where})"
            cnt = db.execute(
                text(f"SELECT COUNT(*) FROM {table_name} WHERE {where_clause}"),
                {"pname": pname, "pid": pid_str},
            ).scalar() or 0
            rows = db.execute(
                text(f"SELECT id, {name_col} AS title FROM {table_name} WHERE {where_clause} ORDER BY id DESC LIMIT 5"),
                {"pname": pname, "pid": pid_str},
            ).mappings().all()
            return {"count": int(cnt), "items": [{"id": r["id"], "title": r["title"] or f"#{r['id']}"} for r in rows]}
        except Exception:
            db.rollback()
            return {"count": 0, "items": []}

    return {
        "project_id": project_id,
        "project_name": pname,
        "connections": {
            "sales_orders": _count_and_recent("sales_orders", "series"),
            "sales_invoices": _count_and_recent("sales_invoices", "series"),
            "purchase_orders": _count_and_recent("purchase_orders", "series"),
            "purchase_invoices": _count_and_recent("purchase_invoices", "series"),
            "material_requests": _count_and_recent("material_requests", "series"),
            "boms": _count_and_recent("boms", "naming_series"),
            "stock_entries": _count_and_recent("stock_entries", "series"),
            "delivery_notes": _count_and_recent("delivery_notes", "series"),
            "purchase_receipts": _count_and_recent("purchase_receipts", "series"),
            "work_orders": _count_and_recent("work_orders", "series"),
        },
    }