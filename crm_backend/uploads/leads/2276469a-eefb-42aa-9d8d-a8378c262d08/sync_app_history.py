import frappe
from frappe.utils import now

def sync_application_history():
    print("Starting optimized sync of Application History...")
    
    # Get all completed membership applications
    apps = frappe.get_all("KMCC Membership Application", 
        filters={"docstatus": 1, "application_status": "Completed"}, 
        fields=["name", "member_id", "application_date", "application_type", "paid_amount"]
    )
    
    print(f"Processing {len(apps)} applications...")
    
    count = 0
    for app in apps:
        member_id = app.member_id
        if not member_id:
            member_id = frappe.db.get_value("Customer", {"custom_kmcc_membership_application": app.name}, "name")
        
        if member_id and frappe.db.exists("Customer", member_id):
            if not frappe.db.exists("KMCC Application History", {"parent": member_id, "application_id": app.name}):
                
                payment_date = frappe.db.get_value("Sales Invoice", 
                    {"custom_kmcc_membership_application": app.name}, "posting_date")
                
                # Direct SQL insert for speed
                frappe.db.sql("""
                    INSERT INTO `tabKMCC Application History` 
                    (name, creation, modified, modified_by, owner, docstatus, parent, parentfield, parenttype, idx, 
                     application_date, application_type, application_id, payment_date, payment_amount)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    frappe.generate_hash(length=10), now(), now(), "Administrator", "Administrator", 0, member_id, 
                    "custom_application_history", "Customer", 1, 
                    app.application_date, app.application_type, app.name, payment_date, app.paid_amount
                ))
                count += 1
                
                if count % 100 == 0:
                    frappe.db.commit()
                    print(f"Progress: {count}/{len(apps)} records inserted...")
    
    frappe.db.commit()
    print(f"Sync completed! {count} history entries added.")

if __name__ == "__main__":
    sync_application_history()
