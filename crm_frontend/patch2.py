import re

with open('src/components/opportunity/CreateOpportunityPage.jsx', 'r') as f:
    content = f.read()

# Sales Stage
content = re.sub(
    r'(<div className="form-group" style={{ position: "relative" }}>\s*<label>Sales Stage)',
    r'<div className="form-group dropdown-container-class" data-dropdown-id="stage" style={{ position: "relative" }}>\n                          <label>Sales Stage',
    content
)

# State/Province
content = re.sub(
    r'(<div className="form-group" style={{ position: "relative" }}>\s*<label>\{formData.country)',
    r'<div className="form-group dropdown-container-class" data-dropdown-id="stateProvince" style={{ position: "relative" }}>\n                        <label>{formData.country',
    content
)

# Naming Series
content = re.sub(
    r'(<div style={{ position: "relative" }}>\s*<label>Series)',
    r'<div className="dropdown-container-class" data-dropdown-id="series" style={{ position: "relative" }}>\n                  <label>Series',
    content
)

# Customer Address
content = re.sub(
    r'(<div className="form-group" style={{ position: "relative" }}>\s*<label>Customer Address)',
    r'<div className="form-group dropdown-container-class" data-dropdown-id="address" style={{ position: "relative" }}>\n                          <label>Customer Address',
    content
)

# Party
content = re.sub(
    r'(<div className="form-group" style={{ position: "relative" }}>\s*<label>\{formData.opportunityFrom === "Customer" \? "Customer" : "Lead"\} <span)',
    r'<div className="form-group dropdown-container-class" data-dropdown-id="party" style={{ position: "relative" }}>\n                        <label>{formData.opportunityFrom === "Customer" ? "Customer" : "Lead"} <span',
    content
)

with open('src/components/opportunity/CreateOpportunityPage.jsx', 'w') as f:
    f.write(content)

