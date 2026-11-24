// This utility implements the Frappe-style "Merge Engine"
// It merges core DocType schemas with user-defined Custom Fields, Property Setters, and Layouts

/**
 * Universal helper to check if a section matches a target identifier (key or label),
 * including canonical CRM section synonyms across DocTypes.
 */
export const isMatchingSection = (sec, targetName) => {
    if (!sec || !targetName) return false;
    const tRaw = String(targetName).trim();
    const tNorm = tRaw.toLowerCase().replace(/[^a-z0-9]/g, "");
    const sKeyNorm = String(sec.key || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const sLabelNorm = String(sec.label || "").toLowerCase().replace(/[^a-z0-9]/g, "");

    if (!tNorm) return false;
    if (sKeyNorm === tNorm || sLabelNorm === tNorm) return true;

    // Pure Address and pure Contact are two strictly separate sections and must never cross-match.
    // Also prevent combined "Address & Contacts" from matching a standalone "Contact" / "Contact Information" section.
    const isTargetPureAddr = tNorm === "address" || (tNorm.startsWith("address") && !tNorm.includes("contact"));
    const isTargetPureContact = tNorm === "contact" || (tNorm.startsWith("contact") && !tNorm.includes("address"));
    const isSecPureAddr = (sKeyNorm === "address" || sLabelNorm === "address") && !sKeyNorm.includes("contact") && !sLabelNorm.includes("contact");
    const isSecPureContact = (sKeyNorm === "contact" || sLabelNorm === "contact" || sKeyNorm.startsWith("contact")) && !sKeyNorm.includes("address") && !sLabelNorm.includes("address");
    const isSecCombinedAddrContact = (sKeyNorm.includes("address") && sKeyNorm.includes("contact")) || (sLabelNorm.includes("address") && sLabelNorm.includes("contact"));
    const isTargetCombinedAddrContact = tNorm.includes("address") && tNorm.includes("contact");
    if ((isTargetPureAddr && (isSecPureContact || isSecCombinedAddrContact)) || 
        (isTargetPureContact && (isSecPureAddr || isSecCombinedAddrContact)) || 
        (isTargetCombinedAddrContact && (isSecPureAddr || isSecPureContact))) {
        return false;
    }

    // Tax Settings and Sales Taxes Charges are two strictly separate sections and must never cross-match
    const isTargetTaxSettings = tNorm === "taxsettings" || (tNorm.includes("tax") && tNorm.includes("setting"));
    const isTargetTaxCharges = tNorm === "salestaxescharges" || tNorm === "salestaxes" || (tNorm.includes("tax") && (tNorm.includes("charge") || tNorm.includes("table")));
    const isSecTaxSettings = sKeyNorm === "taxsettings" || (sKeyNorm.includes("tax") && sKeyNorm.includes("setting")) || (sLabelNorm.includes("tax") && sLabelNorm.includes("setting"));
    const isSecTaxCharges = sKeyNorm === "salestaxescharges" || (sKeyNorm.includes("tax") && sKeyNorm.includes("charge")) || (sLabelNorm.includes("tax") && sLabelNorm.includes("charge"));
    if ((isTargetTaxSettings && isSecTaxCharges) || (isTargetTaxCharges && isSecTaxSettings)) {
        return false;
    }

    // Totals & Margins and Additional Discount Options are separate sections and must not cross-match
    const isTargetDiscount = tNorm.includes("discount");
    const isSecDiscount = sKeyNorm.includes("discount") || sLabelNorm.includes("discount");
    const isTargetTotals = (tNorm.includes("total") || tNorm.includes("margin")) && !isTargetDiscount;
    const isSecTotals = (sKeyNorm.includes("total") || sLabelNorm.includes("total") || sLabelNorm.includes("margin")) && !isSecDiscount;
    if ((isTargetTotals && isSecDiscount) || (isTargetDiscount && isSecTotals)) {
        return false;
    }

    // Direct substring check for specific compound names (e.g., "address_info" <-> "address")
    if (sKeyNorm.includes(tNorm) || tNorm.includes(sKeyNorm) || sLabelNorm.includes(tNorm) || tNorm.includes(sLabelNorm)) {
        if (tNorm.length >= 4 && (sKeyNorm.length >= 4 || sLabelNorm.length >= 4)) {
            const nonOverlap = ["tax", "taxes", "terms", "price", "stock", "items", "totals", "deal", "financials", "org", "source"];
            if (!nonOverlap.includes(tNorm) && !nonOverlap.includes(sKeyNorm)) {
                return true;
            }
        }
    }

    // Quotation specific section matches
    if (tNorm.includes("currency") && (sKeyNorm.includes("currency") || sLabelNorm.includes("currency"))) return true;
    if ((tNorm.includes("item") || tNorm.includes("items")) && (sKeyNorm.includes("item") || sLabelNorm.includes("item"))) return true;
    if (tNorm.includes("tax") && (sKeyNorm.includes("tax") || sLabelNorm.includes("tax"))) return true;
    if (tNorm.includes("total") && (sKeyNorm.includes("total") || sLabelNorm.includes("total"))) return true;
    if ((tNorm.includes("paymentschedule") || tNorm.includes("paymentterms")) && (sKeyNorm.includes("paymentschedule") || sKeyNorm.includes("paymentterms") || sLabelNorm.includes("paymentschedule") || sLabelNorm.includes("paymentterms"))) return true;
    if ((tNorm.includes("termscondition") || tNorm.includes("termsdetails") || tNorm === "terms") && (sKeyNorm.includes("termscondition") || sKeyNorm.includes("termsdetails") || sLabelNorm.includes("termscondition") || sKeyNorm === "terms")) return true;
    if ((tNorm.includes("lostreason") || tNorm.includes("competitor")) && (sKeyNorm.includes("lostreason") || sKeyNorm.includes("competitor") || sLabelNorm.includes("lostreason") || sLabelNorm.includes("competitor"))) return true;

    // Common system section alias groupings across all CRM DocTypes
    const mainGroup = [
        "main", "maininfo", "maininformation", "details", "basicinfo", "general", "generalinfo",
        "leaddetails", "leadinfo", "customerdetails", "customerinfo", "opportunitydetails", "oppparty",
        "opportunityparty", "quotationdetails", "salesorderdetails", "salesinvoicedetails"
    ];
    if (mainGroup.includes(tNorm) && (mainGroup.includes(sKeyNorm) || mainGroup.includes(sLabelNorm))) {
        return true;
    }

    const dealGroup = [
        "deal", "dealinfo", "dealfinancials", "dealfinancial", "dealinformation", "financials"
    ];
    if (dealGroup.includes(tNorm) && (dealGroup.includes(sKeyNorm) || dealGroup.includes(sLabelNorm))) {
        return true;
    }

    const orgGroup = [
        "org", "organization", "organizationdetails", "orginfo", "orgsource", "organizationsource", "sec1"
    ];
    if (orgGroup.includes(tNorm) && (orgGroup.includes(sKeyNorm) || orgGroup.includes(sLabelNorm))) {
        return true;
    }

    const addrContactGroup = [
        "addresscontact", "addressandcontact", "sec2"
    ];
    if (addrContactGroup.includes(tNorm) && (addrContactGroup.includes(sKeyNorm) || addrContactGroup.includes(sLabelNorm))) {
        return true;
    }

    const taxLegalGroup = [
        "taxlegal", "taxandlegal", "sec4"
    ];
    if (taxLegalGroup.includes(tNorm) && (taxLegalGroup.includes(sKeyNorm) || taxLegalGroup.includes(sLabelNorm))) {
        return true;
    }

    const financialGroup = [
        "financial", "financialsettings", "sec5"
    ];
    if (financialGroup.includes(tNorm) && (financialGroup.includes(sKeyNorm) || financialGroup.includes(sLabelNorm))) {
        return true;
    }

    const crmSalesGroup = [
        "crmsales", "crmandsales", "sec6"
    ];
    if (crmSalesGroup.includes(tNorm) && (crmSalesGroup.includes(sKeyNorm) || crmSalesGroup.includes(sLabelNorm))) {
        return true;
    }

    const documentsKycGroup = [
        "documentskyc", "documentsandkyc", "documents", "kyc", "sec7"
    ];
    if (documentsKycGroup.includes(tNorm) && (documentsKycGroup.includes(sKeyNorm) || documentsKycGroup.includes(sLabelNorm))) {
        return true;
    }

    const internalControlsGroup = [
        "internalcontrols", "internalcontrol", "sec8"
    ];
    if (internalControlsGroup.includes(tNorm) && (internalControlsGroup.includes(sKeyNorm) || internalControlsGroup.includes(sLabelNorm))) {
        return true;
    }

    const addrGroup = [
        "address", "addresslocation", "shipping", "locationsdetails"
    ];
    if (addrGroup.includes(tNorm) && (addrGroup.includes(sKeyNorm) || addrGroup.includes(sLabelNorm))) {
        return true;
    }

    const itemsLocationsGroup = [
        "locationsitems", "itemslocations", "locationsanditems", "itemsandlocations"
    ];
    if (itemsLocationsGroup.includes(tNorm) && (itemsLocationsGroup.includes(sKeyNorm) || itemsLocationsGroup.includes(sLabelNorm))) {
        return true;
    }

    const contactGroup = [
        "contact", "contactinfo", "contactinformation", "contacts"
    ];
    if (contactGroup.includes(tNorm) && (contactGroup.includes(sKeyNorm) || contactGroup.includes(sLabelNorm))) {
        return true;
    }

    const addlGroup = [
        "additional", "additionalinfo", "additionalinformation"
    ];
    if (addlGroup.includes(tNorm) && (addlGroup.includes(sKeyNorm) || addlGroup.includes(sLabelNorm))) {
        return true;
    }

    // Supplier specific section matches
    const identityGroup = [
        "identity", "identitycontact", "identityandcontact"
    ];
    if (identityGroup.includes(tNorm) && (identityGroup.includes(sKeyNorm) || identityGroup.includes(sLabelNorm))) {
        return true;
    }

    const procurementGroup = [
        "procurement", "procurementrouting", "purchasing"
    ];
    if (procurementGroup.includes(tNorm) && (procurementGroup.includes(sKeyNorm) || procurementGroup.includes(sLabelNorm))) {
        return true;
    }

    const addressComplianceGroup = [
        "addresscompliance", "addressesanddocs", "addressesdocs", "compliance"
    ];
    if (addressComplianceGroup.includes(tNorm) && (addressComplianceGroup.includes(sKeyNorm) || addressComplianceGroup.includes(sLabelNorm))) {
        return true;
    }

    const taxBankingGroup = [
        "taxbanking", "taxandbanking", "banking"
    ];
    if (taxBankingGroup.includes(tNorm) && (taxBankingGroup.includes(sKeyNorm) || taxBankingGroup.includes(sLabelNorm))) {
        return true;
    }

    const settingsGroup = [
        "settings", "operationalsettings"
    ];
    if (settingsGroup.includes(tNorm) && (settingsGroup.includes(sKeyNorm) || settingsGroup.includes(sLabelNorm))) {
        return true;
    }

    const territoryDetailsGroup = [
        "territorydetails", "territorydetail", "primaryinformation", "primaryinfo", "territoryinfo"
    ];
    if (territoryDetailsGroup.includes(tNorm) && (territoryDetailsGroup.includes(sKeyNorm) || territoryDetailsGroup.includes(sLabelNorm))) {
        return true;
    }

    return false;
};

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
                section = layout.find(s => isMatchingSection(s, cf.section));
            }

            if (section) {
                if (!section.fields) section.fields = [];
                section.fields.push(newField);
            } else if (secNorm) {
                // If the section is actually an alias of a standard section, attach to default main section instead of creating a duplicate custom section
                const isSystemAlias = isMatchingSection({ key: "main_info", label: "Main Information" }, cf.section) ||
                    isMatchingSection({ key: "organization", label: "Organization" }, cf.section) ||
                    isMatchingSection({ key: "address_contacts", label: "Address & Location" }, cf.section) ||
                    isMatchingSection({ key: "contact_info", label: "Contact Information" }, cf.section) ||
                    isMatchingSection({ key: "additional_info", label: "Additional Information" }, cf.section);

                if (isSystemAlias && layout.length > 0) {
                    const targetSec = layout.find(s => isMatchingSection(s, cf.section)) || layout[0];
                    if (!targetSec.fields) targetSec.fields = [];
                    targetSec.fields.push(newField);
                } else {
                    const newCustomSec = {
                        key: cf.section_key || (secNorm.startsWith("custom_") ? secNorm : `custom_${secNorm}`),
                        label: secRaw || "Custom Section",
                        is_custom: true,
                        columns: 2,
                        fields: [newField]
                    };
                    layout.push(newCustomSec);
                }
            } else {
                if (layout.length > 0 && layout[0].fields) {
                    layout[0].fields.push(newField);
                }
            }
        });
    }

    // 3. Final deduplication safety: guarantee no duplicate sections by key, normalized label, or canonical synonym
    const seenSecKeys = new Set();
    const seenSecLabels = new Set();
    const deduplicatedLayout = [];

    layout.forEach(s => {
        const sKeyNorm = String(s.key || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const sLabelNorm = String(s.label || "").toLowerCase().replace(/[^a-z0-9]/g, "");

        const existingTarget = deduplicatedLayout.find(existing => 
            isMatchingSection(existing, s.key) || 
            isMatchingSection(existing, s.label) ||
            String(existing.key || "").toLowerCase().replace(/[^a-z0-9]/g, "") === sKeyNorm ||
            (sLabelNorm && String(existing.label || "").toLowerCase().replace(/[^a-z0-9]/g, "") === sLabelNorm)
        );

        if (existingTarget || seenSecKeys.has(sKeyNorm) || (sLabelNorm && seenSecLabels.has(sLabelNorm))) {
            const targetSec = existingTarget || deduplicatedLayout.find(existing => 
                String(existing.key || "").toLowerCase().replace(/[^a-z0-9]/g, "") === sKeyNorm ||
                (sLabelNorm && String(existing.label || "").toLowerCase().replace(/[^a-z0-9]/g, "") === sLabelNorm)
            );
            if (targetSec && Array.isArray(s.fields)) {
                if (!targetSec.fields) targetSec.fields = [];
                const existingFns = new Set(targetSec.fields.map(f => String(f.fieldname || '').toLowerCase()));
                s.fields.forEach(f => {
                    if (f && f.fieldname && !existingFns.has(String(f.fieldname).toLowerCase())) {
                        targetSec.fields.push(f);
                        existingFns.add(String(f.fieldname).toLowerCase());
                    }
                });
            }
            return;
        }

        seenSecKeys.add(sKeyNorm);
        if (sLabelNorm) seenSecLabels.add(sLabelNorm);
        deduplicatedLayout.push(s);
    });

    // Ensure section-level read_only cascades to all contained fields
    deduplicatedLayout.forEach(sec => {
        if (sec && sec.read_only && Array.isArray(sec.fields)) {
            sec.fields.forEach(f => {
                if (f) f.read_only = true;
            });
        }
    });

    return deduplicatedLayout;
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

// Universal Case Converters
export const toCamel = (str = "") =>
    str.replace(/_([a-z0-9])/gi, (_, letter) => letter.toUpperCase());

export const toSnake = (str = "") =>
    str
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/[\s-]+/g, "_")
        .toLowerCase();

// Universal field matcher: checks if fieldname matches in snake_case, camelCase, or raw (including qty <-> quantity synonym)
export const matchesFieldname = (name1 = "", name2 = "") => {
    if (!name1 || !name2) return false;
    if (name1 === name2) return true;
    const s1 = toSnake(name1);
    const s2 = toSnake(name2);
    if (s1 === s2) return true;
    // Handle common synonyms between table schemas and modal fieldnames
    if ((s1 === "qty" && s2 === "quantity") || (s1 === "quantity" && s2 === "qty")) return true;
    if ((s1 === "standard_rate" && s2 === "standard_selling_rate") || (s1 === "standard_selling_rate" && s2 === "standard_rate")) return true;
    if ((s1 === "shelf_life" && s2 === "shelf_life_in_days") || (s1 === "shelf_life_in_days" && s2 === "shelf_life")) return true;
    if ((s1 === "tax_category" && s2 === "tax_category_id") || (s1 === "tax_category_id" && s2 === "tax_category")) return true;
    if ((s1 === "item_group" && s2 === "item_group_id") || (s1 === "item_group_id" && s2 === "item_group")) return true;
    if ((s1 === "stock_uom" && s2 === "stock_uom_id") || (s1 === "stock_uom_id" && s2 === "stock_uom")) return true;
    if ((s1 === "purchase_uom" && s2 === "purchase_uom_id") || (s1 === "purchase_uom_id" && s2 === "purchase_uom")) return true;
    if ((s1 === "sales_uom" && s2 === "sales_uom_id") || (s1 === "sales_uom_id" && s2 === "sales_uom")) return true;
    if ((s1 === "customer_primary_address" && s2 === "primary_address_id") || (s1 === "primary_address_id" && s2 === "customer_primary_address")) return true;
    if ((s1 === "customer_primary_address" && s2 === "primary_address") || (s1 === "primary_address" && s2 === "customer_primary_address")) return true;
    if ((s1 === "primary_address_summary" && s2 === "primary_address_text") || (s1 === "primary_address_text" && s2 === "primary_address_summary")) return true;
    if ((s1 === "customer_primary_contact" && s2 === "primary_contact_id") || (s1 === "primary_contact_id" && s2 === "customer_primary_contact")) return true;
    if ((s1 === "payment_terms" && s2 === "payment_terms_template") || (s1 === "payment_terms_template" && s2 === "payment_terms")) return true;
    if ((s1 === "customer" && s2 === "customer_name") || (s1 === "customer_name" && s2 === "customer")) return true;
    if ((s1 === "supplier" && s2 === "supplier_name") || (s1 === "supplier_name" && s2 === "supplier")) return true;
    if ((s1 === "lead_source" && s2 === "source") || (s1 === "source" && s2 === "lead_source")) return true;
    if ((s1 === "barcode" && s2 === "primary_barcode") || (s1 === "primary_barcode" && s2 === "barcode")) return true;
    if ((s1 === "barcode_type" && s2 === "primary_barcode_type") || (s1 === "primary_barcode_type" && s2 === "barcode_type")) return true;
    if ((s1 === "is_stock_item" && s2 === "stock_item") || (s1 === "stock_item" && s2 === "is_stock_item")) return true;
    if ((s1 === "is_service_item" && s2 === "service_item") || (s1 === "service_item" && s2 === "is_service_item")) return true;
    if ((s1 === "is_asset_item" && s2 === "asset_item") || (s1 === "asset_item" && s2 === "is_asset_item")) return true;
    if ((s1 === "is_manufactured_item" && s2 === "manufactured_item") || (s1 === "manufactured_item" && s2 === "is_manufactured_item")) return true;
    if ((s1 === "is_subcontracted_item" && s2 === "subcontracted_item") || (s1 === "subcontracted_item" && s2 === "is_subcontracted_item")) return true;
    if ((s1 === "has_batch_no" && s2 === "has_batch_number") || (s1 === "has_batch_number" && s2 === "has_batch_no")) return true;
    if ((s1 === "has_serial_no" && s2 === "has_serial_number") || (s1 === "has_serial_number" && s2 === "has_serial_no")) return true;
    if ((s1 === "warranty_tracking" && s2 === "enable_warranty_tracking") || (s1 === "enable_warranty_tracking" && s2 === "warranty_tracking")) return true;
    if ((s1 === "enable_deferred_expense" && s2 === "deferred_expense") || (s1 === "deferred_expense" && s2 === "enable_deferred_expense")) return true;
    if ((s1 === "enable_deferred_revenue" && s2 === "deferred_revenue") || (s1 === "deferred_revenue" && s2 === "enable_deferred_revenue")) return true;
    if ((s1 === "warranty_days" && s2 === "warranty_period_days") || (s1 === "warranty_period_days" && s2 === "warranty_days")) return true;
    if ((s1 === "primary_address_country" && s2 === "country") || (s1 === "country" && s2 === "primary_address_country")) return true;
    if ((s1 === "tags" && s2 === "tags_keywords") || (s1 === "tags_keywords" && s2 === "tags")) return true;
    return false;
};

// Universal helper to get sub-tables available for any parent DocType
export const getChildDocTypesForParent = (parentDocType = "") => {
    const norm = (parentDocType || "").trim();
    const options = [{ label: `Main ${norm || "DocType"} Form`, value: norm }];

    const hasItemTable = [
        "Quotation",
        "Opportunity",
        "Sales Order",
        "Sales Invoice",
        "Delivery Note",
        "Purchase Order",
        "Purchase Invoice",
        "Purchase Receipt",
        "Supplier Quotation"
    ].some(d => d.toLowerCase() === norm.toLowerCase());

    if (hasItemTable) {
        options.push({
            label: `${norm} Item Table`,
            value: `${norm} Item`,
            canonicalFallback: "Item Table"
        });
    }

    const isPurchase = [
        "Supplier Quotation",
        "Purchase Order",
        "Purchase Invoice",
        "Purchase Receipt"
    ].some(d => d.toLowerCase() === norm.toLowerCase());

    const hasTaxTable = [
        "Quotation",
        "Sales Order",
        "Sales Invoice",
        "Delivery Note",
        "Supplier Quotation",
        "Purchase Order",
        "Purchase Invoice"
    ].some(d => d.toLowerCase() === norm.toLowerCase());

    if (hasTaxTable) {
        options.push({
            label: isPurchase ? "Purchase Taxes & Charges Table" : "Sales Taxes & Charges Table",
            value: isPurchase ? "Purchase Taxes and Charges" : "Sales Taxes and Charges",
            canonicalFallback: isPurchase ? "Purchase Taxes and Charges" : "Sales Taxes and Charges"
        });
    }

    const hasPaymentSchedule = [
        "Quotation",
        "Sales Order",
        "Sales Invoice",
        "Purchase Order",
        "Purchase Invoice",
        "Supplier Quotation"
    ].some(d => d.toLowerCase() === norm.toLowerCase());

    if (hasPaymentSchedule) {
        options.push({
            label: "Payment Schedule Table",
            value: "Payment Schedule",
            canonicalFallback: "Payment Schedule"
        });
    }

    return options;
};

/**
 * Generates fallback sections for DocTypes that do not have any layout defined.
 */
export const generateFallbackSections = (fields = [], doctype = "") => {
    const mainFields = [];
    const contactAddressFields = [];
    const otherFields = [];

    fields.forEach(field => {
        const fn = (field.fieldname || "").toLowerCase();
        if (
            fn.includes("email") ||
            fn.includes("phone") ||
            fn.includes("mobile") ||
            fn.includes("address") ||
            fn.includes("city") ||
            fn.includes("state") ||
            fn.includes("country") ||
            fn.includes("pincode") ||
            fn.includes("postal")
        ) {
            contactAddressFields.push(field);
        } else if (
            fn.includes("name") ||
            fn.includes("title") ||
            fn.includes("status") ||
            fn.includes("owner") ||
            fn.includes("category") ||
            fn.includes("type")
        ) {
            mainFields.push(field);
        } else {
            otherFields.push(field);
        }
    });

    const sections = [];
    if (mainFields.length > 0) {
        sections.push({
            key: "main_details",
            label: `${doctype} Details`,
            columns: 2,
            fields: mainFields
        });
    }
    if (contactAddressFields.length > 0) {
        sections.push({
            key: "contact_address",
            label: "Contact & Address",
            columns: 2,
            fields: contactAddressFields
        });
    }
    if (otherFields.length > 0 || sections.length === 0) {
        sections.push({
            key: "additional_info",
            label: "Additional Information",
            columns: 2,
            fields: otherFields
        });
    }

    return sections;
};
