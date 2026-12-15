from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified
from app.database import get_db
from app.models import DBProject, DBProjectUser, TaskDB, PurchaseOrder, PurchaseInvoice, SalesOrder, SalesInvoice, SupplierQuotation, CostCenter
from app.schemas import ProjectCreate
from sqlalchemy import text, func, or_
from datetime import date, datetime
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner, is_admin_user, resolve_user_effective_roles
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
        new_cf = payload.custom_fields or {}
        if (project.custom_fields or {}) != new_cf:
            project.custom_fields = new_cf
            flag_modified(project, "custom_fields")


        existing_users = db.query(DBProjectUser).filter(DBProjectUser.project_id == project_id).all()
        existing_by_key = {(u.user or "").strip().lower(): u for u in existing_users}
        incoming_by_key = {}
        for u in payload.users:
            key = (u.user or "").strip().lower()
            if not key:
                continue
            incoming_by_key[key] = u

        for key, old_u in existing_by_key.items():
            if key not in incoming_by_key:
                db.delete(old_u)
            else:
                inc = incoming_by_key[key]
                if old_u.full_name != inc.fullName:
                    old_u.full_name = inc.fullName
                if bool(old_u.view_attachments) != bool(inc.viewAttachments):
                    old_u.view_attachments = bool(inc.viewAttachments)

        for key, inc in incoming_by_key.items():
            if key not in existing_by_key:
                db.add(
                    DBProjectUser(
                        project_id=project.id,
                        user=inc.user.strip(),
                        full_name=inc.fullName,
                        view_attachments=inc.viewAttachments,
                    )
                )
            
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
    project = db.query(DBProject).filter(DBProject.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    check_doc_permission(db, current_user, "Project", "read", record=project)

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

    def _count_and_recent_where(table_name: str, name_col: str, where_sql: str):
        try:
            cnt = db.execute(
                text(f"SELECT COUNT(*) FROM {table_name} WHERE {where_sql}"),
                {"pname": pname, "pid": pid_str},
            ).scalar() or 0
            rows = db.execute(
                text(f"SELECT id, {name_col} AS title FROM {table_name} WHERE {where_sql} ORDER BY id DESC LIMIT 5"),
                {"pname": pname, "pid": pid_str},
            ).mappings().all()
            return {"count": int(cnt), "items": [{"id": r["id"], "title": r["title"] or f"#{r['id']}"} for r in rows]}
        except Exception:
            db.rollback()
            return {"count": 0, "items": []}

    seg_subquery = "SELECT name FROM market_segments WHERE project = :pname OR project = :pid"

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
            "tasks": _count_and_recent("crm_tasks", "subject"),
            "supplier_quotations": _count_and_recent("supplier_quotations", "series"),
            "estimations": _count_and_recent("estimations", "estimation_id"),
            "delivery_trips": _count_and_recent("delivery_trips", "series"),
            "leads": _count_and_recent_where("leads", "series", f"market_segment IN ({seg_subquery})"),
            "opportunities": _count_and_recent_where("opportunities", "series", f"market_segment IN ({seg_subquery})"),
            "quotations": _count_and_recent_where("quotations", "series", f"market_segment IN ({seg_subquery})"),
        },
    }


@router.get("/api/projects/{project_id}/360")
def get_project_360(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    project = db.query(DBProject).filter(DBProject.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    check_doc_permission(db, current_user, "Project", "read", record=project)

    pname = (project.project_name or "").strip()
    pid_str = str(project_id)
    proj_keys = [k for k in {pname, pid_str} if k]

    # Members
    members = [
        {
            "id": u.id,
            "user": u.user,
            "full_name": u.full_name,
            "view_attachments": bool(u.view_attachments),
        }
        for u in (project.users or [])
    ]

    # Attachment visibility check for current user
    can_view_attachments = True
    eff_roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role") if isinstance(current_user, dict) else None,
        user_email=(current_user.get("email") or current_user.get("sub")) if isinstance(current_user, dict) else None,
        jwt_roles=current_user.get("roles") if isinstance(current_user, dict) else None,
    )
    if not is_admin_user(eff_roles) and members:
        user_email = (current_user.get("email") or current_user.get("sub") or "").strip().lower()
        matched = [m for m in members if (m["user"] or "").strip().lower() == user_email]
        can_view_attachments = bool(matched and any(m["view_attachments"] for m in matched))

    # Tasks (scoped to project + company)
    task_rows = []
    try:
        tq = db.query(TaskDB).filter(TaskDB.project.in_(proj_keys))
        cid = current_user.get("company_id") if isinstance(current_user, dict) else None
        if cid is not None:
            tq = tq.filter(or_(TaskDB.company_id == str(cid), TaskDB.company_id.is_(None)))
        task_rows = tq.all()
    except Exception:
        db.rollback()
        task_rows = []

    today = date.today()
    status_counts = {
        "Open": 0,
        "Working": 0,
        "Pending Review": 0,
        "Overdue": 0,
        "Completed": 0,
        "Cancelled": 0,
        "Template": 0,
    }
    priority_counts = {"Low": 0, "Medium": 0, "High": 0, "Urgent": 0}

    eligible_tasks = []
    completed_tasks = []
    overdue_count = 0

    for t in task_rows:
        st = (t.status or "Open").strip()
        if t.is_template or st == "Template":
            status_counts["Template"] += 1
            continue
        if st in status_counts:
            status_counts[st] += 1
        else:
            status_counts["Open"] += 1

        if st == "Cancelled":
            continue

        eligible_tasks.append(t)
        pr = (t.priority or "Low").strip()
        if pr in priority_counts:
            priority_counts[pr] += 1
        else:
            priority_counts["Low"] += 1

        if st == "Completed":
            completed_tasks.append(t)
        else:
            is_task_overdue = st == "Overdue"
            if not is_task_overdue and t.task_date:
                try:
                    parsed_d = datetime.strptime(str(t.task_date)[:10], "%Y-%m-%d").date()
                    if parsed_d < today:
                        is_task_overdue = True
                except ValueError:
                    pass
            if is_task_overdue:
                overdue_count += 1

    eligible_count = len(eligible_tasks)
    completed_count = len(completed_tasks)
    in_progress_count = status_counts["Working"] + status_counts["Pending Review"]
    pending_count = status_counts["Open"]

    method = (project.percent_complete_method or "Task Completion").strip()
    total_weight = sum(float(t.weight or 0.0) for t in eligible_tasks)
    completed_weight = sum(float(t.weight or 0.0) for t in completed_tasks)

    completion_supported = method == "Task Completion"
    calculation_note = None
    if not completion_supported:
        completion_pct = 0.0
        calculation_basis = "unsupported_method"
        calculation_note = (
            f"'{method}' calculation is not implemented because task-level progress % "
            "and manual project progress fields are not present in the current schema."
        )
    elif eligible_count == 0:
        completion_pct = 0.0
        calculation_basis = "no_tasks"
        calculation_note = "No eligible tasks available for this project."
    elif total_weight > 0:
        raw_pct = (completed_weight / total_weight) * 100.0
        completion_pct = round(max(0.0, min(100.0, raw_pct)), 1)
        calculation_basis = "weighted"
    else:
        raw_pct = (completed_count / eligible_count) * 100.0
        completion_pct = round(max(0.0, min(100.0, raw_pct)), 1)
        calculation_basis = "task_count"

    # Financial summary (Estimated cost + linked Purchase Orders & Purchase Invoices)
    po_count, po_total, po_single_id = 0, 0.0, None
    pi_count, pi_total, pi_single_id = 0, 0.0, None
    try:
        po_res = (
            db.query(func.count(PurchaseOrder.id), func.coalesce(func.sum(PurchaseOrder.grand_total), 0.0), func.max(PurchaseOrder.id))
            .filter(PurchaseOrder.project.in_(proj_keys), func.coalesce(PurchaseOrder.status, "") != "Cancelled")
            .first()
        )
        if po_res:
            po_count = int(po_res[0] or 0)
            po_total = float(po_res[1] or 0.0)
            po_single_id = int(po_res[2]) if po_count == 1 and po_res[2] is not None else None
    except Exception:
        db.rollback()

    try:
        pi_res = (
            db.query(func.count(PurchaseInvoice.id), func.coalesce(func.sum(PurchaseInvoice.grand_total), 0.0), func.max(PurchaseInvoice.id))
            .filter(PurchaseInvoice.project.in_(proj_keys), func.coalesce(PurchaseInvoice.status, "") != "Cancelled")
            .first()
        )
        if pi_res:
            pi_count = int(pi_res[0] or 0)
            pi_total = float(pi_res[1] or 0.0)
            pi_single_id = int(pi_res[2]) if pi_count == 1 and pi_res[2] is not None else None
    except Exception:
        db.rollback()

    so_count, so_total, so_single_id = 0, 0.0, None
    try:
        so_res = (
            db.query(func.count(SalesOrder.id), func.coalesce(func.sum(SalesOrder.grand_total), 0.0), func.max(SalesOrder.id))
            .filter(SalesOrder.project.in_(proj_keys), func.coalesce(SalesOrder.doc_status, "") != "Cancelled")
            .first()
        )
        if so_res:
            so_count = int(so_res[0] or 0)
            so_total = float(so_res[1] or 0.0)
            so_single_id = int(so_res[2]) if so_count == 1 and so_res[2] is not None else None
    except Exception:
        db.rollback()

    si_count, si_total, si_single_id = 0, 0.0, None
    try:
        si_res = (
            db.query(func.count(SalesInvoice.id), func.coalesce(func.sum(SalesInvoice.grand_total), 0.0), func.max(SalesInvoice.id))
            .filter(SalesInvoice.project.in_(proj_keys), func.coalesce(SalesInvoice.doc_status, "") != "Cancelled")
            .first()
        )
        if si_res:
            si_count = int(si_res[0] or 0)
            si_total = float(si_res[1] or 0.0)
            si_single_id = int(si_res[2]) if si_count == 1 and si_res[2] is not None else None
    except Exception:
        db.rollback()

    sq_count, sq_total, sq_single_id = 0, 0.0, None
    try:
        sq_res = (
            db.query(func.count(SupplierQuotation.id), func.coalesce(func.sum(SupplierQuotation.grand_total), 0.0), func.max(SupplierQuotation.id))
            .filter(SupplierQuotation.project.in_(proj_keys), func.coalesce(SupplierQuotation.status, "") != "Cancelled")
            .first()
        )
        if sq_res:
            sq_count = int(sq_res[0] or 0)
            sq_total = float(sq_res[1] or 0.0)
            sq_single_id = int(sq_res[2]) if sq_count == 1 and sq_res[2] is not None else None
    except Exception:
        db.rollback()

    cc_id = None
    if project.default_cost_center:
        try:
            cc_row = db.query(CostCenter.id).filter(CostCenter.costCenterName == project.default_cost_center).first()
            if cc_row:
                cc_id = int(cc_row[0])
        except Exception:
            db.rollback()

    single_task_id = eligible_tasks[0].id if eligible_count == 1 else None

    expected_duration_days = None
    if project.expected_start_date and project.expected_end_date:
        expected_duration_days = (project.expected_end_date - project.expected_start_date).days

    return {
        "project": {
            "id": project.id,
            "series": project.series,
            "project_name": project.project_name,
            "status": project.status or "Open",
            "priority": project.priority or "Medium",
            "is_active": project.is_active or "Yes",
            "project_type": project.project_type,
            "department": project.department,
            "customer": project.customer,
            "sales_order": project.sales_order,
            "company": project.company,
            "expected_start_date": project.expected_start_date.isoformat() if project.expected_start_date else None,
            "expected_end_date": project.expected_end_date.isoformat() if project.expected_end_date else None,
            "expected_duration_days": expected_duration_days,
            "notes": project.notes,
            "estimated_cost": float(project.estimated_cost or 0.0),
            "default_cost_center": project.default_cost_center,
            "percent_complete_method": method,
        },
        "kpis": {
            "total_members": len(members),
            "total_tasks": eligible_count,
            "completed_tasks": completed_count,
            "in_progress_tasks": in_progress_count,
            "pending_tasks": pending_count,
            "overdue_tasks": overdue_count,
            "cancelled_tasks": status_counts["Cancelled"],
            "template_tasks": status_counts["Template"],
            "remaining_tasks": max(0, eligible_count - completed_count),
            "single_task_id": single_task_id,
        },
        "completion": {
            "percentage": completion_pct,
            "method": method,
            "basis": calculation_basis,
            "supported": completion_supported,
            "has_tasks": eligible_count > 0,
            "total_weight": round(total_weight, 2),
            "completed_weight": round(completed_weight, 2),
            "note": calculation_note,
        },
        "task_analytics": {
            "by_status": [{"name": k, "value": v} for k, v in status_counts.items() if v > 0],
            "by_priority": [{"name": k, "value": v} for k, v in priority_counts.items()],
            "status_counts": status_counts,
            "priority_counts": priority_counts,
        },
        "members": members,
        "financials": {
            "estimated_cost": float(project.estimated_cost or 0.0),
            "default_cost_center": project.default_cost_center,
            "default_cost_center_id": cc_id,
            "sales_orders_count": so_count,
            "sales_orders_total": round(so_total, 2),
            "sales_orders_single_id": so_single_id,
            "sales_invoices_count": si_count,
            "sales_invoices_total": round(si_total, 2),
            "sales_invoices_single_id": si_single_id,
            "supplier_quotations_count": sq_count,
            "supplier_quotations_total": round(sq_total, 2),
            "supplier_quotations_single_id": sq_single_id,
            "purchase_orders_count": po_count,
            "purchase_orders_total": round(po_total, 2),
            "purchase_orders_single_id": po_single_id,
            "purchase_invoices_count": pi_count,
            "purchase_invoices_total": round(pi_total, 2),
            "purchase_invoices_single_id": pi_single_id,
        },
        "permissions": {
            "can_view_attachments": can_view_attachments,
        },
        "historical_tracking_available": False,
    }