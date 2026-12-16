"""
Canonical Default Layout for Brand DocType.
Matches the standard Stock -> Brand layout with Brand Name, Description,
and the Brand Defaults child table.
"""

BRAND_CANONICAL_LAYOUT = {
    "doctype": "Brand",
    "schema_version": 1,
    "layout_version": 1,
    "layout_type": "canonical",
    "default_target_section": "main",
    "field_aliases": {
        "brand": "brand_name",
    },
    "companion_fields": {},
    "widgets": {},
    "tabs": [],
    "sections": [
        {
            "key": "main",
            "label": "Brand Details",
            "order": 1,
            "section_order": 1,
            "columns": 1,
            "fields": [
                {"fieldname": "brand_name", "label": "Brand Name", "fieldtype": "Data", "reqd": 1, "order": 1},
                {"fieldname": "description", "label": "Description", "fieldtype": "Text", "reqd": 0, "order": 2},
            ],
        },
        {
            "key": "defaults",
            "label": "Defaults",
            "order": 2,
            "section_order": 2,
            "columns": 1,
            "fields": [
                {
                    "fieldname": "brand_defaults",
                    "label": "Brand Defaults",
                    "fieldtype": "Table",
                    "options": "Brand Default",
                    "order": 1,
                }
            ],
        },
    ],
}
