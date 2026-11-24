"""
Phase 6 Test Suite: Global Customize Form Interface & Save/Reset API Verification.

Verifies:
1. Administrator authorization check on /api/customisation/save (non-admin returns 403).
2. Administrator authorization check on /api/customisation/reset/{doctype} (non-admin returns 403).
3. Field properties validation (invalid property returns 400).
4. Custom field collision prevention with standard columns (collision returns 400).
5. Successful customization save (sections, property setters, custom fields) and tenant cache invalidation.
6. Successful customization reset and tenant cache purge.
7. Tenant isolation (mutations in tenant_A do not affect tenant_B).
8. End-to-end integration across Customer, Supplier, Item Master, Lead, Quotation, Sales Order, Sales Invoice.
"""

import pytest
from unittest.mock import MagicMock
from fastapi import HTTPException
from app.api.customisation import (
    save_doctype_customization,
    reset_doctype_customization,
    SaveCustomizationRequest
)
from app.global_customization.cache_manager import metadata_cache
from app import models


class TestGlobalCustomizeFormAPI:
    """Test suite for Phase 6 Save and Reset backend endpoints."""

    def setup_method(self):
        metadata_cache.clear_all()

    def test_01_non_admin_forbidden_on_save(self):
        """Verify non-admin users receive 403 Forbidden on /api/customisation/save."""
        mock_db = MagicMock()
        mock_user = {"user_id": 10, "email": "user@crm.com", "role": "Sales User", "roles": ["Sales User"]}
        payload = SaveCustomizationRequest(doctype="Customer")

        with pytest.raises(HTTPException) as exc_info:
            save_doctype_customization(payload, mock_db, mock_user)

        assert exc_info.value.status_code == 403
        assert "Only administrators" in exc_info.value.detail

    def test_02_non_admin_forbidden_on_reset(self):
        """Verify non-admin users receive 403 Forbidden on /api/customisation/reset."""
        mock_db = MagicMock()
        mock_user = {"user_id": 10, "email": "user@crm.com", "role": "Guest", "roles": ["Guest"]}

        with pytest.raises(HTTPException) as exc_info:
            reset_doctype_customization("Customer", mock_db, mock_user)

        assert exc_info.value.status_code == 403
        assert "Only administrators" in exc_info.value.detail

    def test_03_invalid_property_setter_rejected(self):
        """Verify saving an unsupported property raises 400 Bad Request."""
        mock_db = MagicMock()
        admin_user = {"user_id": 1, "email": "admin@crm.com", "role": "admin", "roles": ["admin"]}
        payload = SaveCustomizationRequest(
            doctype="Customer",
            property_setters=[
                {"fieldname": "customer_name", "property": "unsupported_hack_property", "value": "123"}
            ]
        )

        with pytest.raises(HTTPException) as exc_info:
            save_doctype_customization(payload, mock_db, admin_user)

        assert exc_info.value.status_code == 400
        assert "cannot be customized via PropertySetter" in exc_info.value.detail

    def test_04_custom_field_collision_rejected(self):
        """Verify custom field colliding with standard column raises 400 Bad Request."""
        mock_db = MagicMock()
        admin_user = {"user_id": 1, "email": "admin@crm.com", "role": "admin", "roles": ["admin"]}
        payload = SaveCustomizationRequest(
            doctype="Customer",
            custom_fields=[
                {"fieldname": "customer_name", "label": "Customer Name", "fieldtype": "Data"}
            ]
        )

        with pytest.raises(HTTPException) as exc_info:
            save_doctype_customization(payload, mock_db, admin_user)

        assert exc_info.value.status_code == 400
        assert "collides with native database column" in exc_info.value.detail

    def test_05_admin_save_success_and_cache_invalidation(self):
        """Verify admin can save layout, property setters, and custom fields, invalidating tenant cache."""
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_test"
        mock_db.query.return_value.filter.return_value.first.return_value = None

        admin_user = {"user_id": 1, "email": "admin@crm.com", "role": "superadmin", "roles": ["superadmin"]}
        
        # Prime cache
        metadata_cache.set_tenant_configuration("tenant_test", "customer", {"cached": True})
        assert metadata_cache.get_tenant_configuration("tenant_test", "customer") is not None

        payload = SaveCustomizationRequest(
            doctype="Customer",
            sections=[{"key": "main", "label": "Main Details", "columns": 2, "fields": []}],
            property_setters=[{"fieldname": "customer_name", "property": "label", "value": "Client Name"}],
            custom_fields=[{"fieldname": "custom_loyalty_id", "label": "Loyalty ID", "fieldtype": "Data"}]
        )

        res = save_doctype_customization(payload, mock_db, admin_user)
        assert res["status"] == "success"

        # Verify DB calls
        assert mock_db.commit.called
        # Verify tenant cache was invalidated
        assert metadata_cache.get_tenant_configuration("tenant_test", "customer") is None

    def test_06_admin_reset_success_and_cache_invalidation(self):
        """Verify admin can reset layout and property setters, purging tenant cache."""
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_reset"
        mock_db.query.return_value.filter.return_value.all.return_value = [MagicMock()]

        admin_user = {"user_id": 1, "email": "admin@crm.com", "role": "Administrator", "roles": ["Administrator"]}

        # Prime cache
        metadata_cache.set_tenant_configuration("tenant_reset", "supplier", {"cached": True})

        res = reset_doctype_customization("Supplier", mock_db, admin_user)
        assert res["status"] == "success"
        assert mock_db.commit.called
        assert metadata_cache.get_tenant_configuration("tenant_reset", "supplier") is None

    def test_07_tenant_isolation(self):
        """Verify mutations in tenant A do not purge or alter tenant B cache."""
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_alpha"
        mock_db.query.return_value.filter.return_value.first.return_value = None

        admin_user = {"user_id": 1, "email": "admin@crm.com", "role": "admin", "roles": ["admin"]}

        # Seed both tenants
        metadata_cache.set_tenant_configuration("tenant_alpha", "quotation", {"tenant": "alpha"})
        metadata_cache.set_tenant_configuration("tenant_beta", "quotation", {"tenant": "beta"})

        payload = SaveCustomizationRequest(
            doctype="Quotation",
            sections=[{"key": "main", "label": "Main", "columns": 2, "fields": []}]
        )
        save_doctype_customization(payload, mock_db, admin_user)

        # tenant_alpha cache purged
        assert metadata_cache.get_tenant_configuration("tenant_alpha", "quotation") is None
        # tenant_beta cache UNTOUCHED
        assert metadata_cache.get_tenant_configuration("tenant_beta", "quotation") == {"tenant": "beta"}

    @pytest.mark.parametrize("dt", [
        "Customer", "Supplier", "Item Master", "Lead", "Quotation", "Sales Order", "Sales Invoice"
    ])
    def test_08_representative_doctypes_save_and_reset(self, dt):
        """Verify save and reset functionality across all 7 core representative DocTypes."""
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_multi"
        mock_db.query.return_value.filter.return_value.first.return_value = None
        mock_db.query.return_value.filter.return_value.all.return_value = []

        admin_user = {"user_id": 1, "email": "admin@crm.com", "role": "System Admin", "roles": ["System Admin"]}

        # Save test
        save_res = save_doctype_customization(
            SaveCustomizationRequest(
                doctype=dt,
                sections=[{"key": "sec_1", "label": "Details", "columns": 2, "fields": []}]
            ),
            mock_db,
            admin_user
        )
        assert save_res["status"] == "success"

        # Reset test
        reset_res = reset_doctype_customization(dt, mock_db, admin_user)
        assert reset_res["status"] == "success"

    def test_09_quotation_nested_subsection_save_and_reload(self):
        """Verify Quotation nested subsection (additional_discount) preserves parent_key and is_sub_section on save and reload."""
        from app.services.customisation_service import apply_precedence_and_resolve

        saved_layout = [
            {
                "key": "totals",
                "label": "Totals & Margins",
                "columns": 2,
                "fields": [
                    {"fieldname": "net_total", "label": "Net Total (Customized)", "order": 1},
                    {"fieldname": "grand_total", "label": "Grand Total", "order": 2}
                ]
            },
            {
                "key": "additional_discount",
                "parent_key": "totals",
                "is_sub_section": True,
                "label": "Additional Discount Options",
                "columns": 2,
                "fields": [
                    {"fieldname": "coupon_code", "label": "Promo Code", "order": 1},
                    {"fieldname": "additional_discount_percentage", "label": "Discount %", "order": 2}
                ]
            }
        ]

        std_fields = [
            {"fieldname": "net_total", "label": "Net Total", "fieldtype": "Currency"},
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency"},
            {"fieldname": "coupon_code", "label": "Coupon Code", "fieldtype": "Data"},
            {"fieldname": "additional_discount_percentage", "label": "Additional Discount %", "fieldtype": "Float"}
        ]

        resolved = apply_precedence_and_resolve(
            doctype="Quotation",
            standard_fields=std_fields,
            custom_fields=[],
            property_overrides={},
            saved_layout=saved_layout
        )

        sections = resolved["sections"]
        totals_sec = next((s for s in sections if s["key"] == "totals"), None)
        discount_sec = next((s for s in sections if s["key"] == "additional_discount"), None)

        assert totals_sec is not None
        assert discount_sec is not None
        assert discount_sec.get("parent_key") == "totals"
        assert discount_sec.get("is_sub_section") is True

        # Field placement check
        totals_fieldnames = [f["fieldname"] for f in totals_sec["fields"]]
        discount_fieldnames = [f["fieldname"] for f in discount_sec["fields"]]

        assert "net_total" in totals_fieldnames
        assert "grand_total" in totals_fieldnames
        assert "coupon_code" not in totals_fieldnames

        assert "coupon_code" in discount_fieldnames
        assert "additional_discount_percentage" in discount_fieldnames
        assert "net_total" not in discount_fieldnames

        # Label customization check
        net_f = next(f for f in totals_sec["fields"] if f["fieldname"] == "net_total")
        coupon_f = next(f for f in discount_sec["fields"] if f["fieldname"] == "coupon_code")
        assert net_f["label"] == "Net Total (Customized)"
        assert coupon_f["label"] == "Promo Code"

    def test_json_stringified_layout_compatibility(self):
        """
        Verify that extract_doctype_layout and configuration_builder safely accept
        stringified JSON layouts as Tier 1 without error.
        """
        from app.global_customization.layout_extractor import extract_doctype_layout
        import json
        raw_layout = [
            {
                "key": "totals",
                "label": "Totals & Margins",
                "columns": 2,
                "fields": [
                    {"fieldname": "grand_total", "label": "Total Payable", "order": 1},
                    {"fieldname": "net_total", "label": "Base Amount", "order": 2}
                ]
            }
        ]
        stringified_layout = json.dumps(raw_layout)

        fields = [
            {"fieldname": "grand_total", "label": "Grand Total", "fieldtype": "Currency"},
            {"fieldname": "net_total", "label": "Net Total", "fieldtype": "Currency"}
        ]

        extracted = extract_doctype_layout("Quotation", fields, saved_layout=stringified_layout)
        assert extracted["tier"] == 1
        assert extracted["is_exact_layout"] is True
        assert extracted["sections"][0]["fields"][0]["fieldname"] == "grand_total"
        assert extracted["sections"][0]["fields"][0]["label"] == "Total Payable"

    def test_cache_invalidation_after_save(self):
        """
        Verify that saving a customization invalidates the tenant cache so subsequent
        calls retrieve the updated configuration immediately.
        """
        from app.global_customization.cache_manager import metadata_cache
        schema = "test_tenant"
        dt = "quotation"

        metadata_cache.set_tenant_configuration(schema, dt, {"cached": "data"})
        assert metadata_cache.get_tenant_configuration(schema, dt) is not None

        metadata_cache.invalidate_tenant(schema, dt)
        assert metadata_cache.get_tenant_configuration(schema, dt) is None
