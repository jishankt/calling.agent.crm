from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import ProjectTemplate, ProjectTemplateTask
from app.schemas import ProjectTemplateCreate, ProjectTemplateResponse
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/project-templates", tags=["Project Templates"])

@router.post("/", response_model=ProjectTemplateResponse)
def create_project_template(
    payload: ProjectTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "ProjectTemplate", "create")
        # 1. Create Parent Entity
        db_template = ProjectTemplate(
            name=payload.name, 
            project_type=payload.project_type
        )
        db.add(db_template)
        db.flush() 
        db.refresh(db_template)

        # 2. Create Child Entities
        if payload.tasks:
            for task_item in payload.tasks:
                db_task = ProjectTemplateTask(
                    project_template_id=db_template.id,
                    task=task_item.task,
                    subject=task_item.subject
                )
                db.add(db_task)
        
        # 3. Final commit
        db.commit()
        db.refresh(db_template)

        return db_template
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[ProjectTemplateResponse])
def get_all_project_templates(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "ProjectTemplate", "read")
        query = db.query(ProjectTemplate)
        query = filter_query_by_owner(db, current_user, "ProjectTemplate", query, ProjectTemplate)
        return query.order_by(ProjectTemplate.id.asc()).all()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="Database Error")

@router.get("/{template_id}", response_model=ProjectTemplateResponse)
def get_project_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_template = db.query(ProjectTemplate).filter(ProjectTemplate.id == template_id).first()
    if not db_template:
        raise HTTPException(status_code=404, detail="Project Template not found")
    check_doc_permission(db, current_user, "ProjectTemplate", "read", record=db_template)
    return db_template

@router.put("/{template_id}", response_model=ProjectTemplateResponse)
def update_project_template(
    template_id: int,
    payload: ProjectTemplateCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_template = db.query(ProjectTemplate).filter(ProjectTemplate.id == template_id).first()
    if not db_template:
        raise HTTPException(status_code=404, detail="Project Template not found")
    check_doc_permission(db, current_user, "ProjectTemplate", "write", record=db_template)
    try:
        db_template.name = payload.name
        db_template.project_type = payload.project_type

        db.query(ProjectTemplateTask).filter(
            ProjectTemplateTask.project_template_id == template_id
        ).delete()

        if payload.tasks:
            for task_item in payload.tasks:
                db.add(ProjectTemplateTask(
                    project_template_id=template_id,
                    task=task_item.task,
                    subject=task_item.subject
                ))

        db.commit()
        db.refresh(db_template)
        return db_template
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{template_id}")
def delete_project_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_template = db.query(ProjectTemplate).filter(ProjectTemplate.id == template_id).first()
    if not db_template:
        raise HTTPException(status_code=404, detail="Project Template not found")
    check_doc_permission(db, current_user, "ProjectTemplate", "delete", record=db_template)
    try:
        db.delete(db_template)
        db.commit()
        return {"message": "Project Template deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
