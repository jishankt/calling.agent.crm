REPORTS_DATA = [
    {
        "report_name": "Sales Register",
        "report_type": "Report Builder",
        "ref_doctype": "Sales Invoice",
        "reference_report": None,
        "is_standard": "Yes",
        "module": "Selling",
        "doc_status": "Active"
    },
    {
        "report_name": "Purchase Register",
        "report_type": "Report Builder",
        "ref_doctype": "Purchase Invoice",
        "reference_report": None,
        "is_standard": "Yes",
        "module": "Buying",
        "doc_status": "Active"
    },
    {
        "report_name": "Stock Balance",
        "report_type": "Report Builder",
        "ref_doctype": "Item",
        "reference_report": None,
        "is_standard": "Yes",
        "module": "Core",
        "doc_status": "Active"
    },
    {
        "report_name": "Stock Ledger",
        "report_type": "Report Builder",
        "ref_doctype": "Stock Ledger Entry",
        "reference_report": None,
        "is_standard": "Yes",
        "module": "Core",
        "doc_status": "Active"
    }
]

def seed_reports(db_session):
    """Seed the Report table with all standard core reports."""
    from app.models import Report

    existing_names = {
        row[0] for row in db_session.query(Report.report_name).all()
    }

    added = 0
    for report_data in REPORTS_DATA:
        if report_data["report_name"] in existing_names:
            continue
        report = Report(**report_data)
        db_session.add(report)
        added += 1
 
    if added:
        db_session.commit()
        print(f"Successfully seeded {added} new reports.")
    else:
        print("Reports table already has all default standard reports. Skipping seed.")