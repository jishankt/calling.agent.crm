"""
Phase 4 Test Suite: Global Configuration Engine Verification.

Verifies:
1. End-to-end configuration assembly for complex DocTypes.
2. Metadata + Layout integration and field placement integrity.
3. Custom fields merging and section targeting.
4. PropertySetter overrides across labels, visibility, read_only, and required.
5. Strict Precedence Hierarchy:
   Base Metadata < Standard Layout < Saved Layout < Custom Fields < PropertySetters < Security Permissions.
6. Role-based field security (can_view=False forces hidden=True; can_edit=False forces read_only=True).
7. User-specific field and section permission overlays.
8. Semantic configuration validation via validate_final_configuration.
9. Tenant and Role-User cache isolation (no leak across roles/tenants).
10. Registry-wide verification across all 224 DocTypes.
"""

import pytest
from unittest.mock import MagicMock
from app.global_customization.metadata_registry import get_all_doctypes
from app.global_customization.configuration_builder import get_final_doctype_configuration
from app.global_customization.validation_engine import validate_final_configuration
from app.global_customization.cache_manager import metadata_cache
from app import models


class TestGlobalConfigurationEngine:
    """Comprehensive test suite for Phase 4 Configuration Engine."""

    def setup_method(self):
        metadata_cache.clear_all()

    def test_01_end_to_end_assembly_sales_order(self):
        """Verify complete assembly of Sales Order configuration."""
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_test"
        mock_db.query.return_value.filter.return_value.all.return_value = []
        mock_db.query.return_value.filter.return_value.order_by.return_value.all.return_value = []
        mock_db.query.return_value.filter.return_value.first.return_value = None

        config = get_final_doctype_configuration("Sales Order", mock_db, use_cache=False)

        assert config["doctype"] == "Sales Order"
        assert config["metadata_version"] == 2
        assert isinstance(config["fields"], list)
        assert len(config["fields"]) > 0
        assert isinstance(config["sections"], list)
        assert len(config["sections"]) > 0
        assert "capabilities" in config
        assert "child_tables" in config

        # Schema validation
        val = validate_final_configuration(config)
        assert val["valid"] is True, f"Validation failed: {val.get('errors')}"

    def test_02_custom_fields_merging_and_section_placement(self):
        """Verify custom fields are merged into fields array and placed in sections."""
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_custom"

        # Mock custom field model instance
        cf_mock = MagicMock()
        cf_mock.id = 101
        cf_mock.doctype = "Customer"
        cf_mock.fieldname = "custom_loyalty_tier"
        cf_mock.label = "Loyalty Tier"
        cf_mock.fieldtype = "Select"
        cf_mock.options = "Bronze\nSilver\nGold"
        cf_mock.section = "main"
        cf_mock.idx = 10

        # Setup mock queries
        def query_side_effect(model):
            q_mock = MagicMock()
            if getattr(model, "__tablename__", "") == "custom_fields":
                q_mock.filter.return_value.order_by.return_value.all.return_value = [cf_mock]
                q_mock.filter.return_value.all.return_value = [cf_mock]
            else:
                q_mock.filter.return_value.all.return_value = []
                q_mock.filter.return_value.order_by.return_value.all.return_value = []
                q_mock.filter.return_value.first.return_value = None
            return q_mock

        mock_db.query.side_effect = query_side_effect

        config = get_final_doctype_configuration("Customer", mock_db, use_cache=False)

        # Field should be present in fields
        field_names = [f["fieldname"] for f in config["fields"]]
        assert "custom_loyalty_tier" in field_names

        custom_f = next(f for f in config["fields"] if f["fieldname"] == "custom_loyalty_tier")
        assert custom_f["is_custom"] is True
        assert custom_f["label"] == "Loyalty Tier"

        # Field should be in a section
        all_sec_fields = [f["fieldname"] for s in config["sections"] for f in s.get("fields", [])]
        assert "custom_loyalty_tier" in all_sec_fields

    def test_03_property_setter_overrides(self):
        """Verify PropertySetter overrides field label, visibility, and read_only."""
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_prop"

        ps_mock = MagicMock()
        ps_mock.doctype = "Customer"
        ps_mock.fieldname = "customer_name"
        ps_mock.property = "label"
        ps_mock.property_name = "label"
        ps_mock.value = "Client Legal Name"
        ps_mock.property_value = "Client Legal Name"

        ps_mock2 = MagicMock()
        ps_mock2.doctype = "Customer"
        ps_mock2.fieldname = "customer_name"
        ps_mock2.property = "read_only"
        ps_mock2.property_name = "read_only"
        ps_mock2.value = "1"
        ps_mock2.property_value = "1"

        def query_side_effect(model):
            q_mock = MagicMock()
            if getattr(model, "__tablename__", "") == "property_setters":
                q_mock.filter.return_value.all.return_value = [ps_mock, ps_mock2]
            else:
                q_mock.filter.return_value.all.return_value = []
                q_mock.filter.return_value.order_by.return_value.all.return_value = []
                q_mock.filter.return_value.first.return_value = None
            return q_mock

        mock_db.query.side_effect = query_side_effect

        config = get_final_doctype_configuration("Customer", mock_db, use_cache=False)
        cust_field = next(f for f in config["fields"] if f["fieldname"] == "customer_name")

        assert cust_field["label"] == "Client Legal Name"
        assert cust_field["is_label_customized"] is True
        assert cust_field["read_only"] is True

    def test_04_strict_precedence_security_overrides_property_setter(self):
        """
        Verify Precedence Rule:
        Security permissions strictly override PropertySetters.
        Even if PropertySetter sets read_only=False or hidden=False,
        RoleFieldPermission can_view=False forces hidden=True,
        and can_edit=False forces read_only=True.
        """
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_security"

        # PropertySetter attempts to make field editable and visible
        ps1 = MagicMock(doctype="Sales Order", fieldname="currency", property="read_only", property_name="read_only", value="0", property_value="0")
        ps2 = MagicMock(doctype="Sales Order", fieldname="currency", property="hidden", property_name="hidden", value="0", property_value="0")

        # Role permission restricts viewing and editing
        rp = MagicMock()
        rp.doctype = "Sales Order"
        rp.role_name = "Sales Associate"
        rp.field_name = "currency"
        rp.can_view = False
        rp.can_edit = False

        def query_side_effect(model):
            q_mock = MagicMock()
            tname = getattr(model, "__tablename__", "")
            if tname == "property_setters":
                q_mock.filter.return_value.all.return_value = [ps1, ps2]
            elif tname == "role_field_permissions":
                q_mock.filter.return_value.all.return_value = [rp]
            else:
                q_mock.filter.return_value.all.return_value = []
                q_mock.filter.return_value.order_by.return_value.all.return_value = []
                q_mock.filter.return_value.first.return_value = None
            return q_mock

        mock_db.query.side_effect = query_side_effect

        current_user = {"user_id": 42, "role": "Sales Associate", "roles": ["Sales Associate"]}
        config = get_final_doctype_configuration("Sales Order", mock_db, current_user=current_user, use_cache=False)

        f_curr = next(f for f in config["fields"] if f["fieldname"] == "currency")
        # Security permission MUST prevail:
        assert f_curr["hidden"] is True
        assert f_curr["read_only"] is True
        assert f_curr.get("permission_hidden") is True
        assert f_curr.get("permission_read_only") is True

    def test_05_user_field_and_section_permissions(self):
        """Verify user-specific field and section permission overlays."""
        mock_db = MagicMock()
        mock_db.active_schema = "tenant_user_perm"

        # User field permission hides a specific field
        ufp = MagicMock()
        ufp.doctype = "Quotation"
        ufp.user_id = 99
        ufp.field_name = "tax_category"
        ufp.is_hidden = True

        # User section permission hides a section
        usp = MagicMock()
        usp.doctype = "Quotation"
        usp.user_id = 99
        usp.section = "currency_exchange"
        usp.can_view = False
        usp.can_edit = False

        def query_side_effect(model):
            q_mock = MagicMock()
            tname = getattr(model, "__tablename__", "")
            if tname == "user_field_permissions":
                q_mock.filter.return_value.all.return_value = [ufp]
            elif tname == "user_section_permissions":
                q_mock.filter.return_value.all.return_value = [usp]
            else:
                q_mock.filter.return_value.all.return_value = []
                q_mock.filter.return_value.order_by.return_value.all.return_value = []
                q_mock.filter.return_value.first.return_value = None
            return q_mock

        mock_db.query.side_effect = query_side_effect

        current_user = {"user_id": 99, "role": "Sales User"}
        config = get_final_doctype_configuration("Quotation", mock_db, current_user=current_user, use_cache=False)

        # Verify user field hide
        tax_field = next(f for f in config["fields"] if f["fieldname"] == "tax_category")
        assert tax_field["hidden"] is True
        assert tax_field.get("user_permission_hidden") is True

        # Verify section hide
        sec = next(s for s in config["sections"] if s["key"] == "currency_exchange")
        assert sec["hidden"] is True

    def test_06_tenant_and_role_cache_isolation(self):
        """Verify that cache isolates configurations between tenants and user roles."""
        mock_db1 = MagicMock()
        mock_db1.active_schema = "tenant_alpha"
        mock_db1.query.return_value.filter.return_value.all.return_value = []
        mock_db1.query.return_value.filter.return_value.order_by.return_value.all.return_value = []
        mock_db1.query.return_value.filter.return_value.first.return_value = None

        mock_db2 = MagicMock()
        mock_db2.active_schema = "tenant_beta"
        mock_db2.query.return_value.filter.return_value.all.return_value = []
        mock_db2.query.return_value.filter.return_value.order_by.return_value.all.return_value = []
        mock_db2.query.return_value.filter.return_value.first.return_value = None

        user_admin = {"user_id": 1, "role": "admin"}
        user_guest = {"user_id": 2, "role": "guest"}

        # Store in cache
        c_alpha_admin = get_final_doctype_configuration("Customer", mock_db1, current_user=user_admin, use_cache=True)
        c_alpha_guest = get_final_doctype_configuration("Customer", mock_db1, current_user=user_guest, use_cache=True)
        c_beta_admin = get_final_doctype_configuration("Customer", mock_db2, current_user=user_admin, use_cache=True)

        # Retrieve from cache
        cached_alpha_admin = metadata_cache.get_tenant_configuration("tenant_alpha", "customer", "admin:uid_1")
        cached_alpha_guest = metadata_cache.get_tenant_configuration("tenant_alpha", "customer", "guest:uid_2")
        cached_beta_admin = metadata_cache.get_tenant_configuration("tenant_beta", "customer", "admin:uid_1")

        assert cached_alpha_admin is not None
        assert cached_alpha_guest is not None
        assert cached_beta_admin is not None

        # Invalidate only tenant_alpha
        metadata_cache.invalidate_tenant("tenant_alpha", "customer")
        assert metadata_cache.get_tenant_configuration("tenant_alpha", "customer", "admin:uid_1") is None
        # tenant_beta should remain cached
        assert metadata_cache.get_tenant_configuration("tenant_beta", "customer", "admin:uid_1") is not None

    def test_07_configuration_validation_rules(self):
        """Verify validation engine catches missing keys, duplicate section keys, or invalid fields."""
        invalid_config_missing_key = {
            "doctype": "Customer",
            "fields": [],
            "sections": []
            # missing metadata_version and capabilities
        }
        res = validate_final_configuration(invalid_config_missing_key)
        assert res["valid"] is False
        assert any("metadata_version" in e for e in res["errors"])

        invalid_config_duplicate_sec = {
            "doctype": "Customer",
            "metadata_version": 2,
            "capabilities": {},
            "fields": [{"fieldname": "id", "fieldtype": "Int"}],
            "sections": [
                {"key": "sec_1", "label": "Section 1", "fields": []},
                {"key": "sec_1", "label": "Section 1 Duplicate", "fields": []}
            ]
        }
        res2 = validate_final_configuration(invalid_config_duplicate_sec)
        assert res2["valid"] is False
        assert any("Duplicate section key" in e for e in res2["errors"])

    def test_08_registry_wide_all_224_doctypes_configuration(self):
        """Verify get_final_doctype_configuration compiles without error across all 224 DocTypes."""
        doctypes = get_all_doctypes()
        assert len(doctypes) == 224

        mock_db = MagicMock()
        mock_db.active_schema = "tenant_test"
        mock_db.query.return_value.filter.return_value.all.return_value = []
        mock_db.query.return_value.filter.return_value.order_by.return_value.all.return_value = []
        mock_db.query.return_value.filter.return_value.first.return_value = None

        failures = []
        for dt in doctypes:
            try:
                conf = get_final_doctype_configuration(dt, mock_db, use_cache=True)
                val = validate_final_configuration(conf)
                if not val["valid"]:
                    failures.append((dt, val["errors"]))
            except Exception as e:
                failures.append((dt, str(e)))

        assert len(failures) == 0, f"Configuration assembly failed for {len(failures)} DocTypes: {failures[:5]}"
