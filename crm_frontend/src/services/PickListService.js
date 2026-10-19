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

export const getPickLists = async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.status && params.status !== 'All' && params.status !== 'All Status' && params.status !== 'All Statuses') query.append('status', params.status);
    if (params.company && params.company !== 'All' && params.company !== 'All Companies') query.append('company', params.company);
    if (params.purpose && params.purpose !== 'All' && params.purpose !== 'All Purposes') query.append('purpose', params.purpose);
    if (params.warehouse && params.warehouse !== 'All') query.append('warehouse', params.warehouse);
    if (params.skip !== undefined) query.append('skip', params.skip);
    if (params.limit !== undefined) query.append('limit', params.limit);

    const queryString = query.toString();
    const url = `${API_BASE_URL}/pick-lists${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, { headers: getHeaders() });
    return handleResponse(response, 'Failed to fetch Pick Lists');
};

export const getPickList = async (id) => {
    const response = await fetch(`${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}`, {
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to fetch Pick List');
};

export const createPickList = async (data) => {
    const response = await fetch(`${API_BASE_URL}/pick-lists`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to create Pick List');
};

export const updatePickList = async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    return handleResponse(response, 'Failed to update Pick List');
};

export const submitPickList = async (id) => {
    const response = await fetch(`${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}/submit`, {
        method: 'POST',
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to submit Pick List');
};

export const cancelPickList = async (id) => {
    const response = await fetch(`${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}/cancel`, {
        method: 'POST',
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to cancel Pick List');
};

export const deletePickList = async (id) => {
    const response = await fetch(`${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getHeaders()
    });
    return handleResponse(response, 'Failed to delete Pick List');
};

export const getItemLocations = async (itemCode, considerRejected = false, warehouse = null) => {
    const query = new URLSearchParams();
    if (considerRejected) query.append('consider_rejected', 'true');
    if (warehouse) query.append('warehouse', warehouse);

    const queryString = query.toString();
    const url = `${API_BASE_URL}/pick-lists/item-locations/${encodeURIComponent(itemCode)}${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, { headers: getHeaders() });
    return handleResponse(response, 'Failed to fetch item locations');
};
