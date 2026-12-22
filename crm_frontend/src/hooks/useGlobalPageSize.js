import { useState, useCallback } from "react";

export const DEFAULT_PAGE_SIZE = 15;
export const PAGE_SIZE_OPTIONS = [15, 25, 50, 100];
const GLOBAL_PAGE_SIZE_KEY = "globalPageSize";

function readInitialPageSize() {
  try {
    const raw = localStorage.getItem(GLOBAL_PAGE_SIZE_KEY);
    const parsed = Number(raw);
    return PAGE_SIZE_OPTIONS.includes(parsed) ? parsed : DEFAULT_PAGE_SIZE;
  } catch {
    return DEFAULT_PAGE_SIZE;
  }
}

export function paginateItems(items, currentPage, pageSize) {
  const list = Array.isArray(items) ? items : [];
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize;
  return list.slice(start, start + pageSize);
}

export function useGlobalPageSize() {
  const [pageSize, setPageSizeState] = useState(readInitialPageSize);

  const setPageSize = useCallback((nextValue) => {
    const parsed = Number(nextValue);
    const valid = PAGE_SIZE_OPTIONS.includes(parsed) ? parsed : DEFAULT_PAGE_SIZE;
    setPageSizeState(valid);
    try {
      localStorage.setItem(GLOBAL_PAGE_SIZE_KEY, String(valid));
    } catch {
      // ignore storage errors
    }
  }, []);

  return [pageSize, setPageSize];
}

export default useGlobalPageSize;
