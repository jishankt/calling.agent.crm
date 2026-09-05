import uuid
import json
import os
from sqlalchemy.orm import Session
from app.models import Account

def create_default_coa(company_id: str, company_name: str, company_abbr: str, country: str, db: Session):
    """
    Seeds a default Chart of Accounts for a newly created company based on localization JSON.
    Uses a flat-list JSON approach with parent_code mappings.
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

    # 2. Determine which localization file to load
    base_dir = os.path.dirname(os.path.dirname(__file__))
    coa_dir = os.path.join(base_dir, "localization", "coa")
    
    country_filename = f"{country.lower()}.json" if country else "default.json"
    file_path = os.path.join(coa_dir, country_filename)
    
    if not os.path.exists(file_path):
        file_path = os.path.join(coa_dir, "default.json")
        is_generic = True
    else:
        is_generic = False
        
    with open(file_path, "r", encoding="utf-8") as f:
        coa_data = json.load(f)
        
    accounts_list = coa_data.get("accounts", [])
    
    # 3. First Pass: Generate UUIDs for every account code
    code_to_uuid = {}
    for acc in accounts_list:
        code_to_uuid[acc["code"]] = str(uuid.uuid4())
        
    # 4. Second Pass: Create Account objects and map parents
    for acc in accounts_list:
        acc_id = code_to_uuid[acc["code"]]
        
        # Determine parent_account ID
        parent_code = acc.get("parent_code")
        if parent_code:
            parent_id = code_to_uuid.get(parent_code, company_root_id)
        else:
            # If no parent_code is specified in JSON, link to the Company Root
            parent_id = company_root_id
            
        account_name = f"{acc['code']} - {acc['name']} - {company_abbr}" if acc.get('code') else f"{acc['name']} - {company_abbr}"

        new_account = Account(
            id=acc_id,
            account_name=account_name,
            account_number=acc.get("code"),
            company=company_id,
            is_group=acc.get("is_group", False),
            parent_account=parent_id,
            root_type=acc.get("root_type"),
            report_type=acc.get("report_type"),
            account_type=acc.get("account_type")
        )
        db.add(new_account)
        
    db.flush()
    return is_generic
