from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(prefix="/api/project-types", tags=["Project Types"])

@router.post("/", response_model=schemas.ProjectTypeResponse, status_code=status.HTTP_201_CREATED)
def create_project_type(
    payload: schemas.ProjectTypeCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "ProjectType", "create")
        db_project_type = models.ProjectType(**payload.model_dump())
        db.add(db_project_type)
        db.commit()
        db.refresh(db_project_type)
        return db_project_type
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/", response_model=List[schemas.ProjectTypeResponse])
def read_project_types(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "ProjectType", "read")
        query = db.query(models.ProjectType)
        query = filter_query_by_owner(db, current_user, "ProjectType", query, models.ProjectType)
        return query.offset(skip).limit(limit).all()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/{id}", response_model=schemas.ProjectTypeResponse)
def read_project_type(
    id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_item = db.query(models.ProjectType).filter(models.ProjectType.id == id).first()
    if db_item is None:
        raise HTTPException(status_code=404, detail="Project Type not found")
    check_doc_permission(db, current_user, "ProjectType", "read", record=db_item)
    return db_item
