import { API_BASE_URL } from "../config";

function getAuthHeaders(includeJson = true) {
  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
  const headers = {};
  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function getProject360(projectId) {
  const res = await fetch(`${API_BASE_URL}/projects/${projectId}/360`, {
    headers: getAuthHeaders(false),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to load Project 360 data");
  }
  return res.json();
}

export async function getProjectAttachments(projectId) {
  const res = await fetch(`${API_BASE_URL}/document-attachments/Project/${projectId}`, {
    headers: getAuthHeaders(false),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to load project attachments");
  }
  return res.json();
}

export async function uploadProjectAttachment(projectId, file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE_URL}/document-attachments/Project/${projectId}`, {
    method: "POST",
    headers: getAuthHeaders(false),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to upload attachment");
  }
  return res.json();
}

export async function deleteProjectAttachment(attachmentId) {
  const res = await fetch(`${API_BASE_URL}/document-attachments/${attachmentId}`, {
    method: "DELETE",
    headers: getAuthHeaders(false),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to delete attachment");
  }
  return res.json();
}
