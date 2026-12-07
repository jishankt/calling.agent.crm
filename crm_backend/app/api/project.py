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