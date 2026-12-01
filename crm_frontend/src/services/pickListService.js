import { API_BASE_URL } from '../config';

const getHeaders = () => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
    };
};

const request = async (url, options = {}, defaultError = 'Request failed') => {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...getHeaders(),
            ...options.headers,
        },
    });
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Session expired. Please log in again.');
        }
        const errorData = await response.json().catch(() => ({}));
        const detail = errorData.detail;
        if (Array.isArray(detail)) {
            const msg = detail.map((e) => `${e.loc?.slice(-1)[0] || 'field'}: ${e.msg}`).join(', ');
            throw new Error(msg || 'Validation error');
        }
        throw new Error(detail || `${defaultError} (HTTP ${response.status})`);
    }
    return response.json();
};

export const getPickLists = () =>
    request(`${API_BASE_URL}/pick-lists/`, {}, 'Failed to fetch Pick Lists');

export const getPickList = (id) =>
    request(`${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}`, {}, 'Failed to fetch Pick List');

export const createPickList = (data) =>
    request(
        `${API_BASE_URL}/pick-lists/`,
        { method: 'POST', body: JSON.stringify(data) },
        'Failed to create Pick List'
    );

export const updatePickList = (id, data) =>
    request(
        `${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}`,
        { method: 'PUT', body: JSON.stringify(data) },
        'Failed to update Pick List'
    );

export const deletePickList = (id) =>
    request(
        `${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
        'Failed to delete Pick List'
    );

export const submitPickList = (id) =>
    request(
        `${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}/submit`,
        { method: 'POST' },
        'Failed to submit Pick List'
    );

export const cancelPickList = (id) =>
    request(
        `${API_BASE_URL}/pick-lists/${encodeURIComponent(id)}/cancel`,
        { method: 'POST' },
        'Failed to cancel Pick List'
    );

export const getItemLocations = (itemCode, considerRejected = false, warehouse = null) => {
    const params = new URLSearchParams();
    if (considerRejected) {
        params.set('consider_rejected', 'true');
    }
    if (warehouse) {
        params.set('warehouse', warehouse);
    }
    const qs = params.toString();
    const url = `${API_BASE_URL}/pick-lists/item-locations/${encodeURIComponent(itemCode)}${qs ? `?${qs}` : ''}`;
    return request(url, {}, 'Failed to fetch item locations');
};
