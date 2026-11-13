import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { API_BASE_URL } from "../../config";

const ADMIN_ROLE_SET = new Set([
  "super_admin",
  "superadmin",
  "admin",
  "system admin",
  "administrator",
]);

export function isAdminRoleList(rolesOrRole) {
  if (!rolesOrRole) return false;
  const list = Array.isArray(rolesOrRole) ? rolesOrRole : [rolesOrRole];
  return list.some(
    (r) => typeof r === "string" && ADMIN_ROLE_SET.has(r.trim().toLowerCase())
  );
}

function decodeJwtPayload(token) {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function normalizeRoleList(roles, fallbackRole) {
  const result = [];
  const seen = new Set();
  const add = (val) => {
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (trimmed && !seen.has(trimmed.toLowerCase())) {
        seen.add(trimmed.toLowerCase());
        result.push(trimmed);
      }
    }
  };
  if (Array.isArray(roles)) {
    roles.forEach(add);
  }
  add(fallbackRole);
  return result;
}

const DEFAULT_STATE = {
  role: "",
  roles: [],
  email: "",
  userId: null,
  isAdmin: false,
  permissions: {},
  loading: false,
  loaded: false,
};

function getInitialState() {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const token =
      localStorage.getItem("access_token") || localStorage.getItem("token");
    if (!token) {
      return { ...DEFAULT_STATE, loaded: true, loading: false };
    }
    const decoded = decodeJwtPayload(token);
    if (!decoded) {
      return { ...DEFAULT_STATE, loaded: true, loading: false };
    }
    const jwtRoles = normalizeRoleList(decoded?.roles, decoded?.role);
    const jwtIsAdmin = isAdminRoleList(jwtRoles);

    return {
      role: decoded?.role || jwtRoles[0] || "",
      roles: jwtRoles,
      email: decoded?.email || decoded?.sub || "",
      userId: decoded?.user_id ?? null,
      isAdmin: jwtIsAdmin,
      permissions: {},
      loading: !jwtIsAdmin,
      loaded: jwtIsAdmin,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const PermissionContext = createContext({
  ...DEFAULT_STATE,
  hasPermission: () => false,
  refreshPermissions: async () => {},
});

export function PermissionProvider({ children }) {
  const [state, setState] = useState(getInitialState);

  const refreshPermissions = useCallback(async () => {
    const token =
      localStorage.getItem("access_token") || localStorage.getItem("token");

    if (!token) {
      setState({ ...DEFAULT_STATE, loaded: true, loading: false });
      return;
    }

    const decoded = decodeJwtPayload(token);
    const jwtRoles = normalizeRoleList(decoded?.roles, decoded?.role);
    const jwtIsAdmin = isAdminRoleList(jwtRoles);

    setState((prev) => ({
      ...prev,
      role: decoded?.role || jwtRoles[0] || prev.role,
      roles: jwtRoles.length > 0 ? jwtRoles : prev.roles,
      email: decoded?.email || decoded?.sub || prev.email,
      userId: decoded?.user_id ?? prev.userId,
      isAdmin: jwtIsAdmin || prev.isAdmin,
      loading: !jwtIsAdmin,
      loaded: jwtIsAdmin ? true : prev.loaded,
    }));

    // If already confirmed admin from token, fetch in background without blocking
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(`${API_BASE_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      }).catch(() => null);

      clearTimeout(timeoutId);

      if (res && res.ok) {
        const data = await res.json();
        const user = data?.user || data || {};
        const resolvedRoles = normalizeRoleList(user.roles, user.role);
        const resolvedIsAdmin =
          typeof user.is_admin === "boolean"
            ? user.is_admin
            : isAdminRoleList(resolvedRoles);

        setState({
          role: user.role || resolvedRoles[0] || "",
          roles: resolvedRoles,
          email: user.email || decoded?.email || decoded?.sub || "",
          userId: user.id ?? decoded?.user_id ?? null,
          isAdmin: resolvedIsAdmin || jwtIsAdmin,
          permissions: user.permissions || {},
          loading: false,
          loaded: true,
        });
        return;
      }

      // Secondary fallback endpoint if /users/me didn't succeed
      const permController = new AbortController();
      const permTimeoutId = setTimeout(() => permController.abort(), 3000);

      const permRes = await fetch(
        `${API_BASE_URL}/role-permissions/my-permissions`,
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: permController.signal,
        }
      ).catch(() => null);

      clearTimeout(permTimeoutId);

      if (permRes && permRes.ok) {
        const permData = await permRes.json();
        const resolvedRoles = normalizeRoleList(permData.roles, permData.role);
        setState({
          role: permData.role || resolvedRoles[0] || "",
          roles: resolvedRoles,
          email: permData.email || decoded?.email || decoded?.sub || "",
          userId: decoded?.user_id ?? null,
          isAdmin: Boolean(permData.is_admin) || isAdminRoleList(resolvedRoles) || jwtIsAdmin,
          permissions: permData.permissions || {},
          loading: false,
          loaded: true,
        });
        return;
      }
    } catch (err) {
      console.error("Failed to fetch resolved user permissions:", err);
    }

    setState((prev) => ({
      ...prev,
      loading: false,
      loaded: true,
    }));
  }, []);

  useEffect(() => {
    refreshPermissions();

    const handleRefresh = () => {
      refreshPermissions();
    };
    window.addEventListener("auth-changed", handleRefresh);
    window.addEventListener("permissions-refresh", handleRefresh);
    window.addEventListener("storage", handleRefresh);

    return () => {
      window.removeEventListener("auth-changed", handleRefresh);
      window.removeEventListener("permissions-refresh", handleRefresh);
      window.removeEventListener("storage", handleRefresh);
    };
  }, [refreshPermissions]);

  const findDoctypePermissions = useCallback(
    (doctype) => {
      if (!doctype || !state.permissions) return null;
      const normalize = (s) => String(s || "").trim().toLowerCase().replace(/[\s_-]+/g, "");
      const CANONICAL_MAP = {
        itemmaster: "item",
        items: "item",
      };
      let lower = normalize(doctype);
      if (CANONICAL_MAP[lower]) lower = CANONICAL_MAP[lower];

      const matchingKeys = Object.keys(state.permissions).filter((k) => {
        let kNorm = normalize(k);
        if (CANONICAL_MAP[kNorm]) kNorm = CANONICAL_MAP[kNorm];
        return kNorm === lower;
      });

      if (matchingKeys.length === 0) return null;
      if (matchingKeys.length === 1) return state.permissions[matchingKeys[0]];

      // Multi-key / alias OR-merge (e.g. "Sales Order" + "SalesOrder")
      const merged = {};
      for (const k of matchingKeys) {
        const p = state.permissions[k];
        if (!p) continue;
        for (const [action, val] of Object.entries(p)) {
          if (typeof val === "boolean") {
            merged[action] = Boolean(merged[action] || val);
          } else if (val !== undefined && merged[action] === undefined) {
            merged[action] = val;
          }
        }
      }
      return merged;
    },
    [state.permissions]
  );

  const hasPermission = useCallback(
    (doctype, action = "read") => {
      if (state.isAdmin) return true;
      if (!state.loaded) return false;
      const dtPerms = findDoctypePermissions(doctype);
      if (!dtPerms) return false;
      if (action === "amend") {
        return Boolean(dtPerms.amend ?? (dtPerms.write || dtPerms.create || dtPerms.can_write || dtPerms.can_create));
      }
      return Boolean(dtPerms[action] ?? dtPerms[`can_${action}`] ?? false);
    },
    [state.isAdmin, state.loaded, findDoctypePermissions]
  );

  return (
    <PermissionContext.Provider
      value={{
        ...state,
        hasPermission,
        refreshPermissions,
      }}
    >
      {children}
    </PermissionContext.Provider>
  );
}

export function usePermissionContext() {
  return useContext(PermissionContext);
}

