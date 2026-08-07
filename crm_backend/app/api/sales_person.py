from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import SessionLocal
from app.auth import get_current_user

router = APIRouter(prefix="/api/sales-persons", tags=["Sales Persons"])

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


from sqlalchemy.exc import IntegrityError

@router.post("/", response_model=schemas.SalesPerson)
def create_sales_person(sales_person: schemas.SalesPersonCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    parent_id = sales_person.parent_sales_person_id
    if sales_person.parent_sales_person_name:
        parent = db.query(models.SalesPersonDB).filter(models.SalesPersonDB.sales_person_name == sales_person.parent_sales_person_name).first()
        if parent:
            parent_id = parent.id
        else:
            raise HTTPException(status_code=400, detail=f"Parent Sales Person '{sales_person.parent_sales_person_name}' not found.")

    # 1. Create the main Sales Person
    # Assign company_id from the current_user's token
    sales_person_data = sales_person.model_dump(exclude={"parent_sales_person_name", "targets", "monthly_targets", "quarterly_targets"})
    if not sales_person_data.get("company_id") and current_user.get("company_id"):
        sales_person_data["company_id"] = current_user.get("company_id")

    db_sales_person = models.SalesPersonDB(
        **sales_person_data,
        parent_sales_person_id=parent_id,
        user_id=current_user.get("email")
    )

    # 2. Add the child rows (Targets)
    for target in sales_person.targets:
        db_target = models.SalesPersonTargetDB(**target.model_dump())
        db_sales_person.targets.append(db_target)

    for monthly in sales_person.monthly_targets:
        db_monthly = models.SalesPersonMonthlyTargetDB(**monthly.model_dump())
        db_sales_person.monthly_targets.append(db_monthly)

    for quarterly in sales_person.quarterly_targets:
        db_quarterly = models.SalesPersonQuarterlyTargetDB(**quarterly.model_dump())
        db_sales_person.quarterly_targets.append(db_quarterly)

    try:
        db.add(db_sales_person)
        db.commit()
        db.refresh(db_sales_person)
        return db_sales_person
    except IntegrityError as e:
        db.rollback()
        error_msg = str(e.orig).lower()
        if "unique constraint" in error_msg:
            detail = "A Sales Person with this name already exists. Please choose a different name."
        elif "foreign key" in error_msg:
            detail = "Invalid Parent Sales Person ID. Please ensure the ID exists."
        else:
            detail = "Database error: Name might already exist, or a referenced ID is invalid."
        raise HTTPException(status_code=400, detail=detail)


@router.get("/{sales_person_id}", response_model=schemas.SalesPerson)
def read_sales_person(sales_person_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_email = current_user.get("email")
    user_role = str(current_user.get("role", "")).lower()
    company_id = current_user.get("company_id")
    
    query = db.query(models.SalesPersonDB).filter(models.SalesPersonDB.id == sales_person_id)
    if user_role not in ["super_admin", "admin", "administrator", "system manager"]:
        query = query.filter(models.SalesPersonDB.user_id == user_email)
    if company_id:
        query = query.filter(models.SalesPersonDB.company_id == company_id)
        
    sales_person = query.first()
    if sales_person is None:
        raise HTTPException(status_code=404, detail="Sales Person not found")
    return sales_person


@router.get("/", response_model=list[schemas.SalesPerson])
def list_sales_persons(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_email = current_user.get("email")
    user_role = str(current_user.get("role", "")).lower()
    company_id = current_user.get("company_id")
    
    query = db.query(models.SalesPersonDB)

    if user_role not in ["super_admin", "admin", "administrator", "system manager"]:
        query = query.filter(models.SalesPersonDB.user_id == user_email)
        
    if company_id:
        query = query.filter(models.SalesPersonDB.company_id == company_id)
        
    return query.offset(skip).limit(limit).all()

@router.put("/{sales_person_id}", response_model=schemas.SalesPerson)
def update_sales_person(sales_person_id: int, sales_person: schemas.SalesPersonCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_email = current_user.get("email")
    user_role = str(current_user.get("role", "")).lower()
    company_id = current_user.get("company_id")
    
    query = db.query(models.SalesPersonDB).filter(models.SalesPersonDB.id == sales_person_id)
    if user_role not in ["super_admin", "admin", "administrator", "system manager"]:
        query = query.filter(models.SalesPersonDB.user_id == user_email)
    if company_id:
        query = query.filter(models.SalesPersonDB.company_id == company_id)
        
    db_sales_person = query.first()
    if db_sales_person is None:
        raise HTTPException(status_code=404, detail="Sales Person not found")

    parent_id = sales_person.parent_sales_person_id
    if sales_person.parent_sales_person_name:
        parent = db.query(models.SalesPersonDB).filter(models.SalesPersonDB.sales_person_name == sales_person.parent_sales_person_name).first()
        if parent:
            parent_id = parent.id
        else:
            raise HTTPException(status_code=400, detail=f"Parent Sales Person '{sales_person.parent_sales_person_name}' not found.")

    # Update main attributes
    db_sales_person.sales_person_name = sales_person.sales_person_name
    db_sales_person.employee_id = sales_person.employee_id
    db_sales_person.parent_sales_person_id = parent_id
    db_sales_person.cost_centre = sales_person.cost_centre
    db_sales_person.commission_rate = sales_person.commission_rate
    db_sales_person.is_group = sales_person.is_group
    db_sales_person.enabled = sales_person.enabled
    db_sales_person.user_id = sales_person.user_id

    # Update child rows (Targets)
    # Clear existing targets
    db.query(models.SalesPersonTargetDB).filter(models.SalesPersonTargetDB.sales_person_id == sales_person_id).delete()
    db.query(models.SalesPersonMonthlyTargetDB).filter(models.SalesPersonMonthlyTargetDB.sales_person_id == sales_person_id).delete()
    db.query(models.SalesPersonQuarterlyTargetDB).filter(models.SalesPersonQuarterlyTargetDB.sales_person_id == sales_person_id).delete()
    
    db.commit()

    # Add new targets
    for target in sales_person.targets:
        db_target = models.SalesPersonTargetDB(**target.model_dump(), sales_person_id=sales_person_id)
        db.add(db_target)

    for monthly in sales_person.monthly_targets:
        db_monthly = models.SalesPersonMonthlyTargetDB(**monthly.model_dump(), sales_person_id=sales_person_id)
        db.add(db_monthly)

    for quarterly in sales_person.quarterly_targets:
        db_quarterly = models.SalesPersonQuarterlyTargetDB(**quarterly.model_dump(), sales_person_id=sales_person_id)
        db.add(db_quarterly)

    try:
        db.commit()
        db.refresh(db_sales_person)
        return db_sales_person
    except IntegrityError as e:
        db.rollback()
        error_msg = str(e.orig).lower()
        if "unique constraint" in error_msg:
            detail = "A Sales Person with this name already exists. Please choose a different name."
        elif "foreign key" in error_msg:
            detail = "Invalid Parent Sales Person ID. Please ensure the ID exists."
        else:
            detail = "Database error: Name might already exist, or a referenced ID is invalid."
        raise HTTPException(status_code=400, detail=detail)

@router.delete("/{sales_person_id}", status_code=204)
def delete_sales_person(sales_person_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    user_email = current_user.get("email")
    user_role = str(current_user.get("role", "")).lower()
    company_id = current_user.get("company_id")
    
    query = db.query(models.SalesPersonDB).filter(models.SalesPersonDB.id == sales_person_id)
    if user_role not in ["super_admin", "admin", "administrator", "system manager"]:
        query = query.filter(models.SalesPersonDB.user_id == user_email)
    if company_id:
        query = query.filter(models.SalesPersonDB.company_id == company_id)
        
    db_sales_person = query.first()
    if not db_sales_person:
        raise HTTPException(status_code=404, detail="Sales Person not found")
    
    # Delete child rows first to avoid foreign key constraints
    db.query(models.SalesPersonTargetDB).filter(models.SalesPersonTargetDB.sales_person_id == sales_person_id).delete()
    db.query(models.SalesPersonMonthlyTargetDB).filter(models.SalesPersonMonthlyTargetDB.sales_person_id == sales_person_id).delete()
    db.query(models.SalesPersonQuarterlyTargetDB).filter(models.SalesPersonQuarterlyTargetDB.sales_person_id == sales_person_id).delete()
    
    try:
        db.delete(db_sales_person)
        db.commit()
        return None
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(status_code=400, detail="Cannot delete Sales Person because it is referenced by other records.")