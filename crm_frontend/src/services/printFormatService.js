import { API_BASE_URL } from "../config";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export async function fetchAvailablePrintDocTypes() {
  const res = await fetch(`${API_BASE_URL}/print-format/available-doctypes`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to load available DocTypes");
  return res.json();
}

export async function fetchPrintFields(doctype) {
  const res = await fetch(`${API_BASE_URL}/print-format/fields/${encodeURIComponent(doctype)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(`Failed to load fields for ${doctype}`);
  return res.json();
}

export async function fetchPrintChildFields(doctype) {
  const res = await fetch(`${API_BASE_URL}/print-format/fields/${encodeURIComponent(doctype)}/children`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(`Failed to load child tables for ${doctype}`);
  return res.json();
}

export async function fetchPrintSampleData(doctype, recordId = null) {
  const qs = recordId ? `?record_id=${encodeURIComponent(recordId)}` : "";
  const res = await fetch(`${API_BASE_URL}/print-format/fields/${encodeURIComponent(doctype)}/sample-data${qs}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(`Failed to load sample data for ${doctype}`);
  return res.json();
}


export async function fetchPrintTemplates({ doctype = "", category = "", search = "" } = {}) {
  const params = new URLSearchParams();
  if (doctype) params.set("doctype", doctype);
  if (category && category !== "All") params.set("category", category);
  if (search) params.set("search", search);
  const qs = params.toString();
  const res = await fetch(`${API_BASE_URL}/print-format/templates${qs ? `?${qs}` : ""}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to load print templates");
  return res.json();
}

export async function previewPrintTemplate(templateId, doctype = "", recordId = null) {
  const params = new URLSearchParams();
  if (doctype) params.set("doctype", doctype);
  if (recordId) params.set("record_id", recordId);
  const qs = params.toString();
  const res = await fetch(`${API_BASE_URL}/print-format/templates/${encodeURIComponent(templateId)}/preview${qs ? `?${qs}` : ""}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to preview template");
  return res.json();
}

export async function createPrintFormatFromTemplate(payload) {
  const res = await fetch(`${API_BASE_URL}/print-format/from-template`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to create print format from template");
  }
  return res.json();
}

export async function getPrintFormatDetails(formatId) {
  const res = await fetch(`${API_BASE_URL}/print-format/details/${encodeURIComponent(formatId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to load print format details");
  return res.json();
}

export async function updatePrintFormat(formatId, payload) {
  const res = await fetch(`${API_BASE_URL}/print-format/update/${encodeURIComponent(formatId)}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update print format");
  }
  return res.json();
}

export async function createPrintFormat(payload) {
  const res = await fetch(`${API_BASE_URL}/print-format/setup-create`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to create print format");
  }
  return res.json();
}

export async function uploadPrintMedia(formatId, file) {
  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${API_BASE_URL}/document-attachments/PrintFormat/${encodeURIComponent(formatId)}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: fd,
  });
  if (!res.ok) throw new Error("Failed to upload image");
  return res.json();
}

export async function fetchPrintRecords(doctype) {
  const res = await fetch(`${API_BASE_URL}/print-format/records/${encodeURIComponent(doctype)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

export async function generatePrintFormatPdfBlobUrl(formatId, recordId, letterHeadId = null) {
  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
  const lhParam = letterHeadId ? `?letter_head_id=${encodeURIComponent(letterHeadId)}` : "";
  const res = await fetch(`${API_BASE_URL}/print-format/generate-pdf/${encodeURIComponent(formatId)}/${encodeURIComponent(recordId)}${lhParam}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to generate PDF");
  }
  const blob = await res.blob();
  return window.URL.createObjectURL(blob);
}

export async function downloadPrintFormatPdf(formatId, recordId, filename = null, letterHeadId = null) {
  const url = await generatePrintFormatPdfBlobUrl(formatId, recordId, letterHeadId);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || `Document_${recordId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
