"""Canonical default layout registry for CRM DocTypes."""

from .registry import (
    get_canonical_layout,
    has_canonical_layout,
    build_deterministic_default_layout,
)

__all__ = [
    "get_canonical_layout",
    "has_canonical_layout",
    "build_deterministic_default_layout",
]
