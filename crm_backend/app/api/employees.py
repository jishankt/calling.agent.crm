import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified
from sqlalchemy import text

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

router = APIRouter(prefix="/api/employees", tags=["Employees"])

@router.post("/", response_model=schemas.EmployeeRead)
def create_employee(
    employee: schemas.EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "Employee", "create")
    try:
        
        # Check if already exists? (Maybe by first_name and email, but we'll let it pass for now)
        
        # Generate Series
        series = employee.series or "HR-EMP-"
        next_name = make_autoname(series, db)
        
        employee_data = employee.dict()
        
        edu_quals_data = employee_data.pop("educational_qualifications", [])
        prev_work_data = employee_data.pop("previous_work_experience", [])
        history_data = employee_data.pop("history_in_company", [])
        
        new_employee = models.Employee(
            id=next_name,
            **employee_data
        )
        
        if edu_quals_data:
            for item in edu_quals_data:
                new_employee.educational_qualifications.append(models.EmployeeEducationalQualification(**item))
                
        if prev_work_data:
            for item in prev_work_data:
                new_employee.previous_work_experience.append(models.EmployeePreviousWorkExperience(**item))
                
        if history_data:
            for item in history_data:
                new_employee.history_in_company.append(models.EmployeeHistoryInCompany(**item))
                
        db.add(new_employee)
        db.commit()
        db.refresh(new_employee)
        return new_employee
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[schemas.EmployeeRead])
def get_employees(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
):
    try:
        check_doc_permission(db, current_user, "Employee", "read")
        query = db.query(models.Employee)
        query = filter_query_by_owner(db, current_user, "Employee", query, models.Employee)
        employees = query.offset(skip).limit(limit).all()
        return employees
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{employee_id}", response_model=schemas.EmployeeRead)
def get_employee(
    employee_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        check_doc_permission(db, current_user, "Employee", "read", record=employee)
        return employee
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{employee_id}", response_model=schemas.EmployeeRead)
def update_employee(
    employee_id: str,
    employee: schemas.EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
        if not db_employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        check_doc_permission(db, current_user, "Employee", "write", record=db_employee)
        if not db_employee:
            raise HTTPException(status_code=404, detail="Employee not found")
            
        update_data = employee.dict(exclude_unset=True)
        
        edu_quals_data = update_data.pop("educational_qualifications", None)
        prev_work_data = update_data.pop("previous_work_experience", None)
        history_data = update_data.pop("history_in_company", None)
        
        for key, value in update_data.items():
            setattr(db_employee, key, value)
            
        if "custom_fields" in update_data:
            flag_modified(db_employee, "custom_fields")
            
        if edu_quals_data is not None:
            db.query(models.EmployeeEducationalQualification).filter(models.EmployeeEducationalQualification.employee_id == db_employee.id).delete()
            for item in edu_quals_data:
                db_employee.educational_qualifications.append(models.EmployeeEducationalQualification(**item))
                
        if prev_work_data is not None:
            db.query(models.EmployeePreviousWorkExperience).filter(models.EmployeePreviousWorkExperience.employee_id == db_employee.id).delete()
            for item in prev_work_data:
                db_employee.previous_work_experience.append(models.EmployeePreviousWorkExperience(**item))
                
        if history_data is not None:
            db.query(models.EmployeeHistoryInCompany).filter(models.EmployeeHistoryInCompany.employee_id == db_employee.id).delete()
            for item in history_data:
                db_employee.history_in_company.append(models.EmployeeHistoryInCompany(**item))
            
        db.commit()
        db.refresh(db_employee)
        return db_employee
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{employee_id}")
def delete_employee(
    employee_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        
        db_employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
        if not db_employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        check_doc_permission(db, current_user, "Employee", "delete", record=db_employee)
            
        db.delete(db_employee)
        db.commit()
        return {"ok": True, "detail": "Employee deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))