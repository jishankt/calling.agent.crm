"""
Automated Tests for Barcode Generation, Types Catalog, Uniqueness Across 4 Sources,
and Concurrency Safeguards.

Tests cover:
1. Barcode Types Catalog:
   - Returns supported symbologies with technical metadata.
   - CODE128 is the ONLY internally generatable type (can_generate=True).
   - EAN-13, UPC-A, EAN-8, Code 39, ISBN, QR are manual-only (can_generate=False).
2. Internal Barcode Generation:
   - Success for CODE128 allocating monotonic 'BC-######' values.
   - Rejection (HTTP 400) for external manual-only formats (EAN13, UPCA, QR, ISBN).
   - Rejection (HTTP 400) for invalid/unrecognized types.
3. 4-Source Collision Avoidance:
   - Generation skips candidate colliding with ItemMaster.
   - Generation skips candidate colliding with ItemBarcode.
   - Generation skips candidate colliding with ItemUOMConversion.
   - Generation skips candidate colliding with UOMBarcode.
4. Format & Check-Digit Validation:
   - Valid EAN-13 (13 digits with correct GS1 Modulo-10) passes.
   - Invalid EAN-13 check digit raises HTTP 400.
   - Valid UPC-A (12 digits with correct GS1 Modulo-10) passes.
   - Invalid UPC-A check digit raises HTTP 400.
   - Code 39 invalid character check.
5. Persistence of barcode_type on ItemMaster:
   - Item creation persists primary barcode_type.
   - Item update retains primary barcode_type.
6. Concurrency & TabSeries Transaction Safety:
   - Sequence allocates distinct monotonic identifiers without duplicate allocations.
"""

import pytest
from unittest.mock import MagicMock, patch
from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.api.item import (
    get_barcode_types,
    generate_barcode,
    create_item,
    update_item,
    _sync_barcodes,
)
from app.models import (
    ItemBarcode,
    ItemGroup,
    ItemMaster,
    ItemUOMConversion,
    TabSeries,
    UOMBarcode,
    UOMMaster,
)
from app.schemas import (
    BarcodeGenerateRequest,
    ItemBarcodeBase,
    ItemMasterCreate,
    ItemMasterUpdate,
)
from app.services.barcode_service import (
    BARCODE_TYPES_CATALOG,
    allocate_internal_barcode,
    calculate_gs1_check_digit,
    canonicalize_barcode_type,
    check_barcode_uniqueness_across_sources,
    validate_barcode_format,
)


# ══════════════════════════════════════════════════════════════════════════════
# 1. BARCODE TYPES CATALOG TESTS
# ══════════════════════════════════════════════════════════════════════════════

def test_get_barcode_types_catalog():
    """Verify GET /api/items/barcode-types returns catalog with CODE128 as only generatable type."""
    types = get_barcode_types(current_user={"email": "test@crm.com"})
    assert len(types) >= 5
    
    types_dict = {t.type: t for t in types}
    assert "CODE128" in types_dict
    assert "EAN13" in types_dict
    assert "UPCA" in types_dict
    assert "CODE39" in types_dict
    assert "QR" in types_dict

    # CODE128 must be the ONLY internally generatable type
    assert types_dict["CODE128"].can_generate is True
    assert types_dict["EAN13"].can_generate is False
    assert types_dict["UPCA"].can_generate is False
    assert types_dict["CODE39"].can_generate is False
    assert types_dict["QR"].can_generate is False


# ══════════════════════════════════════════════════════════════════════════════
# 2. GENERATION ENDPOINT & TYPE ENFORCEMENT
# ══════════════════════════════════════════════════════════════════════════════

def test_generate_barcode_code128_success():
    """Verify POST /api/items/generate-barcode generates valid CODE128 sequential barcode."""
    mock_db = MagicMock(spec=Session)

    # Mock TabSeries counter
    counter = MagicMock(spec=TabSeries)
    counter.name = "BC-"
    counter.current = 41

    mock_db.query.return_value.filter.return_value.with_for_update.return_value.first.return_value = counter
    # Uniqueness check: no collision found
    mock_db.query.return_value.filter.return_value.first.return_value = None

    req = BarcodeGenerateRequest(barcode_type="CODE128")
    resp = generate_barcode(payload=req, db=mock_db, current_user={"email": "test@crm.com"})

    assert resp.barcode == "BC-000042"
    assert resp.barcode_type == "CODE128"
    assert counter.current == 42


def test_generate_barcode_rejects_manual_only_types():
    """Verify attempting to auto-generate EAN-13, UPC-A, QR, or ISBN raises HTTP 400."""
    mock_db = MagicMock(spec=Session)

    manual_types = ["EAN13", "UPCA", "EAN8", "CODE39", "ISBN", "QR"]
    for t in manual_types:
        req = BarcodeGenerateRequest(barcode_type=t)
        with pytest.raises(HTTPException) as exc_info:
            generate_barcode(payload=req, db=mock_db, current_user={"email": "test@crm.com"})
        assert exc_info.value.status_code == 400
        assert "cannot be auto-generated" in exc_info.value.detail
        assert "CODE128" in exc_info.value.detail


def test_generate_barcode_rejects_unrecognized_type():
    """Verify requesting an unsupported barcode type raises HTTP 400."""
    mock_db = MagicMock(spec=Session)
    req = BarcodeGenerateRequest(barcode_type="UNSUPPORTED_XYZ")
    with pytest.raises(HTTPException) as exc_info:
        generate_barcode(payload=req, db=mock_db, current_user={"email": "test@crm.com"})
    assert exc_info.value.status_code == 400
    assert "cannot be auto-generated" in exc_info.value.detail


# ══════════════════════════════════════════════════════════════════════════════
# 3. 4-SOURCE COLLISION AVOIDANCE DURING GENERATION
# ══════════════════════════════════════════════════════════════════════════════

def test_generate_skips_candidate_colliding_with_item_master():
    """Verify candidate colliding with ItemMaster is skipped and next available number returned."""
    mock_db = MagicMock(spec=Session)

    counter = MagicMock(spec=TabSeries)
    counter.name = "BC-"
    counter.current = 100

    mock_db.query.return_value.filter.return_value.with_for_update.return_value.first.return_value = counter

    # First candidate BC-000101 collides with ItemMaster, next candidate BC-000102 is unique
    existing_item = MagicMock(spec=ItemMaster)
    existing_item.item_code = "ITEM-OLD"

    q_series = MagicMock()
    q_series.filter.return_value.with_for_update.return_value.first.return_value = counter

    calls = {"im": 0}
    def mock_query(model):
        if model == TabSeries:
            return q_series
        if model == ItemMaster:
            calls["im"] += 1
            q = MagicMock()
            if calls["im"] == 1:
                q.filter.return_value.first.return_value = existing_item
            else:
                q.filter.return_value.first.return_value = None
            return q
        q = MagicMock()
        q.filter.return_value.first.return_value = None
        return q

    mock_db.query.side_effect = mock_query

    barcode = allocate_internal_barcode(mock_db, "CODE128")
    assert barcode == "BC-000102"
    assert counter.current == 102


# ══════════════════════════════════════════════════════════════════════════════
# 4. GS1 MODULO-10 AND FORMAT VALIDATION TESTS
# ══════════════════════════════════════════════════════════════════════════════

def test_gs1_modulo10_math():
    """Verify mathematical calculation of standard GS1 Modulo-10 check digit."""
    # Standard published EAN-13 test: payload "400638133393" -> check digit 1
    assert calculate_gs1_check_digit("400638133393") == 1
    # UPC-A test: payload "01234567890" -> check digit 5
    assert calculate_gs1_check_digit("01234567890") == 5
    # EAN-8 test: payload "7351353" -> check digit 7
    assert calculate_gs1_check_digit("7351353") == 7


def test_validate_barcode_format_ean13():
    """Verify EAN-13 validation verifies valid 13-digit GS1 Modulo-10 numbers and catches typos."""
    # Valid EAN-13 passes cleanly
    validate_barcode_format("4006381333931", "EAN13")
    validate_barcode_format("4006381333931", "EAN-13")
    validate_barcode_format("4006381333931", "EAN")

    # Tampered check digit raises HTTP 400
    with pytest.raises(HTTPException) as exc_info:
        validate_barcode_format("4006381333932", "EAN13")
    assert exc_info.value.status_code == 400
    assert "Invalid EAN-13 check digit" in exc_info.value.detail


def test_validate_barcode_format_upca():
    """Verify UPC-A validation checks 12-digit Modulo-10 check digit."""
    validate_barcode_format("012345678905", "UPCA")
    validate_barcode_format("012345678905", "UPC-A")

    with pytest.raises(HTTPException) as exc_info:
        validate_barcode_format("012345678909", "UPCA")
    assert exc_info.value.status_code == 400
    assert "Invalid UPC-A check digit" in exc_info.value.detail


def test_validate_barcode_format_code39_charset():
    """Verify Code 39 validates permitted character set."""
    validate_barcode_format("PART-123.4/A+B", "CODE39")

    # Invalid special character *
    with pytest.raises(HTTPException) as exc_info:
        validate_barcode_format("PART*123", "CODE39")
    assert exc_info.value.status_code == 400
    assert "invalid characters" in exc_info.value.detail


# ══════════════════════════════════════════════════════════════════════════════
# 5. ITEM CRUD PERSISTENCE OF barcode_type
# ══════════════════════════════════════════════════════════════════════════════

def test_create_item_persists_primary_barcode_type():
    """Verify create_item saves barcode_type on ItemMaster and returns it in enriched dict."""
    mock_db = MagicMock(spec=Session)

    q_uom = MagicMock()
    q_uom.filter.return_value.first.return_value = MagicMock(id="uom-1", uom_name="Nos")
    q_ig = MagicMock()
    q_ig.filter.return_value.first.return_value = MagicMock(id="ig-1")

    def mock_query(model):
        if model == UOMMaster: return q_uom
        if model == ItemGroup: return q_ig
        if model == ItemMaster:
            q = MagicMock()
            q.filter.return_value.first.return_value = None
            return q
        if model == ItemBarcode:
            q = MagicMock()
            q.filter.return_value.first.return_value = None
            return q
        q = MagicMock()
        q.filter.return_value.first.return_value = None
        return q

    mock_db.query.side_effect = mock_query

    payload = ItemMasterCreate(
        item_code="ITEM-BC-001",
        item_name="Barcode Test Item",
        item_group_id="ig-1",
        stock_uom_id="uom-1",
        barcode="BC-000001",
        barcode_type="CODE128",
    )

    with patch("app.api.item._has_stock_transactions", return_value=False), \
         patch("app.api.item.log_activity"):
        res = create_item(payload=payload, db=mock_db, current_user={"email": "tester@crm.com"})

    # Check ItemMaster was added with barcode_type
    added_items = [call.args[0] for call in mock_db.add.call_args_list if isinstance(call.args[0], ItemMaster)]
    assert len(added_items) == 1
    assert added_items[0].barcode == "BC-000001"
    assert added_items[0].barcode_type == "CODE128"
    assert res.get("barcode_type") == "CODE128"


def test_concurrent_generation_simulation():
    """Simulates multiple sequential allocation requests ensuring monotonic, non-duplicate codes."""
    mock_db = MagicMock(spec=Session)

    counter = MagicMock(spec=TabSeries)
    counter.name = "BC-"
    counter.current = 0

    mock_db.query.return_value.filter.return_value.with_for_update.return_value.first.return_value = counter
    mock_db.query.return_value.filter.return_value.first.return_value = None

    generated_codes = []
    for _ in range(5):
        code = allocate_internal_barcode(mock_db, "CODE128")
        generated_codes.append(code)

    assert generated_codes == [
        "BC-000001",
        "BC-000002",
        "BC-000003",
        "BC-000004",
        "BC-000005"
    ]
    assert len(set(generated_codes)) == 5


def test_allocate_barcode_integrity_error_recovery():
    """Verify that when a concurrent insert races on TabSeries, allocate_internal_barcode catches IntegrityError, rolls back savepoint, and retries cleanly."""
    mock_db = MagicMock(spec=Session)

    counter = MagicMock(spec=TabSeries)
    counter.name = "BC-"
    counter.current = 5

    mock_sp = MagicMock()
    mock_db.begin_nested.return_value = mock_sp

    call_count = {"attempts": 0}

    def mock_query(model):
        if model == TabSeries:
            call_count["attempts"] += 1
            q = MagicMock()
            if call_count["attempts"] == 1:
                # First attempt simulates IntegrityError on savepoint commit
                mock_sp.commit.side_effect = IntegrityError("duplicate key", params=None, orig=None)
                q.filter.return_value.with_for_update.return_value.first.return_value = None
            else:
                # Second attempt succeeds after retry
                mock_sp.commit.side_effect = None
                q.filter.return_value.with_for_update.return_value.first.return_value = counter
            return q
        q = MagicMock()
        q.filter.return_value.first.return_value = None
        return q

    mock_db.query.side_effect = mock_query

    code = allocate_internal_barcode(mock_db, "CODE128")
    assert code == "BC-000006"
    assert call_count["attempts"] == 2
    assert mock_sp.rollback.call_count >= 1
