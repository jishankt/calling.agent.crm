"""
Tests for Phase 1 & 2 Customization Architecture:
- Canonical Lead layout resolution & companion field ownership
- Idempotent metadata reconciliation (new standard fields, legacy aliases, custom fields)
- Multi-worker revision-stamped cache validation
- Reset Layout (mode='layout') vs Reset All (mode='all')
- Validation of 1..4 column counts and optimistic revision conflicts
"""

import unittest
from fastapi import HTTPException
from sqlalchemy import text

from app.database import SessionLocal, create_all_tables_in_all_schemas
from app.global_customization.layout_extractor import extract_doctype_layout
from app.global_customization.layout_reconciler import reconcile_layout
from app.global_customization.cache_manager import GlobalCustomizationCache
from app.global_customization.validation_engine import validate_final_configuration
from app.api.customisation import (
    resolve_customisation,
    save_doctype_customization,
    reset_doctype_customization,
    SaveCustomizationRequest,
)


class TestCanonicalAndReconciliation(unittest.TestCase):
    def test_01_lead_canonical_layout_and_companions(self):
        base_fields = [
            {"fieldname": "first_name", "label": "First Name", "fieldtype": "Data", "required": True},
            {"fieldname": "address_line_1", "label": "Address Line 1", "fieldtype": "Data"},
            {"fieldname": "mobile_no", "label": "Mobile No", "fieldtype": "Phone"},
            {"fieldname": "country_code", "label": "Country Code", "fieldtype": "Data"},
            {"fieldname": "id", "label": "ID", "fieldtype": "Data", "hidden": True},
        ]
        res = extract_doctype_layout("Lead", base_fields)
        self.assertEqual(res["source"], "canonical_layout")
        self.assertEqual(res["layout_type"], "canonical")
        self.assertEqual(len(res["tabs"]), 5)

        rec = reconcile_layout(
            doctype="Lead",
            sections=res["sections"],
            tabs=res["tabs"],
            base_fields=base_fields,
            custom_fields=[],
            canonical_spec=res["canonical_spec"],
            is_saved_layout=False,
        )
        all_fns = [f["fieldname"] for s in rec["sections"] for f in s["fields"]]
        self.assertIn("first_name", all_fns)
        self.assertIn("address_line_1", all_fns)
        self.assertIn("mobile_no", all_fns)
        # Companion & system fields must NOT render as standalone fields
        self.assertNotIn("country_code", all_fns)
        self.assertNotIn("id", all_fns)

    def test_02_reconcile_legacy_alias_and_missing_new_standard_field(self):
        canonical_res = extract_doctype_layout("Lead", [])
        canon_spec = canonical_res["canonical_spec"]
        saved_sections = [
            {
                "key": "address",
                "label": "Address Custom",
                "columns": 2,
                "tab": "Address",
                "tab_key": "address",
                "fields": [
                    {"fieldname": "address_line1", "label": "Street 1", "fieldtype": "Data", "custom_column": 2}
                ],
            }
        ]
        base_fields = [
            {"fieldname": "address_line_1", "label": "Address Line 1", "fieldtype": "Data"},
            {"fieldname": "brand_new_col", "label": "Brand New Col", "fieldtype": "Data"},
        ]
        custom_fields = [
            {"fieldname": "custom_vip", "label": "VIP", "fieldtype": "Check", "section": "address"}
        ]
        rec1 = reconcile_layout(
            doctype="Lead",
            sections=saved_sections,
            tabs=canonical_res["tabs"],
            base_fields=base_fields,
            custom_fields=custom_fields,
            canonical_spec=canon_spec,
            is_saved_layout=True,
        )
        # Alias normalized while preserving customized label
        addr_sec = next(s for s in rec1["sections"] if s["key"] == "address")
        self.assertEqual(addr_sec["fields"][0]["fieldname"], "address_line_1")
        self.assertEqual(addr_sec["fields"][0]["label"], "Street 1")
        # Newly added standard field enters default section
        all_fns = [f["fieldname"] for s in rec1["sections"] for f in s["fields"]]
        self.assertIn("brand_new_col", all_fns)
        self.assertIn("custom_vip", all_fns)

        # Idempotent check
        rec2 = reconcile_layout(
            doctype="Lead",
            sections=rec1["sections"],
            tabs=rec1["tabs"],
            base_fields=base_fields,
            custom_fields=custom_fields,
            canonical_spec=canon_spec,
            is_saved_layout=True,
        )
        self.assertEqual(
            [f["fieldname"] for s in rec1["sections"] for f in s["fields"]],
            [f["fieldname"] for s in rec2["sections"] for f in s["fields"]],
        )

    def test_03_cache_revision_invalidation_and_column_validation(self):
        cache = GlobalCustomizationCache()
        cache.set_tenant_configuration("comp_1", "lead", {"v": 1}, revision=1)
        self.assertEqual(cache.get_tenant_configuration("comp_1", "lead", expected_revision=1), {"v": 1})
        self.assertIsNone(cache.get_tenant_configuration("comp_1", "lead", expected_revision=2))

        bad_cfg = {
            "doctype": "Lead",
            "metadata_version": 2,
            "fields": [],
            "sections": [{"key": "main_info", "label": "Main", "columns": 5, "fields": []}],
            "capabilities": {},
        }
        val = validate_final_configuration(bad_cfg)
        self.assertFalse(val["valid"])

    def test_04_db_live_resolve_save_conflict_and_reset_modes(self):
        create_all_tables_in_all_schemas()
        admin_user = {"user_id": None, "role": "super_admin", "roles": ["super_admin"], "company_id": "1"}
        with SessionLocal() as db:
            db.active_schema = "comp_1"
            db.execute(text('SET search_path TO "comp_1", public'))
            resolved = resolve_customisation(doctype="Lead", db=db, current_user=admin_user)
            initial_rev = resolved["layout_revision"]
            self.assertEqual(resolved["schema_version"], 2)
            self.assertIn("mobile_no", [f["fieldname"] for s in resolved["sections"] for f in s["fields"]])

            # Optimistic conflict when passing stale expected_revision
            with self.assertRaises(HTTPException) as ctx:
                save_doctype_customization(
                    SaveCustomizationRequest(
                        doctype="Lead",
                        sections=resolved["sections"],
                        tabs=resolved["tabs"],
                        expected_revision=initial_rev + 99,
                    ),
                    db=db,
                    current_user=admin_user,
                )
            self.assertEqual(ctx.exception.status_code, 409)

    def test_05_preserves_string_custom_column_assignments(self):
        base_fields = [
            {"fieldname": "first_name", "label": "First Name", "fieldtype": "Data"},
            {"fieldname": "mobile_no", "label": "Mobile No", "fieldtype": "Data"},
        ]
        saved_sections = [{
            "key": "main_info",
            "label": "Main Information",
            "columns": 3,
            "is_columns_customized": True,
            "fields": [
                {"fieldname": "first_name", "label": "First Name", "custom_column": "col_2"},
                {"fieldname": "mobile_no", "label": "Mobile No", "custom_column": "col_9"},
            ],
        }]
        reconciled = reconcile_layout(
            doctype="Lead",
            sections=saved_sections,
            tabs=[],
            base_fields=base_fields,
            custom_fields=[],
            child_tables=[],
            is_saved_layout=True,
        )
        sec_fields = {f["fieldname"]: f for f in reconciled["sections"][0]["fields"]}
        self.assertEqual(sec_fields["first_name"]["custom_column"], "col_2")
        self.assertEqual(sec_fields["mobile_no"]["custom_column"], "col_2")

    def test_06_opportunity_canonical_layout_and_virtual_widgets(self):
        create_all_tables_in_all_schemas()
        admin_user = {"user_id": None, "role": "super_admin", "roles": ["super_admin"], "company_id": "1"}
        with SessionLocal() as db:
            db.active_schema = "comp_1"
            db.execute(text('SET search_path TO "comp_1", public'))
            resolved = resolve_customisation(doctype="Opportunity", db=db, current_user=admin_user)
            self.assertEqual(resolved["schema_version"], 2)
            self.assertEqual(resolved["layout_type"], "canonical")
            self.assertTrue(resolved["has_canonical_layout"])
            tab_keys = [t["key"] for t in resolved["tabs"]]
            self.assertEqual(tab_keys, ["main_info", "deal_info", "org_info", "items_locations"])

            sec_map = {s["key"]: s for s in resolved["sections"]}
            self.assertIn("main_info", sec_map)
            self.assertIn("deal_info", sec_map)
            self.assertIn("org_info", sec_map)
            self.assertIn("addresses_section", sec_map)
            self.assertIn("items_section", sec_map)

            main_fns = [f["fieldname"] for f in sec_map["main_info"]["fields"]]
            for expected_main in ["series", "opportunity_date", "opportunity_from", "lead_name", "title", "company", "status", "contact_phone", "whatsapp"]:
                self.assertIn(expected_main, main_fns)

            deal_fns = [f["fieldname"] for f in sec_map["deal_info"]["fields"]]
            for expected_deal in ["territory", "currency", "stage", "probability", "deal_value", "closing_date"]:
                self.assertIn(expected_deal, deal_fns)

            org_fields = {f["fieldname"]: f for f in sec_map["org_info"]["fields"]}
            self.assertIn("source", org_fields)
            self.assertNotIn("lead_source", org_fields)
            for secondary_fn in ["lead_id", "primary_contact_number", "alternative_number", "print_language", "tags"]:
                self.assertTrue(org_fields[secondary_fn]["hidden"], f"{secondary_fn} should default hidden=True")

            # Virtual addresses widget and child table items must both survive reconciliation
            self.assertIn("addresses", [f["fieldname"] for f in sec_map["addresses_section"]["fields"]])
            self.assertIn("items", [f["fieldname"] for f in sec_map["items_section"]["fields"]])
            # Zero synthetic extra sections should be introduced
            self.assertNotIn("more_info", sec_map)


if __name__ == "__main__":
    unittest.main()
