import React, { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { Settings, MoreVertical } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { usePermissions } from "../../hooks/usePermissions";

const HEADER_ACTION_SELECTORS = [
  ".clp-header-actions",
  ".pl-header-actions",
  ".se-header-actions",
  ".so-header-right",
  ".page-header-actions",
  ".form-header-actions",
  ".header-actions",
  ".header-right",
].join(", ");

const HEADER_BAR_SELECTORS = [
  ".clp-header",
  ".pl-header",
  ".page-header",
  ".form-header",
].join(", ");

function findCreatePageHeaderTarget() {
  if (typeof document === "undefined") return null;

  const contentRoot = document.querySelector(".crm-layout-content") || document.body;

  // 1. Prefer explicit header-actions containers inside the page content
  const actionContainers = Array.from(contentRoot.querySelectorAll(HEADER_ACTION_SELECTORS)).filter(
    (el) => !el.closest(".cfm-modal-backdrop") && !el.closest(".navbar") && el.getBoundingClientRect().width > 0
  );
  if (actionContainers.length > 0) {
    return { target: actionContainers[0], mode: "actions" };
  }

  // 2. Fallback: find a page header bar and its button-holding child container
  const headerBars = Array.from(contentRoot.querySelectorAll(HEADER_BAR_SELECTORS)).filter(
    (el) => !el.closest(".cfm-modal-backdrop") && !el.closest(".navbar") && el.getBoundingClientRect().width > 0
  );
  if (headerBars.length > 0) {
    const bar = headerBars[0];
    const rightGroup = Array.from(bar.children).reverse().find(
      (child) => child.querySelector("button") && child.getBoundingClientRect().width > 0
    );
    if (rightGroup) {
      return { target: rightGroup, mode: "actions" };
    }
    return { target: bar, mode: "bar" };
  }

  return null;
}

/**
 * GlobalCreateCustomizeForm
 *
 * Automatically provides the "Customize Form" button and shared customization runtime
 * on EVERY Create Page across the CRM using ROUTE_DOCTYPE_RULES, without modifying
 * individual DocType pages or duplicating existing page-level Customize Form buttons.
 */
export default function GlobalCreateCustomizeForm({ routeRules = [] }) {
  const location = useLocation();
  const { isAdmin } = usePermissions();
  const [modalPath, setModalPath] = useState(null);
  const [hasNativeButton, setHasNativeButton] = useState(false);
  const [portalInfo, setPortalInfo] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  const activeCreateDoctype = useMemo(() => {
    const path = location.pathname || "";
    const matchedRule = (routeRules || []).find((r) => r.pattern && r.pattern.test(path));
    if (matchedRule && matchedRule.action === "create" && matchedRule.doctype) {
      return matchedRule.doctype;
    }
    return null;
  }, [location.pathname, routeRules]);

  const modalOpen = Boolean(activeCreateDoctype && modalPath === location.pathname);

  // Ensure the global customization DOM layout engine is active only when the page itself has no native Customize Form hook
  const customization = useDocTypeCustomization(activeCreateDoctype || "", { skipDomSync: hasNativeButton });

  // Detect native Customize Form button and locate the page header action container
  useEffect(() => {
    if (typeof document === "undefined") return;

    const syncHeaderAndButton = () => {
      if (!activeCreateDoctype) {
        setHasNativeButton(false);
        setPortalInfo(null);
        return;
      }

      const hasNativeMarker = Boolean(
        document.querySelector('[data-native-customize-form="true"]') ||
        document.querySelector('[data-has-customize-form="true"]')
      );
      const buttons = Array.from(document.querySelectorAll("button, [role='button']"));
      const found =
        hasNativeMarker ||
        buttons.some((btn) => {
          if (
            btn.closest(".cfm-modal-backdrop") ||
            btn.classList.contains("global-customize-form-btn") ||
            btn.classList.contains("global-customize-more-btn") ||
            btn.closest(".global-customize-more-wrapper")
          ) {
            return false;
          }
          if (
            btn.classList.contains("clp-more-menu-btn") ||
            btn.classList.contains("pl-more-btn") ||
            btn.getAttribute("data-customize-in-menu") === "true"
          ) {
            return true;
          }
          const txt = (btn.textContent || "").trim().toLowerCase();
          const title = (btn.getAttribute("title") || "").trim().toLowerCase();
          const aria = (btn.getAttribute("aria-label") || "").trim().toLowerCase();
          return (
            txt.includes("customize form") ||
            title.includes("customize form") ||
            aria.includes("customize form") ||
            title === "more options" ||
            aria === "more options"
          );
        });
      setHasNativeButton(found);

      if (!found) {
        const nextTarget = findCreatePageHeaderTarget();
        setPortalInfo((prev) => {
          if (prev?.target === nextTarget?.target && prev?.mode === nextTarget?.mode) {
            return prev;
          }
          return nextTarget;
        });
      } else {
        setPortalInfo(null);
      }
    };

    const rafId = requestAnimationFrame(syncHeaderAndButton);
    const timer = setTimeout(syncHeaderAndButton, 250);
    const observer = new MutationObserver(syncHeaderAndButton);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [activeCreateDoctype, location.pathname]);

  if (!activeCreateDoctype || !isAdmin) {
    return null;
  }

  const buttonEl = !hasNativeButton ? (
    <div
      ref={menuRef}
      className="global-customize-more-wrapper"
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        flexShrink: 0,
        ...(portalInfo?.mode === "bar" ? { marginLeft: "auto" } : {}),
      }}
    >
      <button
        type="button"
        className="clp-more-menu-btn global-customize-more-btn"
        data-customize-form-global="true"
        data-doctype={activeCreateDoctype}
        onClick={() => setMenuOpen((prev) => !prev)}
        title={`More Options (${activeCreateDoctype})`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "32px",
          height: "32px",
          padding: 0,
          borderRadius: "6px",
          border: "1px solid var(--clp-border, var(--pl-btn-secondary-border, #cbd5e1))",
          background: "var(--clp-card-bg, var(--pl-btn-secondary-bg, #ffffff))",
          color: "var(--clp-text-secondary, var(--pl-btn-secondary-text, #475569))",
          cursor: "pointer",
          transition: "all 0.15s ease",
        }}
      >
        <MoreVertical size={14} />
      </button>

      {menuOpen && (
        <div
          className="clp-more-dropdown-menu"
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            minWidth: "170px",
            background: "var(--clp-card-bg, #ffffff)",
            border: "1px solid var(--clp-border, #e2e8f0)",
            borderRadius: "8px",
            boxShadow: "0 10px 25px rgba(15, 23, 42, 0.14)",
            padding: "4px",
            zIndex: 1000,
          }}
        >
          <div
            role="button"
            tabIndex={0}
            className="clp-more-dropdown-item global-customize-form-btn"
            onClick={() => {
              setMenuOpen(false);
              setModalPath(location.pathname);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setMenuOpen(false);
                setModalPath(location.pathname);
              }
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 12px",
              borderRadius: "6px",
              fontSize: "13px",
              fontWeight: 500,
              color: "var(--clp-text-primary, #0f172a)",
              cursor: "pointer",
            }}
          >
            <Settings size={14} />
            <span>Customize Form</span>
          </div>
        </div>
      )}
    </div>
  ) : null;

  return (
    <>
      {buttonEl &&
        (portalInfo?.target ? (
          createPortal(buttonEl, portalInfo.target)
        ) : (
          <div
            className="global-customize-form-fallback-bar"
            style={{
              display: "flex",
              justifyContent: "flex-end",
              padding: "12px 24px 0",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            {buttonEl}
          </div>
        ))}

      {modalOpen && (
        <CustomizeFormModal
          isOpen={modalOpen}
          onClose={() => setModalPath(null)}
          doctype={activeCreateDoctype}
          customization={customization}
        />
      )}
    </>
  );
}
