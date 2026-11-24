"""
Global Customization Engine Package.

Provides a unified, centralized metadata extraction, layout management,
customization resolution, validation, and caching pipeline for all 224 DocTypes.
"""

from .metadata_registry import (
    DocTypeMetadataEntry,
    get_all_doctypes,
    get_doctype_entry,
    find_model_for_doctype,
    is_registered_doctype,
    normalize_doctype_name
)

from .metadata_extractor import (
    extract_doctype_metadata,
    map_sqlalchemy_type_to_fieldtype
)

from .layout_extractor import (
    extract_doctype_layout,
    generate_intelligent_layout
)

from .customization_manager import (
    fetch_custom_fields_for_doctype,
    fetch_property_setters_for_doctype,
    fetch_saved_layout_for_doctype
)

from .configuration_builder import (
    get_final_doctype_configuration
)

from .validation_engine import (
    validate_doctype_metadata,
    validate_custom_field_payload
)

from .cache_manager import (
    metadata_cache
)

__all__ = [
    "DocTypeMetadataEntry",
    "get_all_doctypes",
    "get_doctype_entry",
    "find_model_for_doctype",
    "is_registered_doctype",
    "normalize_doctype_name",
    "extract_doctype_metadata",
    "map_sqlalchemy_type_to_fieldtype",
    "extract_doctype_layout",
    "generate_intelligent_layout",
    "fetch_custom_fields_for_doctype",
    "fetch_property_setters_for_doctype",
    "fetch_saved_layout_for_doctype",
    "get_final_doctype_configuration",
    "validate_doctype_metadata",
    "validate_custom_field_payload",
    "metadata_cache"
]
