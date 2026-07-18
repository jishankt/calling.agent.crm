# Fixes Applied for Item Code and Description

1. **Fixed Item Mapping in `ItemTable.jsx`**:
   - Ensured the `Item Code` and `Description` inputs are fully controlled components.
   - Updated the dropdown selection logic to populate both `item_name` and `description` concurrently so they are sent to the backend successfully.

2. **Backend Payload Extraction Fix (`opportunities.py`)**:
   - Fixed an issue where the backend was strictly looking for `description` instead of allowing `item_name` as a fallback, which caused the descriptions to be wiped out when saving.
   - Updated the logic for both `POST` and `PUT` methods to correctly map `item_name` if `description` is missing.

3. **Frontend Display Fixes (`DetailOppurtunityPage.jsx` & `CreateOpportunityPage.jsx`)**:
   - Standardized the use of `item_code` across the codebase (was previously using `itemCode` in some places which caused React to lose track of it).
   - Fixed the data binding in the edit page so `item_name` is recovered from the `description` column stored in the database.
