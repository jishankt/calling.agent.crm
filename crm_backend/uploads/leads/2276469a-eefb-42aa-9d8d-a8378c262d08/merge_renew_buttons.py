import frappe

def merge_buttons():
    script_content = """
frappe.ui.form.on('Customer', {
    refresh: function(frm) {
        if (!frm.is_new()) {
            // 1. Original Renew Application Button
            frm.add_custom_button(__('Renew Application'), function() {
                frappe.model.with_doctype('KMCC Membership Application', function() {
                    var renew_doc = frappe.model.get_new_doc('KMCC Membership Application');
                    
                    // Pre-fill all data
                    renew_doc.member_id = frm.doc.name;
                    renew_doc.application_type = 'Renew';
                    renew_doc.full_name = frm.doc.customer_name;
                    renew_doc.applicants_phone_no = frm.doc.custom_phone_no;
                    renew_doc.emirate_id_no = frm.doc.custom_emirate_id_no;
                    renew_doc.father_name = frm.doc.custom_father_name;
                    renew_doc.dob = frm.doc.custom_dob;
                    renew_doc.gender = frm.doc.gender;
                    renew_doc.occupation = frm.doc.custom_occupation;
                    renew_doc.company_name = frm.doc.custom_company_name;
                    renew_doc.email_address = frm.doc.custom_email_address;
                    renew_doc.uae_residential_address = frm.doc.custom_uae_residential_address;
                    renew_doc.emirate = frm.doc.custom_emirate;
                    renew_doc.indian_address = frm.doc.custom_indian_address;
                    renew_doc.indian_phone = frm.doc.custom_indian_phone;
                    renew_doc.panchayat = frm.doc.custom_panchayat;
                    renew_doc.kmcc_district = frm.doc.custom_districts;
                    renew_doc.kmcc_constituency = frm.doc.custom_constituenies;
                    renew_doc.pin_code = frm.doc.custom_pin_code;
                    renew_doc.wife_name = frm.doc.custom_wife_name;
                    renew_doc.age = frm.doc.custom_wifes_age;
                    renew_doc.kmcc_referal_person = frm.doc.custom_referral_name;
                    renew_doc.name_of_the_nominee = frm.doc.custom_nominee_name;
                    renew_doc.relationship = frm.doc.custom_relationship;
                    renew_doc.kmcc_referal_district = frm.doc.custom_referral_district;
                    renew_doc.kmcc_referral_constituency = frm.doc.custom_referral_constituency;
                    
                    frappe.set_route('Form', 'KMCC Membership Application', renew_doc.name);
                });
            }, __('Actions'));

            // 2. New Previous Year Renew Button
            frm.add_custom_button(__('Renew Application in Previous Year'), function() {
                frappe.model.with_doctype('KMCC Membership Application', function() {
                    let new_doc = frappe.model.get_new_doc('KMCC Membership Application');
                    
                    // Pre-fill all data Same as above
                    new_doc.member_id = frm.doc.name;
                    new_doc.application_type = 'Renew';
                    new_doc.full_name = frm.doc.customer_name;
                    new_doc.applicants_phone_no = frm.doc.custom_phone_no;
                    new_doc.emirate_id_no = frm.doc.custom_emirate_id_no;
                    new_doc.father_name = frm.doc.custom_father_name;
                    new_doc.dob = frm.doc.custom_dob;
                    new_doc.gender = frm.doc.gender;
                    new_doc.occupation = frm.doc.custom_occupation;
                    new_doc.company_name = frm.doc.custom_company_name;
                    new_doc.email_address = frm.doc.custom_email_address;
                    new_doc.uae_residential_address = frm.doc.custom_uae_residential_address;
                    new_doc.emirate = frm.doc.custom_emirate;
                    new_doc.indian_address = frm.doc.custom_indian_address;
                    new_doc.indian_phone = frm.doc.custom_indian_phone;
                    new_doc.panchayat = frm.doc.custom_panchayat;
                    new_doc.kmcc_district = frm.doc.custom_districts;
                    new_doc.kmcc_constituency = frm.doc.custom_constituenies;
                    new_doc.pin_code = frm.doc.custom_pin_code;
                    new_doc.wife_name = frm.doc.custom_wife_name;
                    new_doc.age = frm.doc.custom_wifes_age;
                    new_doc.kmcc_referal_person = frm.doc.custom_referral_name;
                    new_doc.name_of_the_nominee = frm.doc.custom_nominee_name;
                    new_doc.relationship = frm.doc.custom_relationship;
                    new_doc.kmcc_referal_district = frm.doc.custom_referral_district;
                    new_doc.kmcc_referral_constituency = frm.doc.custom_referral_constituency;
                    
                    frappe.route_options = {
                        "is_previous_year_renewal": 1
                    };
                    
                    frappe.set_route('Form', 'KMCC Membership Application', new_doc.name);
                });
            }, __('Actions'));
        }
    }
});
"""

    # Check if there's an existing script to update
    script_name = "Member Renew Application"
    if frappe.db.exists("Client Script", script_name):
        doc = frappe.get_doc("Client Script", script_name)
        doc.script = script_content
        doc.save(ignore_permissions=True)
        print(f"Updated {script_name}")
    else:
        # Create it if it doesn't exist (safety)
        doc = frappe.new_doc("Client Script")
        doc.dt = "Customer"
        doc.name = script_name
        doc.script = script_content
        doc.enabled = 1
        doc.insert(ignore_permissions=True)
        print(f"Created {script_name}")

    # Disable potential conflicting scripts
    for sname in ["KMCC Renew Button", "KMCC Renew Button Previous Year", "Renew KMCC Membership"]:
        if frappe.db.exists("Client Script", sname):
            frappe.db.set_value("Client Script", sname, "enabled", 0)
            print(f"Disabled {sname}")
            
    frappe.db.commit()

if __name__ == "__main__":
    merge_buttons()
