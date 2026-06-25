import re

with open('src/components/opportunity/CreateOpportunityPage.jsx', 'r') as f:
    content = f.read()

# Add useEffect for click outside
click_outside_code = """
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (e.target.closest('.company-sub-modal-overlay') || e.target.closest('.modal-overlay')) {
        return;
      }
      const dropdownContainer = e.target.closest('.dropdown-container-class');
      if (!dropdownContainer) {
        setIsOppTypeDropdownOpen(false);
        setIsStageDropdownOpen(false);
        setIsPartyDropdownOpen(false);
        setIsOppFromDropdownOpen(false);
        setIsOwnerDropdownOpen(false);
        setIsIndustryDropdownOpen(false);
        setIsMarketSegmentDropdownOpen(false);
        setIsStateProvinceDropdownOpen(false);
        setIsCountryDropdownOpen(false);
        setIsTerritoryDropdownOpen(false);
        setIsCurrencyDropdownOpen(false);
        setIsAddressDropdownOpen(false);
        setIsSeriesDropdownOpen(false);
      } else {
        const activeId = dropdownContainer.getAttribute('data-dropdown-id');
        if (activeId !== 'oppType') setIsOppTypeDropdownOpen(false);
        if (activeId !== 'stage') setIsStageDropdownOpen(false);
        if (activeId !== 'party') setIsPartyDropdownOpen(false);
        if (activeId !== 'oppFrom') setIsOppFromDropdownOpen(false);
        if (activeId !== 'owner') setIsOwnerDropdownOpen(false);
        if (activeId !== 'industry') setIsIndustryDropdownOpen(false);
        if (activeId !== 'marketSegment') setIsMarketSegmentDropdownOpen(false);
        if (activeId !== 'stateProvince') setIsStateProvinceDropdownOpen(false);
        if (activeId !== 'country') setIsCountryDropdownOpen(false);
        if (activeId !== 'territory') setIsTerritoryDropdownOpen(false);
        if (activeId !== 'currency') setIsCurrencyDropdownOpen(false);
        if (activeId !== 'address') setIsAddressDropdownOpen(false);
        if (activeId !== 'series') setIsSeriesDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
"""

# Insert it after the other useEffects
content = content.replace("useEffect(() => {\n    fetchSeries();", click_outside_code + "\n  useEffect(() => {\n    fetchSeries();")

# Now add dropdown-container-class and data-dropdown-id to each dropdown wrapper.
dropdowns = [
    ('Opportunity Type', 'oppType'),
    ('Opportunity Stage', 'stage'),
    ('Party', 'party'),
    ('Opportunity From', 'oppFrom'),
    ('Opportunity Owner', 'owner'),
    ('Industry', 'industry'),
    ('Market Segment', 'marketSegment'),
    ('State/Province', 'stateProvince'),
    ('Country', 'country'),
    ('Territory', 'territory'),
    ('Currency', 'currency'),
    ('Customer Address', 'address'),
    ('Naming Series', 'series')
]

for label, did in dropdowns:
    # Find <label>{label}</label> preceded by <div className="form-group" style={{ position: "relative" }}>
    pattern = r'(<div className="form-group" style={{ position: "relative" }}>\s*<label>' + re.escape(label) + r'</label>)'
    replacement = r'<div className="form-group dropdown-container-class" data-dropdown-id="' + did + r'" style={{ position: "relative" }}>\n                                <label>' + label + r'</label>'
    content = re.sub(pattern, replacement, content)
    
    # Also handle cases where label might have an asterisk like <label>Opportunity Stage <span...
    pattern2 = r'(<div className="form-group" style={{ position: "relative" }}>\s*<label>' + re.escape(label) + r' <span)'
    replacement2 = r'<div className="form-group dropdown-container-class" data-dropdown-id="' + did + r'" style={{ position: "relative" }}>\n                                <label>' + label + r' <span'
    content = re.sub(pattern2, replacement2, content)

    # Naming series uses: <div style={{ position: "relative" }}>
    if label == 'Naming Series':
        pattern3 = r'(<div style={{ position: "relative" }}>\s*<label>' + re.escape(label) + r'</label>)'
        replacement3 = r'<div className="dropdown-container-class" data-dropdown-id="' + did + r'" style={{ position: "relative" }}>\n                  <label>' + label + r'</label>'
        content = re.sub(pattern3, replacement3, content)

with open('src/components/opportunity/CreateOpportunityPage.jsx', 'w') as f:
    f.write(content)

