from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.models import ItemAttribute, ItemAttributeMapping
from app.schemas import (
    ItemAttributeCreate,
    ItemAttributeUpdate,
    ItemAttributeResponse
)

router = APIRouter(
    prefix="/api/item-attributes",
    tags=["Item Attributes"]
)


def _serialize(attr) -> dict:
    d = {c.name: getattr(attr, c.name) for c in attr.__table__.columns}
    if "values" not in d or d["values"] is None:
        d["values"] = []
    else:
        # Normalize legacy string elements into proper dicts for the new schema
        normalized = []
        for v in d["values"]:
            if isinstance(v, str):
                normalized.append({"value": v, "abbreviation": ""})
            else:
                normalized.append(v)
        d["values"] = normalized
    return d


@router.post("/", response_model=ItemAttributeResponse, status_code=status.HTTP_201_CREATED)
def create_item_attribute(
    attribute: ItemAttributeCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "ItemAttribute", "create")
    existing_attr = db.query(ItemAttribute).filter(
        ItemAttribute.attribute_name.ilike(attribute.attribute_name)
    ).first()

    if existing_attr:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An attribute named '{attribute.attribute_name}' already exists."
        )

    new_attr = ItemAttribute(
        attribute_name=attribute.attribute_name,
        description=attribute.description,
        is_numeric=attribute.is_numeric or False,
        is_active=attribute.is_active if attribute.is_active is not None else True,
        values=[v.model_dump() for v in attribute.values] if attribute.values else [],
    )

    db.add(new_attr)
    db.flush()
    db.refresh(new_attr)
    db.commit()

    return _serialize(new_attr)


@router.get("/", response_model=List[ItemAttributeResponse])
def get_all_item_attributes(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    is_active: Optional[bool] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "ItemAttribute", "read")
    query = db.query(ItemAttribute)
    query = filter_query_by_owner(db, current_user, "ItemAttribute", query, ItemAttribute)

    if is_active is not None:
        query = query.filter(ItemAttribute.is_active == is_active)

    if search:
        query = query.filter(ItemAttribute.attribute_name.ilike(f"%{search}%"))

    attrs = query.order_by(ItemAttribute.attribute_name).offset(skip).limit(limit).all()

    return [_serialize(attr) for attr in attrs]


@router.get("/{attribute_id}", response_model=ItemAttributeResponse)
def get_item_attribute(
    attribute_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    attr = db.query(ItemAttribute).filter(ItemAttribute.id == attribute_id).first()
    if not attr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item attribute not found"
        )
    check_doc_permission(db, current_user, "ItemAttribute", "read", record=attr)
    return _serialize(attr)


@router.put("/{attribute_id}", response_model=ItemAttributeResponse)
def update_item_attribute(
    attribute_id: str,
    updates: ItemAttributeUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    attr = db.query(ItemAttribute).filter(ItemAttribute.id == attribute_id).first()
    if not attr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item attribute not found"
        )
    check_doc_permission(db, current_user, "ItemAttribute", "write", record=attr)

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

    db.flush()
    db.refresh(attr)
    db.commit()
    return _serialize(attr)


@router.delete("/{attribute_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item_attribute(
    attribute_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    attr = db.query(ItemAttribute).filter(ItemAttribute.id == attribute_id).first()
    if not attr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item attribute not found"
        )
    check_doc_permission(db, current_user, "ItemAttribute", "delete", record=attr)

    has_mappings = db.query(ItemAttributeMapping).filter(
        ItemAttributeMapping.attribute_id == attribute_id
    ).first()

    if has_mappings:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete — attribute is assigned to one or more items. Disable it instead."
        )

    db.delete(attr)
    db.commit()