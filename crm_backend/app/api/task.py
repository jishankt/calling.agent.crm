from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import inspect
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from app.database import get_db
from app.models import TaskDB
from app.auth import get_current_user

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


@router.get("/", response_model=List[TaskOut])
def list_tasks(
    skip: int = 0,
    limit: int = Query(200, le=1000),
    is_template: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_tasks_table(db)
    q = db.query(TaskDB)
    if is_template is not None:
        q = q.filter(TaskDB.is_template == is_template)
    return q.order_by(TaskDB.id.desc()).offset(skip).limit(limit).all()


@router.post("/", response_model=TaskOut, status_code=201)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    _ensure_tasks_table(db)
    data = payload.model_dump()
    data["company_id"] = current_user.get("company_id")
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
    db.delete(task)
    db.commit()
    return None
