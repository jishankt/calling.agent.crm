from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import inspect, or_
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from app.database import get_db
from app.models import TaskDB, DBProject
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])


def _ensure_tasks_table(db: Session):
    try:
        bind = db.get_bind()
        if not inspect(bind).has_table("crm_tasks"):
            TaskDB.__table__.create(bind=bind, checkfirst=True)
    except Exception:
        pass


class TaskBase(BaseModel):
    subject: str
    status: Optional[str] = "Open"
    project: Optional[str] = None
    priority: Optional[str] = "Low"
    issue: Optional[str] = None
    weight: Optional[float] = 0.0
    task_type: Optional[str] = None
    parent_task: Optional[str] = None
    color: Optional[str] = None
    is_group: Optional[bool] = False
    is_template: Optional[bool] = False
    task_date: Optional[str] = None
    task_time: Optional[str] = None
    description: Optional[str] = None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    subject: Optional[str] = None
    status: Optional[str] = None
    project: Optional[str] = None
    priority: Optional[str] = None
    issue: Optional[str] = None
    weight: Optional[float] = None
    task_type: Optional[str] = None
    parent_task: Optional[str] = None
    color: Optional[str] = None
    is_group: Optional[bool] = None
    is_template: Optional[bool] = None
    task_date: Optional[str] = None
    task_time: Optional[str] = None
    description: Optional[str] = None


class TaskOut(TaskBase):
    id: int
    company_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


def _enforce_task_company(task: TaskDB, current_user: dict):
    cid = current_user.get("company_id") if isinstance(current_user, dict) else None
    if cid is not None and task.company_id is not None and str(task.company_id) != str(cid):
        raise HTTPException(status_code=403, detail="Access denied: task belongs to another company")


@router.get("/", response_model=List[TaskOut])
def list_tasks(
    skip: int = 0,
    limit: int = Query(200, le=1000),
    is_template: Optional[bool] = None,
    project: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_tasks_table(db)
    check_doc_permission(db, current_user, "Task", "read")
    q = db.query(TaskDB)
    q = filter_query_by_owner(db, current_user, "Task", q, TaskDB)
    cid = current_user.get("company_id") if isinstance(current_user, dict) else None
    if cid is not None:
        q = q.filter(or_(TaskDB.company_id == str(cid), TaskDB.company_id.is_(None)))
    if is_template is not None:
        q = q.filter(TaskDB.is_template == is_template)
    if project is not None and project.strip():
        proj_val = project.strip()
        proj_matches = [proj_val]
        if proj_val.isdigit():
            proj_row = db.query(DBProject).filter(DBProject.id == int(proj_val)).first()
            if proj_row and proj_row.project_name:
                proj_matches.append(proj_row.project_name)
        else:
            proj_row = db.query(DBProject).filter(DBProject.project_name == proj_val).first()
            if proj_row:
                proj_matches.append(str(proj_row.id))
        q = q.filter(TaskDB.project.in_(proj_matches))
    return q.order_by(TaskDB.id.desc()).offset(skip).limit(limit).all()


@router.post("/", response_model=TaskOut, status_code=201)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_tasks_table(db)
    check_doc_permission(db, current_user, "Task", "create")
    data = payload.model_dump()
    cid = current_user.get("company_id") if isinstance(current_user, dict) else None
    data["company_id"] = str(cid) if cid is not None else None
    task = TaskDB(**data)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.get("/{task_id}", response_model=TaskOut)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_tasks_table(db)
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    check_doc_permission(db, current_user, "Task", "read", record=task)
    _enforce_task_company(task, current_user)
    return task


@router.put("/{task_id}", response_model=TaskOut)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_tasks_table(db)
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    check_doc_permission(db, current_user, "Task", "write", record=task)
    _enforce_task_company(task, current_user)
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(task, k, v)
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=204)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_tasks_table(db)
    task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    check_doc_permission(db, current_user, "Task", "delete", record=task)
    _enforce_task_company(task, current_user)
    db.delete(task)
    db.commit()
    return None
