import React from "react";
import PageSizeSelector from "./PageSizeSelector";

const paginationCss = `
  .crm-global-pagination {
    position: sticky;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 10;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    padding: 10px 16px;
    border-top: 1px solid #1e2638;
    background: #0f1422;
  }
  .crm-global-page-btn {
    padding: 5px 10px;
    border: 1px solid #263044;
    background: #131827;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    transition: all 0.2s;
  }
  .crm-global-page-btn:hover:not(:disabled):not(.active) {
    background: #1e293b;
    color: #ffffff;
  }
  .crm-global-page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .crm-global-page-btn.active,
  .crm-global-page-btn.active:hover {
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%);
    color: white;
    border: none;
    box-shadow: 0 4px 10px rgba(217, 70, 239, 0.3);
  }
  html[data-theme="light"] .crm-global-pagination,
  [data-theme="light"] .crm-global-pagination {
    background: #ffffff !important;
    border-top: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .crm-global-page-btn,
  [data-theme="light"] .crm-global-page-btn {
    background: #f8fafc !important;
    border: 1px solid #cbd5e1 !important;
    color: #475569 !important;
  }
  html[data-theme="light"] .crm-global-page-btn:hover:not(:disabled):not(.active),
  [data-theme="light"] .crm-global-page-btn:hover:not(:disabled):not(.active) {
    background: #f1f5f9 !important;
    color: #0f172a !important;
  }
  html[data-theme="light"] .crm-global-page-btn.active,
  [data-theme="light"] .crm-global-page-btn.active,
  html[data-theme="light"] .crm-global-page-btn.active:hover,
  [data-theme="light"] .crm-global-page-btn.active:hover {
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%) !important;
    color: #ffffff !important;
    border: none !important;
    box-shadow: 0 4px 10px rgba(217, 70, 239, 0.3) !important;
  }
`;

export default function PaginationBar({
  totalItems = 0,
  currentPage = 1,
  pageSize = 15,
  onPageChange,
  onPageSizeChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const pageItems = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => {
      if (totalPages <= 5) return true;
      if (p === 1 || p === totalPages) return true;
      return Math.abs(p - safePage) <= 1;
    })
    .reduce((acc, p, idx, arr) => {
      if (idx > 0 && p - arr[idx - 1] > 1) {
        acc.push(`ellipsis-${p}`);
      }
      acc.push(p);
      return acc;
    }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: paginationCss }} />
      <div className="pagination crm-global-pagination">
        <PageSizeSelector
          value={pageSize}
          onChange={onPageSizeChange}
          onPageReset={() => onPageChange && onPageChange(1)}
        />
        {totalPages > 1 && (
          <>
            <button
              type="button"
              className="page-btn crm-global-page-btn"
              disabled={safePage <= 1}
              onClick={() => onPageChange && onPageChange(Math.max(1, safePage - 1))}
            >
              Previous
            </button>
            {pageItems.map((item) =>
              typeof item === "string" ? (
                <span key={item} style={{ padding: "4px 6px", color: "#64748b" }}>
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={`page-btn crm-global-page-btn ${safePage === item ? "active" : ""}`}
                  onClick={() => onPageChange && onPageChange(item)}
                >
                  {item}
                </button>
              )
            )}
            <button
              type="button"
              className="page-btn crm-global-page-btn"
              disabled={safePage >= totalPages}
              onClick={() => onPageChange && onPageChange(Math.min(totalPages, safePage + 1))}
            >
              Next
            </button>
          </>
        )}
      </div>
    </>
  );
}
