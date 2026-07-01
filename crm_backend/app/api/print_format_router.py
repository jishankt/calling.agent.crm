# app/api/print_format_router.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
import app.models as models
from app.schemas import UniversalPrintResponseSchema

router = APIRouter(prefix="/api/print-format", tags=["Universal Print Core"])

@router.get("/{doctype}/{record_id}", response_model=UniversalPrintResponseSchema)
def get_universal_document_for_print(doctype: str, record_id: int, db: Session = Depends(get_db)):
    model_class_name = doctype.strip().capitalize()
    model_class = getattr(models, model_class_name, None)
    
    if not model_class:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"DocType '{doctype}' does not exist in the system architecture configuration registry."
        )

    try:
        query = db.query(model_class)

        # Eager load child table arrays if defined on the model mapping
        if hasattr(model_class, 'phone_numbers'):
            query = query.options(joinedload(model_class.phone_numbers))
        if hasattr(model_class, 'social_links'):
            query = query.options(joinedload(model_class.social_links))
        if hasattr(model_class, 'addresses'):
            query = query.options(joinedload(model_class.addresses))

        record = query.filter(model_class.id == record_id).first()
        if not record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Could not find a record in {model_class_name} with ID #{record_id}."
            )

        # Parse simple scalar columns vs relational array objects
        scalar_fields = {}
        for column in model_class.__table__.columns:
            column_name = column.name
            # Skip system variables and IDs from the clean data layout block
            if column_name in ['id', 'created_at', 'updated_at'] or column_name.endswith('_id'):
                continue
            
            value = getattr(record, column_name, None)
            if value is not None:
                scalar_fields[column_name] = value

        # Construct payload response structure explicitly mapping out to our Schema matrix rules
        return {
            "id": record.id,
            "fields": scalar_fields,
            "phone_numbers": getattr(record, 'phone_numbers', []),
            "social_links": getattr(record, 'social_links', []),
            "addresses": getattr(record, 'addresses', [])
        }

    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Print generation metadata compilation failure: {str(err)}"
        )