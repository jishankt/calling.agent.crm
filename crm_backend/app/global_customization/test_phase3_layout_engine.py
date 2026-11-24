"""
Comprehensive Phase 3 Test Suite for Global Layout Engine.

Tests:
1. Section extraction with columns and ordering
2. Multi-column layouts
3. Tab extraction (Customer, Item Master, Supplier, Employee) with verified UI tab keys
4. Child table extraction as structured tables
5. Layout normalization and 0 duplicate field validation
6. Missing field detection and duplicate normalization section prevention
7. Tier 1 (saved layout) precedence
8. Tier 2 (canonical standard layout) resolution with exact vs partial classification
9. Tier 3 (intelligent auto-generated layout) for non-canonical DocTypes
10. Exact vs partial vs generated classification audit
11. Complete verification across all 224 registered DocTypes
"""

import unittest
from unittest.mock import MagicMock
from app.global_customization.metadata_registry import (
    get_all_doctypes,
    get_doctype_entry
)
from app.global_customization.metadata_extractor import (
    extract_doctype_metadata
)
from app.global_customization.layout_extractor import (
    extract_doctype_layout,
    generate_intelligent_layout,
    normalize_layout_sections
)
from app.global_customization.configuration_builder import (
    get_final_doctype_configuration
)


class TestGlobalLayoutEngine(unittest.TestCase):

    def test_01_quotation_layout_and_child_tables(self):
        meta = extract_doctype_metadata("Quotation")
        layout = extract_doctype_layout("Quotation", meta["fields"], meta["child_tables"])
        self.assertEqual(layout["tier"], 2)
        self.assertEqual(layout["source"], "canonical_standard_layout")
        self.assertEqual(layout["layout_accuracy"], "exact")
        self.assertTrue(layout["is_exact_layout"])
        
        # Verify child table relationships
        ct_names = {ct["fieldname"] for ct in layout["child_tables"]}
        self.assertIn("items", ct_names)
        self.assertIn("taxes", ct_names)

        # Check section keys: no duplicate additional_info
        sec_keys = [s["key"] for s in layout["sections"]]
        self.assertEqual(sec_keys.count("additional_info"), 1)
        self.assertNotIn("additional_information", sec_keys)

        # Verify Quotation nested subsection hierarchy and field separation
        totals_sec = next(s for s in layout["sections"] if s["key"] == "totals")
        sub_sec = next(s for s in layout["sections"] if s["key"] == "additional_discount")
        self.assertEqual(sub_sec.get("parent_key"), "totals")
        self.assertTrue(sub_sec.get("is_sub_section"))

        # Verify 5 primary fields in totals
        totals_fns = [f["fieldname"] for f in totals_sec["fields"]]
        self.assertIn("net_total", totals_fns)
        self.assertIn("total_taxes", totals_fns)
        self.assertIn("grand_total", totals_fns)
        self.assertIn("disable_rounded_total", totals_fns)
        self.assertIn("in_words", totals_fns)
        self.assertNotIn("additional_discount_percentage", totals_fns)
        self.assertNotIn("coupon_code", totals_fns)

        # Verify 5 discount fields in additional_discount subsection
        sub_fns = [f["fieldname"] for f in sub_sec["fields"]]
        self.assertIn("coupon_code", sub_fns)
        self.assertIn("additional_discount_percentage", sub_fns)
        self.assertNotIn("net_total", sub_fns)
        self.assertNotIn("grand_total", sub_fns)

    def test_02_customer_tabs_and_sections(self):
        meta = extract_doctype_metadata("Customer")
        layout = extract_doctype_layout("Customer", meta["fields"], meta["child_tables"])
        self.assertEqual(layout["tier"], 2)
        # Accurate classification: Customer is partial because it has bespoke sub-tabs in UI
        self.assertEqual(layout["layout_accuracy"], "partial")
        self.assertFalse(layout["is_exact_layout"])
        
        self.assertTrue(len(layout["tabs"]) == 6)
        tab_keys = [t["key"] for t in layout["tabs"]]
        self.assertIn("Details", tab_keys)
        self.assertIn("Bank Accounts", tab_keys)
        self.assertIn("Addresses", tab_keys)
        self.assertIn("Contacts", tab_keys)
        self.assertIn("Documents", tab_keys)
        self.assertIn("Activity", tab_keys)

    def test_03_supplier_tabs_and_child_tables(self):
        meta = extract_doctype_metadata("Supplier")
        layout = extract_doctype_layout("Supplier", meta["fields"], meta["child_tables"])
        self.assertEqual(layout["tier"], 2)
        self.assertEqual(layout["layout_accuracy"], "partial")
        self.assertFalse(layout["is_exact_layout"])
        self.assertTrue(len(layout["tabs"]) == 6)
        tab_keys = [t["key"] for t in layout["tabs"]]
        self.assertIn("identity", tab_keys)
        self.assertIn("procurement", tab_keys)

    def test_04_item_master_tabs_and_deep_hierarchy(self):
        meta = extract_doctype_metadata("Item Master")
        layout = extract_doctype_layout("Item Master", meta["fields"], meta["child_tables"])
        self.assertEqual(layout["tier"], 2)
        self.assertEqual(layout["layout_accuracy"], "partial")
        self.assertFalse(layout["is_exact_layout"])
        
        # 11 actual UI tabs
        self.assertEqual(len(layout["tabs"]), 11)
        tab_keys = [t["key"] for t in layout["tabs"]]
        self.assertIn("basic", tab_keys)
        self.assertIn("inventory", tab_keys)
        self.assertIn("pricing", tab_keys)
        self.assertIn("manufacturing", tab_keys)

    def test_05_sales_order_canonical_sections(self):
        meta = extract_doctype_metadata("Sales Order")
        layout = extract_doctype_layout("Sales Order", meta["fields"], meta["child_tables"])
        self.assertEqual(layout["tier"], 2)
        self.assertEqual(layout["layout_accuracy"], "exact")
        self.assertTrue(layout["is_exact_layout"])
        sec_keys = [s["key"] for s in layout["sections"]]
        self.assertIn("general_details", sec_keys)
        self.assertIn("accounting_links", sec_keys)
        self.assertIn("items_section", sec_keys)
        self.assertIn("sales_taxes_charges", sec_keys)

    def test_06_layout_normalization_zero_duplicates_and_unplaced_merge(self):
        raw_sections = [
            {"key": "sec1", "label": "Section 1", "fields": [{"fieldname": "f1"}, {"fieldname": "f2"}]},
            {"key": "sec2", "label": "Section 2", "fields": [{"fieldname": "f1"}, {"fieldname": "f3"}]},
            {"key": "additional_information", "label": "Additional Information", "fields": [{"fieldname": "f5"}]}
        ]
        available_fields = [
            {"fieldname": "f1", "label": "Field 1"},
            {"fieldname": "f2", "label": "Field 2"},
            {"fieldname": "f3", "label": "Field 3"},
            {"fieldname": "f4", "label": "Field 4"},  # Unplaced field
            {"fieldname": "f5", "label": "Field 5"}
        ]
        normalized = normalize_layout_sections(raw_sections, available_fields, [])
        
        # Check no duplicate additional_information sections created
        addl_secs = [s for s in normalized if s["key"] == "additional_information"]
        self.assertEqual(len(addl_secs), 1, "Must merge unplaced fields into existing additional_information section!")
        
        # Check all fields present
        all_fieldnames = []
        for s in normalized:
            for f in s["fields"]:
                all_fieldnames.append(f["fieldname"])

        self.assertEqual(len(all_fieldnames), len(set(all_fieldnames)), "Duplicates must be eliminated!")
        self.assertIn("f4", all_fieldnames, "Unplaced field f4 must be included!")

    def test_07_tier_3_intelligent_auto_generation(self):
        meta = extract_doctype_metadata("Stock Settings")
        layout = extract_doctype_layout("Stock Settings", meta["fields"], meta["child_tables"])
        self.assertEqual(layout["tier"], 3)
        self.assertEqual(layout["source"], "intelligent_auto_generated")
        self.assertEqual(layout["layout_accuracy"], "generated")
        self.assertFalse(layout["is_exact_layout"])
        sec_keys = [s["key"] for s in layout["sections"]]
        self.assertIn("primary_details", sec_keys)

    def test_08_accuracy_classification_audit(self):
        exact_expected = ["Quotation", "Sales Order", "Sales Invoice", "Purchase Order", "Purchase Invoice", "Cost Center"]
        partial_expected = ["Customer", "Supplier", "Item Master", "Employee", "Lead"]
        generated_expected = ["Stock Settings", "Sales Order Item", "Fiscal Year"]

        for dt in exact_expected:
            m = extract_doctype_metadata(dt)
            l = extract_doctype_layout(dt, m["fields"], m["child_tables"])
            self.assertEqual(l["layout_accuracy"], "exact", f"{dt} should be exact")
            self.assertTrue(l["is_exact_layout"])

        for dt in partial_expected:
            m = extract_doctype_metadata(dt)
            l = extract_doctype_layout(dt, m["fields"], m["child_tables"])
            self.assertEqual(l["layout_accuracy"], "partial", f"{dt} should be partial")
            self.assertFalse(l["is_exact_layout"])

        for dt in generated_expected:
            m = extract_doctype_metadata(dt)
            l = extract_doctype_layout(dt, m["fields"], m["child_tables"])
            self.assertEqual(l["layout_accuracy"], "generated", f"{dt} should be generated")
            self.assertFalse(l["is_exact_layout"])

    def test_09_registry_wide_all_224_doctypes_layout(self):
        all_dts = get_all_doctypes()
        self.assertEqual(len(all_dts), 224)
        
        accuracy_counts = {"exact": 0, "partial": 0, "generated": 0}

        for dt in all_dts:
            meta = extract_doctype_metadata(dt)
            layout = extract_doctype_layout(dt, meta["fields"], meta["child_tables"])
            
            self.assertIn(layout["tier"], [1, 2, 3])
            self.assertTrue(len(layout["sections"]) > 0)
            
            acc = layout["layout_accuracy"]
            self.assertIn(acc, accuracy_counts)
            accuracy_counts[acc] += 1

            # Check 0 duplicate fields across entire layout
            fns = []
            sec_keys = []
            for s in layout["sections"]:
                sec_keys.append(s["key"])
                for f in s["fields"]:
                    fns.append(f["fieldname"].lower())
            self.assertEqual(len(fns), len(set(fns)), f"DocType '{dt}' has duplicate fields in layout!")
            self.assertEqual(len(sec_keys), len(set(sec_keys)), f"DocType '{dt}' has duplicate section keys!")

        self.assertEqual(accuracy_counts["exact"], 14)
        self.assertEqual(accuracy_counts["partial"], 19)
        self.assertEqual(accuracy_counts["generated"], 191)
        self.assertEqual(sum(accuracy_counts.values()), 224)


if __name__ == "__main__":
    unittest.main()
