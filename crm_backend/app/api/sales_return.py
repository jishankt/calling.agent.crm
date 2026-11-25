"""
Sales Return API — CRUD endpoints
  POST   /api/sales-returns/           create
  GET    /api/sales-returns/           list all
  GET    /api/sales-returns/{id}       get single
  PUT    /api/sales-returns/{id}       update
  DELETE /api/sales-returns/{id}       delete
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission, filter_query_by_owner
from app.api.naming_series import make_autoname

router = APIRouter()


# ──────────────────────────────────────────────────────────────
# Helpers
# ──────────────────────────────────────────────────────────────

def _build_note(data: schemas.SalesReturnCreate) -> models.SalesReturn:
    """Create a SalesReturn ORM instance from schema data (no children)."""
    return models.SalesReturn(
        series=data.series,
        date=data.date,
        posting_time=data.posting_time,
        is_return=data.is_return,
        customer=data.customer,
        cost_center=data.cost_center,
        project=data.project,
        currency=data.currency,
        price_list=data.price_list,
        tax_category=data.tax_category,
        sales_taxes_template=data.sales_taxes_template,
        total_quantity=data.total_quantity,
        subtotal=data.subtotal,
        total_taxes=data.total_taxes,
        net_total=data.net_total,
        grand_total=data.grand_total,
        additional_discount_amount=data.additional_discount_amount,
        additional_discount_percent=data.additional_discount_percent,
        additional_discount_on=data.additional_discount_on,
        customer_address=data.customer_address,
        contact_person=data.contact_person,
        territory=data.territory,
        shipping_address_name=data.shipping_address_name,
        dispatch_address_name=data.dispatch_address_name,
        customer_gstin=data.customer_gstin,
        company_address_name=data.company_address_name,
        company_contact_person=data.company_contact_person,
        company_trn=data.company_trn,
        company_address_display=data.company_address_display,
        tc_name=data.tc_name,
        tc_details=data.tc_details,
        source=data.source,
        campaign=data.campaign,
        inter_company_order_reference=data.inter_company_order_reference,
        company=data.company,
        amended_from=data.amended_from,
        letter_head=data.letter_head,
        assigned_to=data.assigned_to,
        set_source_warehouse=data.set_source_warehouse,
        tags=data.tags,
        ignore_pricing_rule=data.ignore_pricing_rule,
        group_same_items=data.group_same_items,
        attachments=data.attachments,
        doc_status=data.doc_status,
    )


def _add_children(db: Session, note_id: int, data: schemas.SalesReturnCreate):
    """Insert child rows (items + taxes) for a delivery note."""
    for it in data.items:
        db.add(models.SalesReturnItem(
            sales_return_id=note_id,
            item_code=it.item_code,
            item_name=it.item_name or "",
            description=it.description or "",
            qty=it.qty,
            rate=it.rate,
            amount=it.amount,
            total=it.total,
            uom=it.uom or "Nos",
        ))

    for tx in data.sales_taxes:
        db.add(models.SalesReturnTax(
            sales_return_id=note_id,
            tax_type=tx.type,
            account_head=tx.account_head,
            tax_rate=tx.tax_rate,
            amount=tx.amount,
            total=tx.total,
        ))

    if hasattr(data, "sales_team") and data.sales_team:
        for team in data.sales_team:
            db.add(models.SalesReturnSalesTeam(
                sales_return_id=note_id,
                sales_person=team.sales_person,
                contribution=team.contribution,
                contribution_net_total=team.contribution_net_total,
                commission_rate=team.commission_rate,
                incentives=team.incentives,
            ))



def _delete_children(db: Session, note_id: int):
    """Remove all child rows for a delivery note (before re-inserting)."""
    db.query(models.SalesReturnItem).filter(
        models.SalesReturnItem.sales_return_id == note_id
    ).delete()
    db.query(models.SalesReturnTax).filter(
        models.SalesReturnTax.sales_return_id == note_id
    ).delete()
    db.query(models.SalesReturnSalesTeam).filter(
        models.SalesReturnSalesTeam.sales_return_id == note_id
    ).delete()



# ──────────────────────────────────────────────────────────────
# CREATE
# ──────────────────────────────────────────────────────────────

@router.post("/api/sales-returns/", response_model=dict, status_code=201)
def create_sales_return(
    note: schemas.SalesReturnCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "SalesReturn", "create")
    if note.doc_status == "Submitted":
        check_doc_permission(db, current_user, "SalesReturn", "submit")

    user_email = current_user.get("email") or current_user.get("sub")
    if not getattr(note, "assigned_to", None) and user_email:
        note.assigned_to = user_email

    try:
        if note.series and '#' in note.series:
            note.series = make_autoname(note.series, db)
            
        db_note = _build_note(note)
        db.add(db_note)
        db.flush()  # get db_note.id before commit

        _add_children(db, db_note.id, note)
        db.commit()
        # Removed db.refresh(db_note) to prevent ObjectDeletedError on pooled connections

        return {"message": "Delivery note created successfully", "id": db_note.id}

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error creating delivery note: {str(e)}")


# ──────────────────────────────────────────────────────────────
# LIST
# ──────────────────────────────────────────────────────────────

@router.get("/api/sales-returns/", response_model=List[schemas.SalesReturn])
def list_sales_returns(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        query = filter_query_by_owner(db.query(models.SalesReturn), models.SalesReturn, db, current_user, "SalesReturn", "read")
        query = query.options(
            selectinload(models.SalesReturn.items),
            selectinload(models.SalesReturn.sales_taxes),
            selectinload(models.SalesReturn.sales_team)
        )
        return query.order_by(models.SalesReturn.id.desc()).all()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error fetching delivery notes: {str(e)}")


# ──────────────────────────────────────────────────────────────
# GET SINGLE
# ──────────────────────────────────────────────────────────────

@router.get("/api/sales-returns/{note_id}", response_model=schemas.SalesReturn)
def get_sales_return(
    note_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    note = db.query(models.SalesReturn).filter(models.SalesReturn.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Sales Return not found")
    check_doc_permission(db, current_user, "SalesReturn", "read", record=note)
    return note


# ──────────────────────────────────────────────────────────────
# UPDATE
# ──────────────────────────────────────────────────────────────

@router.put("/api/sales-returns/{note_id}", response_model=dict)
def update_sales_return(
    note_id: int, 
    note: schemas.SalesReturnCreate, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        db_note = db.query(models.SalesReturn).filter(models.SalesReturn.id == note_id).first()
        if not db_note:
            raise HTTPException(status_code=404, detail="Sales Return not found")

        check_doc_permission(db, current_user, "SalesReturn", "write", record=db_note)

        is_submitting = note.doc_status == "Submitted" and db_note.doc_status != "Submitted"
        is_cancelling = note.doc_status == "Cancelled" and db_note.doc_status == "Submitted"

        if is_submitting:
            check_doc_permission(db, current_user, "SalesReturn", "submit", record=db_note)
        if is_cancelling:
            check_doc_permission(db, current_user, "SalesReturn", "cancel", record=db_note)

        # Update scalar fields
        update_data = note.dict(exclude={"items", "sales_taxes", "sales_team"})
        if 'series' in update_data:
            del update_data['series']
        if 'amended_from' in update_data:
            del update_data['amended_from']
            
        for key, value in update_data.items():
            setattr(db_note, key, value)

        # Replace children
        _delete_children(db, note_id)
        db.flush()
        _add_children(db, note_id, note)

        if is_submitting and getattr(db_note, "amended_from", None):
            import re
            original_note = db.query(models.SalesReturn).filter(models.SalesReturn.id == int(db_note.amended_from)).first()
            if original_note:
                base_series = original_note.series
                if base_series:
                    match = re.search(r'-([1-9]\d*)$', base_series)
                    if match:
                        base_series = base_series[:match.start()]
                    
                    max_suffix = 0
                    all_series = db.query(models.SalesReturn.series).filter(models.SalesReturn.series.like(f"{base_series}-%")).all()
                    for doc in all_series:
                        series_val = doc[0]
                        if series_val:
                            s_match = re.search(r'-([1-9]\d*)$', series_val)
                            if s_match:
                                val = int(s_match.group(1))
                                if val > max_suffix:
                                    max_suffix = val
                                    
                    next_suffix = max_suffix + 1
                    
                    if match:
                        new_series = f"{base_series}-{next_suffix}"
                    else:
                        new_series = f"{base_series}-1"
                        
                    db_note.series = new_series

        db.commit()
        return {"message": "Delivery note updated successfully", "id": note_id}

    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error updating delivery note: {str(e)}")


# ──────────────────────────────────────────────────────────────
# DELETE
# ──────────────────────────────────────────────────────────────

@router.delete("/api/sales-returns/{note_id}", response_model=dict)
def delete_sales_return(
    note_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_note = db.query(models.SalesReturn).filter(models.SalesReturn.id == note_id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Sales Return not found")

    check_doc_permission(db, current_user, "SalesReturn", "delete", record=db_note)

    try:
        _delete_children(db, note_id)
        db.delete(db_note)
        db.commit()
        return {"message": "Delivery note deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error deleting delivery note: {str(e)}")


# ──────────────────────────────────────────────────────────────
# AMEND
# ──────────────────────────────────────────────────────────────

@router.post("/api/sales-returns/{note_id}/amend")
def amend_sales_return(
    note_id: int, 
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Amend a Cancelled delivery note - makes the existing document editable again (reverts to Draft)"""
    db_note = db.query(models.SalesReturn).filter(models.SalesReturn.id == note_id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Sales Return not found")
        
    check_doc_permission(db, current_user, "SalesReturn", "write", record=db_note)

    if db_note.doc_status != "Cancelled":
        raise HTTPException(status_code=400, detail="Only Cancelled delivery notes can be amended")
        
    db_note.doc_status = "Draft"
    db_note.amended_from = str(db_note.id)
    db.commit()
    return {"message": "Delivery note amended successfully"}
