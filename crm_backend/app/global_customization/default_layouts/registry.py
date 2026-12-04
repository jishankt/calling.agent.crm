"""
Canonical Default Layout Registry & Deterministic Metadata Fallback.

Tier 2: Explicit canonical layouts for bespoke DocTypes (starting with Lead).
Tier 3: Deterministic, versioned schema layouts for remaining DocTypes so
        all ~230 DocTypes have consistent, reproducible default sections.
"""

import copy
from typing import Dict, Any, Optional, List
from ..metadata_registry import normalize_doctype_name
from .lead import LEAD_CANONICAL_LAYOUT
from .opportunity import OPPORTUNITY_CANONICAL_LAYOUT

_CANONICAL_REGISTRY: Dict[str, Dict[str, Any]] = {
    "lead": LEAD_CANONICAL_LAYOUT,
    "opportunity": OPPORTUNITY_CANONICAL_LAYOUT,
}


def has_canonical_layout(doctype: str) -> bool:
    return normalize_doctype_name(doctype) in _CANONICAL_REGISTRY


def get_canonical_layout(doctype: str) -> Optional[Dict[str, Any]]:
    raw = _CANONICAL_REGISTRY.get(normalize_doctype_name(doctype))
    return copy.deepcopy(raw) if raw else None


def build_deterministic_default_layout(
    doctype: str,
    fields: List[Dict[str, Any]],
    child_tables: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """Builds a deterministic versioned default layout when no bespoke canonical layout exists."""
    from ..layout_extractor import generate_intelligent_layout

    cts = child_tables or []
    sections = generate_intelligent_layout(fields, cts, doctype)
    for idx, sec in enumerate(sections):
        sec.setdefault("order", idx + 1)
        sec.setdefault("section_order", idx + 1)
        sec.setdefault("columns", 2)
    return {
        "doctype": doctype,
        "schema_version": 1,
        "layout_version": 1,
        "layout_type": "generated",
        "default_target_section": sections[0]["key"] if sections else "main",
        "field_aliases": {},
        "companion_fields": {},
        "widgets": {},
        "tabs": [],
        "sections": sections,
    }
