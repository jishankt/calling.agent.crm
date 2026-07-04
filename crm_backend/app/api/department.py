from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db # Assuming standard db dependency

router = APIRouter(prefix="/api/departments", tags=["Departments"])

@router.post("/", response_model=schemas.DepartmentResponse)
def create_department(dept: schemas.DepartmentCreate, db: Session = Depends(get_db)):
    try:
        # 1. Create Parent Record
        new_dept = models.Department(
            department_name=dept.department_name,
            company=dept.company,
            parent_department=dept.parent_department,
            is_group=dept.is_group,
            disabled=dept.disabled,
            payroll_cost_center=dept.payroll_cost_center,
            leave_block_list=dept.leave_block_list
        )
        db.add(new_dept)
        db.flush() # Get the new_dept.id without committing yet

        # 2. Add Child Records
        for s_approver in dept.shift_request_approvers:
            db.add(models.ShiftRequestApprover(department_id=new_dept.id, approver=s_approver.approver))
            
        for l_approver in dept.leave_approvers:
            db.add(models.LeaveApprover(department_id=new_dept.id, approver=l_approver.approver))
            
        for e_approver in dept.expense_approvers:
            db.add(models.ExpenseApprover(department_id=new_dept.id, approver=e_approver.approver))

        db.commit()
        db.refresh(new_dept)
        return new_dept

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[schemas.DepartmentResponse])
def get_all_departments(db: Session = Depends(get_db)):
    try:
        return db.query(models.Department).all()
    except Exception as e:
        raise HTTPException(status_code=500, detail="Database Error")

@router.get("/{dept_id}", response_model=schemas.DepartmentResponse)
def get_department(dept_id: int, db: Session = Depends(get_db)):
    dept = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    return dept