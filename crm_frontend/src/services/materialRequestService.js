import { API_BASE_URL } from '../config';

const getHeaders = () => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
    };
};

export const getMaterialRequests = async () => {
    const response = await fetch(`${API_BASE_URL}/material-requests/`, {
        headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch Material Requests');
    return response.json();
};

export const getMaterialRequest = async (id) => {
    const response = await fetch(`${API_BASE_URL}/material-requests/${id}`, {
        headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch Material Request');
    return response.json();
};

export const createMaterialRequest = async (data) => {
    const response = await fetch(`${API_BASE_URL}/material-requests/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        if (response.status === 401) throw new Error('Session expired. Please log in again.');
        const errorData = await response.json().catch(() => ({}));
        const detail = errorData.detail;
        if (Array.isArray(detail)) {
            const msg = detail.map(e => `${e.loc?.slice(-1)[0] || 'field'}: ${e.msg}`).join(', ');
            throw new Error(msg || 'Validation error');
        }
        throw new Error(detail || `Failed to create Material Request (HTTP ${response.status})`);
    }
    return response.json();
};

export const updateMaterialRequest = async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/material-requests/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        if (response.status === 401) throw new Error('Session expired. Please log in again.');
        const errorData = await response.json().catch(() => ({}));
        const detail = errorData.detail;
        if (Array.isArray(detail)) {
            const msg = detail.map(e => `${e.loc?.slice(-1)[0] || 'field'}: ${e.msg}`).join(', ');
            throw new Error(msg || 'Validation error');
        }
        throw new Error(detail || `Failed to update Material Request (HTTP ${response.status})`);
    }
    return response.json();
};

export const deleteMaterialRequest = async (id) => {
    const response = await fetch(`${API_BASE_URL}/material-requests/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to delete Material Request');
    return response.json();
};

export const submitMaterialRequest = async (id) => {
    const response = await fetch(`${API_BASE_URL}/material-requests/${id}/submit`, {
        method: 'POST',
        headers: getHeaders()
    });
    if (!response.ok) {
        if (response.status === 401) throw new Error('Session expired. Please log in again.');
        const errorData = await response.json().catch(() => ({}));
        const detail = errorData.detail;
        throw new Error(detail || `Failed to submit Material Request (HTTP ${response.status})`);
    }
    return response.json();
};

export const cancelMaterialRequest = async (id) => {
    const response = await fetch(`${API_BASE_URL}/material-requests/${id}/cancel`, {
        method: 'POST',
        headers: getHeaders()
    });
    if (!response.ok) {
        if (response.status === 401) throw new Error('Session expired. Please log in again.');
        const errorData = await response.json().catch(() => ({}));
        const detail = errorData.detail;
        throw new Error(detail || `Failed to cancel Material Request (HTTP ${response.status})`);
    }
    return response.json();
};

