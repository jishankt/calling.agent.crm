import { API_BASE_URL } from "../config";

export const TERRITORY_TYPES = [
  "Geographical Region",
  "Country",
  "Administrative Area",
  "Multiple Countries",
  "Custom Territory",
];

export const CENTRAL_ADMIN_ROLES = [
  "super_admin",
  "superadmin",
  "admin",
  "system admin",
  "administrator",
];

function getAuthToken() {
  return localStorage.getItem("access_token") || localStorage.getItem("token") || "";
}

export function isCentralAdminUser() {
  const token = getAuthToken();
  if (!token) return false;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return false;
    const payload = JSON.parse(atob(parts[1]));
    const role = (payload?.role || "").toString().trim().toLowerCase();
    return CENTRAL_ADMIN_ROLES.includes(role);
  } catch {
    return false;
  }
}

function buildHeaders(hasJsonBody = false) {
  const token = getAuthToken();
  const headers = {};
  if (hasJsonBody) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

function buildQueryString(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      qs.append(key, String(val));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

function extractErrorMessage(errData, fallback) {
  if (!errData) return fallback;
  if (typeof errData.detail === "string") return errData.detail;
  if (Array.isArray(errData.detail) && errData.detail.length > 0) {
    return errData.detail
      .map((item) => {
        const loc = Array.isArray(item.loc) ? item.loc.slice(1).join(".") : "";
        return loc ? `${loc}: ${item.msg}` : item.msg;
      })
      .join("; ");
  }
  if (typeof errData.message === "string") return errData.message;
  return fallback;
}

async function requestJson(path, options = {}, fallbackError = "Request failed") {
  const hasBody = options.body !== undefined;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...buildHeaders(hasBody),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    let errData = null;
    try {
      errData = await response.json();
    } catch {
      errData = null;
    }
    const err = new Error(extractErrorMessage(errData, response.statusText || fallbackError));
    err.status = response.status;
    err.data = errData;
    throw err;
  }

  return response.json();
}

export async function listTerritories(params = {}) {
  return requestJson(`/territories${buildQueryString(params)}`, {}, "Failed to fetch territories");
}

export async function listTransactionTerritories() {
  const data = await listTerritories({ for_transaction: true });
  return Array.isArray(data) ? data : data?.data || [];
}

export function isTransactionEligibleTerritory(territory, refDate = new Date()) {
  if (!territory || territory.is_active === false) return false;
  const todayStr = refDate.toISOString().slice(0, 10);
  if (territory.effective_from && String(territory.effective_from) > todayStr) return false;
  if (territory.effective_to && String(territory.effective_to) < todayStr) return false;
  return true;
}

export function mergeSavedTerritory(territories = [], savedValue = null) {
  const list = Array.isArray(territories) ? [...territories] : [];
  if (!savedValue) return list;

  const isObj = typeof savedValue === "object";
  const savedId = isObj ? savedValue.id ?? null : null;
  const savedName = isObj
    ? (savedValue.territory_name || savedValue.name || "").trim()
    : String(savedValue).trim();

  if (!savedName && !savedId) return list;

  const exists = list.some((t) => {
    if (savedId != null && t.id != null && String(t.id) === String(savedId)) return true;
    if (savedName && t.territory_name && t.territory_name.toLowerCase() === savedName.toLowerCase()) {
      return true;
    }
    return false;
  });

  if (exists) return list;

  return [
    {
      id: savedId,
      territory_name: savedName || `Territory #${savedId}`,
      is_active: false,
      _isSavedFallback: true,
    },
    ...list,
  ];
}

export async function getTerritory(id) {
  return requestJson(`/territories/${id}`, {}, "Failed to fetch territory details");
}

export async function createTerritory(payload) {
  return requestJson(
    "/territories",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Failed to create territory"
  );
}

export async function updateTerritory(id, payload) {
  return requestJson(
    `/territories/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    "Failed to update territory"
  );
}

export async function deleteTerritory(id) {
  return requestJson(
    `/territories/${id}`,
    {
      method: "DELETE",
    },
    "Failed to delete territory"
  );
}

export async function getParentTerritories(params = {}) {
  return requestJson(`/territories/parents${buildQueryString(params)}`, {}, "Failed to fetch parent territories");
}

export async function listRegions(params = {}) {
  return requestJson(`/regions${buildQueryString(params)}`, {}, "Failed to fetch regions");
}

export async function getRegion(id) {
  return requestJson(`/regions/${id}`, {}, "Failed to fetch region details");
}

export async function createRegion(payload) {
  return requestJson(
    "/regions",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Failed to create region"
  );
}

export async function updateRegion(id, payload) {
  return requestJson(
    `/regions/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    "Failed to update region"
  );
}

export async function updateRegionCountries(regionId, countries) {
  return requestJson(
    `/regions/${regionId}/countries`,
    {
      method: "PUT",
      body: JSON.stringify(countries),
    },
    "Failed to update region countries"
  );
}

export async function deleteRegion(id) {
  return requestJson(
    `/regions/${id}`,
    {
      method: "DELETE",
    },
    "Failed to delete region"
  );
}

export async function listCountries() {
  return requestJson("/countries", {}, "Failed to fetch countries");
}

export async function listAdministrativeDivisions(params = {}) {
  return requestJson(
    `/administrative-divisions${buildQueryString(params)}`,
    {},
    "Failed to fetch administrative divisions"
  );
}

export async function getAdministrativeDivision(id) {
  return requestJson(
    `/administrative-divisions/${id}`,
    {},
    "Failed to fetch administrative division details"
  );
}

export async function createAdministrativeDivision(payload) {
  return requestJson(
    "/administrative-divisions",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Failed to create administrative division"
  );
}

export async function updateAdministrativeDivision(id, payload) {
  return requestJson(
    `/administrative-divisions/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    "Failed to update administrative division"
  );
}

export async function deleteAdministrativeDivision(id) {
  return requestJson(
    `/administrative-divisions/${id}`,
    {
      method: "DELETE",
    },
    "Failed to delete administrative division"
  );
}

export async function getAdministrativeDivisionsByCountry(countryId, params = {}) {
  return requestJson(
    `/countries/${countryId}/administrative-divisions${buildQueryString(params)}`,
    {},
    "Failed to fetch country administrative divisions"
  );
}
