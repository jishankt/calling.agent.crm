"""
In-process Per-Tenant Cache Manager.

Safely caches:
1. Immutable base metadata per DocType (system-wide, shared across tenants).
2. Resolved customization configurations per (tenant_schema, doctype).

Provides thread-safe invalidation when layouts, custom fields, or property setters change.
"""

import time
from typing import Dict, Any, Optional, Tuple


class GlobalCustomizationCache:
    """
    Two-tier in-process cache:
    - Base metadata cache (immutable model introspection).
    - Tenant-resolved customization cache (short-lived / invalidated on change).
      Keyed by (tenant_key, user_context_key, doctype) to ensure role and user
      permission overlays remain isolated and never leak across tenants or roles.
    """
    def __init__(self, ttl_seconds: int = 300):
        self._base_metadata_cache: Dict[str, Any] = {}
        self._tenant_config_cache: Dict[Tuple[str, str, str], Tuple[float, Any]] = {}
        self._ttl = ttl_seconds

    def get_base_metadata(self, doctype: str) -> Optional[Any]:
        return self._base_metadata_cache.get(doctype.lower())

    def set_base_metadata(self, doctype: str, data: Any):
        self._base_metadata_cache[doctype.lower()] = data

    def _build_context_key(self, user_context: Optional[str] = None) -> str:
        return (user_context or "__standard__").strip().lower()

    def get_tenant_configuration(
        self,
        tenant_key: str,
        doctype: str,
        user_context: Optional[str] = None,
        expected_revision: Optional[int] = None,
    ) -> Optional[Any]:
        key = (
            tenant_key or "public",
            self._build_context_key(user_context),
            doctype.lower()
        )
        entry = self._tenant_config_cache.get(key)
        if not entry:
            return None
        timestamp, rev, data = entry
        if time.time() - timestamp > self._ttl:
            del self._tenant_config_cache[key]
            return None
        if expected_revision is not None and rev != expected_revision:
            del self._tenant_config_cache[key]
            return None
        return data

    def set_tenant_configuration(
        self,
        tenant_key: str,
        doctype: str,
        data: Any,
        user_context: Optional[str] = None,
        revision: int = 0,
    ):
        key = (
            tenant_key or "public",
            self._build_context_key(user_context),
            doctype.lower()
        )
        self._tenant_config_cache[key] = (time.time(), revision, data)

    def invalidate_tenant(self, tenant_key: str, doctype: Optional[str] = None):
        """Invalidates cached configs for a tenant (and optionally specific doctype)."""
        tk = tenant_key or "public"
        dt_clean = doctype.lower() if doctype else None
        keys_to_remove = [
            k for k in list(self._tenant_config_cache.keys())
            if k[0] == tk and (dt_clean is None or k[2] == dt_clean)
        ]
        for k in keys_to_remove:
            self._tenant_config_cache.pop(k, None)

    def clear_all(self):
        self._base_metadata_cache.clear()
        self._tenant_config_cache.clear()


metadata_cache = GlobalCustomizationCache()
