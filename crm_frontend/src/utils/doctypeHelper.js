/**
 * Helper utility to dynamically map Doctypes to their API endpoints, extract labels, and generate routes.
 */

// Mapping of exceptions for endpoint paths
const endpointExceptions = {
    'mode of payment': 'mode-of-payment',
    'address': 'addresses',
    'item group': 'items/groups/',
    'item master': 'items',
    'uom master': 'uom',
};

// Mapping of exceptions for frontend routing paths
const routeExceptions = {
    'project': '/create-project',
    'customer': '/create-customer',
    'user': '/users/create',
    'supplier': '/create-supplier',
    'lead': '/lead/new',
    'item': '/items/new',
    'item master': '/items/new',
    'item group': '/items/groups/new',
    'mode of payment': '/mode-of-payment/new',
    'uom master': '/uom/new',
};

/**
 * Normalizes a raw doctype string (e.g. table names like 'customer_groups' -> 'Customer Group')
 */
export const formatDoctypeName = (rawName) => {
    if (!rawName) return '';
    let name = rawName.replace(/_/g, ' ');
    // De-pluralize for display (e.g. 'customer groups' -> 'customer group')
    if (name.endsWith('ies')) name = name.slice(0, -3) + 'y';
    else if (name.endsWith('s') && !name.endsWith('ss')) name = name.slice(0, -1);
    
    return name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

/**
 * Returns the API endpoint path for a given Doctype.
 * Fallback pluralizes the slug.
 */
export const getDoctypeEndpoint = (doctype) => {
    if (!doctype) return '';
    const lowerDoctype = doctype.toLowerCase().replace(/_/g, ' ');
    
    // De-pluralize first to ensure standard behavior
    let base = lowerDoctype;
    if (base.endsWith('ies')) base = base.slice(0, -3) + 'y';
    else if (base.endsWith('s') && !base.endsWith('ss')) base = base.slice(0, -1);

    if (endpointExceptions[base]) {
        return endpointExceptions[base];
    }
    if (endpointExceptions[lowerDoctype]) {
        return endpointExceptions[lowerDoctype];
    }

    // Standard pluralization
    let slug = base.replace(/\s+/g, '-');
    if (slug.endsWith('y')) {
        return slug.slice(0, -1) + 'ies';
    }
    if (!slug.endsWith('s')) {
        return slug + 's';
    }
    return slug;
};

/**
 * Dynamically extracts the most appropriate label from an API response item.
 */
export const getDoctypeLabel = (item, doctype) => {
    if (!item) return '';

    // Standard specific fields that often serve as names
    if (item.name) return item.name;
    if (item.title) return item.title;
    if (item.series) return item.series;

    // Dynamically look for any key ending in `_name` (e.g. territory_name, customer_name, mode_name)
    const nameKey = Object.keys(item).find(key => key.endsWith('_name') || key.endsWith('Name'));
    if (nameKey && item[nameKey]) {
        return item[nameKey];
    }

    // Fallbacks
    if (item.id) return item.id;
    
    return '';
};

/**
 * Generates the frontend route for creating a new record of the given Doctype.
 */
export const getDoctypeRoute = (doctype) => {
    if (!doctype) return '';
    const lowerDoctype = doctype.toLowerCase();
    if (routeExceptions[lowerDoctype]) {
        return routeExceptions[lowerDoctype];
    }
    
    let slug = lowerDoctype.replace(/\s+/g, '-');
    if (slug.endsWith('y')) {
        slug = slug.slice(0, -1) + 'ies';
    } else if (!slug.endsWith('s')) {
        slug = slug + 's';
    }
    
    return `/${slug}/new`;
};

/**
 * Guesses the linked Doctype from a fieldname.
 */
export const getDoctypeFromFieldname = (fieldname) => {
    if (!fieldname) return null;
    
    // Only force links for specific known fields that might lack strict foreign keys in the backend
    if (fieldname === 'customer') return 'Customer';
    if (fieldname === 'supplier') return 'Supplier';
    if (fieldname === 'company') return 'Company';
    if (fieldname === 'item_code') return 'Item';
    if (fieldname === 'item_name') return 'Item Master';
    if (fieldname === 'project') return 'Project';
    if (fieldname === 'cost_center') return 'Cost Center';
    if (fieldname === 'warehouse') return 'Warehouse';
    if (fieldname === 'sales_order') return 'Sales Order';
    if (fieldname === 'mode_of_payment') return 'Mode of Payment';
    if (fieldname === 'territory') return 'Territory';
    if (fieldname === 'campaign') return 'Campaign';
    if (fieldname === 'source') return 'Source';
    if (fieldname === 'tax_category') return 'Tax Category';
    if (fieldname === 'sales_taxes_template') return 'Sales Taxes Template';
    if (fieldname === 'purchase_taxes_template') return 'Purchase Taxes Template';
    if (fieldname === 'customer_group') return 'Customer Group';
    if (fieldname === 'item_group') return 'Item Group';
    if (fieldname === 'industry') return 'Industry';
    if (fieldname === 'market_segment') return 'Market Segment';
    if (fieldname === 'payment_term') return 'Payment Term';
    if (fieldname === 'payment_terms_template') return 'Payment Terms Template';
    if (fieldname === 'sales_stage') return 'Sales Stage';
    if (fieldname === 'opportunity_type') return 'Opportunity Type';
    if (fieldname === 'gender') return 'Gender';
    if (fieldname === 'salutation') return 'Salutation';
    if (fieldname === 'country') return 'Country';
    if (fieldname === 'state') return 'State';
    if (fieldname === 'exchange_rate') return 'Exchange Rate';
    if (fieldname === 'driver') return 'Driver';
    if (fieldname === 'bank') return 'Bank';
    if (fieldname === 'account') return 'Account';
    if (fieldname === 'department') return 'Department';
    if (fieldname === 'employee') return 'Employee';
    if (fieldname === 'warehouse_type') return 'Warehouse Type';

    // Strict matching for fields that often have prefixes
    if (['currency', 'base_currency', 'billing_currency'].includes(fieldname)) return 'Currency';
    if (['address', 'shipping_address', 'billing_address', 'customer_address', 'supplier_address'].includes(fieldname)) return 'Address';
    if (['contact', 'contact_person', 'customer_contact', 'supplier_contact'].includes(fieldname)) return 'Contact';
    if (['price_list', 'selling_price_list', 'buying_price_list'].includes(fieldname)) return 'Price List';
    
    // Do NOT guess for arbitrary fields, otherwise every text field becomes a fake dropdown
    return null;
};
