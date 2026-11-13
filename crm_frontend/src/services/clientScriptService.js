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
      const msg = detail.map((e) => `${e.loc?.slice(-1)[0] || 'field'}: ${e.msg}`).join(', ');
      throw new Error(msg || 'Validation error');
    }
    throw new Error(detail || `${defaultErrorMsg} (HTTP ${response.status})`);
  }
  return response.json();
};

/**
 * List all Client Scripts with optional filtering
 */
export const getClientScripts = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.dt) query.append('dt', params.dt.trim());
  if (params.view) query.append('view', params.view.trim());
  if (params.enabled !== undefined && params.enabled !== null && params.enabled !== '') {
    query.append('enabled', params.enabled);
  }
  if (params.search) query.append('search', params.search.trim());

  const queryString = query.toString();
  const url = `${API_BASE_URL}/client-scripts${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, { headers: getHeaders() });
  return handleResponse(response, 'Failed to fetch Client Scripts');
};

/**
 * Get a single Client Script by ID
 */
export const getClientScript = async (id) => {
  const response = await fetch(`${API_BASE_URL}/client-scripts/${encodeURIComponent(id)}`, {
    headers: getHeaders()
  });
  return handleResponse(response, 'Failed to fetch Client Script');
};

/**
 * Create a new Client Script
 */
export const createClientScript = async (data) => {
  const response = await fetch(`${API_BASE_URL}/client-scripts`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(response, 'Failed to create Client Script');
};

/**
 * Update an existing Client Script
 */
export const updateClientScript = async (id, data) => {
  const response = await fetch(`${API_BASE_URL}/client-scripts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(response, 'Failed to update Client Script');
};

/**
 * Toggle enable/disable status
 */
export const toggleClientScript = async (id) => {
  const response = await fetch(`${API_BASE_URL}/client-scripts/${encodeURIComponent(id)}/toggle-enabled`, {
    method: 'PATCH',
    headers: getHeaders()
  });
  return handleResponse(response, 'Failed to toggle Client Script status');
};

/**
 * Get dynamic list of all active DocTypes in the system directly from System DocTypes registry
 */
export const getAvailableDocTypes = async () => {
  const token = localStorage.getItem('access_token') || localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };

  const collected = new Set();

  // 1. Fetch directly from System DocTypes registry (/api/system/doctypes)
  try {
    const response = await fetch(`${API_BASE_URL}/system/doctypes`, { headers });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.doctypes)) {
        data.doctypes.forEach(d => {
          if (typeof d === 'string' && d.trim()) collected.add(d.trim());
        });
      }
    }
  } catch (err) {
    console.warn('Failed to fetch from /system/doctypes:', err);
  }

  // 2. Fetch from client-scripts doctypes-list endpoint
  try {
    const response = await fetch(`${API_BASE_URL}/client-scripts/doctypes-list`, { headers });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) {
        data.forEach(d => {
          if (typeof d === 'string' && d.trim()) collected.add(d.trim());
        });
      }
    }
  } catch (err) {
    console.warn('Failed to fetch from /client-scripts/doctypes-list:', err);
  }

  // 3. Fetch from /api/doctypes/
  try {
    const response = await fetch(`${API_BASE_URL}/doctypes/`, { headers });
    if (response.ok) {
      const data = await response.json();
      const list = Array.isArray(data) ? data : (data?.doctypes || []);
      list.forEach(d => {
        const name = typeof d === 'string' ? d : (d?.name || d?.label);
        if (typeof name === 'string' && name.trim()) collected.add(name.trim());
      });
    }
  } catch (err) {
    // optional fallback
  }

  // 4. Fallback to bundled doctypes if nothing was collected
  if (collected.size === 0) {
    try {
      const bundled = await import('../clientScriptEngine/all_doctypes.json');
      const list = bundled.default || bundled;
      if (Array.isArray(list)) {
        list.forEach(d => d && collected.add(d.trim()));
      }
    } catch (e) {}
  }

  return Array.from(collected).sort((a, b) => a.localeCompare(b));
};

/**
 * Delete a Client Script
 */
export const deleteClientScript = async (id) => {
  const response = await fetch(`${API_BASE_URL}/client-scripts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  return handleResponse(response, 'Failed to delete Client Script');
};

