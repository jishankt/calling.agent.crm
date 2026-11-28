import React, { useState } from "react";

export default function LetterHeadPreview({
  letterHeadName = "Letter Head Preview",
  headerType = "image",
  headerImage = "",
  headerHtml = "",
  imageHeight = "",
  imageWidth = "",
  imageAlignment = "left",
  footerType = "none",
  footerImage = "",
  footerHtml = "",
  footerHeight = "",
  footerWidth = "",
  footerAlignment = "left",
}) {
  const [pageCount, setPageCount] = useState(1);

  const renderSection = (type, img, html, h, w, align) => {
    if (type === "none") return null;
    if (type === "image") {
      if (!img) {
        return (
          <div style={{ textAlign: align, color: "#94a3b8", fontSize: "11px", fontStyle: "italic", padding: "8px 0" }}>
            No image uploaded
          </div>
        );
      }
      return (
        <div style={{ textAlign: align }}>
          <img
            src={img}
            alt="Letter Head"
            style={{
              maxWidth: "100%",
              objectFit: "contain",
              height: h ? `${h}px` : "auto",
              width: w ? `${w}px` : "auto",
            }}
          />
        </div>
      );
    }
    return <div dangerouslySetInnerHTML={{ __html: html || "" }} />;
  };

  const renderA4Page = (pageNum) => (
    <div
      key={pageNum}
      style={{
        background: "#ffffff",
        border: "1px solid #cbd5e1",
        borderRadius: "6px",
        minHeight: "420px",
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow: "0 2px 8px rgba(15,23,42,0.06)",
        fontFamily: "Inter, sans-serif",
        marginBottom: pageNum < pageCount ? "16px" : 0,
      }}
    >
      {/* Header */}
      <div style={{ borderBottom: "1px dashed #e2e8f0", paddingBottom: "12px", marginBottom: "16px" }}>
        {renderSection(headerType, headerImage, headerHtml, imageHeight, imageWidth, imageAlignment)}
      </div>

      {/* Document Body Placeholder */}
      <div style={{ flex: 1, color: "#94a3b8", fontSize: "12px", padding: "12px 0" }}>
        <div style={{ fontWeight: 600, color: "#475569", marginBottom: "8px" }}>
          Document Content Area (Page {pageNum} of {pageCount})
        </div>
        <div style={{ height: "10px", width: "60%", background: "#f1f5f9", borderRadius: "4px", marginBottom: "8px" }} />
        <div style={{ height: "10px", width: "90%", background: "#f1f5f9", borderRadius: "4px", marginBottom: "8px" }} />
        <div style={{ height: "10px", width: "75%", background: "#f1f5f9", borderRadius: "4px", marginBottom: "16px" }} />
        <div style={{ border: "1px solid #e2e8f0", borderRadius: "6px", padding: "12px", background: "#f8fafc" }}>
          {pageNum === 1 ? "Sample Quotation / Invoice / Order Table (Rows 1–10)" : "Continued Table Rows (Rows 11–20) & Totals"}
        </div>
      </div>

      {/* Footer */}
      {footerType !== "none" && (
        <div style={{ borderTop: "1px dashed #e2e8f0", paddingTop: "12px", marginTop: "16px" }}>
          {renderSection(footerType, footerImage, footerHtml, footerHeight, footerWidth, footerAlignment)}
        </div>
      )}
    </div>
  );

  return (
    <div style={{ background: "#f1f5f9", padding: "16px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
          A4 Live Preview — {letterHeadName || "Untitled"}
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {[1, 2].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPageCount(n)}
              style={{
                padding: "4px 10px",
                borderRadius: "6px",
                border: pageCount === n ? "1px solid #2563eb" : "1px solid #cbd5e1",
                background: pageCount === n ? "#2563eb" : "#fff",
                color: pageCount === n ? "#fff" : "#475569",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {n === 1 ? "1 Page" : "2 Pages"}
            </button>
          ))}
        </div>
      </div>
      {Array.from({ length: pageCount }, (_, i) => renderA4Page(i + 1))}
    </div>
  );
}
