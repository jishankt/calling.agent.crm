from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db


router = APIRouter(prefix="/api/project-types", tags=["Project Types"])

@router.post("/", response_model=schemas.ProjectTypeResponse, status_code=status.HTTP_201_CREATED)
def create_project_type(payload: schemas.ProjectTypeCreate, db: Session = Depends(get_db)):
    db_project_type = models.ProjectType(**payload.model_dump())
    db.add(db_project_type)
    
    try:
        db.commit()
        db.refresh(db_project_type)
        return db_project_type
    except Exception as e:
        db.rollback()
        print(f"🔥 ACTUAL ERROR: {str(e)}") 
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

        

@router.get("/", response_model=List[schemas.ProjectTypeResponse])
def read_project_types(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.ProjectType).offset(skip).limit(limit).all()

@router.get("/{id}", response_model=schemas.ProjectTypeResponse)
def read_project_type(id: int, db: Session = Depends(get_db)):
    db_item = db.query(models.ProjectType).filter(models.ProjectType.id == id).first()
    if db_item is None:
        raise HTTPException(status_code=404, detail="Project Type not found")
    return db_item