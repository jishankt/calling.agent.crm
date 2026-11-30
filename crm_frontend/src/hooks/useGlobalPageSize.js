import { useState, useEffect, useCallback } from "react";

export const DEFAULT_PAGE_SIZE = 15;
export const PAGE_SIZE_OPTIONS = [15, 25, 50, 100];
const STORAGE_KEY = "crm_global_page_size";
const EVENT_NAME = "crm:global-page-size-change";

function readStoredPageSize() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = Number(raw);
    if (PAGE_SIZE_OPTIONS.includes(parsed)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PAGE_SIZE;
}

export function useGlobalPageSize() {
  const [pageSize, setPageSizeState] = useState(readStoredPageSize);

  useEffect(() => {
    const handleCustom = (e) => {
      const next = Number(e?.detail);
      if (PAGE_SIZE_OPTIONS.includes(next)) {
        setPageSizeState(next);
      }
    };
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setPageSizeState(readStoredPageSize());
      }
    };
    window.addEventListener(EVENT_NAME, handleCustom);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, handleCustom);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const setPageSize = useCallback((nextValue) => {
    const parsed = Number(nextValue);
    const valid = PAGE_SIZE_OPTIONS.includes(parsed) ? parsed : DEFAULT_PAGE_SIZE;
    setPageSizeState(valid);
    try {
      localStorage.setItem(STORAGE_KEY, String(valid));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: valid }));
  }, []);

  return [pageSize, setPageSize];
}

export default useGlobalPageSize;
