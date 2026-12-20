// src/components/PrintFormat/printDesignerUtils.js

export const PAGE_DIMENSIONS_MM = {
  A4: { w: 210, h: 297 },
  A3: { w: 297, h: 420 },
  A5: { w: 148, h: 210 },
  Letter: { w: 215.9, h: 279.4 },
  Legal: { w: 215.9, h: 355.6 },
};

export const uid = (prefix = "el") => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

export function createDefaultDesign(doctype, record = {}) {
  return {
    version: 2,
    doctype,
    page: {
      size: record.page_size || "A4",
      orientation: record.orientation || "portrait",
      margins: {
        top: record.margin_top ?? 10,
        right: record.margin_right ?? 10,
        bottom: record.margin_bottom ?? 10,
        left: record.margin_left ?? 10,
      },
    },
    header: {
      elements: [
        {
          id: uid("hdr"),
          type: "heading",
          content: doctype || "Document",
          style: { fontSize: 20, fontWeight: "700", color: "#099268", textAlign: "left", padding: "4px 0" },
        },
      ],
    },
    body: {
      sections: [
        {
          id: uid("sec"),
          title: "Document Details",
          columns: 2,
          columnElements: [[], []],
        },
      ],
    },
    footer: {
      elements: [
        {
          id: uid("ftr"),
          type: "text",
          content: "Thank you for your business",
          style: { fontSize: 11, color: "#64748b", textAlign: "center", padding: "6px 0" },
        },
      ],
    },
    styles: {
      fontFamily: record.font_family || "Inter, sans-serif",
      fontSize: record.font_size || 12,
      accentColor: "#099268",
    },
  };
}

export function normalizeDesignJson(raw, doctype, record = {}) {
  if (raw && typeof raw === "object" && raw.version === 2 && raw.body?.sections) {
    return raw;
  }
  const base = createDefaultDesign(doctype, record);
  if (raw && typeof raw === "object" && Array.isArray(raw.sections)) {
    // Convert Phase 4 v1 template design_json into v2 sections
    if (raw.theme?.accent) base.styles.accentColor = raw.theme.accent;
    if (raw.theme?.font) base.styles.fontFamily = raw.theme.font;
    base.body.sections = raw.sections.map((s) => {
      const cols = s.type === "two_column" ? 2 : 1;
      const colEls = Array.from({ length: cols }, () => []);
      if (s.type === "table" && s.relationship) {
        colEls[0].push({
          id: uid("tbl"),
          type: "table",
          relationship: s.relationship,
          label: s.relationship.toUpperCase(),
          columns: (s.columns || []).map((c) => ({ fieldname: c, label: c.replace(/_/g, " ").toUpperCase(), width: "" })),
          style: { headerBg: base.styles.accentColor, borderColor: "#e2e8f0" },
        });
      } else if (Array.isArray(s.fields)) {
        s.fields.forEach((f, idx) => {
          colEls[idx % cols].push({
            id: uid("fld"),
            type: "field",
            fieldname: f,
            label: f.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
            token: `{{ doc.${f} }}`,
            showLabel: true,
            hideIfEmpty: false,
            style: { fontSize: 12, color: "#1e293b", padding: "4px 0" },
          });
        });
      }
      return { id: s.id || uid("sec"), title: s.title || "Section", columns: cols, columnElements: colEls };
    });
  }
  return base;
}

export function resolveSampleValue(el, sampleData) {
  if (!sampleData) return el.token || "";
  if (el.type === "field") {
    const fn = el.fieldname || "";
    if (fn.startsWith("company_info.")) {
      const key = fn.split(".")[1];
      return sampleData.company_info?.[key] ?? "";
    }
    return sampleData[fn] ?? "";
  }
  return el.content || "";
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function styleObjToCss(style = {}) {
  const map = {
    fontSize: (v) => `font-size:${typeof v === "number" ? `${v}px` : v}`,
    fontWeight: (v) => `font-weight:${v}`,
    fontStyle: (v) => `font-style:${v}`,
    color: (v) => `color:${v}`,
    backgroundColor: (v) => `background-color:${v}`,
    textAlign: (v) => `text-align:${v}`,
    padding: (v) => `padding:${v}`,
    margin: (v) => `margin:${v}`,
    border: (v) => `border:${v}`,
    borderRadius: (v) => `border-radius:${typeof v === "number" ? `${v}px` : v}`,
    width: (v) => `width:${v}`,
  };
  return Object.entries(style)
    .filter(([k, v]) => v !== undefined && v !== "" && map[k])
    .map(([k, v]) => map[k](v))
    .join(";");
}

function compileElementToHtml(el, accent = "#099268") {
  const css = styleObjToCss(el.style);
  switch (el.type) {
    case "heading":
      return `<h2 style="margin:0 0 8px 0;${css}">${escapeHtml(el.content || "Heading")}</h2>`;
    case "text":
    case "paragraph":
      return `<p style="margin:0 0 6px 0;${css}">${escapeHtml(el.content || "")}</p>`;
    case "divider":
      return `<hr style="border:none;border-top:1px solid ${el.style?.color || "#cbd5e1"};margin:10px 0;" />`;
    case "spacer":
      return `<div style="height:${el.style?.height || 16}px;"></div>`;
    case "page_break":
      return `<div style="page-break-after:always;"></div>`;
    case "image":
    case "logo":
    case "signature":
      return el.src
        ? `<div style="${css}"><img src="${el.src}" alt="${escapeHtml(el.label || el.type)}" style="max-width:100%;max-height:${el.style?.height || 80}px;object-fit:contain;" /></div>`
        : "";
    case "field": {
      const token = el.token || `{{ doc.${el.fieldname} }}`;
      const lbl = el.showLabel !== false ? `<strong>${escapeHtml(el.label || el.fieldname)}:</strong> ` : "";
      const inner = `<div style="${css}">${lbl}${token}</div>`;
      if (el.hideIfEmpty) {
        return `{% if doc.get('${el.fieldname}') %}${inner}{% endif %}`;
      }
      return inner;
    }
    case "table": {
      const rel = el.relationship || "items";
      const cols = (el.columns || []).filter((c) => (c.fieldname || "").toLowerCase() !== "tax");
      const hdrBg = el.style?.headerBg || accent;
      const ths = cols.map((c) => `<th style="background:${hdrBg};color:#fff;padding:8px;text-align:left;font-size:11px;">${escapeHtml(c.label || c.fieldname)}</th>`).join("");
      const tds = cols.map((c) => `<td style="padding:8px;border-bottom:1px solid #e2e8f0;font-size:11.5px;">{{ row.${c.fieldname} or '' }}</td>`).join("");
      const isItemsTable = rel === "items" || rel.endsWith("_items");
      const totalsHtml = isItemsTable
        ? `<div style="display:flex;justify-content:flex-end;gap:24px;margin-top:8px;padding:8px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;"><div><strong>Total Quantity:</strong> {% set tq = namespace(v=0) %}{% for r in doc.get('${rel}', []) %}{% set tq.v = tq.v + (r.qty or 0)|float %}{% endfor %}{{ doc.total_qty or tq.v }}</div><div><strong>Total ({{ doc.currency or 'INR' }}):</strong> {{ doc.total or doc.grand_total or '' }}</div></div>`
        : "";
      const tblW = el.style?.tableWidth ? `${el.style.tableWidth}%` : "100%";
      return `<table style="width:${tblW};border-collapse:collapse;margin:10px 0;"><thead><tr>${ths}</tr></thead><tbody>{% for row in doc.get('${rel}', []) %}<tr>${tds}</tr>{% endfor %}</tbody></table>${totalsHtml}`;
    }
    default:
      return "";
  }
}

export function compileDesignToHtml(design) {
  const accent = design.styles?.accentColor || "#099268";
  const font = design.styles?.fontFamily || "Inter, sans-serif";
  const fontSize = design.styles?.fontSize || 12;

  const headerHtml = (design.header?.elements || []).map((e) => compileElementToHtml(e, accent)).join("\n");
  const footerHtml = (design.footer?.elements || []).map((e) => compileElementToHtml(e, accent)).join("\n");

  const bodySectionsHtml = (design.body?.sections || [])
    .map((sec) => {
      const cols = sec.columns || 1;
      const colsHtml = (sec.columnElements || [])
        .map((colEls) => `<div>${colEls.map((e) => compileElementToHtml(e, accent)).join("\n")}</div>`)
        .join("");
      const titleHtml = sec.title ? `<div style="font-size:11px;font-weight:700;text-transform:uppercase;color:${accent};margin-bottom:8px;border-bottom:1px solid #e2e8f0;padding-bottom:4px;">${escapeHtml(sec.title)}</div>` : "";
      return `<div style="margin-bottom:16px;">${titleHtml}<div style="display:grid;grid-template-columns:repeat(${cols}, 1fr);gap:14px;">${colsHtml}</div></div>`;
    })
    .join("\n");

  const borderCss = design.styles?.pageBorder
    ? `border: ${design.styles?.pageBorderWidth || 1}px solid ${design.styles?.pageBorderColor || "#ffffff"}; padding: 14px; border-radius: 4px;`
    : "";
  const customCss = `.pf-rendered { font-family: ${font}; font-size: ${fontSize}px; color: #1e293b; ${borderCss} }`;
  const customHtml = `<div class="pf-rendered">${headerHtml ? `<div style="margin-bottom:14px;">${headerHtml}</div>` : ""}${bodySectionsHtml}${footerHtml ? `<div style="margin-top:18px;border-top:1px solid #e2e8f0;padding-top:8px;">${footerHtml}</div>` : ""}</div>`;

  return { custom_html: customHtml, header_html: headerHtml, footer_html: footerHtml, custom_css: customCss };
}

export function renderPreviewWithSampleData(html, data) {
  if (!html) return "";
  const doc = data && typeof data === "object" ? data : {};
  const resolveExpr = (expr, scopeObj) => {
    const parts = expr.split(/\s+or\s+/).map((p) => p.trim());
    for (const part of parts) {
      if ((part.startsWith("'") && part.endsWith("'")) || (part.startsWith('"') && part.endsWith('"'))) {
        return escapeHtml(part.slice(1, -1));
      }
      if (/^-?\d+(?:\.\d+)?$/.test(part)) {
        return escapeHtml(part);
      }
      const path = part.split(".");
      let cur = path[0] === "doc" ? doc : (path[0] === scopeObj?.__var ? scopeObj.val : undefined);
      if (cur !== undefined) {
        for (let i = 1; i < path.length; i++) {
          cur = cur && typeof cur === "object" ? cur[path[i]] : undefined;
        }
        if (cur !== undefined && cur !== null && cur !== "") {
          return escapeHtml(cur);
        }
      }
    }
    return "";
  };

  // Expand {% for row in doc.get('rel', []) %}...{% endfor %} and {% for item in doc.rel %}...{% endfor %}
  let out = html.replace(
    /\{%\s*for\s+([a-zA-Z0-9_]+)\s+in\s+doc\.(?:get\(['"]([^'"]+)['"],\s*\[\]\)|([a-zA-Z0-9_]+))\s*%\}([\s\S]*?)\{%\s*endfor\s*%\}/g,
    (_, varName, relGet, relAttr, body) => {
      const rel = relGet || relAttr;
      const rows = Array.isArray(doc[rel]) && doc[rel].length > 0 ? doc[rel] : [{}];
      return rows
        .map((row, idx) => {
          let rowHtml = body.replace(/\{\{\s*loop\.index\s*\}\}/g, String(idx + 1));
          rowHtml = rowHtml.replace(
            new RegExp(`\\{%\\s*if\\s+${varName}\\.([a-zA-Z0-9_]+)\\s*%\\}([\\s\\S]*?)\\{%\\s*endif\\s*%\\}`, "g"),
            (__, k, inner) => (row?.[k] ? inner : "")
          );
          return rowHtml.replace(
            new RegExp(`\\{\\{\\s*(${varName}\\.[^}]+)\\s*\\}\\}`, "g"),
            (__, expr) => resolveExpr(expr, { __var: varName, val: row })
          );
        })
        .join("");
    }
  );
  // Expand {% if doc.field %}...{% endif %}
  out = out.replace(/\{%\s*if\s+doc\.([a-zA-Z0-9_]+)\s*%\}([\s\S]*?)\{%\s*endif\s*%\}/g, (_, k, inner) => {
    const val = doc[k];
    return val !== undefined && val !== null && val !== "" && val !== false ? inner : "";
  });
  // Replace {% set tq = namespace(v=0) %}...{{ doc.total_qty or tq.v }}
  out = out.replace(/\{%\s*set\s+tq\s*=\s*namespace\(v=0\)\s*%\}\{%\s*for\s+r\s+in\s+doc\.get\(['"]([^'"]+)['"],\s*\[\]\)\s*%\}[\s\S]*?\{\{\s*doc\.total_qty\s+or\s+tq\.v\s*\}\}/g, (_, rel) => {
    if (doc.total_qty !== undefined && doc.total_qty !== null && doc.total_qty !== "") return escapeHtml(doc.total_qty);
    const rows = Array.isArray(doc[rel]) ? doc[rel] : [];
    const sum = rows.reduce((acc, r) => acc + (Number(r?.qty) || 0), 0);
    return escapeHtml(sum);
  });
  // Replace {{ doc.total_qty or (doc.get('rel', []) | sum(attribute='qty')) }}
  out = out.replace(/\{\{\s*doc\.total_qty\s+or\s+\(doc\.get\(['"]([^'"]+)['"],\s*\[\]\)\s*\|\s*sum\(attribute=['"]qty['"]\)\)\s*\}\}/g, (_, rel) => {
    if (doc.total_qty !== undefined && doc.total_qty !== null && doc.total_qty !== "") return escapeHtml(doc.total_qty);
    const rows = Array.isArray(doc[rel]) ? doc[rel] : [];
    const sum = rows.reduce((acc, r) => acc + (Number(r?.qty) || 0), 0);
    return escapeHtml(sum);
  });
  // Replace {{ doc.... }} expressions
  out = out.replace(/\{\{\s*(doc\.[^}]+)\s*\}\}/g, (_, expr) => resolveExpr(expr, null));
  return out;
}

