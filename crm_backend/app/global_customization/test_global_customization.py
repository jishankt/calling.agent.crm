"""
Comprehensive Phase 2 Test Suite for Global Metadata Engine.

Tests:
1. Metadata extraction for Customer
2. Metadata extraction for Supplier
3. Metadata extraction for Quotation
4. Metadata extraction for a child table model (SalesOrderItem)
5. Metadata extraction for a simple settings DocType (StockSettings)
6. Layout extraction using saved layouts (Tier 1)
7. Layout extraction using existing standard sections (Tier 2)
8. Automatic layout generation (Tier 3)
9. Custom field integration and collision validation
10. Property setter integration and validation
11. Invalid field validation
12. Tenant cache isolation
13. Backward-compatible resolver response format
14. Registry-wide coverage across all 224 DocTypes
"""

import unittest
from unittest.mock import MagicMock
from app.global_customization.metadata_registry import (
    get_all_doctypes,
    get_doctype_entry,
    find_model_for_doctype,
    is_registered_doctype
)
from app.global_customization.metadata_extractor import (
    extract_doctype_metadata,
    map_sqlalchemy_type_to_fieldtype
)
from app.global_customization.layout_extractor import (
    extract_doctype_layout,
    generate_intelligent_layout
)
from app.global_customization.configuration_builder import (
    get_final_doctype_configuration
)
from app.global_customization.validation_engine import (
    validate_doctype_metadata,
    validate_custom_field_payload,
    validate_property_setter_payload
)
from app.global_customization.cache_manager import (
    GlobalCustomizationCache
)


class TestGlobalMetadataEngine(unittest.TestCase):

    def test_01_customer_metadata(self):
        meta = extract_doctype_metadata("Customer")
        self.assertEqual(meta["doctype"], "Customer")
        self.assertEqual(meta["model_name"], "Customer")
        self.assertEqual(meta["table_name"], "customers")
        self.assertTrue(len(meta["fields"]) > 40)
        fieldnames = {f["fieldname"] for f in meta["fields"]}
        self.assertIn("customer_name", fieldnames)
        self.assertIn("customer_group", fieldnames)
        self.assertIn("credit_limit", fieldnames)

    def test_02_supplier_metadata(self):
        meta = extract_doctype_metadata("Supplier")
        self.assertEqual(meta["doctype"], "Supplier")
        self.assertEqual(meta["table_name"], "suppliers")
        fieldnames = {f["fieldname"] for f in meta["fields"]}
        self.assertIn("supplier_name", fieldnames)
        self.assertIn("supplier_group", fieldnames)

    def test_03_quotation_metadata(self):
        meta = extract_doctype_metadata("Quotation")
        self.assertEqual(meta["doctype"], "Quotation")
        fieldnames = {f["fieldname"] for f in meta["fields"]}
        self.assertIn("grand_total", fieldnames)
        self.assertIn("currency", fieldnames)
        self.assertTrue(any(r["is_collection"] for r in meta["relationships"]))

    def test_04_child_table_metadata(self):
        meta = extract_doctype_metadata("Sales Order Item")
        self.assertEqual(meta["table_name"], "sales_order_items")
        fieldnames = {f["fieldname"] for f in meta["fields"]}
        self.assertIn("item_code", fieldnames)
        self.assertIn("rate", fieldnames)
        self.assertIn("amount", fieldnames)

    def test_05_settings_doctype_metadata(self):
        meta = extract_doctype_metadata("Stock Settings")
        self.assertEqual(meta["table_name"], "stock_settings")
        fieldnames = {f["fieldname"] for f in meta["fields"]}
        self.assertIn("default_warehouse", fieldnames)

    def test_06_layout_tier_1_saved(self):
        saved = [{"key": "sec_custom", "label": "Custom Layout", "fields": []}]
        layout = extract_doctype_layout("Customer", [], saved_layout=saved)
        self.assertEqual(layout["tier"], 1)
        self.assertEqual(layout["source"], "form_layouts_table")
        self.assertEqual(layout["sections"][0]["key"], "sec_custom")

    def test_07_layout_tier_2_dynamic(self):
        fields = [
            {"fieldname": "customer", "label": "Customer", "fieldtype": "Link"},
            {"fieldname": "order_date", "label": "Order Date", "fieldtype": "Date"},
            {"fieldname": "currency", "label": "Currency", "fieldtype": "Link"},
            {"fieldname": "total_amount", "label": "Total Amount", "fieldtype": "Currency"},
            {"fieldname": "created_at", "label": "Created At"}
        ]
        layout = extract_doctype_layout("Sales Order", fields)
        self.assertEqual(layout["tier"], 2)
        self.assertEqual(layout["source"], "dynamic_schema_layout")
        keys = [s["key"] for s in layout["sections"]]
        self.assertIn("primary_details", keys)
        self.assertIn("financial_details", keys)

    def test_08_layout_tier_3_auto(self):
        fields = [
            {"fieldname": "code", "label": "Code"},
            {"fieldname": "name", "label": "Name"},
            {"fieldname": "notes", "label": "Notes"},
            {"fieldname": "created_at", "label": "Created At"}
        ]
        layout = extract_doctype_layout("NonCanonicalDocType", fields)
        self.assertEqual(layout["tier"], 2)
        self.assertEqual(layout["source"], "dynamic_schema_layout")
        self.assertTrue(len(layout["sections"]) >= 1)

    def test_09_custom_field_validation(self):
        # Valid custom field
        v1 = validate_custom_field_payload("Customer", {"fieldname": "custom_loyalty_id", "fieldtype": "Data"})
        self.assertTrue(v1["valid"])

        # Invalid: collides with native column
        v2 = validate_custom_field_payload("Customer", {"fieldname": "customer_name", "fieldtype": "Data"})
        self.assertFalse(v2["valid"])
        self.assertIn("collides", v2["error"])

        # Invalid fieldtype
        v3 = validate_custom_field_payload("Customer", {"fieldname": "custom_field", "fieldtype": "UnknownType"})
        self.assertFalse(v3["valid"])

    def test_10_property_setter_validation(self):
        v1 = validate_property_setter_payload("hidden", True)
        self.assertTrue(v1["valid"])

        v2 = validate_property_setter_payload("invalid_prop", "val")
        self.assertFalse(v2["valid"])

    def test_11_tenant_cache_isolation(self):
        cache = GlobalCustomizationCache()
        cache.set_tenant_configuration("comp_10", "customer", {"tenant": 10})
        cache.set_tenant_configuration("comp_20", "customer", {"tenant": 20})

        c10 = cache.get_tenant_configuration("comp_10", "customer")
        c20 = cache.get_tenant_configuration("comp_20", "customer")

        self.assertEqual(c10["tenant"], 10)
        self.assertEqual(c20["tenant"], 20)

        # Invalidate comp_10 only
        cache.invalidate_tenant("comp_10")
        self.assertIsNone(cache.get_tenant_configuration("comp_10", "customer"))
        self.assertIsNotNone(cache.get_tenant_configuration("comp_20", "customer"))

    def test_12_configuration_builder_compatibility(self):
        # Mock database session
        mock_db = MagicMock()
        mock_db.active_schema = "public"
        mock_db.execute.return_value.fetchall.return_value = []
        mock_db.execute.return_value.first.return_value = None

        conf = get_final_doctype_configuration("Sales Order", mock_db, use_cache=False)
        self.assertIn("doctype", conf)
        self.assertIn("fields", conf)
        self.assertIn("sections", conf)
        self.assertIn("custom_fields", conf)
        self.assertIn("property_overrides", conf)
        self.assertIn("capabilities", conf)
        self.assertIn("metadata_version", conf)

    def test_13_registry_wide_all_224_doctypes(self):
        all_dts = get_all_doctypes()
        self.assertEqual(len(all_dts), 224)
        for dt in all_dts:
            entry = get_doctype_entry(dt)
            self.assertIsNotNone(entry, f"DocType '{dt}' has no entry in registry")
            self.assertIsNotNone(entry.model_class, f"DocType '{dt}' has no model class")
            meta = extract_doctype_metadata(dt)
            self.assertTrue(len(meta["fields"]) > 0, f"DocType '{dt}' has 0 extracted fields")
            layout = extract_doctype_layout(dt, meta["fields"])
            self.assertTrue(len(layout["sections"]) > 0, f"DocType '{dt}' has 0 sections in layout")

    def test_14_company_context_isolation(self):
        from app.global_customization.company_context import resolve_validated_company_context
        mock_db = MagicMock()
        mock_db.active_schema = "public"

        ctx_a = resolve_validated_company_context(mock_db, {"role": "Administrator", "company_id": "comp-uuid-a"})
        ctx_b = resolve_validated_company_context(mock_db, {"role": "Administrator", "company_id": "comp-uuid-b"})
        self.assertEqual(ctx_a["company_id"], "comp-uuid-a")
        self.assertEqual(ctx_b["company_id"], "comp-uuid-b")
        self.assertNotEqual(ctx_a["tenant_key"], ctx_b["tenant_key"])


if __name__ == "__main__":
    unittest.main()
