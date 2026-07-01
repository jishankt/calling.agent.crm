from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db # Assuming you have a dependency for db sessions
from app.models import ProjectTemplate, ProjectTemplateTask
from app.schemas import ProjectTemplateCreate, ProjectTemplateResponse

router = APIRouter(prefix="/api/project-templates", tags=["Project Templates"])

@router.post("/", response_model=ProjectTemplateResponse)
def create_project_template(payload: ProjectTemplateCreate, db: Session = Depends(get_db)):
    # 1. Create Parent Entity
    db_template = ProjectTemplate(
        name=payload.name, 
        project_type=payload.project_type
    )
    db.add(db_template)
    
    # db.commit() venda! Ividu db.flush() mathram mathi
    # db.flush() database-ileku data send cheyyum, pakshe transaction close cheyyilla.
    # Ithu vazhi db_template-nu oru ID kittum, refresh cheyyanum pattum.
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
    
    # 3. Final commit (Ella changes-um database-il save aakum)
    db.commit()
    db.refresh(db_template)

    return db_template

@router.get("/", response_model=List[ProjectTemplateResponse])
def get_all_project_templates(db: Session = Depends(get_db)):
    return db.query(ProjectTemplate).all()

@router.get("/{template_id}", response_model=ProjectTemplateResponse)
def get_project_template(template_id: int, db: Session = Depends(get_db)):
    db_template = db.query(ProjectTemplate).filter(ProjectTemplate.id == template_id).first()
    if not db_template:
        raise HTTPException(status_code=404, detail="Project Template not found")
    return db_template