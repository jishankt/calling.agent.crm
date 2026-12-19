from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models, schemas
from app.database import get_db
from app.api.auth import get_current_user
from app.permissions import is_admin_user, resolve_user_effective_roles

def _require_admin(db: Session, current_user: dict):
    email = current_user.get("email") or current_user.get("sub")
    roles = resolve_user_effective_roles(
        db,
        user_role=current_user.get("role"),
        user_email=email,
        jwt_roles=current_user.get("roles"),
    )
    if not is_admin_user(roles):
        raise HTTPException(status_code=403, detail="Not enough permissions")

router = APIRouter(tags=["Stock Settings"])

@router.get("/stock-settings", response_model=schemas.StockSettingsResponse)
def get_stock_settings(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    settings = db.query(models.StockSettings).first()
    if not settings:
        settings = models.StockSettings()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@router.patch("/stock-settings", response_model=schemas.StockSettingsResponse)
def update_stock_settings(
    settings_in: schemas.StockSettingsUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _require_admin(db, current_user)
    
    settings = db.query(models.StockSettings).first()
    if not settings:
        settings = models.StockSettings()
        db.add(settings)
    
    settings_data = settings_in.model_dump(exclude_unset=True) if hasattr(settings_in, "model_dump") else settings_in.dict(exclude_unset=True)
    
    # Validation logic
    if 'default_valuation_method' in settings_data and settings_data['default_valuation_method'] is not None and settings_data['default_valuation_method'] not in ["FIFO", "Moving Average", "LIFO", "Standard Cost"]:
        raise HTTPException(status_code=400, detail="Invalid default_valuation_method")
    if 'update_price_list_based_on' in settings_data and settings_data['update_price_list_based_on'] is not None and settings_data['update_price_list_based_on'] not in ["Price List Rate", "Buying Rate", "Selling Rate"]:
        raise HTTPException(status_code=400, detail="Invalid update_price_list_based_on")
    if 'pick_serial_batch_based_on' in settings_data and settings_data['pick_serial_batch_based_on'] is not None and settings_data['pick_serial_batch_based_on'] not in ["FIFO", "LIFO", "Expiry"]:
        raise HTTPException(status_code=400, detail="Invalid pick_serial_batch_based_on")
    if 'quality_inspection_rejected_action' in settings_data and settings_data['quality_inspection_rejected_action'] is not None and settings_data['quality_inspection_rejected_action'] not in ["Stop", "Warn"]:
        raise HTTPException(status_code=400, detail="Invalid quality_inspection_rejected_action")
    if 'quality_inspection_not_submitted_action' in settings_data and settings_data['quality_inspection_not_submitted_action'] is not None and settings_data['quality_inspection_not_submitted_action'] not in ["Stop", "Warn"]:
        raise HTTPException(status_code=400, detail="Invalid quality_inspection_not_submitted_action")
    if 'item_naming_by' in settings_data and settings_data['item_naming_by'] is not None and settings_data['item_naming_by'] not in ["item_code", "naming_series", "item_name", "Item Code", "Naming Series", "Item Name"]:
        raise HTTPException(status_code=400, detail="Invalid item_naming_by")
    if 'stock_reservation_validity_based_on' in settings_data and settings_data['stock_reservation_validity_based_on'] is not None:
        val = str(settings_data['stock_reservation_validity_based_on']).strip()
        if val in ["Hour-wise", "hour-wise", "Hours", "hours", "hour"]:
            settings_data['stock_reservation_validity_based_on'] = "Hours"
        elif val in ["Day-wise", "day-wise", "Days", "days", "day"]:
            settings_data['stock_reservation_validity_based_on'] = "Days"
        else:
            raise HTTPException(status_code=400, detail="Invalid stock_reservation_validity_based_on. Must be 'Days' or 'Hours'")
    if 'stock_reservation_validity_duration' in settings_data and settings_data['stock_reservation_validity_duration'] is not None and settings_data['stock_reservation_validity_duration'] < 0:
        raise HTTPException(status_code=400, detail="stock_reservation_validity_duration cannot be negative")   
    for field in ['over_delivery_receipt_allowance', 'over_transfer_allowance', 'over_picking_allowance']:
        val = settings_data.get(field)
        if val is not None and val < 0:
            raise HTTPException(status_code=400, detail=f"{field} cannot be negative")
            
    if 'freeze_stock_older_than_days' in settings_data and settings_data['freeze_stock_older_than_days'] is not None and settings_data['freeze_stock_older_than_days'] < 0:
        raise HTTPException(status_code=400, detail="freeze_stock_older_than_days cannot be negative")

    boolean_fields_defaults = {
        'allow_existing_serial_no': True,
        'auto_create_serial_batch_bundle_for_outward': True,
        'disable_serial_batch_selector': False,
        'do_not_use_batch_wise_valuation': False,
        'use_serial_batch_fields': False,
        'do_not_update_serial_batch_on_auto_bundle': False,
        'set_serial_batch_bundle_naming_based_on_naming_series': False,
        'have_default_naming_series_for_batch_id': False,
        'enable_serial_batch': True,
        'allow_negative_stock': False,
        'allow_internal_transfer_at_user_defined_rate': False,
        'validate_material_transfer_warehouses': False,
        'enable_stock_reservation': False,
        'auto_reserve_stock': False,
        'allow_partial_reservation': False,
        'auto_reserve_stock_on_purchase': False,
        'auto_reserve_serial_batch': False,
    }

    for key, value in settings_data.items():
        if key in ['over_delivery_receipt_allowance', 'over_transfer_allowance', 'over_picking_allowance'] and value is None:
            setattr(settings, key, 0)
        elif key in boolean_fields_defaults and value is None:
            setattr(settings, key, boolean_fields_defaults[key])
        elif key == 'stock_frozen_upto' and (value is None or value == "" or str(value).startswith("0001-01-01")):
            setattr(settings, key, None)
        elif isinstance(value, str) and value.strip() == "":
            setattr(settings, key, None)
        else:
            setattr(settings, key, value)
    
    db.commit()
    db.refresh(settings)
    return settings

@router.post("/stock-settings/reset", response_model=schemas.StockSettingsResponse)
def reset_stock_settings(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    _require_admin(db, current_user)
    
    settings = db.query(models.StockSettings).first()
    if settings:
        db.delete(settings)
        db.commit()
        
    new_settings = models.StockSettings(
        item_naming_by="Item Code",
        default_warehouse=None,
        default_valuation_method="FIFO",
        sample_retention_warehouse=None,
        default_item_group=None,
        default_stock_uom="Nos",
        auto_insert_price_list_rate_if_missing=False,
        update_existing_price_list_rate=False,
        update_price_list_based_on="Price List Rate",
        allow_edit_stock_uom_qty_for_sales=False,
        allow_edit_stock_uom_qty_for_purchase=False,
        allow_edit_stock_uom_qty_for_stock_entry=False,
        allow_uom_with_conversion_rate_defined=False,
        over_delivery_receipt_allowance=0,
        over_transfer_allowance=0,
        over_picking_allowance=0,
        role_allowed_to_over_deliver_receive=None,
        allow_negative_stock=False,
        show_barcode_field=True,
        clean_html_description_in_transactions=True,
        allow_internal_transfer_at_user_defined_rate=False,
        validate_material_transfer_warehouses=False,
        allow_existing_serial_no=True,
        disable_serial_batch_selector=False,
        do_not_use_batch_wise_valuation=False,
        use_serial_batch_fields=False,
        do_not_update_serial_batch_on_auto_bundle=False,
        auto_create_serial_batch_bundle_for_outward=True,
        pick_serial_batch_based_on="FIFO",
        set_serial_batch_bundle_naming_based_on_naming_series=False,
        have_default_naming_series_for_batch_id=False,
        enable_stock_reservation=False,
        auto_reserve_stock=False,
        allow_partial_reservation=False,
        auto_reserve_stock_on_purchase=False,
        auto_reserve_serial_batch=False,
        stock_reservation_validity_based_on="Days",
        stock_reservation_validity_duration=7,
        quality_inspection_not_submitted_action="Stop",
        quality_inspection_rejected_action="Stop",
        allow_quality_inspection_after_purchase_delivery=False,
        auto_create_material_request_on_reorder=False,
        notify_on_automatic_material_request=False,
        allow_material_transfer_from_delivery_note_to_sales_invoice=False,
        allow_material_transfer_from_purchase_receipt_to_purchase_invoice=False
    )
    db.add(new_settings)
    db.commit()
    db.refresh(new_settings)
    return new_settings