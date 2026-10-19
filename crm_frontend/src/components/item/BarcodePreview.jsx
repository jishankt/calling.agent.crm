import React, { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { Printer, AlertCircle } from "lucide-react";

/**
 * Maps canonical or common barcode types to the symbology name recognized by JsBarcode.
 */
function getJsBarcodeFormat(type) {
    if (!type) return "CODE128";
    const upper = type.toUpperCase().replace(/[\s\-_]/g, "");
    if (upper === "CODE128") return "CODE128";
    if (upper === "EAN13" || upper === "EAN") return "EAN13";
    if (upper === "UPCA" || upper === "UPC") return "UPC";
    if (upper === "EAN8") return "EAN8";
    if (upper === "CODE39") return "CODE39";
    if (upper === "ITF14" || upper === "ITF") return "ITF14";
    if (upper === "MSI") return "MSI";
    return "CODE128";
}

export default function BarcodePreview({
    barcode,
    barcodeType = "CODE128",
    itemName = "",
    itemCode = "",
    showPrint = true,
}) {
    const svgRef = useRef(null);
    const [renderError, setRenderError] = useState(null);

    useEffect(() => {
        if (!barcode || !svgRef.current) {
            setRenderError(null);
            return;
        }

        const upper = (barcodeType || "").toUpperCase().replace(/[\s\-_]/g, "");
        if (upper === "QR" || upper === "QRCODE") {
            setRenderError("Visual preview is currently supported for 1D barcodes (Code 128, EAN, UPC, Code 39).");
            return;
        }

        const format = getJsBarcodeFormat(barcodeType);
        let isValidSymbology = true;

        try {
            JsBarcode(svgRef.current, String(barcode).trim(), {
                format: format,
                lineColor: "#111827",
                width: 2,
                height: 54,
                displayValue: true,
                fontSize: 13,
                font: "monospace",
                textMargin: 4,
                margin: 8,
                background: "#ffffff",
                valid: function (valid) {
                    if (!valid) {
                        isValidSymbology = false;
                        setRenderError(`Invalid characters or checksum for ${barcodeType || format}`);
                    }
                },
            });
            if (isValidSymbology) {
                setRenderError(null);
            }
        } catch (err) {
            console.warn("Barcode preview render warning:", err.message);
            setRenderError(err.message || "Failed to render barcode");
        }
    }, [barcode, barcodeType]);

    const handlePrint = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!svgRef.current) return;
        const svgHtml = svgRef.current.outerHTML;

        // Open an isolated, clean print window containing ONLY the label
        const printWindow = window.open("", "_blank", "width=420,height=320");
        if (!printWindow) {
            alert("Please allow popups to print barcode labels.");
            return;
        }

        const doc = printWindow.document;
        doc.open();
        doc.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Barcode Label - ${itemCode || barcode}</title>
                <style>
                    @page {
                        size: auto;
                        margin: 4mm;
                    }
                    * {
                        box-sizing: border-box;
                        margin: 0;
                        padding: 0;
                    }
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        background: #ffffff;
                        color: #111827;
                        padding: 8px;
                    }
                    .label-container {
                        border: 1px dashed #9ca3af;
                        padding: 10px 14px;
                        border-radius: 6px;
                        text-align: center;
                        max-width: 320px;
                        width: 100%;
                        background: #ffffff;
                    }
                    .label-item-name {
                        font-size: 13px;
                        font-weight: 700;
                        line-height: 1.25;
                        margin-bottom: 2px;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    .label-item-code {
                        font-size: 11px;
                        color: #4b5563;
                        margin-bottom: 6px;
                        letter-spacing: 0.5px;
                    }
                    .label-barcode-svg {
                        display: flex;
                        justify-content: center;
                        margin: 0 auto;
                    }
                    .label-barcode-svg svg {
                        max-width: 100%;
                        height: auto;
                    }
                    @media print {
                        .label-container {
                            border: none;
                            padding: 0;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="label-container">
                    ${itemName ? `<div class="label-item-name">${itemName}</div>` : ""}
                    ${itemCode ? `<div class="label-item-code">Code: ${itemCode}</div>` : ""}
                    <div class="label-barcode-svg">
                        ${svgHtml}
                    </div>
                </div>
                <script>
                    window.onload = function() {
                        window.focus();
                        window.print();
                        window.close();
                    };
                </script>
            </body>
            </html>
        `);
        doc.close();
    };

    if (!barcode) return null;

    return (
        <div style={{
            marginTop: "10px",
            padding: "12px 14px",
            backgroundColor: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
            width: "100%",
            maxWidth: "340px",
        }}>
            <div style={{
                fontSize: "11px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                color: "#6b7280",
                display: "flex",
                justifyContent: "space-between",
                width: "100%",
                alignItems: "center",
            }}>
                <span>Visual Barcode Preview</span>
                <span style={{
                    fontSize: "10px",
                    padding: "2px 6px",
                    backgroundColor: "#e0f2fe",
                    color: "#0369a1",
                    borderRadius: "4px",
                }}>
                    {barcodeType || "CODE128"}
                </span>
            </div>

            {renderError && (
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "#dc2626",
                    fontSize: "12px",
                    padding: "8px",
                    backgroundColor: "#fef2f2",
                    borderRadius: "6px",
                    width: "100%",
                }}>
                    <AlertCircle size={15} style={{ flexShrink: 0 }} />
                    <span>{renderError}</span>
                </div>
            )}

            <div style={{
                display: renderError ? "none" : "flex",
                justifyContent: "center",
                backgroundColor: "#ffffff",
                padding: "4px",
                borderRadius: "6px",
                border: "1px solid #e5e7eb",
                width: "100%",
                overflowX: "auto",
            }}>
                <svg ref={svgRef} style={{ maxWidth: "100%" }} />
            </div>

            {showPrint && !renderError && (
                <button
                    type="button"
                    onClick={handlePrint}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        padding: "6px 12px",
                        fontSize: "12px",
                        fontWeight: 500,
                        color: "#374151",
                        backgroundColor: "#ffffff",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                        width: "100%",
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#f3f4f6";
                        e.currentTarget.style.borderColor = "#9ca3af";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#ffffff";
                        e.currentTarget.style.borderColor = "#d1d5db";
                    }}
                >
                    <Printer size={14} />
                    <span>Print Barcode Label</span>
                </button>
            )}
        </div>
    );
}
