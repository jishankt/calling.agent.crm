import os

target = 'crm-test/crm_frontend/src/components/quotation/CreateQuotation.jsx'

with open('crm-test/crm_frontend/src/__legacy/CreateQuotation.orig.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Add imports for FormLayout, FormSection, CField, FixedBlock
import_stmt = """import FormLayout from '../layout/FormLayout';
import FormSection from '../layout/FormSection';
import CField from '../layout/CField';
import FixedBlock from '../layout/FixedBlock';
"""

text = text.replace("import DynamicCustomField from '../common/DynamicCustomField';", "import DynamicCustomField from '../common/DynamicCustomField';\n" + import_stmt)

# 2. Add baseLayout state
state_anchor = "  const [customFieldValues, setCustomFieldValues] = useState({});"
state_replacement = "  const [customFieldValues, setCustomFieldValues] = useState({});\n  const [baseLayout, setBaseLayout] = useState(null);"
text = text.replace(state_anchor, state_replacement)

# 3. Guard handleSubmit required checks
old_party_check = """    if (!selectedParty) {
      alert("Please select a " + quotationTo + " before saving.");
      return;
    }"""
new_party_check = """    const custProp = getFieldProperty('customer', { required: true });
    if (!custProp.hidden && custProp.required !== false && !selectedParty) {
      alert("Please select a " + quotationTo + " before saving.");
      return;
    }"""
text = text.replace(old_party_check, new_party_check)

old_valid_check = """    if (!header.valid_till) {
      alert("Please enter a Valid Till date before saving.");
      return;
    }"""
new_valid_check = """    const vtProp = getFieldProperty('valid_till', { required: true });
    if (!vtProp.hidden && vtProp.required !== false && !header.valid_till) {
      alert("Please enter a Valid Till date before saving.");
      return;
    }"""
text = text.replace(old_valid_check, new_valid_check)

old_items_check = """    if (cleanedItems.length === 0) {
      alert("Please add at least one valid item before saving.");
      return;
    }"""
new_items_check = """    const itemsProp = getFieldProperty('items', { required: true });
    if (!itemsProp.hidden && itemsProp.required !== false && cleanedItems.length === 0) {
      alert("Please add at least one valid item before saving.");
      return;
    }"""
text = text.replace(old_items_check, new_items_check)

# 4. Pass defaultSections to CustomizeFormModal
old_modal = "defaultSections={discoveredSections}"
new_modal = "defaultSections={baseLayout || discoveredSections}"
text = text.replace(old_modal, new_modal)

with open(target, 'w', encoding='utf-8') as f:
    f.write(text)

print('Applied base updates successfully to', target)
