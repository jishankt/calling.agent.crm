from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission
from app import models, schemas

# API Prefix and Tags changed to match the new naming convention
router = APIRouter(prefix="/api/item-table-details", tags=["Item Table Details"])

@router.put("/{item_id}", response_model=schemas.ItemTableDetailsResponse)
def update_item_table_details(
    item_id: int, 
    item_data: schemas.ItemTableDetailsUpdate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    allowed = (
        check_doc_permission(db, current_user, "Item", "write", raise_exception=False)
        or check_doc_permission(db, current_user, "Quotation", "create", raise_exception=False)
        or check_doc_permission(db, current_user, "Quotation", "write", raise_exception=False)
        or check_doc_permission(db, current_user, "SalesOrder", "create", raise_exception=False)
        or check_doc_permission(db, current_user, "SalesOrder", "write", raise_exception=False)
        or check_doc_permission(db, current_user, "PurchaseOrder", "create", raise_exception=False)
        or check_doc_permission(db, current_user, "PurchaseOrder", "write", raise_exception=False)
        or check_doc_permission(db, current_user, "Estimation", "create", raise_exception=False)
        or check_doc_permission(db, current_user, "Estimation", "write", raise_exception=False)
    )
    if not allowed:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update item table details")
    # Fetch existing item from PostgreSQL using the new model Name
    db_item = db.query(models.ItemTableDetails).filter(models.ItemTableDetails.id == item_id).first()
    
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Item details not found"
        )
    
    # Extract data as a dictionary (Pydantic V2)
    update_data = item_data.model_dump(exclude_unset=True)
    
    # Re-calculate dependent fields in the backend to ensure data integrity
    if 'quantity' in update_data or 'rate' in update_data:
        # Using getattr to safely fetch existing values if they are missing in the update payload
        q = update_data.get('quantity', getattr(db_item, 'quantity', 0.0))
        r = update_data.get('rate', getattr(db_item, 'rate', 0.0))
        cf = update_data.get('uom_conversion_factor', getattr(db_item, 'uom_conversion_factor', 1.0))
        
        update_data['amount'] = q * r
        update_data['qty_as_per_stock_uom'] = q * cf
        
    if 'weight_per_unit' in update_data or 'quantity' in update_data:
        q = update_data.get('quantity', getattr(db_item, 'quantity', 0.0))
        wpu = update_data.get('weight_per_unit', getattr(db_item, 'weight_per_unit', 0.0))
        update_data['total_weight'] = q * wpu

    # Apply all updates to the model
    for key, value in update_data.items():
        setattr(db_item, key, value)
    
    try:
        db.commit()
        db.refresh(db_item)
        return db_item
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update item: {str(e)}"
        )