import uuid
from sqlalchemy.orm import Session
from app.models import Account

DEFAULT_COA = {
    "Application of Funds (Assets)": {
        "root_type": "Asset",
        "report_type": "Balance Sheet"
    },
    "Source of Funds (Liabilities)": {
        "root_type": "Liability",
        "report_type": "Balance Sheet"
    },
    "Equity": {
        "root_type": "Equity",
        "report_type": "Balance Sheet"
    },
    "Income": {
        "root_type": "Income",
        "report_type": "Profit and Loss"
    },
    "Expenses": {
        "root_type": "Expense",
        "report_type": "Profit and Loss"
    }
}

def create_default_coa(company_id: str, company_name: str, company_abbr: str, db: Session):
    """
    Seeds a default Chart of Accounts for a newly created company.
    Builds the tree hierarchically.
    """
    company_abbr = company_abbr or company_name[:2].upper()
    
    # 1. Create the root node (The Company itself)
    company_root_id = str(uuid.uuid4())
    company_root = Account(
        id=company_root_id,
        account_name=company_name,
        company=company_id,
        is_group=True,
        parent_account=None
    )
    db.add(company_root)
    db.flush()

    # 2. Recursive function to create children
    def create_nodes(tree_dict, parent_id, root_type=None, report_type=None):
        for acc_name, attrs in tree_dict.items():
            is_group = attrs.get("is_group", True)
            acc_id = str(uuid.uuid4())
            curr_root_type = attrs.get("root_type", root_type)
            curr_report_type = attrs.get("report_type", report_type)
            
            acc = Account(
                id=acc_id,
                account_name=f"{acc_name} - {company_abbr}",
                company=company_id,
                is_group=is_group,
                parent_account=parent_id,
                root_type=curr_root_type,
                report_type=curr_report_type,
                account_type=attrs.get("account_type")
            )
            db.add(acc)
            db.flush()
            
            if "children" in attrs:
                create_nodes(attrs["children"], acc_id, curr_root_type, curr_report_type)

    # 3. Start creating nodes
    create_nodes(DEFAULT_COA, company_root_id)
