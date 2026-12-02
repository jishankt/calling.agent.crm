from datetime import date
from app.services.accounting_report_service import get_accounts_receivable_report


def execute(filters=None, db=None):
    filters = filters or {}
    r_date = None
    if filters.get("report_date"):
        try:
            r_date = date.fromisoformat(str(filters["report_date"]))
        except ValueError:
            r_date = None

    res = get_accounts_receivable_report(
        db=db,
        report_date=r_date,
        party=filters.get("party") or None,
        cost_center=filters.get("cost_center") or None,
        receivable_account=filters.get("receivable_account") or None,
        ageing_based_on=filters.get("ageing_based_on") or "Due Date",
        ageing_range=filters.get("ageing_range") or None,
        group_by_customer=str(filters.get("group_by_customer", "")).lower() in ("true", "1"),
        in_party_currency=str(filters.get("in_party_currency", "")).lower() in ("true", "1"),
    )

    columns = [
        {
            "label": c,
            "fieldname": (
                f"range_{c.lower().replace('-', '_')}"
                if c in ("0-30", "31-60", "61-90", "91-120", "121-Above")
                else c.lower().replace(" (", "_").replace(")", "").replace("-", "_").replace(" ", "_")
            ),
            "fieldtype": (
                "Currency"
                if c in ("Invoiced Amount", "Paid Amount", "Credit Note", "Outstanding Amount", "0-30", "31-60", "61-90", "91-120", "121-Above")
                else "Data"
            ),
            "width": "auto",
        }
        for c in res.get("columns", [])
    ]
    return columns, res.get("data", [])

