import re

with open('src/components/opportunity/CreateOpportunityPage.jsx', 'r') as f:
    content = f.read()

# Replace Party
content = re.sub(
    r'(<div className="form-group" style={{ position: "relative" }}>\s*<label>\s*\{formData\.opportunityFrom === \'Customer\' \? \'Customer\' : \'Party \/ Lead Name\'\}\s*<span)',
    r'<div className="form-group dropdown-container-class" data-dropdown-id="party" style={{ position: "relative" }}>\n                          <label>\n                            {formData.opportunityFrom === \'Customer\' ? \'Customer\' : \'Party / Lead Name\'} \n                            <span',
    content
)

# Address
content = re.sub(
    r'(<div className="form-group" style={{ position: "relative" }}>\s*<label>\s*\{formData\.opportunityFrom === "Customer" \? "Customer Address" : "Lead Address"\}\s*</label>)',
    r'<div className="form-group dropdown-container-class" data-dropdown-id="address" style={{ position: "relative" }}>\n                          <label>\n                            {formData.opportunityFrom === "Customer" ? "Customer Address" : "Lead Address"}\n                          </label>',
    content
)

with open('src/components/opportunity/CreateOpportunityPage.jsx', 'w') as f:
    f.write(content)

