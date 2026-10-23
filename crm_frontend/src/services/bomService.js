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

/**
 * Fetch list of BOMs with optional filtering and pagination
 */
export const getBOMs = async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.item) query.append('item', params.item);
    if (params.status && params.status !== 'All' && params.status !== 'All Statuses') query.append('status', params.status);
    if (params.company && params.company !== 'All' && params.company !== 'All Companies') query.append('company', params.company);
    if (params.project && params.project !== 'All') query.append('project', params.project);
    if (params.is_active !== undefined && params.is_active !== 'All') query.append('is_active', params.is_active);
    if (params.is_default !== undefined && params.is_default !== 'All') query.append('is_default', params.is_default);
    if (params.skip !== undefined) query.append('skip', params.skip);
    if (params.limit !== undefined) query.append('limit', params.limit);

    const queryString = query.toString();
    const url = `${API_BASE_URL}/bom/${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, { headers: getHeaders() });
    return handleResponse(response, 'Failed to fetch Bill of Materials');
};

/**
 * Fetch a single BOM by ID including all child tables (items, operations, scrap_items)
 */
export const getBOM = async (id) => {
    const response = await fetch(`${API_BASE_URL}/bom/${encodeURIComponent(id)}`, {
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to fetch BOM details');
};

/**
 * Create a new BOM
 */
export const createBOM = async (data) => {
    const response = await fetch(`${API_BASE_URL}/bom/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to create BOM');
};

/**
 * Update an existing BOM
 */
export const updateBOM = async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/bom/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to update BOM');
};

/**
 * Partial update of an existing BOM
 */
export const patchBOM = async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/bom/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to update BOM');
};

/**
 * Submit BOM (transitions Draft -> Submitted)
 */
export const submitBOM = async (id) => {
    const response = await fetch(`${API_BASE_URL}/bom/${encodeURIComponent(id)}/submit`, {
        method: 'POST',
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to submit BOM');
};

/**
 * Cancel BOM (transitions Submitted -> Cancelled)
 */
export const cancelBOM = async (id) => {
    const response = await fetch(`${API_BASE_URL}/bom/${encodeURIComponent(id)}/cancel`, {
        method: 'POST',
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to cancel BOM');
};

/**
 * Delete a BOM (allowed only if Draft or Cancelled, and not set as default)
 */
export const deleteBOM = async (id) => {
    const response = await fetch(`${API_BASE_URL}/bom/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to delete BOM');
};

/**
 * Fetch default active submitted BOM for an item code
 */
export const getDefaultBOMForItem = async (itemCode, company = null) => {
    const query = new URLSearchParams();
    if (company) query.append('company', company);
    const qs = query.toString();
    const url = `${API_BASE_URL}/bom/item/${encodeURIComponent(itemCode)}/default${qs ? `?${qs}` : ''}`;
    const response = await fetch(url, { headers: getHeaders() });
    return handleResponse(response, 'Failed to fetch default BOM');
};

/**
 * Fetch all active BOMs for an item code
 */
export const getBOMsForItem = async (itemCode) => {
    const response = await fetch(`${API_BASE_URL}/bom/item/${encodeURIComponent(itemCode)}/list`, {
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to fetch item BOMs');
};
