import calendar
import re
from datetime import date
from decimal import Decimal
from app import models
from app.standard_reports.accounts.profit_and_loss_statement.profit_and_loss_statement import (
    execute as execute_pnl,
)


def _to_dec(val) -> Decimal:
    if val is None:
        return Decimal("0.00")
    return Decimal(str(val))


def _build_periods(from_yr: int, to_yr: int, periodicity: str, is_fy_span: bool):
    periods = []
    p_lower = (periodicity or "Yearly").strip().lower()

    if p_lower == "monthly":
        for yr in range(from_yr, to_yr + 1):
            for m in range(1, 13):
                last_day = calendar.monthrange(yr, m)[1]
                lbl = f"{calendar.month_abbr[m]} {yr}"
                periods.append((f"m_{yr}_{m:02d}", lbl, f"{yr}-{m:02d}-01", f"{yr}-{m:02d}-{last_day:02d}"))
    elif p_lower == "quarterly":
        for yr in range(from_yr, to_yr + 1):
            quarters = [
                ("q1", f"Jan-Mar {yr}", f"{yr}-01-01", f"{yr}-03-31"),
                ("q2", f"Apr-Jun {yr}", f"{yr}-04-01", f"{yr}-06-30"),
                ("q3", f"Jul-Sep {yr}", f"{yr}-07-01", f"{yr}-09-30"),
                ("q4", f"Oct-Dec {yr}", f"{yr}-10-01", f"{yr}-12-31"),
            ]
            for qk, ql, qs, qe in quarters:
                periods.append((f"{qk}_{yr}", ql, qs, qe))
    elif p_lower == "half-yearly":
        for yr in range(from_yr, to_yr + 1):
            periods.append((f"h1_{yr}", f"Jan-Jun {yr}", f"{yr}-01-01", f"{yr}-06-30"))
            periods.append((f"h2_{yr}", f"Jul-Dec {yr}", f"{yr}-07-01", f"{yr}-12-31"))
    else:
        for yr in range(from_yr, to_yr + 1):
            periods.append((f"year_{yr}", str(yr), f"{yr}-01-01", f"{yr}-12-31"))

    return periods


def _compute_period(db, filters, p_start: str, p_end: str):
    profit_for_year = Decimal("0.00")
    try:
        p_filters = dict(filters)
        p_filters["from_date"] = p_start
        p_filters["to_date"] = p_end
        p_filters["period_start_date"] = p_start
        p_filters["period_end_date"] = p_end
        _pnl_cols, pnl_data = execute_pnl(filters=p_filters, db=db)
        for row in pnl_data:
            if row.get("account") == "Profit for the year":
                profit_for_year = _to_dec(row.get("period_value"))
                break
    except Exception:
        profit_for_year = Decimal("0.00")

    depreciation = Decimal("0.00")
    net_ar = Decimal("0.00")
    net_ap = Decimal("0.00")
    net_inv = Decimal("0.00")
    net_fixed_asset = Decimal("0.00")
    net_equity = Decimal("0.00")
    company = filters.get("company") or None

    if hasattr(models, "GLEntryDB") and db is not None:
        q_gl = db.query(models.GLEntryDB)
        if hasattr(models.GLEntryDB, "is_cancelled"):
            q_gl = q_gl.filter(models.GLEntryDB.is_cancelled == False)
        if company and hasattr(models.GLEntryDB, "company"):
            comp_ids = [company]
            if hasattr(models, "Company"):
                for c in db.query(models.Company).filter(
                    (models.Company.company_name == company) | (models.Company.id == company)
                ).all():
                    comp_ids.extend([c.id, c.company_name])
            q_gl = q_gl.filter(models.GLEntryDB.company.in_(list(set(comp_ids))))
        if hasattr(models.GLEntryDB, "posting_date"):
            q_gl = q_gl.filter(
                models.GLEntryDB.posting_date >= p_start,
                models.GLEntryDB.posting_date <= p_end,
            )

        for gl in q_gl.all():
            acc = (getattr(gl, "account", None) or "").lower()
            debit = _to_dec(getattr(gl, "debit", 0))
            credit = _to_dec(getattr(gl, "credit", 0))
            dr_minus_cr = debit - credit
            cr_minus_dr = credit - debit

            if "depreciation" in acc:
                depreciation += dr_minus_cr
            elif "receivable" in acc or "debtor" in acc:
                net_ar += cr_minus_dr
            elif "payable" in acc or "creditor" in acc:
                net_ap += cr_minus_dr
            elif "inventory" in acc or "stock" in acc:
                net_inv += cr_minus_dr
            elif any(k in acc for k in ("fixed asset", "machinery", "equipment", "vehicle", "land", "building")):
                net_fixed_asset += cr_minus_dr
            elif any(k in acc for k in ("equity", "capital", "share", "loan", "dividend", "retained earnings")):
                net_equity += cr_minus_dr

    net_operating = profit_for_year + depreciation + net_ar + net_ap + net_inv
    net_investing = net_fixed_asset
    net_financing = net_equity
    net_change = net_operating + net_investing + net_financing

    return {
        "profit_for_year": float(profit_for_year),
        "depreciation": float(depreciation),
        "net_ar": float(net_ar),
        "net_ap": float(net_ap),
        "net_inv": float(net_inv),
        "net_operating": float(net_operating),
        "net_fixed_asset": float(net_fixed_asset),
        "net_investing": float(net_investing),
        "net_equity": float(net_equity),
        "net_financing": float(net_financing),
        "net_change": float(net_change),
    }


def execute(filters=None, db=None):
    filters = filters or {}

    def _parse_yr(val, default_yr):
        if not val:
            return default_yr
        m = re.search(r"(\d{4})", str(val))
        return int(m.group(1)) if m else default_yr

    def _parse_to_yr(val, default_yr):
        if not val:
            return default_yr
        s = str(val)
        m2 = re.search(r"(\d{4})\s*-\s*(\d{2,4})", s)
        if m2:
            end_part = m2.group(2)
            return int(end_part) if len(end_part) == 4 else int(m2.group(1)[:2] + end_part)
        return _parse_yr(s, default_yr)

    from_fy = filters.get("from_fiscal_year") or filters.get("fiscal_year")
    to_fy = filters.get("to_fiscal_year") or from_fy
    from_yr = _parse_yr(from_fy, 2026)
    to_yr = _parse_to_yr(to_fy, from_yr)
    if to_yr < from_yr:
        to_yr = from_yr

    is_fy_span = "-" in str(from_fy or "") or "-" in str(to_fy or "")
    periodicity = filters.get("periodicity") or "Yearly"
    periods = _build_periods(from_yr, to_yr, periodicity, is_fy_span)

    period_results = {
        pk: _compute_period(db, filters, ps, pe)
        for pk, _pl, ps, pe in periods
    }

    row_defs = [
        ("Cash Flow from Operations", None, 0, True),
        ("Profit for the year", "profit_for_year", 1, False),
        ("Depreciation", "depreciation", 1, False),
        ("Net Change in Accounts Receivable", "net_ar", 1, False),
        ("Net Change in Accounts Payable", "net_ap", 1, False),
        ("Net Change in Inventory", "net_inv", 1, False),
        ("Net Cash from Operations", "net_operating", 0, False),
        ("Cash Flow from Investing", None, 0, True),
        ("Net Change in Fixed Asset", "net_fixed_asset", 1, False),
        ("Net Cash from Investing", "net_investing", 0, False),
        ("Cash Flow from Financing", None, 0, True),
        ("Net Change in Equity", "net_equity", 1, False),
        ("Net Cash from Financing", "net_financing", 0, False),
        ("Net Change in Cash", "net_change", 0, False),
    ]

    comp_label = filters.get("company") or None
    if not comp_label and db is not None and hasattr(models, "Company"):
        first_comp = db.query(models.Company).first()
        if first_comp:
            comp_label = first_comp.company_name

    data = []
    for label, metric_key, indent, is_group in row_defs:
        total_val = 0.0
        row = {
            "account": label,
            "account_name": label,
            "account_number": None,
            "company": comp_label,
            "parent_account": None,
            "root_type": "Cash Flow",
            "report_type": "Cash Flow",
            "account_type": "Cash Flow",
            "disabled": False,
            "account_currency": "INR",
            "indent": indent,
            "is_group": is_group,
        }
        for pk, _pl, _ps, _pe in periods:
            val = period_results[pk][metric_key] if metric_key else 0.0
            row[pk] = val
            total_val += val
        row["period_value"] = total_val
        data.append(row)

    columns = [
        {"fieldname": "account", "label": "Section", "fieldtype": "Data", "width": 320}
    ]
    for pk, pl, _ps, _pe in periods:
        columns.append({
            "fieldname": pk,
            "label": pl,
            "fieldtype": "Currency",
            "width": 150,
        })

    return columns, data
