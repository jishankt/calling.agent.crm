from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user
from app.permissions import has_permission
from app.utils import log_activity

router = APIRouter()


def ensure_company_in_public(db: Session, company_id: str) -> bool:
    """
    If company exists in a comp_ schema but not public, copies it to public.
    Returns True if company is available in public after this call.
    """
    # Already in public — done
    exists = db.execute(
        text("SELECT 1 FROM public.companies WHERE id = :id LIMIT 1"),
        {"id": company_id}
    ).scalar()
    if exists:
        return True

    # Find it in a comp_ schema and copy to public
    all_schemas = db.execute(
        text("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'comp_%' ORDER BY schema_name")
    ).all()

    for row in all_schemas:
        sch = row[0]
        try:
            company_row = db.execute(
                text(f"SELECT * FROM {sch}.companies WHERE id = :id LIMIT 1"),
                {"id": company_id}
            ).fetchone()

            if not company_row:
                continue

            # Get column names
            col_result = db.execute(
                text("""
                    SELECT column_name FROM information_schema.columns 
                    WHERE table_schema = 'public' AND table_name = 'companies'
                    ORDER BY ordinal_position
                """)
            ).fetchall()
            col_names = [c[0] for c in col_result]

            # Build dict from row, only keeping columns that exist in public.companies
            row_dict = dict(zip(company_row._fields, company_row))
            filtered = {k: v for k, v in row_dict.items() if k in col_names}

            cols = ", ".join(filtered.keys())
            vals = ", ".join(f":{k}" for k in filtered.keys())

            db.execute(
                text(f"""
                    INSERT INTO public.companies ({cols})
                    VALUES ({vals})
                    ON CONFLICT (id) DO NOTHING
                """),
                filtered
            )
            db.commit()
            return True

        except Exception as e:
            db.rollback()
            continue

    return False


# -------------------- CREATE --------------------
@router.post("/api/cost-centers", response_model=schemas.CostCenterResponse)
def create_cost_center(
    cost_center_data: schemas.CostCenterCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CostCenter", "create"):
        raise HTTPException(403, "No permission to create cost centers")

    # Auto-sync company to public if needed
    if not ensure_company_in_public(db, cost_center_data.company_id):
        raise HTTPException(
            status_code=422,
            detail="Selected company not found. Please select a valid company."
        )

    if cost_center_data.cost_center_number:
        existing = db.query(models.CostCenter).filter(
            models.CostCenter.cost_center_number == cost_center_data.cost_center_number
        ).first()
        if existing:
            raise HTTPException(400, "Cost Center Number already exists")

    new_cost_center = models.CostCenter(**cost_center_data.model_dump())
    db.add(new_cost_center)
    db.flush()
    db.refresh(new_cost_center)
    db.commit()

    log_activity(db, "CostCenter", str(new_cost_center.id), "CREATE",
                 f"Created cost center: {new_cost_center.cost_center_name}",
                 current_user.get("email"))

    return new_cost_center


# -------------------- READ (LIST) --------------------
@router.get("/api/cost-centers", response_model=List[schemas.CostCenterResponse])
def get_cost_centers(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CostCenter", "read"):
        raise HTTPException(403, "No permission to view cost centers")

    return db.query(models.CostCenter).offset(skip).limit(limit).all()


# -------------------- READ (SINGLE) --------------------
@router.get("/api/cost-centers/{cost_center_id}", response_model=schemas.CostCenterResponse)
def get_cost_center(
    cost_center_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CostCenter", "read"):
        raise HTTPException(403, "No permission to view cost centers")

    cost_center = db.query(models.CostCenter).filter(models.CostCenter.id == cost_center_id).first()
    if not cost_center:
        raise HTTPException(404, "Cost center not found")

    return cost_center


# -------------------- UPDATE --------------------
@router.put("/api/cost-centers/{cost_center_id}", response_model=schemas.CostCenterResponse)
def update_cost_center(
    cost_center_id: int,
    cost_center_data: schemas.CostCenterUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CostCenter", "write"):
        raise HTTPException(403, "No permission to edit cost centers")

    db_cost_center = db.query(models.CostCenter).filter(models.CostCenter.id == cost_center_id).first()
    if not db_cost_center:
        raise HTTPException(404, "Cost center not found")

    if cost_center_data.company_id:
        if not ensure_company_in_public(db, cost_center_data.company_id):
            raise HTTPException(422, "Selected company not found. Please select a valid company.")

    if cost_center_data.cost_center_number:
        existing = db.query(models.CostCenter).filter(
            models.CostCenter.cost_center_number == cost_center_data.cost_center_number,
            models.CostCenter.id != cost_center_id
        ).first()
        if existing:
            raise HTTPException(400, "Cost Center Number already exists")

    update_data = cost_center_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_cost_center, key, value)

    db.flush()
    db.refresh(db_cost_center)
    db.commit()

    log_activity(db, "CostCenter", str(cost_center_id), "UPDATE",
                 f"Updated cost center: {db_cost_center.cost_center_name}",
                 current_user.get("email"))

    return db_cost_center


# -------------------- DELETE --------------------
@router.delete("/api/cost-centers/{cost_center_id}")
def delete_cost_center(
    cost_center_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not has_permission(db, current_user["role"], "CostCenter", "delete"):
        raise HTTPException(403, "No permission to delete cost centers")

    cost_center = db.query(models.CostCenter).filter(models.CostCenter.id == cost_center_id).first()
    if not cost_center:
        raise HTTPException(404, "Cost center not found")

    db.delete(cost_center)
    db.commit()

    return {"message": f"Cost center '{cost_center.cost_center_name}' deleted successfully"}