# app/services/pdf_service.py
import re
from typing import Optional

_playwright_ctx = None
_browser_instance = None


def _get_sync_playwright():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as exc:
        raise RuntimeError(
            "Playwright is required for PDF generation. Install it with "
            "`pip install playwright && playwright install chromium`."
        ) from exc
    return sync_playwright


def _get_browser():
    """Lazily launch and reuse a single headless Chromium browser instance."""
    global _playwright_ctx, _browser_instance
    if _browser_instance is None or not _browser_instance.is_connected():
        sync_playwright = _get_sync_playwright()
        _playwright_ctx = sync_playwright().start()
        _browser_instance = _playwright_ctx.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )
    return _browser_instance


def sanitize_html(html: str) -> str:
    """Strip script tags and inline JS event handlers before rendering."""
    if not html:
        return ""
    cleaned = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"\son\w+\s*=\s*(['\"]).*?\1", "", cleaned, flags=re.IGNORECASE | re.DOTALL)
    return cleaned


def generate_pdf_bytes(
    body_html: str,
    custom_css: str = "",
    header_html: str = "",
    footer_html: str = "",
    page_size: str = "A4",
    orientation: str = "portrait",
    margin_top: float = 10.0,
    margin_right: float = 10.0,
    margin_bottom: float = 10.0,
    margin_left: float = 10.0,
    show_page_number: bool = True,
) -> bytes:
    """Render sanitized HTML/CSS to a multi-page vector PDF using Chromium."""
    safe_body = sanitize_html(body_html)
    safe_css = sanitize_html(custom_css)
    safe_header = sanitize_html(header_html)
    safe_footer = sanitize_html(footer_html)

    full_doc = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @page {{
    size: {page_size} {orientation};
    margin: {margin_top}mm {margin_right}mm {margin_bottom}mm {margin_left}mm;
  }}
  body {{ margin: 0; padding: 0; font-family: Inter, Arial, sans-serif; color: #1e293b; }}
  table {{ page-break-inside: auto; }}
  thead {{ display: table-header-group; }}
  tr {{ page-break-inside: avoid; page-break-after: auto; }}
  {safe_css}
</style>
</head>
<body>
{safe_body}
</body>
</html>"""

    page_num_html = (
        '<span style="font-size:9px;color:#64748b;margin-left:12px;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>'
        if show_page_number
        else ""
    )
    hdr_tpl = f'<div style="width:100%;font-size:9px;padding:0 {margin_left}mm;box-sizing:border-box;">{safe_header}</div>'
    ftr_tpl = f'<div style="width:100%;font-size:9px;padding:0 {margin_left}mm;display:flex;justify-content:space-between;box-sizing:border-box;"><span>{safe_footer}</span>{page_num_html}</div>'

    sync_playwright = _get_sync_playwright()
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
        )
        context = browser.new_context()
        try:
            page = context.new_page()
            page.set_content(full_doc, wait_until="load")
            pdf_bytes = page.pdf(
                format=page_size,
                landscape=(orientation.lower() == "landscape"),
                print_background=True,
                display_header_footer=bool(safe_header or safe_footer or show_page_number),
                header_template=hdr_tpl if safe_header else "<span></span>",
                footer_template=ftr_tpl,
                margin={
                    "top": f"{margin_top}mm",
                    "right": f"{margin_right}mm",
                    "bottom": f"{margin_bottom}mm",
                    "left": f"{margin_left}mm",
                },
            )
            return pdf_bytes
        finally:
            context.close()
            browser.close()

