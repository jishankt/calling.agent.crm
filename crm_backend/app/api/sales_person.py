from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import SessionLocal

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
def create_sales_person(sales_person: schemas.SalesPersonCreate, db: Session = Depends(get_db)):
    parent_id = sales_person.parent_sales_person_id
    if sales_person.parent_sales_person_name:
        parent = db.query(models.SalesPersonDB).filter(models.SalesPersonDB.sales_person_name == sales_person.parent_sales_person_name).first()
        if parent:
            parent_id = parent.id
        else:
            raise HTTPException(status_code=400, detail=f"Parent Sales Person '{sales_person.parent_sales_person_name}' not found.")

    # 1. Create the main Sales Person
    db_sales_person = models.SalesPersonDB(
        sales_person_name=sales_person.sales_person_name,
        employee_id=sales_person.employee_id,
        parent_sales_person_id=parent_id,
        cost_centre=sales_person.cost_centre,
        commission_rate=sales_person.commission_rate,
        is_group=sales_person.is_group,
        enabled=sales_person.enabled,
        user_id=sales_person.user_id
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
def read_sales_person(sales_person_id: int, db: Session = Depends(get_db)):
    sales_person = db.query(models.SalesPersonDB).filter(models.SalesPersonDB.id == sales_person_id).first()
    if sales_person is None:
        raise HTTPException(status_code=404, detail="Sales Person not found")
    return sales_person


@router.get("/", response_model=list[schemas.SalesPerson])
def list_sales_persons(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.SalesPersonDB).offset(skip).limit(limit).all()