from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

# Adjust these imports based on your exact project structure
from app.database import get_db
from app.models import ItemAttribute, ItemAttributeMapping
from app.schemas import (
    ItemAttributeCreate, 
    ItemAttributeUpdate, 
    ItemAttributeResponse
)

router = APIRouter(
    prefix="/item-attributes",
    tags=["Item Attributes"]
)

@router.post("/", response_model=ItemAttributeResponse, status_code=status.HTTP_201_CREATED)
def create_item_attribute(
    attribute: ItemAttributeCreate, 
    db: Session = Depends(get_db),
    # current_user = Depends(get_current_user) # Uncomment if you use auth
):
    """
    Create a new master Item Attribute (e.g., 'Color', 'Size', 'Material').
    """
    # Check if attribute name already exists (case-insensitive)
    existing_attr = db.query(ItemAttribute).filter(
        ItemAttribute.attribute_name.ilike(attribute.attribute_name)
    ).first()
    
    if existing_attr:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail=f"An attribute named '{attribute.attribute_name}' already exists."
        )

    # Create new attribute
    new_attr = ItemAttribute(**attribute.model_dump())
    # new_attr.created_by = current_user.email # Optional tracking
    
    db.add(new_attr)
    db.commit()
    db.refresh(new_attr)
    
    return new_attr


@router.get("/", response_model=List[ItemAttributeResponse])
def get_all_item_attributes(
    skip: int = Query(0, ge=0), 
    limit: int = Query(100, ge=1, le=500),
    is_active: Optional[bool] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Get a list of all Item Attributes. Supports searching and active status filtering.
    """
    query = db.query(ItemAttribute)

    if is_active is not None:
        query = query.filter(ItemAttribute.is_active == is_active)
        
    if search:
        query = query.filter(ItemAttribute.attribute_name.ilike(f"%{search}%"))

    # Order alphabetically by name
    return query.order_by(ItemAttribute.attribute_name).offset(skip).limit(limit).all()


@router.get("/{attribute_id}", response_model=ItemAttributeResponse)
def get_item_attribute(attribute_id: str, db: Session = Depends(get_db)):
    """
    Get a specific Item Attribute by its ID.
    """
    attr = db.query(ItemAttribute).filter(ItemAttribute.id == attribute_id).first()
    if not attr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Item attribute not found"
        )
    return attr


@router.put("/{attribute_id}", response_model=ItemAttributeResponse)
def update_item_attribute(
    attribute_id: str, 
    updates: ItemAttributeUpdate, 
    db: Session = Depends(get_db)
):
    """
    Update an existing Item Attribute.
    """
    attr = db.query(ItemAttribute).filter(ItemAttribute.id == attribute_id).first()
    if not attr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Item attribute not found"
        )

    # If updating the name, ensure it doesn't conflict with another existing attribute
    if updates.attribute_name and updates.attribute_name.lower() != attr.attribute_name.lower():
        existing = db.query(ItemAttribute).filter(
            ItemAttribute.attribute_name.ilike(updates.attribute_name)
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail=f"An attribute named '{updates.attribute_name}' already exists."
            )

    update_data = updates.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(attr, key, value)

    db.commit()
    db.refresh(attr)
    return attr


@router.delete("/{attribute_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item_attribute(attribute_id: str, db: Session = Depends(get_db)):
    """
    Delete an Item Attribute. Prevents deletion if it is currently assigned to any items.
    """
    attr = db.query(ItemAttribute).filter(ItemAttribute.id == attribute_id).first()
    if not attr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Item attribute not found"
        )
    
    # SAFETY CHECK: Prevent deletion if mapped to items
    # In an ERP, you don't want to break historical item data.
    has_mappings = db.query(ItemAttributeMapping).filter(
        ItemAttributeMapping.attribute_id == attribute_id
    ).first()
    
    if has_mappings:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, 
            detail="Cannot delete this attribute because it is currently assigned to one or more items. Please disable (set is_active=False) instead."
        )

    db.delete(attr)
    db.commit()