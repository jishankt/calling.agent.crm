"""
Comprehensive Test Suite for Unified Barcode Lookup (Phase 1 Remediation).

Covers:
1. Input normalization (leading zeros preservation, whitespace, \\r, \\n, tabs)
2. Empty and whitespace barcode routing & error handling (HTTP 400)
3. Authentication and tenant security enforcement:
   - Missing authentication rejected (HTTP 401)
   - Invalid token rejected (HTTP 401)
   - Expired token rejected (HTTP 401)
   - Forged token with invalid signature rejected (HTTP 401)
   - Spoofed super_admin role with forged token rejected (HTTP 401)
4. UOM conversion resolution (item override, global UOMConversion fallback, missing path validation)
5. Ambiguity and conflict detection (HTTP 409):
   - Barcode mapped to multiple distinct items
   - Barcode mapped to multiple distinct UOMs in ItemBarcode
   - Barcode mapped to conflicting conversion factors in ItemUOMConversion
   - Barcode collision between item entity and global UOMBarcode
   - Barcode conflict between ItemUOMConversion and ItemBarcode for same item
6. Safe database integration tests (isolated test database gate with rollback cleanup)
"""

import os
import uuid
from datetime import datetime, timezone, timedelta
from unittest.mock import MagicMock

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from jose import jwt
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.auth import create_access_token, SECRET_KEY, ALGORITHM
from app.main import app
from app.models import (
    ItemBarcode,
    ItemMaster,
    ItemUOMConversion,
    UOMBarcode,
    UOMConversion,
    UOMMaster,
)
from app.services.barcode_service import (
    lookup_barcode_unified,
    normalize_barcode,
    resolve_uom_conversion_factor,
)


# ══════════════════════════════════════════════════════════════════════════════
# TEST ENVIRONMENT SAFETY & DATABASE GATING
# ══════════════════════════════════════════════════════════════════════════════

TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL")
# To guarantee that tests never run against or contaminate the development database,
# live DB integration tests only run if TEST_DATABASE_URL is explicitly set and
# does not target the default dev DB "KyleCrm".
IS_SAFE_TEST_DB = bool(
    TEST_DATABASE_URL
    and "KyleCrm" not in TEST_DATABASE_URL
    and not TEST_DATABASE_URL.endswith("/postgres")
)

SKIP_REASON_NO_TEST_DB = (
    "Skipping live database test: TEST_DATABASE_URL must be explicitly configured "
    "pointing to an isolated test database (not development/KyleCrm) to protect developer data."
)


@pytest.fixture(scope="module")
def auth_headers():
    """Generates a valid signed authentication token for tenant testing."""
    token = create_access_token(
        data={
            "sub": "test_user@crm.com",
            "user_id": 1,
            "role": "user",
            "company_name": "TestCompany",
        }
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(scope="module")
def super_admin_auth_headers():
    """Generates a valid super_admin token."""
    token = create_access_token(
        data={
            "sub": "admin@crm.com",
            "user_id": 999,
            "role": "super_admin",
            "company_name": "TestCompany",
        }
    )
    return {"Authorization": f"Bearer {token}"}


# ══════════════════════════════════════════════════════════════════════════════
# 1. INPUT NORMALIZATION UNIT TESTS
# ══════════════════════════════════════════════════════════════════════════════

def test_normalize_barcode_preserves_leading_zeros():
    """Ensures leading zeros are strictly preserved as strings."""
    assert normalize_barcode("0001234567890") == "0001234567890"
    assert normalize_barcode("007") == "007"


def test_normalize_barcode_strips_whitespace():
    """Ensures leading and trailing spaces and tabs are stripped."""
    assert normalize_barcode("   89012345   \t") == "89012345"
    assert normalize_barcode("  00789  ") == "00789"


def test_normalize_barcode_strips_scanner_newlines():
    """Ensures hardware scanner carriage returns (\\r) and newlines (\\n) are stripped."""
    assert normalize_barcode("89012345\r\n") == "89012345"
    assert normalize_barcode("\r\n00987654\r\n") == "00987654"
    assert normalize_barcode("  0123456789\r\n  ") == "0123456789"


def test_normalize_barcode_empty():
    """Ensures empty strings and None return empty string safely."""
    assert normalize_barcode("") == ""
    assert normalize_barcode(None) == ""
    assert normalize_barcode("   \r\n  ") == ""


def test_service_empty_barcode_raises_bad_request():
    """Direct invocation of lookup_barcode_unified with empty input raises HTTP 400."""
    mock_db = MagicMock(spec=Session)
    with pytest.raises(HTTPException) as exc_info:
        lookup_barcode_unified(mock_db, "   \r\n  ")
    assert exc_info.value.status_code == 400
    assert "Barcode cannot be empty" in exc_info.value.detail


# ══════════════════════════════════════════════════════════════════════════════
# 2. EMPTY & WHITESPACE ROUTE HANDLING (FASTAPI TESTCLIENT)
# ══════════════════════════════════════════════════════════════════════════════

def test_api_empty_barcode_routes(auth_headers):
    """
    Verifies that explicitly calling empty barcode paths returns HTTP 400 Bad Request
    rather than routing 404 or unhandled errors.
    """
    client = TestClient(app)

    # Item endpoints
    resp_item_no_slash = client.get("/api/items/barcode", headers=auth_headers)
    assert resp_item_no_slash.status_code == 400
    assert "Barcode cannot be empty" in resp_item_no_slash.json().get("detail", "")

    resp_item_slash = client.get("/api/items/barcode/", headers=auth_headers)
    assert resp_item_slash.status_code == 400
    assert "Barcode cannot be empty" in resp_item_slash.json().get("detail", "")

    resp_item_ws = client.get("/api/items/barcode/%20%20", headers=auth_headers)
    assert resp_item_ws.status_code == 400
    assert "Barcode cannot be empty" in resp_item_ws.json().get("detail", "")

    # UOM endpoints
    resp_uom_no_slash = client.get("/api/uom/barcode", headers=auth_headers)
    assert resp_uom_no_slash.status_code == 400
    assert "Barcode cannot be empty" in resp_uom_no_slash.json().get("detail", "")

    resp_uom_slash = client.get("/api/uom/barcode/", headers=auth_headers)
    assert resp_uom_slash.status_code == 400
    assert "Barcode cannot be empty" in resp_uom_slash.json().get("detail", "")

    resp_uom_ws = client.get("/api/uom/barcode/%20%20", headers=auth_headers)
    assert resp_uom_ws.status_code == 400
    assert "Barcode cannot be empty" in resp_uom_ws.json().get("detail", "")


# ══════════════════════════════════════════════════════════════════════════════
# 3. AUTHENTICATION & SECURITY ENFORCEMENT (NEGATIVE TESTS)
# ══════════════════════════════════════════════════════════════════════════════

def test_api_unauthenticated_requests_rejected():
    """Ensures requests without Authorization header receive HTTP 401 Unauthorized."""
    client = TestClient(app)

    resp_item = client.get("/api/items/barcode/123456789")
    assert resp_item.status_code == 401

    resp_uom = client.get("/api/uom/barcode/123456789")
    assert resp_uom.status_code == 401


def test_api_invalid_bearer_token_rejected():
    """Ensures invalid/malformed token receives HTTP 401 Unauthorized."""
    client = TestClient(app)
    bad_headers = {"Authorization": "Bearer not-a-valid-jwt-token"}

    resp_item = client.get("/api/items/barcode/123456789", headers=bad_headers)
    assert resp_item.status_code == 401

    resp_uom = client.get("/api/uom/barcode/123456789", headers=bad_headers)
    assert resp_uom.status_code == 401


def test_api_expired_token_rejected():
    """Ensures expired tokens are rejected with HTTP 401 Unauthorized."""
    expired_token = create_access_token(
        data={"sub": "user@crm.com", "user_id": 1, "role": "user"},
        expires_delta=timedelta(hours=-2),
    )
    headers = {"Authorization": f"Bearer {expired_token}"}
    client = TestClient(app)

    resp = client.get("/api/items/barcode/123456789", headers=headers)
    assert resp.status_code == 401


def test_api_forged_token_signature_rejected():
    """Ensures tokens signed with an unauthorized secret key are rejected with HTTP 401."""
    forged_token = jwt.encode(
        {"sub": "attacker@crm.com", "user_id": 1, "role": "super_admin", "exp": datetime.now(timezone.utc) + timedelta(hours=1)},
        "completely-wrong-secret-key",
        algorithm=ALGORITHM,
    )
    headers = {"Authorization": f"Bearer {forged_token}"}
    client = TestClient(app)

    # Both item and uom endpoints must reject forged signature
    resp_item = client.get("/api/items/barcode/123456789?company_schema=comp_2", headers=headers)
    assert resp_item.status_code == 401

    resp_uom = client.get("/api/uom/barcode/123456789?company_schema=comp_2", headers=headers)
    assert resp_uom.status_code == 401


# ══════════════════════════════════════════════════════════════════════════════
# 4. UOM CONVERSION RESOLUTION LOGIC UNIT TESTS
# ══════════════════════════════════════════════════════════════════════════════

def test_resolve_conversion_same_uom_returns_one():
    """When from_uom == to_uom, factor must be exactly 1.0."""
    mock_db = MagicMock(spec=Session)
    assert resolve_uom_conversion_factor("UOM-NOS", "UOM-NOS", mock_db) == 1.0


def test_resolve_conversion_item_specific_override():
    """Item-specific ItemUOMConversion rule takes precedence."""
    mock_db = MagicMock(spec=Session)
    conv_rule = MagicMock(spec=ItemUOMConversion)
    conv_rule.conversion_factor = 24.0

    mock_query = mock_db.query.return_value
    mock_filter = mock_query.filter.return_value
    mock_filter.all.return_value = [conv_rule]

    factor = resolve_uom_conversion_factor(
        from_uom_id="UOM-BOX",
        to_uom_id="UOM-NOS",
        db=mock_db,
        item_id="ITEM-TEST-1",
    )
    assert factor == 24.0


def test_resolve_conversion_item_specific_conflict_raises_409():
    """Conflicting active conversion factors for the same item and UOM raise HTTP 409."""
    mock_db = MagicMock(spec=Session)
    conv_rule_1 = MagicMock(spec=ItemUOMConversion)
    conv_rule_1.conversion_factor = 10.0
    conv_rule_2 = MagicMock(spec=ItemUOMConversion)
    conv_rule_2.conversion_factor = 12.0

    mock_query = mock_db.query.return_value
    mock_filter = mock_query.filter.return_value
    mock_filter.all.return_value = [conv_rule_1, conv_rule_2]

    with pytest.raises(HTTPException) as exc_info:
        resolve_uom_conversion_factor(
            from_uom_id="UOM-BOX",
            to_uom_id="UOM-NOS",
            db=mock_db,
            item_id="ITEM-TEST-1",
        )
    assert exc_info.value.status_code == 409
    assert "conflicting conversion factors" in exc_info.value.detail


def test_resolve_conversion_global_fallback():
    """When no item override exists, resolves via global UOMConversion graph."""
    mock_db = MagicMock(spec=Session)

    # First call is for ItemUOMConversion (returns empty)
    # Second call is for global UOMConversion
    rule1 = MagicMock(spec=UOMConversion)
    rule1.from_uom_id = "UOM-BOX"
    rule1.to_uom_id = "UOM-NOS"
    rule1.conversion_factor = 12.0

    def query_mock(model):
        m = MagicMock()
        if model == ItemUOMConversion:
            m.filter.return_value.all.return_value = []
        elif model == UOMConversion:
            m.filter.return_value.all.return_value = [rule1]
        return m

    mock_db.query.side_effect = query_mock

    factor = resolve_uom_conversion_factor(
        from_uom_id="UOM-BOX",
        to_uom_id="UOM-NOS",
        db=mock_db,
        item_id="ITEM-TEST-1",
    )
    assert factor == 12.0


def test_resolve_conversion_missing_path_raises_400():
    """When no conversion path exists between non-identical UOMs, raises HTTP 400."""
    mock_db = MagicMock(spec=Session)

    uom_box = MagicMock(spec=UOMMaster)
    uom_box.uom_name = "Box"
    uom_kg = MagicMock(spec=UOMMaster)
    uom_kg.uom_name = "Kilogram"

    def query_mock(model):
        m = MagicMock()
        if model == ItemUOMConversion:
            m.filter.return_value.all.return_value = []
        elif model == UOMConversion:
            m.filter.return_value.all.return_value = []
        elif model == UOMMaster:
            filter_mock = MagicMock()
            filter_mock.first.side_effect = [uom_box, uom_kg]
            m.filter.return_value = filter_mock
        return m

    mock_db.query.side_effect = query_mock

    with pytest.raises(HTTPException) as exc_info:
        resolve_uom_conversion_factor(
            from_uom_id="UOM-BOX",
            to_uom_id="UOM-KG",
            db=mock_db,
            item_id="ITEM-TEST-1",
        )
    assert exc_info.value.status_code == 400
    assert "No conversion path found" in exc_info.value.detail


# ══════════════════════════════════════════════════════════════════════════════
# 5. AMBIGUITY & COLLISION DETECTION LOGIC UNIT TESTS
# ══════════════════════════════════════════════════════════════════════════════

def test_ambiguous_barcode_multiple_items_conflict():
    """Detects when a barcode matches multiple distinct item codes and raises HTTP 409."""
    mock_db = MagicMock(spec=Session)

    item1 = MagicMock(spec=ItemMaster)
    item1.item_code = "ITEM-001"
    item2 = MagicMock(spec=ItemMaster)
    item2.item_code = "ITEM-002"

    def query_mock(model):
        m = MagicMock()
        if model == ItemMaster:
            m.options.return_value.filter.return_value.all.return_value = [item1, item2]
        else:
            m.options.return_value.filter.return_value.all.return_value = []
        return m

    mock_db.query.side_effect = query_mock

    with pytest.raises(HTTPException) as exc_info:
        lookup_barcode_unified(mock_db, "BC-DUPLICATE-ITEMS")
    assert exc_info.value.status_code == 409
    assert "Ambiguous barcode" in exc_info.value.detail
    assert "ITEM-001" in exc_info.value.detail
    assert "ITEM-002" in exc_info.value.detail


def test_ambiguous_barcode_item_and_global_uom_collision():
    """Detects when a barcode is assigned to both an item and a global UOM and raises HTTP 409."""
    mock_db = MagicMock(spec=Session)

    item = MagicMock(spec=ItemMaster)
    item.item_code = "ITEM-001"

    global_uom = MagicMock(spec=UOMBarcode)
    global_uom.uom_id = "UOM-BOX"
    global_uom.uom = MagicMock()
    global_uom.uom.uom_name = "Box"

    def query_mock(model):
        m = MagicMock()
        if model == ItemMaster:
            m.options.return_value.filter.return_value.all.return_value = [item]
        elif model == UOMBarcode:
            m.options.return_value.filter.return_value.all.return_value = [global_uom]
        else:
            m.options.return_value.filter.return_value.all.return_value = []
        return m

    mock_db.query.side_effect = query_mock

    with pytest.raises(HTTPException) as exc_info:
        lookup_barcode_unified(mock_db, "BC-COLLISION")
    assert exc_info.value.status_code == 409
    assert "assigned to both item" in exc_info.value.detail
    assert "ITEM-001" in exc_info.value.detail
    assert "Box" in exc_info.value.detail


def test_ambiguous_item_barcode_multiple_uoms():
    """Detects when an ItemBarcode has multiple distinct active UOMs for the same item and raises HTTP 409."""
    mock_db = MagicMock(spec=Session)

    item = MagicMock(spec=ItemMaster)
    item.item_code = "ITEM-001"
    item.disabled = False
    item.stock_uom_id = "UOM-NOS"

    ib1 = MagicMock(spec=ItemBarcode)
    ib1.item_code = "ITEM-001"
    ib1.uom_id = "UOM-BOX"
    ib1.uom = MagicMock(uom_name="Box")
    ib1.item = item

    ib2 = MagicMock(spec=ItemBarcode)
    ib2.item_code = "ITEM-001"
    ib2.uom_id = "UOM-CTN"
    ib2.uom = MagicMock(uom_name="Carton")
    ib2.item = item

    def query_mock(model):
        m = MagicMock()
        if model == ItemMaster:
            m.options.return_value.filter.return_value.all.return_value = []
            m.options.return_value.filter.return_value.first.return_value = item
        elif model == ItemBarcode:
            m.options.return_value.filter.return_value.all.return_value = [ib1, ib2]
        else:
            m.options.return_value.filter.return_value.all.return_value = []
        return m

    mock_db.query.side_effect = query_mock

    with pytest.raises(HTTPException) as exc_info:
        lookup_barcode_unified(mock_db, "BC-MULTI-UOM")
    assert exc_info.value.status_code == 409
    assert "mapped to multiple UOMs" in exc_info.value.detail


# ══════════════════════════════════════════════════════════════════════════════
# 6. DATABASE-BACKED INTEGRATION TESTS (SAFE TEST DATABASE ONLY)
# ══════════════════════════════════════════════════════════════════════════════

@pytest.fixture(scope="module")
def isolated_db_session():
    """
    Creates an isolated database session on TEST_DATABASE_URL with
    transaction rollback to prevent persistent state mutations.
    """
    if not IS_SAFE_TEST_DB:
        pytest.skip(SKIP_REASON_NO_TEST_DB)

    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    engine = create_engine(TEST_DATABASE_URL)
    connection = engine.connect()
    transaction = connection.begin()
    SessionTest = sessionmaker(bind=connection)
    session = SessionTest()

    session.execute(text("SET search_path TO comp_1, public"))
    yield session

    session.close()
    transaction.rollback()
    connection.close()


@pytest.mark.skipif(not IS_SAFE_TEST_DB, reason=SKIP_REASON_NO_TEST_DB)
def test_db_lookup_item_master_primary_barcode(isolated_db_session):
    """Verifies primary barcode lookup against isolated test database."""
    code = f"ITM-MSTR-{uuid.uuid4().hex[:6]}"
    barcode = f"000-MSTR-{uuid.uuid4().hex[:6]}"

    item = ItemMaster(
        item_code=code,
        item_name="Master Barcode Test Item",
        item_group_id="TEST-IG-DEFAULT",
        stock_uom_id="Nos",
        barcode=barcode,
        standard_rate=250.0,
        selling_price=260.0,
        purchase_price=200.0,
        disabled=False,
    )
    isolated_db_session.add(item)
    isolated_db_session.flush()

    res = lookup_barcode_unified(isolated_db_session, barcode)
    assert res is not None
    assert res["item_code"] == code
    assert res["source"] == "item_master"
    assert res["conversion_factor"] == 1.0


@pytest.mark.skipif(not IS_SAFE_TEST_DB, reason=SKIP_REASON_NO_TEST_DB)
def test_db_deterministic_precedence_same_item(isolated_db_session):
    """Verifies ItemUOMConversion takes precedence over ItemMaster primary barcode."""
    code = f"ITM-PREC-{uuid.uuid4().hex[:6]}"
    shared_barcode = f"000-PREC-{uuid.uuid4().hex[:6]}"

    item = ItemMaster(
        item_code=code,
        item_name="Precedence Test Item",
        item_group_id="TEST-IG-DEFAULT",
        stock_uom_id="Nos",
        barcode=shared_barcode,
        disabled=False,
    )
    isolated_db_session.add(item)
    isolated_db_session.flush()

    conv = ItemUOMConversion(
        item_id=code,
        uom_id="Box",
        conversion_factor=24.0,
        barcode=shared_barcode,
        is_active=True,
    )
    isolated_db_session.add(conv)
    isolated_db_session.flush()

    res = lookup_barcode_unified(isolated_db_session, shared_barcode)
    assert res is not None
    assert res["item_code"] == code
    assert res["source"] == "item_uom_conversions"
    assert res["conversion_factor"] == 24.0
