from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner

router = APIRouter(
    prefix="/api/terms",
    tags=["Terms and Conditions"]
)

# 1. Create a new Term
@router.post("", response_model=schemas.TermsResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=schemas.TermsResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_term(
    term: schemas.TermsCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "TermsAndConditions", "create")
        # Strip whitespace from inputs
        title = term.title.strip()
        content = term.terms_and_conditions.strip()
        company = term.company if hasattr(term, 'company') and term.company else ""
        
        # Validate input
        if not title:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Title is required and cannot be empty"
            )
        if not content:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Terms and conditions content is required and cannot be empty"
            )
        
        # Check if term with same title already exists
        existing_term = db.query(models.TermsAndConditions).filter(
            models.TermsAndConditions.title == title
        ).first()
        if existing_term:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Term with title '{title}' already exists. Please use a different title."
            )
        
        # Create new term instance
        new_term = models.TermsAndConditions(
            title=title,
            terms_and_conditions=content, 
            company=company
        )
        
        # Add to database
        db.add(new_term)
        db.commit()
        db.refresh(new_term)
        
        return new_term
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create term: {str(e)}"
        )



# 2. Get all Terms
@router.get("", response_model=List[schemas.TermsResponse])
@router.get("/", response_model=List[schemas.TermsResponse], include_in_schema=False)
def get_terms(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        check_doc_permission(db, current_user, "TermsAndConditions", "read")
        query = db.query(models.TermsAndConditions)
        query = filter_query_by_owner(db, current_user, "TermsAndConditions", query, models.TermsAndConditions)
        return query.all()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="Database Error")

# 3. Get Term by ID
@router.get("/{term_id}", response_model=schemas.TermsResponse)
def get_term(
    term_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    term = db.query(models.TermsAndConditions).filter(models.TermsAndConditions.id == term_id).first()
    if not term:
        raise HTTPException(status_code=404, detail="Term not found")
    check_doc_permission(db, current_user, "TermsAndConditions", "read", record=term)
    return term

# 4. Update Term
@router.put("/{term_id}", response_model=schemas.TermsResponse)
def update_term(
    term_id: int,
    term_update: schemas.TermsUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        term = db.query(models.TermsAndConditions).filter(models.TermsAndConditions.id == term_id).first()
        if not term:
            raise HTTPException(status_code=404, detail="Term not found")
        check_doc_permission(db, current_user, "TermsAndConditions", "write", record=term)
        
        # Update only provided fields
        update_data = term_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(term, key, value)
            
        db.commit()
        db.refresh(term)
        return term
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

# 5. Delete Term
@router.delete("/{term_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_term(
    term_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        term = db.query(models.TermsAndConditions).filter(models.TermsAndConditions.id == term_id).first()
        if not term:
            raise HTTPException(status_code=404, detail="Term not found")
        check_doc_permission(db, current_user, "TermsAndConditions", "delete", record=term)
        
        db.delete(term)
        db.commit()
        return None
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
