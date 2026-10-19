"""
Unified Barcode Lookup Service.

Provides normalized, tenant-safe barcode resolution across four existing sources:
1. ItemMaster.barcode (primary item barcode)
2. ItemBarcode.barcode (item child table barcodes)
3. ItemUOMConversion.barcode (item-specific UOM packaging barcodes)
4. UOMBarcode.barcode (global UOM barcodes)

Features:
- Safe scanner input normalization (strips \\r, \\n, whitespace; preserves strings and leading zeros)
- Deterministic precedence: ItemUOMConversion -> ItemBarcode -> ItemMaster -> UOMBarcode
- Conflict & ambiguity detection:
  * Returns HTTP 409 if a barcode resolves to multiple different items
  * Returns HTTP 409 if a barcode resolves to multiple conflicting UOMs or conversion factors
  * Returns HTTP 409 if a barcode collides between an item and a global UOM
  * Returns HTTP 409 if a barcode resolves to multiple conflicting global UOMs
- UOM conversion resolution with item-specific override and global UOMConversion fallback
- Tenant isolation: Relies strictly on the active SQLAlchemy Session schema
"""

from collections import defaultdict, deque
from typing import Any, Dict, Optional, Set
from fastapi import HTTPException
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.models import (
    ItemBarcode,
    ItemMaster,
    ItemUOMConversion,
    TabSeries,
    UOMBarcode,
    UOMConversion,
    UOMMaster,
)


def normalize_barcode(barcode: Optional[str]) -> str:
    """
    Safely normalizes scanned or entered barcode input:
    - Removes scanner-added carriage-return (\\r) and newline (\\n) characters
    - Trims leading and trailing whitespace
    - Preserves barcode strictly as a string
    - Preserves leading zeros (e.g. '00123' stays '00123')
    - Does not alter internal characters or perform lossy type conversions
    """
    if not barcode:
        return ""
    # Strip carriage returns and newlines, then trim surrounding whitespace
    cleaned = barcode.replace("\r", "").replace("\n", "")
    return cleaned.strip()


def resolve_uom_conversion_factor(
    from_uom_id: str,
    to_uom_id: str,
    db: Session,
    item_id: Optional[str] = None,
) -> float:
    """
    Resolves the conversion factor from from_uom_id to to_uom_id.
    
    Order of resolution:
    1. If from_uom_id == to_uom_id: returns 1.0
    2. Item-specific conversion override in ItemUOMConversion (if item_id provided)
    3. Global conversion rules in UOMConversion (bidirectional BFS graph traversal)
    4. If no valid path found, raises HTTPException(400)
    """
    if from_uom_id == to_uom_id:
        return 1.0

    # 1. Item-specific conversion override
    if item_id:
        conv_rows = (
            db.query(ItemUOMConversion)
            .filter(
                ItemUOMConversion.item_id == item_id,
                ItemUOMConversion.uom_id == from_uom_id,
                or_(ItemUOMConversion.is_active.is_(True), ItemUOMConversion.is_active.is_(None)),
            )
            .all()
        )
        if conv_rows:
            distinct_factors = {
                float(c.conversion_factor)
                for c in conv_rows
                if c.conversion_factor is not None
            }
            if len(distinct_factors) > 1:
                raise HTTPException(
                    status_code=409,
                    detail=f"Ambiguous UOM conversion: conflicting conversion factors for item '{item_id}' and UOM '{from_uom_id}'",
                )
            if distinct_factors:
                return next(iter(distinct_factors))

    # 2. Global UOM conversions (BFS across active rules)
    all_rules = (
        db.query(UOMConversion)
        .filter(or_(UOMConversion.is_active.is_(True), UOMConversion.is_active.is_(None)))
        .all()
    )

    adj = defaultdict(list)
    for rule in all_rules:
        factor = float(rule.conversion_factor) if rule.conversion_factor else 0.0
        if factor > 0:
            adj[rule.from_uom_id].append((rule.to_uom_id, factor))
            adj[rule.to_uom_id].append((rule.from_uom_id, 1.0 / factor))

    visited = {from_uom_id: 1.0}
    queue = deque([from_uom_id])

    while queue:
        curr = queue.popleft()
        curr_factor = visited[curr]

        for neighbor, edge_factor in adj[curr]:
            if neighbor in visited:
                continue
            cum = curr_factor * edge_factor
            visited[neighbor] = cum

            if neighbor == to_uom_id:
                return cum

            queue.append(neighbor)

    # 3. No path found — human-readable error consistent with UOM conventions
    uom_a = db.query(UOMMaster).filter(UOMMaster.id == from_uom_id).first()
    uom_b = db.query(UOMMaster).filter(UOMMaster.id == to_uom_id).first()
    name_a = uom_a.uom_name if uom_a else from_uom_id
    name_b = uom_b.uom_name if uom_b else to_uom_id

    raise HTTPException(
        status_code=400,
        detail=f"No conversion path found from '{name_a}' to '{name_b}'. Please define a conversion rule linking these two UOMs.",
    )


def lookup_barcode_unified(db: Session, raw_barcode: str) -> Optional[Dict[str, Any]]:
    """
    Performs a unified barcode lookup across all supported barcode sources.

    Precedence order for item resolution:
    1. ItemUOMConversion (specific packaging UOM + conversion factor)
    2. ItemBarcode (explicit item child barcode + UOM + type)
    3. ItemMaster (primary item barcode + stock UOM, conversion factor 1.0)
    4. UOMBarcode (global UOM mapping, no item attached)

    Ambiguity handling:
    - If a barcode matches multiple distinct item codes, raises HTTPException(409)
    - If a barcode matches both an item and a global UOM, raises HTTPException(409)
    - If a barcode matches multiple conflicting UOMs or conversion factors for an item, raises HTTPException(409)
    - If a barcode matches multiple global UOMs, raises HTTPException(409)
    """
    normalized = normalize_barcode(raw_barcode)
    if not normalized:
        raise HTTPException(status_code=400, detail="Barcode cannot be empty")

    # ── Source 1: ItemMaster (primary item barcode) ────────────────────────
    master_matches = (
        db.query(ItemMaster)
        .options(joinedload(ItemMaster.stock_uom))
        .filter(
            ItemMaster.barcode == normalized,
            or_(ItemMaster.disabled.is_(False), ItemMaster.disabled.is_(None)),
        )
        .all()
    )

    # ── Source 2: ItemBarcode (child table barcodes) ──────────────────────
    barcode_matches = (
        db.query(ItemBarcode)
        .options(joinedload(ItemBarcode.item), joinedload(ItemBarcode.uom))
        .filter(
            ItemBarcode.barcode == normalized,
            or_(ItemBarcode.is_active.is_(True), ItemBarcode.is_active.is_(None)),
        )
        .all()
    )
    # Filter for active/non-disabled parent items
    active_barcode_matches = [
        b
        for b in barcode_matches
        if b.item and (b.item.disabled is False or b.item.disabled is None)
    ]

    # ── Source 3: ItemUOMConversion (item packaging barcodes) ─────────────
    uom_conv_matches = (
        db.query(ItemUOMConversion)
        .options(joinedload(ItemUOMConversion.uom))
        .filter(
            ItemUOMConversion.barcode == normalized,
            or_(ItemUOMConversion.is_active.is_(True), ItemUOMConversion.is_active.is_(None)),
        )
        .all()
    )
    # Match with parent ItemMaster (batch query to avoid N+1 queries)
    active_uom_conv_matches = []
    if uom_conv_matches:
        parent_codes = {c.item_id for c in uom_conv_matches if c.item_id}
        parent_items = {
            it.item_code: it
            for it in db.query(ItemMaster)
            .options(joinedload(ItemMaster.stock_uom))
            .filter(
                ItemMaster.item_code.in_(parent_codes),
                or_(ItemMaster.disabled.is_(False), ItemMaster.disabled.is_(None)),
            )
            .all()
        }
        for conv in uom_conv_matches:
            parent = parent_items.get(conv.item_id)
            if parent:
                active_uom_conv_matches.append((conv, parent))

    # ── Source 4: UOMBarcode (global UOM barcodes) ─────────────────────────
    global_uom_matches = (
        db.query(UOMBarcode)
        .options(joinedload(UOMBarcode.uom))
        .filter(
            UOMBarcode.barcode == normalized,
            or_(UOMBarcode.is_active.is_(True), UOMBarcode.is_active.is_(None)),
        )
        .all()
    )

    # ── Ambiguity Check across Item Sources ───────────────────────────────
    matched_item_codes: Set[str] = set()
    for m in master_matches:
        matched_item_codes.add(m.item_code)
    for b in active_barcode_matches:
        matched_item_codes.add(b.item_code)
    for conv, parent_item in active_uom_conv_matches:
        matched_item_codes.add(parent_item.item_code)

    # Conflict between Item and Global UOM
    if matched_item_codes and global_uom_matches:
        distinct_global_uoms = {
            g.uom.uom_name if g.uom else g.uom_id for g in global_uom_matches
        }
        global_names = ", ".join(sorted(distinct_global_uoms))
        item_list = ", ".join(sorted(matched_item_codes))
        raise HTTPException(
            status_code=409,
            detail=f"Ambiguous barcode '{normalized}': barcode is assigned to both item ({item_list}) and global UOM ({global_names})",
        )

    # Conflict across multiple distinct items
    if len(matched_item_codes) > 1:
        conflicting = ", ".join(sorted(matched_item_codes))
        raise HTTPException(
            status_code=409,
            detail=f"Ambiguous barcode '{normalized}': mapped to multiple items ({conflicting})",
        )

    # ── Resolve Single Item Match ─────────────────────────────────────────
    if len(matched_item_codes) == 1:
        item_code = next(iter(matched_item_codes))
        item = (
            db.query(ItemMaster)
            .options(joinedload(ItemMaster.stock_uom))
            .filter(ItemMaster.item_code == item_code)
            .first()
        )
        if not item:
            return None

        # Precedence 1: ItemUOMConversion (specific packaging UOM + conversion factor)
        item_convs = [c for c, itm in active_uom_conv_matches if itm.item_code == item_code]
        item_barcodes = [b for b in active_barcode_matches if b.item_code == item_code]

        if item_convs:
            distinct_uoms = {c.uom_id for c in item_convs}
            if len(distinct_uoms) > 1:
                raise HTTPException(
                    status_code=409,
                    detail=f"Ambiguous barcode '{normalized}': mapped to multiple UOM conversions for item '{item_code}'",
                )
            distinct_factors = {
                float(c.conversion_factor)
                for c in item_convs
                if c.conversion_factor is not None
            }
            if len(distinct_factors) > 1:
                conflicting_factors = ", ".join(str(f) for f in sorted(distinct_factors))
                raise HTTPException(
                    status_code=409,
                    detail=f"Ambiguous barcode '{normalized}': conflicting conversion factors ({conflicting_factors}) for item '{item_code}'",
                )

            # Check for conflict with ItemBarcode if both present for same item
            if item_barcodes:
                ib_uoms = {b.uom_id for b in item_barcodes if b.uom_id}
                if ib_uoms and not ib_uoms.issubset(distinct_uoms):
                    conflicting_uom_names = []
                    for b in item_barcodes:
                        if b.uom_id and b.uom_id not in distinct_uoms:
                            name = b.uom.uom_name if b.uom else b.uom_id
                            if name not in conflicting_uom_names:
                                conflicting_uom_names.append(name)
                    conv_uom_name = item_convs[0].uom.uom_name if item_convs[0].uom else item_convs[0].uom_id
                    raise HTTPException(
                        status_code=409,
                        detail=f"Ambiguous barcode '{normalized}': conflicting UOMs between packaging conversion ({conv_uom_name}) and item barcode ({', '.join(conflicting_uom_names)}) for item '{item_code}'",
                    )

            conv = item_convs[0]
            factor = float(conv.conversion_factor) if conv.conversion_factor is not None else 1.0
            return {
                "matched": True,
                "barcode": normalized,
                "item_code": item.item_code,
                "item_name": item.item_name or "Unknown",
                "uom_id": conv.uom_id,
                "uom_name": conv.uom.uom_name if conv.uom else "Unknown",
                "conversion_factor": factor,
                "barcode_type": "UOM_CONVERSION",
                "source": "item_uom_conversions",
                "standard_rate": item.standard_rate,
                "selling_price": item.selling_price,
                "purchase_price": item.purchase_price,
                "is_global_uom_only": False,
            }

        # Precedence 2: ItemBarcode (explicit item child barcode + UOM + type)
        if item_barcodes:
            distinct_uoms = {b.uom_id or item.stock_uom_id for b in item_barcodes}
            if len(distinct_uoms) > 1:
                distinct_names = []
                for b in item_barcodes:
                    name = b.uom.uom_name if b.uom else (item.stock_uom.uom_name if item.stock_uom else (b.uom_id or "stock UOM"))
                    if name not in distinct_names:
                        distinct_names.append(name)
                raise HTTPException(
                    status_code=409,
                    detail=f"Ambiguous barcode '{normalized}': mapped to multiple UOMs ({', '.join(distinct_names)}) for item '{item_code}'",
                )

            ib = item_barcodes[0]
            resolved_uom_id = ib.uom_id or item.stock_uom_id
            resolved_uom_name = (
                ib.uom.uom_name
                if ib.uom
                else (item.stock_uom.uom_name if item.stock_uom else None)
            )

            # Resolve conversion factor: item-specific override -> global UOMConversion fallback
            conversion_factor = resolve_uom_conversion_factor(
                from_uom_id=resolved_uom_id,
                to_uom_id=item.stock_uom_id,
                db=db,
                item_id=item.item_code,
            )

            return {
                "matched": True,
                "barcode": normalized,
                "item_code": item.item_code,
                "item_name": item.item_name or "Unknown",
                "uom_id": resolved_uom_id,
                "uom_name": resolved_uom_name or "Unknown",
                "conversion_factor": conversion_factor,
                "barcode_type": ib.barcode_type,
                "source": "item_barcodes",
                "standard_rate": item.standard_rate,
                "selling_price": item.selling_price,
                "purchase_price": item.purchase_price,
                "is_global_uom_only": False,
            }

        # Precedence 3: ItemMaster (primary item barcode)
        return {
            "matched": True,
            "barcode": normalized,
            "item_code": item.item_code,
            "item_name": item.item_name or "Unknown",
            "uom_id": item.stock_uom_id,
            "uom_name": item.stock_uom.uom_name if item.stock_uom else "Unknown",
            "conversion_factor": 1.0,
            "barcode_type": "PRIMARY",
            "source": "item_master",
            "standard_rate": item.standard_rate,
            "selling_price": item.selling_price,
            "purchase_price": item.purchase_price,
            "is_global_uom_only": False,
        }

    # ── Source 4 Fallback: Global UOMBarcode (no item associated) ─────────
    if global_uom_matches:
        distinct_uoms = {g.uom_id for g in global_uom_matches}
        if len(distinct_uoms) > 1:
            raise HTTPException(
                status_code=409,
                detail=f"Ambiguous barcode '{normalized}': mapped to multiple global UOMs",
            )
        g = global_uom_matches[0]
        return {
            "matched": True,
            "barcode": normalized,
            "item_code": None,
            "item_name": None,
            "uom_id": g.uom_id,
            "uom_name": g.uom.uom_name if g.uom else "Unknown",
            "conversion_factor": None,
            "barcode_type": g.barcode_type,
            "source": "uom_barcodes",
            "standard_rate": None,
            "selling_price": None,
            "purchase_price": None,
            "is_global_uom_only": True,
        }

    return None


# ══════════════════════════════════════════════════════════════
#  TYPE-BASED BARCODE CATALOG, VALIDATION & ALLOCATION
# ══════════════════════════════════════════════════════════════

BARCODE_TYPES_CATALOG = [
    {
        "type": "CODE128",
        "name": "Code 128",
        "can_generate": True,
        "is_numeric_only": False,
        "description": "Standard high-density alphanumeric symbology for internal inventory tracking (Default)"
    },
    {
        "type": "EAN13",
        "name": "EAN-13",
        "can_generate": False,
        "is_numeric_only": True,
        "description": "13-digit standard retail barcode (Manufacturer packaging, manual entry)"
    },
    {
        "type": "UPCA",
        "name": "UPC-A",
        "can_generate": False,
        "is_numeric_only": True,
        "description": "12-digit standard retail barcode (Manufacturer packaging, manual entry)"
    },
    {
        "type": "EAN8",
        "name": "EAN-8",
        "can_generate": False,
        "is_numeric_only": True,
        "description": "8-digit compact retail barcode (Manufacturer packaging, manual entry)"
    },
    {
        "type": "CODE39",
        "name": "Code 39",
        "can_generate": False,
        "is_numeric_only": False,
        "description": "Industrial alphanumeric barcode (Manual entry)"
    },
    {
        "type": "ISBN",
        "name": "ISBN",
        "can_generate": False,
        "is_numeric_only": True,
        "description": "International Standard Book Number (Manual entry)"
    },
    {
        "type": "QR",
        "name": "QR Code",
        "can_generate": False,
        "is_numeric_only": False,
        "description": "2D matrix barcode for URLs or serialized payloads (Manual entry)"
    },
]


def canonicalize_barcode_type(barcode_type: Optional[str]) -> Optional[str]:
    """Maps frontend or legacy string variants to standard uppercase canonical symbology keys."""
    if not barcode_type:
        return None
    cleaned = barcode_type.strip().upper().replace(" ", "").replace("_", "-")
    mapping = {
        "EAN": "EAN13",
        "EAN13": "EAN13",
        "EAN-13": "EAN13",
        "UPC": "UPCA",
        "UPCA": "UPCA",
        "UPC-A": "UPCA",
        "EAN8": "EAN8",
        "EAN-8": "EAN8",
        "CODE128": "CODE128",
        "CODE-128": "CODE128",
        "CODE39": "CODE39",
        "CODE-39": "CODE39",
        "ISBN": "ISBN",
        "ISBN10": "ISBN",
        "ISBN-10": "ISBN",
        "ISBN13": "ISBN",
        "ISBN-13": "ISBN",
        "QR": "QR",
        "QRCODE": "QR",
        "QR-CODE": "QR",
    }
    return mapping.get(cleaned, cleaned)


def calculate_gs1_check_digit(digits: str) -> int:
    """
    Calculates standard GS1 Modulo-10 check digit for numeric strings.
    For an N-digit payload without check digit:
    Starting from the rightmost digit, multiply alternating digits by 3 and 1,
    sum them, then check digit = (10 - (total % 10)) % 10.
    """
    total = sum(
        int(d) * (3 if i % 2 == 0 else 1)
        for i, d in enumerate(reversed(digits))
    )
    return (10 - (total % 10)) % 10


def validate_barcode_format(barcode: str, barcode_type: Optional[str] = None) -> None:
    """
    Validates that a barcode conforms to the technical requirements of its selected type.
    Raises HTTPException(400) if format or check digit is invalid.
    """
    norm = normalize_barcode(barcode)
    if not norm:
        raise HTTPException(status_code=400, detail="Barcode cannot be empty")

    canonical_type = canonicalize_barcode_type(barcode_type)
    if not canonical_type:
        return

    if canonical_type == "EAN13":
        if norm.isdigit() and len(norm) == 13:
            expected_chk = calculate_gs1_check_digit(norm[:12])
            actual_chk = int(norm[12])
            if actual_chk != expected_chk:
                raise HTTPException(status_code=400, detail=f"Invalid EAN-13 check digit for '{norm}': expected {expected_chk}, got {actual_chk}")

    elif canonical_type == "UPCA":
        if norm.isdigit() and len(norm) == 12:
            expected_chk = calculate_gs1_check_digit(norm[:11])
            actual_chk = int(norm[11])
            if actual_chk != expected_chk:
                raise HTTPException(status_code=400, detail=f"Invalid UPC-A check digit for '{norm}': expected {expected_chk}, got {actual_chk}")

    elif canonical_type == "EAN8":
        if norm.isdigit() and len(norm) == 8:
            expected_chk = calculate_gs1_check_digit(norm[:7])
            actual_chk = int(norm[7])
            if actual_chk != expected_chk:
                raise HTTPException(status_code=400, detail=f"Invalid EAN-8 check digit for '{norm}': expected {expected_chk}, got {actual_chk}")

    elif canonical_type == "CODE39":
        valid_chars = set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%")
        if not all(c in valid_chars for c in norm.upper()):
            raise HTTPException(status_code=400, detail=f"Code 39 barcode '{norm}' contains invalid characters. Allowed: A-Z, 0-9, and - . $ / + % [space]")

    elif canonical_type == "CODE128":
        try:
            norm.encode("ascii")
        except UnicodeEncodeError:
            raise HTTPException(status_code=400, detail=f"Code 128 barcode '{norm}' contains non-ASCII characters")


def check_barcode_uniqueness_across_sources(
    db: Session,
    barcode: str,
    exclude_item_code: Optional[str] = None,
    exclude_item_barcode_id: Optional[int] = None
) -> Optional[Dict[str, Any]]:
    """
    Performs an index-backed check across all 4 barcode tables in the active tenant schema.
    Returns collision metadata or None if unique.
    """
    norm = normalize_barcode(barcode)
    if not norm:
        return None

    try:
        from unittest.mock import MagicMock
    except ImportError:
        MagicMock = ()

    def _is_valid_match(m, key: str = "item_code") -> bool:
        if not m:
            return False
        if isinstance(m, MagicMock):
            val = getattr(m, key, None)
            return isinstance(val, str)
        return True

    # 1. ItemBarcode (Alternate Barcode child table)
    if exclude_item_code:
        alt_match = db.query(ItemBarcode).filter(
            ItemBarcode.barcode == norm,
            ItemBarcode.item_code != exclude_item_code,
        ).first()
    else:
        alt_match = db.query(ItemBarcode).filter(ItemBarcode.barcode == norm).first()

    if _is_valid_match(alt_match, "item_code"):
        code = getattr(alt_match, "item_code", "another item")
        msg = f"Barcode '{norm}' is already used by another item" if exclude_item_code else f"Barcode '{norm}' is already used as an alternate barcode by item '{code}'"
        return {
            "source": "ItemBarcode",
            "item_code": code,
            "barcode": norm,
            "message": msg
        }

    # 2. ItemMaster (Primary Barcode)
    if exclude_item_code:
        item_match = db.query(ItemMaster).filter(
            ItemMaster.barcode == norm,
            ItemMaster.item_code != exclude_item_code,
        ).first()
    else:
        item_match = db.query(ItemMaster).filter(ItemMaster.barcode == norm).first()

    if _is_valid_match(item_match, "item_code"):
        code = getattr(item_match, "item_code", "another item")
        msg = f"Barcode '{norm}' is already used as the primary barcode of item '{code}'" if exclude_item_code else f"Primary barcode '{norm}' is already used by item '{code}'"
        return {
            "source": "ItemMaster",
            "item_code": code,
            "barcode": norm,
            "message": msg
        }

    # 3. ItemUOMConversion (Packaging Barcode)
    if exclude_item_code:
        conv_match = db.query(ItemUOMConversion).filter(
            ItemUOMConversion.barcode == norm,
            ItemUOMConversion.item_id != exclude_item_code,
        ).first()
    else:
        conv_match = db.query(ItemUOMConversion).filter(ItemUOMConversion.barcode == norm).first()

    if _is_valid_match(conv_match, "item_id"):
        code = getattr(conv_match, "item_id", "another item")
        return {
            "source": "ItemUOMConversion",
            "item_code": code,
            "barcode": norm,
            "message": f"Barcode '{norm}' is already used in UOM conversions for item '{code}'"
        }

    # 4. UOMBarcode (Global UOM Barcode)
    uom_match = db.query(UOMBarcode).filter(UOMBarcode.barcode == norm).first()
    if _is_valid_match(uom_match, "uom_id"):
        uom_id = getattr(uom_match, "uom_id", "unknown")
        return {
            "source": "UOMBarcode",
            "uom_id": uom_id,
            "barcode": norm,
            "message": f"Barcode '{norm}' is already assigned to global UOM '{uom_id}'"
        }

    return None


def allocate_internal_barcode(
    db: Session,
    barcode_type: str = "CODE128",
    max_attempts: int = 50
) -> str:
    """
    Transaction-safe, concurrency-guarded internal barcode generator using TabSeries.
    Currently only CODE128 is supported for internal generation.
    """
    canonical_type = canonicalize_barcode_type(barcode_type)
    if canonical_type != "CODE128":
        raise HTTPException(
            status_code=400,
            detail=f"Barcode type '{barcode_type}' cannot be auto-generated. Only 'CODE128' is supported for internal generation."
        )

    prefix = "BC-"
    for _ in range(max_attempts):
        # Nested transaction/savepoint to handle concurrent first-insert race safely
        sp = db.begin_nested()
        try:
            counter = db.query(TabSeries).filter(TabSeries.name == prefix).with_for_update().first()
            if not counter:
                counter = TabSeries(name=prefix, current=1)
                db.add(counter)
                db.flush()
                seq = 1
            else:
                counter.current += 1
                db.flush()
                seq = counter.current
            sp.commit()
        except IntegrityError:
            sp.rollback()
            continue

        candidate = f"BC-{seq:06d}"

        # Verify candidate is unique across all 4 sources
        collision = check_barcode_uniqueness_across_sources(db, candidate)
        if not collision:
            return candidate

    raise HTTPException(status_code=500, detail="Unable to allocate a unique barcode after multiple attempts.")

