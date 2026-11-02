// This utility implements the Frappe-style "Merge Engine"
// It merges core DocType schemas with user-defined Custom Fields, Property Setters, and Layouts

export const mergeMetadata = (coreLayout, customFields = [], propertySetters = []) => {
    // Deep clone the core layout to avoid mutating the original
    const layout = JSON.parse(JSON.stringify(coreLayout || []));

    // Helper function to find a field and its parent section
    const findField = (fieldname) => {
        const targetClean = String(fieldname || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        for (const section of layout) {
            if (section.fields) {
                const index = section.fields.findIndex(f => {
                    const fClean = String(f.fieldname || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                    return fClean === targetClean;
                });
                if (index !== -1) {
                    return { section, field: section.fields[index], index };
                }
            }
        }
        return null;
    };

    // 1. Apply Property Setters
    if (propertySetters && propertySetters.length > 0) {
        propertySetters.forEach(setter => {
            const match = findField(setter.fieldname);
            if (match) {
                const { section, field, index } = match;

                if (setter.property === 'hidden') {
                    field.hidden = (setter.value === '1' || setter.value === 'true' || setter.value === true);
                } else if (setter.property === 'label') {
                    field.label = setter.value;
                } else if (setter.property === 'read_only') {
                    field.read_only = (setter.value === '1' || setter.value === 'true' || setter.value === true);
                } else if (setter.property === 'mandatory' || setter.property === 'required') {
                    field.required = (setter.value === '1' || setter.value === 'true' || setter.value === true);
                } else if (setter.property === 'custom_column') {
                    field.custom_column = setter.value;
                } else if (setter.property === 'insert_after') {
                    // Move the field
                    const targetMatch = findField(setter.value);
                    if (targetMatch) {
                        section.fields.splice(index, 1);
                        const newTargetMatch = findField(setter.value);
                        if (newTargetMatch) {
                            newTargetMatch.section.fields.splice(newTargetMatch.index + 1, 0, field);
                        } else {
                            section.fields.push(field);
                        }
                    }
                }
            }
        });
    }

    // 2. Inject Custom Fields
    if (customFields && customFields.length > 0) {
        customFields.forEach(cf => {
            const newField = {
                fieldname: cf.fieldname,
                label: cf.label,
                fieldtype: cf.fieldtype || cf.type || "Data",
                options: cf.options,
                required: Boolean(cf.required),
                read_only: Boolean(cf.read_only),
                hidden: Boolean(cf.hidden),
                custom_column: cf.custom_column || null,
                is_custom: true
            };

            const exists = findField(cf.fieldname);
            if (exists) {
                exists.field.label = cf.label || exists.field.label;
                exists.field.fieldtype = cf.fieldtype || exists.field.fieldtype;
                exists.field.options = cf.options || exists.field.options;
                if (cf.custom_column) exists.field.custom_column = cf.custom_column;
                exists.field.is_custom = true;
                return;
            }

            if (cf.insert_after) {
                const targetMatch = findField(cf.insert_after);
                if (targetMatch) {
                    targetMatch.section.fields.splice(targetMatch.index + 1, 0, newField);
                    return;
                }
            }

            // Fallback: assign to specified section
            const secRaw = String(cf.section || "").trim();
            const secNorm = secRaw.toLowerCase().replace(/[^a-z0-9]/g, "");
            let section = null;

            if (secNorm) {
                section = layout.find(s => {
                    const sLabelNorm = String(s.label || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                    const sKeyNorm = String(s.key || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                    return s.label === cf.section || s.key === cf.section || sLabelNorm === secNorm || sKeyNorm === secNorm;
                });
            }

            if (section) {
                if (!section.fields) section.fields = [];
                section.fields.push(newField);
            } else if (secNorm) {
                const newCustomSec = {
                    key: cf.section_key || (secNorm.startsWith("custom_") ? secNorm : `custom_${secNorm}`),
                    label: secRaw || "Custom Section",
                    is_custom: true,
                    columns: 2,
                    fields: [newField]
                };
                layout.push(newCustomSec);
            } else {
                if (layout.length > 0 && layout[0].fields) {
                    layout[0].fields.push(newField);
                }
            }
        });
    }

    return layout;
};

/**
 * Universal layout resolver for Detail and Edit pages:
 * If the record has its own creation snapshot (_form_layout), it renders that exact snapshot!
 * If it is an existing record without a snapshot, it preserves the standard default format.
 */
export const resolveDocumentLayout = (doc, fallbackLayout = []) => {
    const snapshot = doc?.custom_fields?._form_layout || doc?.layout;
    if (Array.isArray(snapshot) && snapshot.length > 0) {
        return {
            hasSnapshot: true,
            layout: snapshot,
            steps: snapshot.filter(s => !s.hidden).map((s, idx) => ({
                id: s.key,
                num: String(idx + 1).padStart(2, "0"),
                label: s.label || s.title || `Section ${idx + 1}`,
                columns: s.columns || 2,
                fields: s.fields || []
            }))
        };
    }

    return {
        hasSnapshot: false,
        layout: fallbackLayout,
        steps: (fallbackLayout || []).filter(s => !s.hidden).map((s, idx) => ({
            id: s.key,
            num: String(idx + 1).padStart(2, "0"),
            label: s.label || s.title || `Section ${idx + 1}`,
            columns: s.columns || 2,
            fields: s.fields || []
        }))
    };
};