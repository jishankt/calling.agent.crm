from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas
import uuid

router = APIRouter(
    prefix="/api/user-groups",
    tags=["User Groups"],
)

@router.post("/", response_model=schemas.UserGroupResponse, status_code=status.HTTP_201_CREATED)
def create_user_group(user_group: schemas.UserGroupCreate, db: Session = Depends(get_db)):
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

@router.get("/", response_model=List[schemas.UserGroupResponse])
def get_user_groups(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    user_groups = db.query(models.UserGroup).offset(skip).limit(limit).all()
    return user_groups

@router.get("/{id}", response_model=schemas.UserGroupResponse)
def get_user_group(id: str, db: Session = Depends(get_db)):
    user_group = db.query(models.UserGroup).filter(models.UserGroup.id == id).first()
    if not user_group:
        raise HTTPException(status_code=404, detail="User Group not found")
    return user_group

@router.put("/{id}", response_model=schemas.UserGroupResponse)
def update_user_group(id: str, user_group_update: schemas.UserGroupUpdate, db: Session = Depends(get_db)):
    db_user_group = db.query(models.UserGroup).filter(models.UserGroup.id == id).first()
    if not db_user_group:
        raise HTTPException(status_code=404, detail="User Group not found")
    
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
def delete_user_group(id: str, db: Session = Depends(get_db)):
    db_user_group = db.query(models.UserGroup).filter(models.UserGroup.id == id).first()
    if not db_user_group:
        raise HTTPException(status_code=404, detail="User Group not found")
    try:
        db.delete(db_user_group)
        db.commit()
        return None
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))