"""Canonical Layout Definition for Item."""

ITEM_CANONICAL_LAYOUT = {
    "doctype": "Item",
    "schema_version": 2,
    "layout_version": 1,
    "layout_type": "canonical",
    "default_target_section": "basic",
    "field_aliases": {},
    "companion_fields": {},
    "widgets": {},
    "tabs": [
        {
            "key": "basic",
            "label": "Basic Info",
            "description": "Core item identity & UOM",
            "section_keys": ["basic"]
        },
        {
            "key": "inventory",
            "label": "Inventory",
            "description": "Stock, warehouse & reorder",
            "section_keys": ["inventory"]
        },
        {
            "key": "purchasing",
            "label": "Purchasing",
            "description": "Purchase & supplier settings",
            "section_keys": ["purchasing"]
        },
        {
            "key": "sales",
            "label": "Sales",
            "description": "Sales & customer settings",
            "section_keys": ["sales"]
        },
        {
            "key": "pricing",
            "label": "Pricing",
            "description": "Rates & currency",
            "section_keys": ["pricing"]
        },
        {
            "key": "tax",
            "label": "Tax",
            "description": "Tax templates & HSN/SAC",
            "section_keys": ["tax"]
        },
        {
            "key": "manufacturing",
            "label": "Manufacturing",
            "description": "Manufacturing, dimensions & tables",
            "section_keys": ["manufacturing"]
        },
        {
            "key": "quality",
            "label": "Quality",
            "description": "Quality inspection settings",
            "section_keys": ["quality"]
        },
        {
            "key": "accounting",
            "label": "Accounting",
            "description": "Default accounts & cost centers",
            "section_keys": ["accounting"]
        }
    ],
    "sections": [
        {
            "key": "basic",
            "label": "Basic Information",
            "description": "Core item identity & UOM",
            "tab": "Basic Info",
            "tab_key": "basic",
            "columns": 2,
            "order": 1,
            "section_order": 1,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "item_code",
                    "label": "Item Code",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "item_name",
                    "label": "Item Name",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "item_group_id",
                    "label": "Item Group Id",
                    "fieldtype": "Link",
                    "required": True,
                    "options": "item_groups"
                },
                {
                    "fieldname": "stock_uom_id",
                    "label": "Stock Uom Id",
                    "fieldtype": "Link",
                    "required": True,
                    "options": "uom_master"
                },
                {
                    "fieldname": "description",
                    "label": "Description",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "is_stock_item",
                    "label": "Is Stock Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_sales_item",
                    "label": "Is Sales Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_purchase_item",
                    "label": "Is Purchase Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_service_item",
                    "label": "Is Service Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "disabled",
                    "label": "Disabled",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "maintain_stock",
                    "label": "Maintain Stock",
                    "fieldtype": "Check"
                }
            ]
        },
        {
            "key": "inventory",
            "label": "Inventory",
            "description": "Stock, warehouse & reorder",
            "tab": "Inventory",
            "tab_key": "inventory",
            "columns": 2,
            "order": 2,
            "section_order": 2,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "valuation_method",
                    "label": "Valuation Method",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "opening_stock",
                    "label": "Opening Stock",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "valuation_rate",
                    "label": "Valuation Rate",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "standard_rate",
                    "label": "Standard Rate",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "default_warehouse",
                    "label": "Default Warehouse",
                    "fieldtype": "Link",
                    "options": "warehouses"
                },
                {
                    "fieldname": "default_purchase_warehouse",
                    "label": "Default Purchase Warehouse",
                    "fieldtype": "Link",
                    "options": "warehouses"
                },
                {
                    "fieldname": "default_sales_warehouse",
                    "label": "Default Sales Warehouse",
                    "fieldtype": "Link",
                    "options": "warehouses"
                },
                {
                    "fieldname": "reorder_level",
                    "label": "Reorder Level",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "reorder_qty",
                    "label": "Reorder Qty",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "safety_stock",
                    "label": "Safety Stock",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "has_batch_no",
                    "label": "Has Batch No",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "has_serial_no",
                    "label": "Has Serial No",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "has_expiry_date",
                    "label": "Has Expiry Date",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "shelf_life_in_days",
                    "label": "Shelf Life In Days",
                    "fieldtype": "Int"
                }
            ]
        },
        {
            "key": "pricing",
            "label": "Pricing",
            "description": "Rates, currency & tax",
            "tab": "Pricing",
            "tab_key": "pricing",
            "columns": 2,
            "order": 3,
            "section_order": 3,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "selling_price",
                    "label": "Selling Price",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "purchase_price",
                    "label": "Purchase Price",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "wholesale_price",
                    "label": "Wholesale Price",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "retail_price",
                    "label": "Retail Price",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "min_selling_price",
                    "label": "Min Selling Price",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "max_discount",
                    "label": "Max Discount",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "currency",
                    "label": "Currency",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tax_category_id",
                    "label": "Tax Category Id",
                    "fieldtype": "Link",
                    "options": "tax_categories"
                },
                {
                    "fieldname": "tax_code",
                    "label": "Tax Code",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "gst_rate",
                    "label": "Gst Rate",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "is_zero_rated",
                    "label": "Is Zero Rated",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_exempt",
                    "label": "Is Exempt",
                    "fieldtype": "Check"
                }
            ]
        },
        {
            "key": "manufacturing",
            "label": "Manufacturing",
            "description": "Manufacturing, dimensions & tables",
            "tab": "Manufacturing",
            "tab_key": "manufacturing",
            "columns": 2,
            "order": 4,
            "section_order": 4,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "alternate_name",
                    "label": "Alternate Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "image",
                    "label": "Image",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "brand",
                    "label": "Brand",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "model_number",
                    "label": "Model Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "barcode",
                    "label": "Barcode",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "barcode_type",
                    "label": "Barcode Type",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "hsn_sac_code",
                    "label": "Hsn Sac Code",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "sku",
                    "label": "Sku",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "tags",
                    "label": "Tags",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "qr_code",
                    "label": "Qr Code",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "status",
                    "label": "Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "has_variants",
                    "label": "Has Variants",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "variant_of",
                    "label": "Variant Of",
                    "fieldtype": "Link",
                    "options": "item_master"
                },
                {
                    "fieldname": "is_fixed_asset",
                    "label": "Is Fixed Asset",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_asset_item",
                    "label": "Is Asset Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_manufactured_item",
                    "label": "Is Manufactured Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_subcontracted_item",
                    "label": "Is Subcontracted Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "purchase_uom_id",
                    "label": "Purchase Uom Id",
                    "fieldtype": "Link",
                    "options": "uom_master"
                },
                {
                    "fieldname": "sales_uom_id",
                    "label": "Sales Uom Id",
                    "fieldtype": "Link",
                    "options": "uom_master"
                },
                {
                    "fieldname": "manufacturing_uom_id",
                    "label": "Manufacturing Uom Id",
                    "fieldtype": "Link",
                    "options": "uom_master"
                },
                {
                    "fieldname": "production_uom_id",
                    "label": "Production Uom Id",
                    "fieldtype": "Link",
                    "options": "uom_master"
                },
                {
                    "fieldname": "weight_uom_id",
                    "label": "Weight Uom Id",
                    "fieldtype": "Link",
                    "options": "uom_master"
                },
                {
                    "fieldname": "allow_fractional_qty",
                    "label": "Allow Fractional Qty",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "decimal_precision",
                    "label": "Decimal Precision",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "warranty_tracking",
                    "label": "Warranty Tracking",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "warranty_period",
                    "label": "Warranty Period",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "warranty_days",
                    "label": "Warranty Days",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "allow_negative_stock",
                    "label": "Allow Negative Stock",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "lead_time_days",
                    "label": "Lead Time Days",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "transit_warehouse",
                    "label": "Transit Warehouse",
                    "fieldtype": "Link",
                    "options": "warehouses"
                },
                {
                    "fieldname": "preferred_supplier",
                    "label": "Preferred Supplier",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "min_order_qty",
                    "label": "Min Order Qty",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "max_order_qty",
                    "label": "Max Order Qty",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "purchase_lead_time",
                    "label": "Purchase Lead Time",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "last_purchase_rate",
                    "label": "Last Purchase Rate",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "allow_purchase",
                    "label": "Allow Purchase",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "is_customer_provided_item",
                    "label": "Is Customer Provided Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "delivered_by_supplier",
                    "label": "Delivered By Supplier",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "country_of_origin",
                    "label": "Country Of Origin",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "grant_commission",
                    "label": "Grant Commission",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "allow_sales",
                    "label": "Allow Sales",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "distributor_price",
                    "label": "Distributor Price",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "cgst",
                    "label": "Cgst",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "sgst",
                    "label": "Sgst",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "igst",
                    "label": "Igst",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "allow_alternative_item",
                    "label": "Allow Alternative Item",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "default_material_request_type",
                    "label": "Default Material Request Type",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "default_bom",
                    "label": "Default Bom",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "routing",
                    "label": "Routing",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "scrap_percentage",
                    "label": "Scrap Percentage",
                    "fieldtype": "Percent"
                },
                {
                    "fieldname": "yield_percentage",
                    "label": "Yield Percentage",
                    "fieldtype": "Percent"
                },
                {
                    "fieldname": "make_to_stock",
                    "label": "Make To Stock",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "make_to_order",
                    "label": "Make To Order",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "include_item_in_manufacturing",
                    "label": "Include Item In Manufacturing",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "supply_raw_materials_for_purchase",
                    "label": "Supply Raw Materials For Purchase",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "quality_inspection_required",
                    "label": "Quality Inspection Required",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "incoming_inspection",
                    "label": "Incoming Inspection",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "outgoing_inspection",
                    "label": "Outgoing Inspection",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "weight_per_unit",
                    "label": "Weight Per Unit",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "length",
                    "label": "Length",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "width",
                    "label": "Width",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "height",
                    "label": "Height",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "volume",
                    "label": "Volume",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "net_weight",
                    "label": "Net Weight",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "gross_weight",
                    "label": "Gross Weight",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "pack_size",
                    "label": "Pack Size",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "units_per_box",
                    "label": "Units Per Box",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "units_per_carton",
                    "label": "Units Per Carton",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "pallet_quantity",
                    "label": "Pallet Quantity",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "income_account",
                    "label": "Income Account",
                    "fieldtype": "Link",
                    "options": "accounts"
                },
                {
                    "fieldname": "expense_account",
                    "label": "Expense Account",
                    "fieldtype": "Link",
                    "options": "accounts"
                },
                {
                    "fieldname": "inventory_account",
                    "label": "Inventory Account",
                    "fieldtype": "Link",
                    "options": "accounts"
                },
                {
                    "fieldname": "cost_center",
                    "label": "Cost Center",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "standard_cost",
                    "label": "Standard Cost",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "enable_deferred_expense",
                    "label": "Enable Deferred Expense",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "enable_deferred_revenue",
                    "label": "Enable Deferred Revenue",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "variant_based_on",
                    "label": "Variant Based On",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "manufacturer",
                    "label": "Manufacturer",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "end_of_life",
                    "label": "End Of Life",
                    "fieldtype": "Datetime"
                },
                {
                    "fieldname": "barcodes",
                    "label": "Barcodes",
                    "fieldtype": "Table",
                    "options": "ItemBarcode"
                },
                {
                    "fieldname": "uom_conversions",
                    "label": "Uom Conversions",
                    "fieldtype": "Table",
                    "options": "ItemUOMConversion"
                },
                {
                    "fieldname": "auto_reorder_rules",
                    "label": "Auto Reorder Rules",
                    "fieldtype": "Table",
                    "options": "ItemAutoReorder"
                },
                {
                    "fieldname": "supplier_items",
                    "label": "Supplier Items",
                    "fieldtype": "Table",
                    "options": "ItemSupplierItem"
                },
                {
                    "fieldname": "customer_items",
                    "label": "Customer Items",
                    "fieldtype": "Table",
                    "options": "ItemCustomerItem"
                },
                {
                    "fieldname": "price_list_items",
                    "label": "Price List Items",
                    "fieldtype": "Table",
                    "options": "ItemPriceListItem"
                },
                {
                    "fieldname": "tax_mappings",
                    "label": "Tax Mappings",
                    "fieldtype": "Table",
                    "options": "ItemTaxMapping"
                },
                {
                    "fieldname": "company_defaults",
                    "label": "Company Defaults",
                    "fieldtype": "Table",
                    "options": "ItemCompanyDefault"
                },
                {
                    "fieldname": "variant_attribute_rows",
                    "label": "Variant Attribute Rows",
                    "fieldtype": "Table",
                    "options": "ItemVariantAttribute"
                },
                {
                    "fieldname": "variants",
                    "label": "Variants",
                    "fieldtype": "Table",
                    "options": "ItemMaster"
                },
                {
                    "fieldname": "item_attributes",
                    "label": "Item Attributes",
                    "fieldtype": "Table",
                    "options": "ItemAttributeMapping"
                }
            ]
        },
        {
            "key": "purchasing",
            "label": "Purchasing",
            "description": "Purchase & supplier settings",
            "tab": "Purchasing",
            "tab_key": "purchasing",
            "columns": 2,
            "order": 5,
            "section_order": 5,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {"fieldname": "allow_purchase", "label": "Allow Purchase", "fieldtype": "Check"},
                {"fieldname": "purchase_uom_id", "label": "Default Purchase UOM", "fieldtype": "Link", "options": "UOM"},
                {"fieldname": "default_purchase_warehouse", "label": "Default Purchase Warehouse", "fieldtype": "Link", "options": "Warehouse"},
                {"fieldname": "preferred_supplier", "label": "Preferred Supplier", "fieldtype": "Link", "options": "Supplier"},
                {"fieldname": "purchase_lead_time", "label": "Purchase Lead Time (Days)", "fieldtype": "Int"},
                {"fieldname": "last_purchase_rate", "label": "Last Purchase Rate", "fieldtype": "Currency"},
                {"fieldname": "delivered_by_supplier", "label": "Delivered by Supplier (Drop Ship)", "fieldtype": "Check"}
            ]
        },
        {
            "key": "sales",
            "label": "Sales",
            "description": "Sales & customer settings",
            "tab": "Sales",
            "tab_key": "sales",
            "columns": 2,
            "order": 6,
            "section_order": 6,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {"fieldname": "allow_sales", "label": "Allow Sales", "fieldtype": "Check"},
                {"fieldname": "sales_uom_id", "label": "Default Sales UOM", "fieldtype": "Link", "options": "UOM"},
                {"fieldname": "default_sales_warehouse", "label": "Default Sales Warehouse", "fieldtype": "Link", "options": "Warehouse"},
                {"fieldname": "disabled_for_sales", "label": "Disabled for Sales", "fieldtype": "Check"}
            ]
        },
        {
            "key": "tax",
            "label": "Tax",
            "description": "Tax templates & HSN/SAC",
            "tab": "Tax",
            "tab_key": "tax",
            "columns": 2,
            "order": 7,
            "section_order": 7,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {"fieldname": "tax_category", "label": "Tax Category", "fieldtype": "Link", "options": "TaxCategory"},
                {"fieldname": "tax_mappings", "label": "Item Tax Templates", "fieldtype": "Table", "options": "ItemTaxMapping"}
            ]
        },
        {
            "key": "quality",
            "label": "Quality",
            "description": "Quality inspection settings",
            "tab": "Quality",
            "tab_key": "quality",
            "columns": 2,
            "order": 8,
            "section_order": 8,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {"fieldname": "quality_inspection_required", "label": "Quality Inspection Required", "fieldtype": "Check"},
                {"fieldname": "incoming_inspection", "label": "Incoming Inspection", "fieldtype": "Check"},
                {"fieldname": "outgoing_inspection", "label": "Outgoing Inspection", "fieldtype": "Check"}
            ]
        },
        {
            "key": "accounting",
            "label": "Accounting",
            "description": "Default accounts & cost centers",
            "tab": "Accounting",
            "tab_key": "accounting",
            "columns": 2,
            "order": 9,
            "section_order": 9,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {"fieldname": "income_account", "label": "Default Income Account", "fieldtype": "Link", "options": "Account"},
                {"fieldname": "expense_account", "label": "Default Expense Account", "fieldtype": "Link", "options": "Account"},
                {"fieldname": "inventory_account", "label": "Default Inventory Account", "fieldtype": "Link", "options": "Account"},
                {"fieldname": "cost_center", "label": "Default Cost Center", "fieldtype": "Link", "options": "CostCenter"}
            ]
        }
    ]
}
