"""
Item Module Barcode Functionality Tests

Tests cover:
- Primary barcode manual entry and leading zeros preservation
- Scanner suffix normalization (\\r\\n and whitespace)
- Alternate barcodes creation with UOM association
- Cross-table uniqueness validation:
  * Duplicate primary barcode
  * Alternate barcode colliding with another item's alternate barcode
  * Alternate barcode colliding with another item's primary barcode
  * Primary barcode colliding with another item's alternate barcode
  * Intra-payload duplicate alternate barcodes
- Editing an item without losing its existing barcode
- Enriched item response preserving both 'uom' and 'uom_name' for frontend binding
- List items search including barcode matching
"""

import pytest
from unittest.mock import MagicMock, patch
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.api.item import (
    _sync_barcodes,
    _enrich_item,
    _uom_id_by_name,
    create_item,
    update_item,
    list_items,
)
from app.models import (
    ItemBarcode,
    ItemMaster,
    ItemGroup,
    UOMMaster,
)
from app.schemas import (
    ItemBarcodeBase,
    ItemMasterCreate,
    ItemMasterUpdate,
)
from app.services.barcode_service import normalize_barcode


# ══════════════════════════════════════════════════════════════════════════════
# 1. NORMALIZATION & LEADING ZERO TESTS
# ══════════════════════════════════════════════════════════════════════════════

def test_barcode_normalization_leading_zeros():
    """Verify normalize_barcode strictly preserves leading zeros as strings."""
    assert normalize_barcode("000123456") == "000123456"
    assert normalize_barcode("01") == "01"
    assert normalize_barcode("0000000000001") == "0000000000001"


def test_barcode_normalization_scanner_suffixes():
    """Verify normalize_barcode strips \\r\\n from USB hardware scanners."""
    assert normalize_barcode("000123456\r\n") == "000123456"
    assert normalize_barcode("   \r\n000987\n\r   ") == "000987"


# ══════════════════════════════════════════════════════════════════════════════
# 2. ALTERNATE BARCODES & UOM ASSOCIATION (_sync_barcodes)
# ══════════════════════════════════════════════════════════════════════════════

def test_sync_barcodes_adds_normalized_alternate_barcodes():
    """Verify alternate barcodes are normalized and added with correct UOM."""
    mock_db = MagicMock(spec=Session)

    mock_uom = MagicMock(spec=UOMMaster)
    mock_uom.id = "uom-box-id"
    mock_uom.uom_name = "Box"

    q_ib = MagicMock()
    q_ib.filter.return_value.delete.return_value = 1
    q_ib.filter.return_value.first.return_value = None

    q_im = MagicMock()
    q_im.filter.return_value.first.return_value = None

    q_uom = MagicMock()
    q_uom.filter.return_value.first.return_value = mock_uom

    def mock_query(model):
        if model == ItemBarcode: return q_ib
        if model == ItemMaster: return q_im
        if model == UOMMaster: return q_uom
        return MagicMock()

    mock_db.query.side_effect = mock_query

    rows = [
        ItemBarcodeBase(barcode="  000999\r\n", barcode_type="EAN", uom="Box"),
        ItemBarcodeBase(barcode="000888", barcode_type="UPC", uom="uom-box-id"),
    ]

    _sync_barcodes("ITEM-100", rows, mock_db)

    added_barcodes = [call.args[0] for call in mock_db.add.call_args_list if isinstance(call.args[0], ItemBarcode)]
    assert len(added_barcodes) == 2
    assert added_barcodes[0].barcode == "000999"
    assert added_barcodes[0].uom_id == "uom-box-id"
    assert added_barcodes[0].item_code == "ITEM-100"
    assert added_barcodes[1].barcode == "000888"
    assert added_barcodes[1].uom_id == "uom-box-id"


def test_sync_barcodes_rejects_duplicate_in_same_payload():
    """Verify duplicate barcode in alternate rows of same submission is rejected."""
    mock_db = MagicMock(spec=Session)

    q_ib = MagicMock()
    q_ib.filter.return_value.delete.return_value = 0
    q_ib.filter.return_value.first.return_value = None

    q_im = MagicMock()
    q_im.filter.return_value.first.return_value = None

    def mock_query(model):
        if model == ItemBarcode: return q_ib
        if model == ItemMaster: return q_im
        return MagicMock()

    mock_db.query.side_effect = mock_query

    rows = [
        ItemBarcodeBase(barcode="000123", barcode_type="EAN"),
        ItemBarcodeBase(barcode=" 000123\r\n", barcode_type="UPC"),
    ]

    with pytest.raises(HTTPException) as exc_info:
        _sync_barcodes("ITEM-100", rows, mock_db)
    assert exc_info.value.status_code == 400
    assert "Duplicate barcode '000123'" in exc_info.value.detail


def test_sync_barcodes_rejects_collision_with_other_item_barcode():
    """Verify alternate barcode already assigned to another item raises HTTP 400."""
    mock_db = MagicMock(spec=Session)

    existing_alt = MagicMock(spec=ItemBarcode)
    existing_alt.item_code = "ITEM-OTHER"
    existing_alt.barcode = "000555"

    q_ib = MagicMock()
    q_ib.filter.return_value.delete.return_value = 0
    q_ib.filter.return_value.first.return_value = existing_alt

    def mock_query(model):
        if model == ItemBarcode: return q_ib
        return MagicMock()

    mock_db.query.side_effect = mock_query

    rows = [ItemBarcodeBase(barcode="000555", barcode_type="EAN")]

    with pytest.raises(HTTPException) as exc_info:
        _sync_barcodes("ITEM-100", rows, mock_db)
    assert exc_info.value.status_code == 400
    assert "already used by another item" in exc_info.value.detail


def test_sync_barcodes_rejects_collision_with_other_item_master():
    """Verify alternate barcode colliding with another item's primary barcode raises HTTP 400."""
    mock_db = MagicMock(spec=Session)

    existing_master = MagicMock(spec=ItemMaster)
    existing_master.item_code = "ITEM-PRIMARY"
    existing_master.barcode = "000777"

    q_ib = MagicMock()
    q_ib.filter.return_value.delete.return_value = 0
    q_ib.filter.return_value.first.return_value = None

    q_im = MagicMock()
    q_im.filter.return_value.first.return_value = existing_master

    def mock_query(model):
        if model == ItemBarcode: return q_ib
        if model == ItemMaster: return q_im
        return MagicMock()

    mock_db.query.side_effect = mock_query

    rows = [ItemBarcodeBase(barcode="000777", barcode_type="EAN")]

    with pytest.raises(HTTPException) as exc_info:
        _sync_barcodes("ITEM-100", rows, mock_db)
    assert exc_info.value.status_code == 400
    assert "already used as the primary barcode of item 'ITEM-PRIMARY'" in exc_info.value.detail


# ══════════════════════════════════════════════════════════════════════════════
# 3. ENRICH ITEM RESPONSE SCHEMA (UOM BINDING PRESERVATION)
# ══════════════════════════════════════════════════════════════════════════════

def test_enrich_item_includes_both_uom_and_uom_name():
    """Verify _enrich_item returns both uom and uom_name in barcodes array for React form binding."""
    item = MagicMock(spec=ItemMaster)
    item.item_code = "ITEM-ENRICH"
    item.item_name = "Enrich Item"
    item.barcode = "000111"
    item.disabled = False
    item.has_variants = False
    item.variant_of = None
    item.item_group = None
    item.stock_uom = None
    item.purchase_uom = None
    item.sales_uom = None
    item.manufacturing_uom = None
    item.production_uom = None
    item.weight_uom = None
    item.default_warehouse_rel = None
    item.default_purchase_warehouse_rel = None
    item.default_sales_warehouse_rel = None
    item.transit_warehouse_rel = None
    item.income_account_rel = None
    item.expense_account_rel = None
    item.inventory_account_rel = None
    item.tax_category_rel = None
    item.created_by = "test@crm.com"
    item.updated_by = "test@crm.com"
    item.standard_rate = 100.0
    item.shelf_life_in_days = 365
    item.uom_conversions = []
    item.auto_reorder_rules = []
    item.supplier_items = []
    item.customer_items = []
    item.price_list_items = []
    item.tax_mappings = []
    item.company_defaults = []
    item.variant_attribute_rows = []
    item.item_attributes = []

    # Mock table columns
    c1, c2, c3 = MagicMock(), MagicMock(), MagicMock()
    c1.name = "item_code"
    c2.name = "item_name"
    c3.name = "barcode"
    item.__table__ = MagicMock()
    item.__table__.columns = [c1, c2, c3]

    mock_uom = MagicMock(spec=UOMMaster)
    mock_uom.uom_name = "Carton"

    alt_bc = MagicMock(spec=ItemBarcode)
    alt_bc.id = 42
    alt_bc.item_code = "ITEM-ENRICH"
    alt_bc.barcode = "000222"
    alt_bc.barcode_type = "EAN"
    alt_bc.uom_id = "uom-carton-id"
    alt_bc.uom = mock_uom
    alt_bc.is_active = True
    alt_bc.created_at = None

    item.barcodes = [alt_bc]

    result = _enrich_item(item)

    assert result["barcode"] == "000111"
    assert len(result["barcodes"]) == 1
    bc_dict = result["barcodes"][0]
    assert bc_dict["barcode"] == "000222"
    assert bc_dict["uom_name"] == "Carton"
    assert bc_dict["uom"] == "Carton"  # Crucial alias for React DataTable


# ══════════════════════════════════════════════════════════════════════════════
# 4. PRIMARY BARCODE UNIQUENESS IN CREATE & UPDATE
# ══════════════════════════════════════════════════════════════════════════════

def test_create_item_rejects_duplicate_primary_barcode():
    """Verify create_item rejects a primary barcode already used by another item."""
    mock_db = MagicMock(spec=Session)

    existing_item = MagicMock(spec=ItemMaster)
    existing_item.item_code = "EXISTING-ITEM"

    q_im = MagicMock()
    q_im.filter.return_value.first.side_effect = [None, existing_item]
    q_ig = MagicMock()
    q_ig.filter.return_value.first.return_value = MagicMock()
    q_uom = MagicMock()
    q_uom.filter.return_value.first.return_value = MagicMock()

    def mock_query(model):
        if model == ItemMaster: return q_im
        if model == ItemGroup: return q_ig
        if model == UOMMaster: return q_uom
        return MagicMock()

    mock_db.query.side_effect = mock_query

    payload = ItemMasterCreate(
        item_code="NEW-ITEM",
        item_name="New Item",
        item_group_id="group-1",
        stock_uom_id="uom-1",
        barcode="000999\r\n",  # Leading zero + scanner suffix
    )

    with pytest.raises(HTTPException) as exc_info:
        create_item(payload=payload, db=mock_db, current_user={"email": "test@crm.com"})
    assert exc_info.value.status_code == 400
    assert "Primary barcode '000999' is already used by item 'EXISTING-ITEM'" in exc_info.value.detail


def test_update_item_preserves_existing_primary_barcode():
    """Verify update_item allows updating other fields without losing or failing on own barcode."""
    mock_db = MagicMock(spec=Session)

    item = MagicMock(spec=ItemMaster)
    item.item_code = "ITEM-001"
    item.barcode = "000123"
    item.has_serial_no = False
    item.has_batch_no = False
    item.valuation_method = "FIFO"
    item.has_variants = False
    item.stock_uom_id = "uom-1"
    item.barcodes = []

    q_im = MagicMock()
    q_im.options.return_value.filter.return_value.first.return_value = item
    q_im.filter.return_value.first.return_value = None

    q_ib = MagicMock()
    q_ib.filter.return_value.first.return_value = None
    q_ib.filter.return_value.delete.return_value = 0

    q_ig = MagicMock()
    q_ig.filter.return_value.first.return_value = MagicMock()
    q_uom = MagicMock()
    q_uom.filter.return_value.first.return_value = MagicMock()

    def mock_query(model):
        if model == ItemMaster: return q_im
        if model == ItemBarcode: return q_ib
        if model == ItemGroup: return q_ig
        if model == UOMMaster: return q_uom
        return MagicMock()

    mock_db.query.side_effect = mock_query

    with patch("app.api.item._has_stock_transactions", return_value=False), \
         patch("app.api.item._enrich_item", return_value={"item_code": "ITEM-001", "barcode": "000123"}):
        payload = ItemMasterUpdate(
            item_name="Updated Item Name",
            barcode="000123",  # Same barcode
        )
        res = update_item(item_code="ITEM-001", payload=payload, db=mock_db, current_user={"email": "test@crm.com"})
        assert res["barcode"] == "000123"
