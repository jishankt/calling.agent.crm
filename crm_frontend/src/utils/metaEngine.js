// This utility implements the Frappe-style "Merge Engine"
// It merges the core INITIAL_LAYOUT with user-defined Custom Fields and Property Setters

export const mergeMetadata = (coreLayout, customFields, propertySetters) => {
    // Deep clone the core layout to avoid mutating the original
    const layout = JSON.parse(JSON.stringify(coreLayout));

    // Helper function to find a field and its parent section
    const findField = (fieldname) => {
        for (const section of layout) {
            if (section.fields) {
                const index = section.fields.findIndex(f => f.fieldname === fieldname);
                if (index !== -1) {
                    return { section, field: section.fields[index], index };
                }
            }
        }
        return null;
    };

    // 1. Apply Property Setters
    // We apply these first to ensure base fields have the right properties/positions
    if (propertySetters && propertySetters.length > 0) {
        propertySetters.forEach(setter => {
            const match = findField(setter.fieldname);
            if (match) {
                const { section, field, index } = match;

                if (setter.property === 'hidden') {
                    field.hidden = (setter.value === '1' || setter.value === 'true');
                } else if (setter.property === 'label') {
                    field.label = setter.value;
                } else if (setter.property === 'insert_after') {
                    // Move the field
                    const targetMatch = findField(setter.value);
                    if (targetMatch) {
                        // Remove from current position
                        section.fields.splice(index, 1);
                        // Re-find target (because indices might have shifted if it was in the same section)
                        const newTargetMatch = findField(setter.value);
                        if (newTargetMatch) {
                            newTargetMatch.section.fields.splice(newTargetMatch.index + 1, 0, field);
                        } else {
                            // Fallback to original section end
                            section.fields.push(field);
                        }
                    }
                }
                // Can add more properties like 'mandatory', 'read_only' here
            }
        });
    }

    // 2. Inject Custom Fields
    if (customFields && customFields.length > 0) {
        customFields.forEach(cf => {
            const newField = {
                fieldname: cf.fieldname,
                label: cf.label,
                type: cf.fieldtype,
                options: cf.options,
                isCustom: true
            };

            // Check if field already exists anywhere in the layout (in camelCase, snake_case, or exact)
            const exists = findField(cf.fieldname) || findField(cf.fieldname.replace(/_([a-z0-9])/gi, (_, l) => l.toUpperCase())) || findField(cf.fieldname.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase());
            if (exists) {
                // If it already exists in the layout, just update properties, do NOT duplicate
                exists.field.label = cf.label || exists.field.label;
                exists.field.fieldtype = cf.fieldtype || exists.field.fieldtype;
                exists.field.options = cf.options || exists.field.options;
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

            // Fallback: If insert_after is not found or not specified, put it in the specified section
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
                // Keep the field attached to its designated custom section rather than dumping it into section 0
                const newCustomSec = {
                    key: cf.section_key || (secNorm.startsWith("custom_") ? secNorm : `custom_${secNorm}`),
                    label: secRaw || "Custom Section",
                    is_custom: true,
                    fields: [newField]
                };
                layout.push(newCustomSec);
            } else {
                // Fallback to the first section only if no section was specified at all
                if (layout.length > 0 && layout[0].fields) {
                    layout[0].fields.push(newField);
                }
            }
        });
    }

    return layout;
};