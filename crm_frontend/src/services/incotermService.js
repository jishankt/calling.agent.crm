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

export const getIncotermLookup = async () => {
    const response = await fetch(`${API_BASE_URL}/incoterms/lookup`, { headers: getHeaders() });
    return handleResponse(response, 'Failed to fetch Incoterms');
};

/**
 * List Incoterms with optional search, filters, and pagination
 */
export const getIncoterms = async (params = {}) => {
    const query = new URLSearchParams();
    if (params.id && String(params.id).trim()) query.append('id', String(params.id).trim());
    if (params.search && params.search.trim()) query.append('search', params.search.trim());
    if (params.code && params.code.trim()) query.append('code', params.code.trim());
    if (params.title && params.title.trim()) query.append('title', params.title.trim());
    if (params.skip !== undefined && params.skip !== null) query.append('skip', params.skip);
    if (params.limit !== undefined && params.limit !== null) query.append('limit', params.limit);

    const queryString = query.toString();
    const url = `${API_BASE_URL}/incoterms${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, { headers: getHeaders() });
    return handleResponse(response, 'Failed to fetch Incoterms');
};

/**
 * Get a single Incoterm by ID
 */
export const getIncoterm = async (id) => {
    const response = await fetch(`${API_BASE_URL}/incoterms/${encodeURIComponent(id)}`, {
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to fetch Incoterm');
};

/**
 * Create a new Incoterm
 */
export const createIncoterm = async (data) => {
    const response = await fetch(`${API_BASE_URL}/incoterms`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to create Incoterm');
};

/**
 * Update an existing Incoterm (PUT)
 */
export const updateIncoterm = async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/incoterms/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to update Incoterm');
};

/**
 * Partially update an existing Incoterm (PATCH)
 */
export const patchIncoterm = async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/incoterms/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to update Incoterm');
};

/**
 * Delete an Incoterm
 */
export const deleteIncoterm = async (id) => {
    const response = await fetch(`${API_BASE_URL}/incoterms/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to delete Incoterm');
};
