from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.permissions import check_doc_permission
import uuid

router = APIRouter(
    prefix="/api/user-groups",
    tags=["User Groups"],
)

@router.post("/", response_model=schemas.UserGroupResponse, status_code=status.HTTP_201_CREATED)
def create_user_group(
    user_group: schemas.UserGroupCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UserGroup", "create")
    db_user_group = models.UserGroup(
        id=str(uuid.uuid4()),
        name=user_group.name,
        members=user_group.members
    )
    try:
        db.add(db_user_group)
        db.commit()
        db.refresh(db_user_group)
        return db_user_group
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/lookup")
def lookup_user_groups(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Minimal authenticated lookup endpoint for cross-module assignment dropdowns (e.g. ToDo)."""
    allowed = (
        check_doc_permission(db, current_user, "UserGroup", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "Task", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "Task", "create", raise_exception=False)
        or check_doc_permission(db, current_user, "Task", "write", raise_exception=False)
        or check_doc_permission(db, current_user, "Lead", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "Lead", "write", raise_exception=False)
        or check_doc_permission(db, current_user, "Opportunity", "read", raise_exception=False)
        or check_doc_permission(db, current_user, "Opportunity", "write", raise_exception=False)
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="Not authorized to look up user groups")
    groups = db.query(models.UserGroup).order_by(models.UserGroup.name.asc()).all()
    return [{"id": g.id, "name": g.name} for g in groups]

@router.get("/", response_model=List[schemas.UserGroupResponse])
def get_user_groups(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "UserGroup", "read")
    user_groups = db.query(models.UserGroup).offset(skip).limit(limit).all()
    return user_groups

@router.get("/{id}", response_model=schemas.UserGroupResponse)
def get_user_group(
    id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_group = db.query(models.UserGroup).filter(models.UserGroup.id == id).first()
    if not user_group:
        raise HTTPException(status_code=404, detail="User Group not found")
    check_doc_permission(db, current_user, "UserGroup", "read", record=user_group)
    return user_group

@router.put("/{id}", response_model=schemas.UserGroupResponse)
def update_user_group(
    id: str,
    user_group_update: schemas.UserGroupUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_user_group = db.query(models.UserGroup).filter(models.UserGroup.id == id).first()
    if not db_user_group:
        raise HTTPException(status_code=404, detail="User Group not found")
    check_doc_permission(db, current_user, "UserGroup", "write", record=db_user_group)
    
    update_data = user_group_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_user_group, key, value)
        
    try:
        db.commit()
        db.refresh(db_user_group)
        return db_user_group
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user_group(
    id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    db_user_group = db.query(models.UserGroup).filter(models.UserGroup.id == id).first()
    if not db_user_group:
        raise HTTPException(status_code=404, detail="User Group not found")
    check_doc_permission(db, current_user, "UserGroup", "delete", record=db_user_group)
    try:
        db.delete(db_user_group)
        db.commit()
        return None
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))