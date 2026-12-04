"""Canonical Layout Definition for Employee."""

EMPLOYEE_CANONICAL_LAYOUT = {
    "doctype": "Employee",
    "schema_version": 2,
    "layout_version": 1,
    "layout_type": "canonical",
    "default_target_section": "additional_info",
    "field_aliases": {},
    "companion_fields": {},
    "widgets": {},
    "tabs": [
        {
            "key": "main_info",
            "label": "Basic Details",
            "description": "Personal & employment identity",
            "section_keys": [
                "main_info"
            ]
        },
        {
            "key": "contact_address",
            "label": "Contact & Address",
            "description": "Contact & emergency details",
            "section_keys": [
                "contact_address"
            ]
        },
        {
            "key": "payroll_salary",
            "label": "Salary & Leave",
            "description": "CTC, bank & approvers",
            "section_keys": [
                "payroll_salary"
            ]
        },
        {
            "key": "additional_info",
            "label": "Additional",
            "description": "Documents, IDs & history",
            "section_keys": [
                "additional_info"
            ]
        }
    ],
    "sections": [
        {
            "key": "main_info",
            "label": "Basic Details",
            "description": "Personal & employment identity",
            "tab": "Basic Details",
            "tab_key": "main_info",
            "columns": 2,
            "order": 1,
            "section_order": 1,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "series",
                    "label": "Series",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "salutation",
                    "label": "Salutation",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "first_name",
                    "label": "First Name",
                    "fieldtype": "Data",
                    "required": True
                },
                {
                    "fieldname": "middle_name",
                    "label": "Middle Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "last_name",
                    "label": "Last Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "gender",
                    "label": "Gender",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "date_of_birth",
                    "label": "Date Of Birth",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "status",
                    "label": "Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "company",
                    "label": "Company",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "department",
                    "label": "Department",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "designation",
                    "label": "Designation",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "employment_type",
                    "label": "Employment Type",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "branch",
                    "label": "Branch",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "grade",
                    "label": "Grade",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "reports_to",
                    "label": "Reports To",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "date_of_joining",
                    "label": "Date Of Joining",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "user_id",
                    "label": "User Id",
                    "fieldtype": "Data"
                }
            ]
        },
        {
            "key": "contact_address",
            "label": "Contact & Address",
            "description": "Contact & emergency details",
            "tab": "Contact & Address",
            "tab_key": "contact_address",
            "columns": 2,
            "order": 2,
            "section_order": 2,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "mobile",
                    "label": "Mobile",
                    "fieldtype": "Phone"
                },
                {
                    "fieldname": "personal_email",
                    "label": "Personal Email",
                    "fieldtype": "Email"
                },
                {
                    "fieldname": "company_email",
                    "label": "Company Email",
                    "fieldtype": "Email"
                },
                {
                    "fieldname": "prefered_contact_email",
                    "label": "Prefered Contact Email",
                    "fieldtype": "Email"
                },
                {
                    "fieldname": "current_address",
                    "label": "Current Address",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "permanent_address",
                    "label": "Permanent Address",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "emergency_contact_name",
                    "label": "Emergency Contact Name",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "emergency_phone",
                    "label": "Emergency Phone",
                    "fieldtype": "Phone"
                },
                {
                    "fieldname": "relation",
                    "label": "Relation",
                    "fieldtype": "Data"
                }
            ]
        },
        {
            "key": "payroll_salary",
            "label": "Salary & Leave",
            "description": "CTC, bank & approvers",
            "tab": "Salary & Leave",
            "tab_key": "payroll_salary",
            "columns": 2,
            "order": 3,
            "section_order": 3,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "ctc",
                    "label": "Ctc",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "salary_currency",
                    "label": "Salary Currency",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "salary_mode",
                    "label": "Salary Mode",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "basic_salary",
                    "label": "Basic Salary",
                    "fieldtype": "Currency"
                },
                {
                    "fieldname": "hra",
                    "label": "Hra",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "ta",
                    "label": "Ta",
                    "fieldtype": "Float"
                },
                {
                    "fieldname": "payroll_cost_center",
                    "label": "Payroll Cost Center",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "employee_advance_account",
                    "label": "Employee Advance Account",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "expense_approver",
                    "label": "Expense Approver",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "leave_approver",
                    "label": "Leave Approver",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "shift_request_approver",
                    "label": "Shift Request Approver",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "holiday_list",
                    "label": "Holiday List",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "default_shift",
                    "label": "Default Shift",
                    "fieldtype": "Data"
                }
            ]
        },
        {
            "key": "additional_info",
            "label": "Additional",
            "description": "Documents, IDs & history",
            "tab": "Additional",
            "tab_key": "additional_info",
            "columns": 2,
            "order": 4,
            "section_order": 4,
            "hidden": False,
            "read_only": False,
            "mandatory": False,
            "is_custom": False,
            "fields": [
                {
                    "fieldname": "confirmation_date",
                    "label": "Confirmation Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "notice_days",
                    "label": "Notice Days",
                    "fieldtype": "Int"
                },
                {
                    "fieldname": "job_applicant",
                    "label": "Job Applicant",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "contract_end_date",
                    "label": "Contract End Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "date_of_retirement",
                    "label": "Date Of Retirement",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "offer_date",
                    "label": "Offer Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "personal_mobile_number",
                    "label": "Personal Mobile Number",
                    "fieldtype": "Phone"
                },
                {
                    "fieldname": "unsubscribed",
                    "label": "Unsubscribed",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "reference_mobile_number",
                    "label": "Reference Mobile Number",
                    "fieldtype": "Phone"
                },
                {
                    "fieldname": "current_address_is",
                    "label": "Current Address Is",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "permanent_address_is",
                    "label": "Permanent Address Is",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "attendance_device_id",
                    "label": "Attendance Device Id",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "marital_status",
                    "label": "Marital Status",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "blood_group",
                    "label": "Blood Group",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "family_background",
                    "label": "Family Background",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "health_details",
                    "label": "Health Details",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "health_insurance_provider",
                    "label": "Health Insurance Provider",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "passport_number",
                    "label": "Passport Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "passport_date_of_issue",
                    "label": "Passport Date Of Issue",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "passport_valid_upto",
                    "label": "Passport Valid Upto",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "passport_place_of_issue",
                    "label": "Passport Place Of Issue",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "visa_number",
                    "label": "Visa Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "visa_start_date",
                    "label": "Visa Start Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "visa_valid_upto",
                    "label": "Visa Valid Upto",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "visa_issuing_department",
                    "label": "Visa Issuing Department",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "labour_card_number",
                    "label": "Labour Card Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "labour_card_starting_date",
                    "label": "Labour Card Starting Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "labour_card_valid_upto",
                    "label": "Labour Card Valid Upto",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "labour_card_issuing_department",
                    "label": "Labour Card Issuing Department",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "driving_licence_number",
                    "label": "Driving Licence Number",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "driving_licence_issue_date",
                    "label": "Driving Licence Issue Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "driving_licence_expiry_date",
                    "label": "Driving Licence Expiry Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "driving_licence_place_of_issue",
                    "label": "Driving Licence Place Of Issue",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "emirates_id",
                    "label": "Emirates Id",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "emirates_id_date_of_issue",
                    "label": "Emirates Id Date Of Issue",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "emirates_id_valid_upto",
                    "label": "Emirates Id Valid Upto",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "emirates_id_department_of_issue",
                    "label": "Emirates Id Department Of Issue",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "visa_attached",
                    "label": "Visa Attached",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "emirates_id_attached",
                    "label": "Emirates Id Attached",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "labour_card_attached",
                    "label": "Labour Card Attached",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "passport_attached",
                    "label": "Passport Attached",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "driving_license_attached",
                    "label": "Driving License Attached",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "insurance_attached",
                    "label": "Insurance Attached",
                    "fieldtype": "Check"
                },
                {
                    "fieldname": "bio",
                    "label": "Bio",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "resignation_letter_date",
                    "label": "Resignation Letter Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "exit_interview_held_on",
                    "label": "Exit Interview Held On",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "leave_encashed",
                    "label": "Leave Encashed",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "relieving_date",
                    "label": "Relieving Date",
                    "fieldtype": "Date"
                },
                {
                    "fieldname": "new_workplace",
                    "label": "New Workplace",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "reason_for_leaving",
                    "label": "Reason For Leaving",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "feedback",
                    "label": "Feedback",
                    "fieldtype": "Data"
                },
                {
                    "fieldname": "educational_qualifications",
                    "label": "Educational Qualifications",
                    "fieldtype": "Table",
                    "options": "EmployeeEducationalQualification"
                },
                {
                    "fieldname": "previous_work_experience",
                    "label": "Previous Work Experience",
                    "fieldtype": "Table",
                    "options": "EmployeePreviousWorkExperience"
                },
                {
                    "fieldname": "history_in_company",
                    "label": "History In Company",
                    "fieldtype": "Table",
                    "options": "EmployeeHistoryInCompany"
                }
            ]
        }
    ]
}
