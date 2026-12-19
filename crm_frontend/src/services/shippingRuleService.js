import { API_BASE_URL } from '../config';

const getHeaders = () => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
    };
};

const handleResponse = async (response, defaultErrorMsg) => {
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Session expired. Please log in again.');
        }
        const errorData = await response.json().catch(() => ({}));
        const detail = errorData.detail;
        if (Array.isArray(detail)) {
            const msg = detail.map(e => `${e.loc?.slice(-1)[0] || 'field'}: ${e.msg}`).join(', ');
            throw new Error(msg || 'Validation error');
        }
        throw new Error(detail || `${defaultErrorMsg} (HTTP ${response.status})`);
    }
    return response.json();
};

export const getShippingRuleLookup = async () => {
    const response = await fetch(`${API_BASE_URL}/shipping-rules/lookup`, { headers: getHeaders() });
    return handleResponse(response, 'Failed to fetch Shipping Rules');
};

/**
 * List Shipping Rules with optional search, filters, and pagination
 */
export const getShippingRules = async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search && params.search.trim()) query.append('search', params.search.trim());
    if (params.shipping_rule_type && params.shipping_rule_type !== 'All' && params.shipping_rule_type !== 'All Types') {
        query.append('shipping_rule_type', params.shipping_rule_type);
    }
    if (params.calculate_based_on && params.calculate_based_on !== 'All' && params.calculate_based_on !== 'All Methods') {
        query.append('calculate_based_on', params.calculate_based_on);
    }
    if (params.disabled !== undefined && params.disabled !== null && params.disabled !== 'All' && params.disabled !== 'All Status') {
        if (typeof params.disabled === 'boolean') {
            query.append('disabled', params.disabled);
        } else if (params.disabled === 'Disabled') {
            query.append('disabled', 'true');
        } else if (params.disabled === 'Enabled') {
            query.append('disabled', 'false');
        }
    }
    if (params.company_id && params.company_id !== 'All' && params.company_id !== 'All Companies') {
        query.append('company_id', params.company_id);
    }
    if (params.skip !== undefined && params.skip !== null) query.append('skip', params.skip);
    if (params.limit !== undefined && params.limit !== null) query.append('limit', params.limit);

    const queryString = query.toString();
    const url = `${API_BASE_URL}/shipping-rules${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, { headers: getHeaders() });
    return handleResponse(response, 'Failed to fetch Shipping Rules');
};

/**
 * Get a single Shipping Rule by ID
 */
export const getShippingRule = async (id) => {
    const response = await fetch(`${API_BASE_URL}/shipping-rules/${encodeURIComponent(id)}`, {
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to fetch Shipping Rule');
};

/**
 * Create a new Shipping Rule
 */
export const createShippingRule = async (data) => {
    const response = await fetch(`${API_BASE_URL}/shipping-rules`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to create Shipping Rule');
};

/**
 * Update an existing Shipping Rule
 */
export const updateShippingRule = async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/shipping-rules/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to update Shipping Rule');
};

/**
 * Delete a Shipping Rule
 */
export const deleteShippingRule = async (id) => {
    const response = await fetch(`${API_BASE_URL}/shipping-rules/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to delete Shipping Rule');
};

// ============================================================================
// LOOKUP APIS
// ============================================================================

/**
 * Fetch all companies
 */
export const getCompanies = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/companies/lookup`, { headers: getHeaders() });
        if (!response.ok) return [];
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (err) {
        console.error('Error fetching companies:', err);
        return [];
    }
};

/**
 * Fetch accounts, optionally filtered by company
 */
export const getAccounts = async (company) => {
    try {
        const query = new URLSearchParams();
        if (company) query.append('company', company);
        query.append('limit', '500');
        const url = `${API_BASE_URL}/accounts/?${query.toString()}`;
        const response = await fetch(url, { headers: getHeaders() });
        if (!response.ok) return [];
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (err) {
        console.error('Error fetching accounts:', err);
        return [];
    }
};

/**
 * Fetch all cost centers
 */
export const getCostCenters = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/cost-centers`, { headers: getHeaders() });
        if (!response.ok) return [];
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (err) {
        console.error('Error fetching cost centers:', err);
        return [];
    }
};

/**
 * Fetch all projects
 */
export const getProjects = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/projects`, { headers: getHeaders() });
        if (!response.ok) return [];
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (err) {
        console.error('Error fetching projects:', err);
        return [];
    }
};

/**
 * Fetch all countries
 */
export const getCountries = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/countries`, { headers: getHeaders() });
        if (!response.ok) return [];
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (err) {
        console.error('Error fetching countries:', err);
        return [];
    }
};
