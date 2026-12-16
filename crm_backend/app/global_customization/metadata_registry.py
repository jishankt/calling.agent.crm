"""
Central Metadata Registry for all CRM DocTypes.

Discovers and indexes all 224 registered DocTypes, mapping each DocType to its
corresponding SQLAlchemy model, database table name, architectural category,
child table indicators, and frontend representation.
"""

import os
import json
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Type, Any
from app import models


@dataclass
class DocTypeMetadataEntry:
    doctype: str
    model_name: str
    model_class: Type[Any]
    table_name: str
    category: str
    is_child_table: bool = False
    has_custom_fields_column: bool = False
    has_dedicated_frontend_form: bool = False
    primary_key: str = "id"
    aliases: List[str] = field(default_factory=list)


def normalize_doctype_name(doctype: str) -> str:
    """Normalizes any DocType representation into a clean compressed alphanumeric string."""
    if not doctype:
        return ""
    return str(doctype).strip().lower().replace(" ", "").replace("_", "").replace("-", "")


# Structural child table keywords and standalone master suffixes
_CHILD_KEYWORDS = [
    "item", "tax", "schedule", "team", "detail", "stop", "charge",
    "qualification", "experience", "approver", "reorder", "condition",
    "barcode", "conversion", "target", "mapping", "balance", "operation", "scrap", "default"  # [BRAND_DOCTYPE_EDIT] Added "default" for BrandDefault child table
]
_STRUCTURAL_STANDALONE_SUFFIXES = ("master", "category", "group", "template", "type", "conditions", "settings")

# Dynamic transaction column indicators
_TRANSACTION_COLUMNS = {
    "posting_date", "transaction_date", "order_date", "invoice_date",
    "delivery_date", "receipt_date", "grand_total", "net_total", "total_amount"
}


class MetadataRegistry:
    """
    Singleton registry indexing all DocTypes in the application.
    """
    _instance = None
    _initialized = False

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(MetadataRegistry, cls).__new__(cls)
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self._entries_by_canonical: Dict[str, DocTypeMetadataEntry] = {}
        self._lookup_map: Dict[str, DocTypeMetadataEntry] = {}
        self._load_registry()
        self._initialized = True

    def _load_registry(self):
        # 1. Discover all SQLAlchemy models in app.models
        available_models: Dict[str, Type[Any]] = {}
        for attr_name, obj in vars(models).items():
            if isinstance(obj, type) and hasattr(obj, "__tablename__"):
                norm = normalize_doctype_name(attr_name)
                available_models[norm] = obj
                # Map without 'db' prefix (e.g. DBProject -> project)
                if norm.startswith("db"):
                    available_models[norm[2:]] = obj
                # Map without 'db' suffix (e.g. SalesPersonDB -> salesperson)
                if norm.endswith("db"):
                    available_models[norm[:-2]] = obj
                tbl = getattr(obj, "__tablename__", "")
                if tbl:
                    available_models.setdefault(normalize_doctype_name(tbl), obj)
        self._available_models: Dict[str, Type[Any]] = available_models

        # 2. Discover registered DocTypes from all_doctypes.json
        cur_dir = os.path.dirname(os.path.abspath(__file__))
        json_path = os.path.abspath(os.path.join(cur_dir, "../../crm_frontend/src/clientScriptEngine/all_doctypes.json"))
        if not os.path.exists(json_path):
            json_path = os.path.abspath(os.path.join(cur_dir, "../../../crm_frontend/src/clientScriptEngine/all_doctypes.json"))

        registered_list = []
        if os.path.exists(json_path):
            try:
                with open(json_path, "r", encoding="utf-8") as f:
                    registered_list = json.load(f)
            except Exception:
                pass

        # If json is missing or partial, fallback to model inspection
        if not registered_list:
            registered_list = [attr for attr, obj in vars(models).items() if isinstance(obj, type) and hasattr(obj, "__tablename__")]

        # 3. Categorize and build registry entries
        for dt_name in registered_list:
            norm_name = normalize_doctype_name(dt_name)
            model_cls = available_models.get(norm_name)
            if not model_cls:
                # Try prefix/suffix matching
                if norm_name.startswith("db"):
                    model_cls = available_models.get(norm_name[2:])
                elif norm_name.endswith("db"):
                    model_cls = available_models.get(norm_name[:-2])
                elif ("db" + norm_name) in available_models:
                    model_cls = available_models.get("db" + norm_name)
                elif (norm_name + "db") in available_models:
                    model_cls = available_models.get(norm_name + "db")

            if not model_cls:
                continue

            tbl_name = getattr(model_cls, "__tablename__", "")
            has_custom_fields_col = hasattr(model_cls, "custom_fields")

            # Determine child table status dynamically without hardcoded DocTypes
            col_names = {c.name.lower() for c in model_cls.__table__.columns}
            is_transaction = any(tc in col_names for tc in _TRANSACTION_COLUMNS)
            is_standalone_structural = (
                norm_name in ("item", "tax") or
                any(norm_name.endswith(s) for s in _STRUCTURAL_STANDALONE_SUFFIXES) or
                (norm_name.endswith("attribute") and "variant" not in norm_name)
            )
            is_child = any(k in norm_name for k in _CHILD_KEYWORDS) and not is_standalone_structural
            if is_child and is_transaction:
                is_child = False

            # Categorize dynamically based on structure
            if is_child:
                cat = "child_table"
            elif is_transaction:
                cat = "transaction"
            elif len(model_cls.__table__.columns) > 15:
                cat = "complex_master"
            elif len(model_cls.__table__.columns) <= 8:
                cat = "standard_master"
            else:
                cat = "general_master"

            # Primary key check
            pks = [c.name for c in model_cls.__table__.primary_key.columns]
            pk = pks[0] if pks else "id"

            entry = DocTypeMetadataEntry(
                doctype=dt_name,
                model_name=model_cls.__name__,
                model_class=model_cls,
                table_name=tbl_name,
                category=cat,
                is_child_table=is_child,
                has_custom_fields_column=has_custom_fields_col,
                has_dedicated_frontend_form=not is_child,
                primary_key=pk,
                aliases=[
                    dt_name,
                    model_cls.__name__,
                    tbl_name,
                    dt_name.replace(" ", "_"),
                    dt_name.replace(" ", "-"),
                    norm_name
                ]
            )

            self._entries_by_canonical[dt_name] = entry
            for alias in entry.aliases:
                self._lookup_map[normalize_doctype_name(alias)] = entry

    def get_entry(self, doctype: str) -> Optional[DocTypeMetadataEntry]:
        if not doctype:
            return None
        norm = normalize_doctype_name(doctype)
        if norm in self._lookup_map:
            return self._lookup_map[norm]
        # Try common singular/plural/master variations without hardcoding specific doctypes
        candidates = []
        if norm.endswith("ies") and len(norm) > 3:
            candidates.append(norm[:-3] + "y")
        if norm.endswith("es") and len(norm) > 2:
            candidates.append(norm[:-2])
        if norm.endswith("s") and len(norm) > 1:
            candidates.append(norm[:-1])
        candidates.append(norm + "master")
        candidates.append(norm + "s")
        for cand in candidates:
            if cand in self._lookup_map:
                return self._lookup_map[cand]
        return None

    def get_all_entries(self) -> List[DocTypeMetadataEntry]:
        return list(self._entries_by_canonical.values())

    def get_all_doctypes(self) -> List[str]:
        return list(self._entries_by_canonical.keys())

    def is_registered(self, doctype: str) -> bool:
        return self.get_entry(doctype) is not None

    def find_model(self, doctype: str) -> Optional[Type[Any]]:
        entry = self.get_entry(doctype)
        if entry:
            return entry.model_class
        norm = normalize_doctype_name(doctype)
        if not norm:
            return None
        if norm in self._available_models:
            return self._available_models[norm]
        for cand in (
            norm[:-3] + "y" if norm.endswith("ies") and len(norm) > 3 else "",
            norm[:-2] if norm.endswith("es") and len(norm) > 2 else "",
            norm[:-1] if norm.endswith("s") and len(norm) > 1 else "",
            norm + "master",
        ):
            if cand and cand in self._available_models:
                return self._available_models[cand]
        return None


# Module-level convenience functions
_registry = MetadataRegistry()

def get_all_doctypes() -> List[str]:
    return _registry.get_all_doctypes()

def get_doctype_entry(doctype: str) -> Optional[DocTypeMetadataEntry]:
    return _registry.get_entry(doctype)

def find_model_for_doctype(doctype: str) -> Optional[Type[Any]]:
    return _registry.find_model(doctype)

def is_registered_doctype(doctype: str) -> bool:
    return _registry.is_registered(doctype)
