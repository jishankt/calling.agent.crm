import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/incoterms",
    tags=["Incoterms"]
)


def _get_incoterm_or_404(incoterm_id: int, db: Session) -> models.Incoterm:
    incoterm = db.query(models.Incoterm).filter(models.Incoterm.id == incoterm_id).first()
    if not incoterm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Incoterm with ID {incoterm_id} not found."
        )
    return incoterm


# ==============================================================================
# 1. CREATE INCOTERM
# ==============================================================================
@router.post("", response_model=schemas.IncotermResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=schemas.IncotermResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_incoterm(payload: schemas.IncotermCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    check_doc_permission(db, current_user, "Incoterm", "create")
    code_clean = payload.code.strip()
    title_clean = payload.title.strip()

    if not code_clean:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Code is required and cannot be empty."
        )
    if not title_clean:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Title is required and cannot be empty."
        )

    # Check for duplicate code within tenant scope (case-insensitive)
    existing = db.query(models.Incoterm).filter(
        func.lower(models.Incoterm.code) == code_clean.lower()
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Incoterm with code '{code_clean}' already exists."
        )

    new_incoterm = models.Incoterm(
        code=code_clean,
        title=title_clean,
        description=payload.description.strip() if payload.description else None
    )

    try:
        db.add(new_incoterm)
        db.commit()
        db.refresh(new_incoterm)
        return new_incoterm
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Incoterm with code '{code_clean}' already exists."
        )
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating incoterm: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create Incoterm: {str(e)}"
        )


# ==============================================================================
# 2. LIST INCOTERMS
# ==============================================================================
@router.get("/lookup")
def lookup_incoterms(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    allowed = any(
        check_doc_permission(db, current_user, dt, act, raise_exception=False)
        for dt, act in (
            ("Incoterm", "read"),
            ("Quotation", "read"),
            ("Quotation", "create"),
            ("SalesOrder", "read"),
            ("SalesOrder", "create"),
            ("PurchaseOrder", "read"),
            ("PurchaseOrder", "create"),
            ("PurchaseReceipt", "read"),
            ("PurchaseReceipt", "create"),
            ("PurchaseInvoice", "read"),
            ("PurchaseInvoice", "create"),
            ("DeliveryNote", "read"),
            ("DeliveryNote", "create"),
        )
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="You do not have permission to view Incoterm lookup.")
    rows = db.query(models.Incoterm).order_by(models.Incoterm.code.asc(), models.Incoterm.id.asc()).all()
    return [{"id": r.id, "code": r.code, "title": r.title, "description": r.description} for r in rows]


@router.get("", response_model=List[schemas.IncotermResponse])
@router.get("/", response_model=List[schemas.IncotermResponse], include_in_schema=False)
def list_incoterms(
    id: Optional[str] = Query(None, description="Filter by ID"),
    search: Optional[str] = Query(None, description="Search across code and title"),
    code: Optional[str] = Query(None, description="Filter by exact or partial code"),
    title: Optional[str] = Query(None, description="Filter by exact or partial title"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Max records to return"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Incoterm", "read")
    query = db.query(models.Incoterm)

    if id:
        clean_id = id.strip().lstrip("#")
        clean_numeric = clean_id.lstrip("0") or "0"
        if clean_numeric.isdigit() and int(clean_numeric) > 0:
            query = query.filter(models.Incoterm.id == int(clean_numeric))
        elif clean_id.isdigit():
            query = query.filter(models.Incoterm.id == int(clean_id))

    if search:
        search_pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                models.Incoterm.code.ilike(search_pattern),
                models.Incoterm.title.ilike(search_pattern),
                models.Incoterm.description.ilike(search_pattern)
            )
        )

    if code:
        query = query.filter(models.Incoterm.code.ilike(f"%{code.strip()}%"))

    if title:
        query = query.filter(models.Incoterm.title.ilike(f"%{title.strip()}%"))

    return query.order_by(models.Incoterm.code.asc(), models.Incoterm.id.asc()).offset(skip).limit(limit).all()


# ==============================================================================
# 3. RETRIEVE INCOTERM BY ID
# ==============================================================================
@router.get("/{incoterm_id}", response_model=schemas.IncotermResponse)
def get_incoterm(incoterm_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    incoterm = _get_incoterm_or_404(incoterm_id, db)
    check_doc_permission(db, current_user, "Incoterm", "read", record=incoterm)
    return incoterm


# ==============================================================================
# 4. UPDATE INCOTERM (PUT / PATCH)
# ==============================================================================
@router.put("/{incoterm_id}", response_model=schemas.IncotermResponse)
@router.patch("/{incoterm_id}", response_model=schemas.IncotermResponse)
def update_incoterm(
    incoterm_id: int,
    payload: schemas.IncotermUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    incoterm = _get_incoterm_or_404(incoterm_id, db)
    check_doc_permission(db, current_user, "Incoterm", "write", record=incoterm)

    update_data = payload.model_dump(exclude_unset=True)

    # Validate code if provided
    if "code" in update_data:
        new_code = update_data["code"]
        if new_code is not None:
            new_code = new_code.strip()
            if not new_code:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Code cannot be empty or whitespace only."
                )
            # Check for duplicate code under another record
            conflict = db.query(models.Incoterm).filter(
                func.lower(models.Incoterm.code) == new_code.lower(),
                models.Incoterm.id != incoterm_id
            ).first()
            if conflict:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Incoterm with code '{new_code}' already exists."
                )
            incoterm.code = new_code

    # Validate title if provided
    if "title" in update_data:
        new_title = update_data["title"]
        if new_title is not None:
            new_title = new_title.strip()
            if not new_title:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Title cannot be empty or whitespace only."
                )
            incoterm.title = new_title

    # Update description if provided (allowing None/empty to clear description)
    if "description" in update_data:
        incoterm.description = update_data["description"]

    try:
        db.commit()
        db.refresh(incoterm)
        return incoterm
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Incoterm with code '{incoterm.code}' already exists."
        )
    except Exception as e:
        db.rollback()
        logger.error(f"Error updating incoterm {incoterm_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update Incoterm: {str(e)}"
        )


# ==============================================================================
# 5. DELETE INCOTERM
# ==============================================================================
@router.delete("/{incoterm_id}")
def delete_incoterm(incoterm_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    incoterm = _get_incoterm_or_404(incoterm_id, db)
    check_doc_permission(db, current_user, "Incoterm", "delete", record=incoterm)

    try:
        db.delete(incoterm)
        db.commit()
        return {
            "status": "success",
            "message": f"Incoterm with ID {incoterm_id} deleted successfully."
        }
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Cannot delete Incoterm '{incoterm.code}' because it is referenced by other records."
        )
    except Exception as e:
        db.rollback()
        logger.error(f"Error deleting incoterm {incoterm_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete Incoterm: {str(e)}"
        )
