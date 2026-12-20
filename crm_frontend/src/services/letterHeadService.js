import { API_BASE_URL } from "../config";

const getAuthHeaders = (isJson = true) => {
  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
  return {
    ...(isJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function handleResponse(res, fallbackMsg) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || fallbackMsg);
  }
  return res.json();
}

export async function fetchLetterHeads({ enabledOnly = false, companyId = null } = {}) {
  const params = new URLSearchParams();
  if (enabledOnly) params.set("enabled_only", "true");
  if (companyId) params.set("company_id", companyId);
  const qs = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_BASE_URL}/letter-head/list${qs}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res, "Failed to load Letter Heads");
}

export async function fetchLetterHeadById(id) {
  const res = await fetch(`${API_BASE_URL}/letter-head/${id}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res, "Failed to load Letter Head");
}

export async function createLetterHead(payload) {
  const res = await fetch(`${API_BASE_URL}/letter-head/create`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res, "Failed to create Letter Head");
}

export async function updateLetterHead(id, payload) {
  const res = await fetch(`${API_BASE_URL}/letter-head/update/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res, "Failed to update Letter Head");
}

export async function deleteLetterHead(id) {
  const res = await fetch(`${API_BASE_URL}/letter-head/delete/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse(res, "Failed to delete Letter Head");
}

export async function setDefaultLetterHead(id) {
  const res = await fetch(`${API_BASE_URL}/letter-head/set-default/${id}`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  return handleResponse(res, "Failed to set default Letter Head");
}

export async function previewLetterHead(payload) {
  const res = await fetch(`${API_BASE_URL}/letter-head/preview`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res, "Failed to preview Letter Head");
}

export const ALLOWED_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp"]);
export const ALLOWED_IMAGE_EXTS = [".png", ".jpg", ".jpeg", ".gif", ".webp"];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export function validateImageUpload(file) {
  if (!file) return "No file selected.";
  const name = (file.name || "").toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTS.some((ext) => name.endsWith(ext));
  const hasValidMime = !file.type || ALLOWED_IMAGE_MIMES.has(file.type.toLowerCase());
  if (!hasValidExt || !hasValidMime) {
    return `Unsupported file type (${file.name || file.type || "unknown"}). Allowed formats: PNG, JPG, JPEG, GIF, WEBP.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return `File "${file.name}" is ${sizeMb} MB, which exceeds the 2 MB maximum size limit.`;
  }
  return null;
}

export async function uploadLetterHeadImage(file) {
  const validationError = validateImageUpload(file);
  if (validationError) {
    throw new Error(validationError);
  }
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE_URL}/letter-head/upload-image`, {
    method: "POST",
    headers: getAuthHeaders(false),
    body: formData,
  });
  return handleResponse(res, "Failed to upload image");
}

export async function fetchCompanies() {
  const res = await fetch(`${API_BASE_URL}/companies?limit=200`, {
    headers: getAuthHeaders(),
  }).catch(() => null);
  if (res && res.ok) {
    const data = await res.json().catch(() => []);
    const list = Array.isArray(data) ? data : data.data || data.companies || [];
    if (Array.isArray(list) && list.length > 0) return list;
  }
  const fallback = await fetch(`${API_BASE_URL}/company/list`, {
    headers: getAuthHeaders(),
  }).catch(() => null);
  if (!fallback || !fallback.ok) return [];
  const data = await fallback.json().catch(() => []);
  return Array.isArray(data) ? data : data.data || data.companies || [];
}
