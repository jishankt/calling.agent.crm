# Development Document - CRM Project

This document tracks development changes, framework updates, database modifications, and library bug fixes made in the repository.

---

## 1. Active Development Changes (Developer)

### Database Settings
* **File:** [database.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/database.py)
* **Change:** Updated `SQLALCHEMY_DATABASE_URL` with local credentials:
  ```python
  SQLALCHEMY_DATABASE_URL = "postgresql://postgres:admin@localhost:5432/KyleCrm"
  ```
  *(Password updated from `1234` to `admin`)*.

### Database Updates & Schema Migrations
* **inspect_db.py**: Script to query user information and list active tenant schemas (`comp_*`).
* **fix_db.py**: Script to patch missing columns (`assigned_to` in the `opportunities` table) across public and tenant schemas.
* **fix_db_uom.py**: Script to update `item_master` (adding `is_liquid` and `density` columns) and `uom_conversions` (adding `is_density_dependent` column) across all tenant schemas.

### Recent Feature Commits
* **Sales Order Module**: Integrated forms, layouts, and endpoints for managing sales order context.
* **Lead Screen UI Redesign**: Custom modal forms, advanced search options, and state management filters inside the lead details component.
* **Item Page Fixes**: Solved rendering and validation errors on the main item management views.

### Lead Screen Layout Redesign & Optimizations
* **File:** [LeadScreen.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/lead/LeadScreen.jsx)
* **Changes**:
  * **Tabbed Card Panels**: Grouped lead details into two stacked, full-width cards with a tabbed pill switcher:
    * *Top Card*: Contains `Overview`, `Organization Info`, and `Additional Info` tabs.
      * *Overview*: Arranged fields in a 3-column layout matching the specified mockup order exactly.
      * *Organization Info / Additional Info*: Standardized fields mapping to corporate, campaign, and segment options.
    * *Bottom Card*: Contains `Contact` and `Address` tabs *(the `Qualification` tab has been removed)*.
      * *Contact*: Arranged mobile, email, phone, and website fields in a 3-column format.
      * *Address*: Organized address properties in a clean 3-column grid structure.
  * **Status Stepper Auto-Adaptability**:
    * Enabled horizontal scrolling for step buttons to prevent labels like `Opportunity` and `Lost Quotation` from getting truncated on small containers.
    * Added responsive flex-grow behavior (`flex: 1 0 auto`) to allow the stepper to stretch and occupy the full width of the parent card when sidebars are collapsed.
    * Decreased the steps spacing and horizontal padding (`padding: 8px 16px 8px 12px` and `margin-right: -8px`) to make the buttons sit closer together.
    * Fixed step chevrons by using pixel-exact clip-path geometries (`calc(100% - 8px)`) for smooth alignments.
    * Decreased the steps font-size to `13px` with weight `600` for clear readability.
  * **Items Tab Layout Adjustments** *(in both Create & Detail pages)*:
    * Reduced inner container padding of the `Items` tab from `20px 24px` to **`16px 20px`**.
    * Reduced the `Items` heading bottom margin from `12px` to **`8px`** and items table bottom margin from `16px` to **`12px`**.
    * Reduced bottom margin of the `Add Row` / `Add Multiple` button row from `24px` to **`12px`**.

---

### Sales Person Module
* **New Files:**
  * [sales_person.py (API)](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/api/sales_person.py)
  * [SalesPersonForm.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/salesperson/SalesPersonForm.jsx)
* **Modified Files:**
  * [models.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/models.py)
  * [schemas.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/schemas.py)
  * [main.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/main.py)
  * [UserRouter.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/Routes/UserRouter.jsx)
* **Changes**:
  * **Backend — `models.py`**: Added 4 new SQLAlchemy ORM models:
    | Model | Table | Purpose |
    |---|---|---|
    | `SalesPersonDB` | `sales_persons` | Master record — name, commission rate, group flag, enabled status |
    | `SalesPersonTargetDB` | `sales_person_targets` | Target rows per item group / fiscal year / distribution method |
    | `SalesPersonMonthlyTargetDB` | `sales_person_monthly_targets` | Monthly target breakdown rows |
    | `SalesPersonQuarterlyTargetDB` | `sales_person_quarterly_targets` | Quarterly target breakdown rows |
    * All child tables are cascaded (`all, delete-orphan`) from the parent `SalesPersonDB`.
    * `employee_id` on `SalesPersonDB` is a plain `String` column (no FK constraint — employees table not yet in schema).
    * `parent_sales_person_id` on `SalesPersonDB` is a **self-referential FK** (`ForeignKey("sales_persons.id")`).
  * **Backend — `schemas.py`**: Added Pydantic v2 schemas for all models:
    * `SalesPersonTargetBase / Create / Response`
    * `SalesPersonMonthlyTargetBase / Create / Response`
    * `SalesPersonQuarterlyTargetBase / Create / Response`
    * `SalesPersonBase` / `SalesPersonCreate` / `SalesPerson` (main response schema with nested child lists)
    * All response schemas use `model_config = ConfigDict(from_attributes=True)` for ORM compatibility.
  * **Backend — `api/sales_person.py`**: New `APIRouter` with prefix `/sales-persons`:
    * `POST /sales-persons/` — Create a new sales person with nested target rows.
    * `GET /sales-persons/{id}` — Fetch a single sales person by ID.
    * `GET /sales-persons/` — List all sales persons (paginated via `skip` / `limit`).
    * Uses `.model_dump()` instead of deprecated `.dict()` for Pydantic v2 compatibility.
  * **Backend — `main.py`**: Registered `sales_person.router` in the main FastAPI app.
  * **Frontend — `SalesPersonForm.jsx`**: New React form component at route `/salesperson/new`:
    * Main fields: Sales Person Name, Employee ID, Commission Rate, Is Group, Enabled.
    * Reusable `GridTable` child component for dynamic row editing of Targets, Monthly Targets.
    * Handlers: `addRow`, `removeRow`, `handleTableChange` for all nested arrays.
    * Submits via `axios.post` to `/sales-persons/`.
  * **Frontend — `UserRouter.jsx`**: Registered route `path="/salesperson/new"` pointing to `SalesPersonForm`.

---

  * **Spacing Adjustments**:
    * Decreased top padding of the Details component scrolling viewport from `20px` to `4px` to minimize empty spacing between Lead Details cards and the top navigation actions.
  * **Typography Scale Alignment**:
    * Set details cards headings (`.details-section-title` and card header text) to **`16px`** with semi-bold weight (`600`).
    * Set form labels (`.details-field-label`) to **`14px`** with medium weight (`500`).
    * Set tab switching buttons (`.tab-pill-btn`) to **`14px`** with medium weight (`500`).
  * **Sidebar Toggle Button Alignment**:
    * Repositioned both left and right panel collapse toggle buttons upward by setting `top` offset to **`20px`** (previously `60px` down) to sit exactly at the beginning of the panel division lines.
    * Replaced the toggle symbols from chevrons (`ChevronLeft` / `ChevronRight`) to flat arrows with shafts (`ArrowLeft` / `ArrowRight`) preserving default stroke thickness.
    * Adjusted horizontal positions in collapsed states from `-12px` to **`0px`** so they remain fully visible and clickable when sidebars are collapsed.

### Item List Typography Scale Update
* **File:** [ItemList.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/item/ItemList.jsx)
* **Changes**:
  * Updated CSS font sizes and weights in `ItemList.jsx` to match the **Recommended ERP Typography Scale**:
    * Page Title size changed from `22px` to **`24px`** with bold weight (`700`).
    * Button Text size changed from `13px` to **`14px`** with semi-bold weight (`600`).
    * Table Header text size changed from `11px` to **`14px`** with semi-bold weight (`600`) and removed uppercase force.
    * Table Data cell size set to **`13px`** with regular weight (`400`) for data density.
    * Item Card Title size changed from `15px` to **`16px`** with semi-bold weight (`600`).

### Opportunity Layout Grid & Spacing Alignment
* **Files:** [CreateOpportunityPage.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/opportunity/CreateOpportunityPage.jsx) and [DetailOppurtunityPage.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/opportunity/DetailOppurtunityPage.jsx)
* **Changes**:
  * Updated `.four-col-grid` in both files to output a **3-column layout** using `repeat(3, minmax(0, 1fr))` on desktop viewports.
  * Updated `.full-width` to span exactly 3 columns.
  * Integrated a responsive media query override at max-width `1200px` to fall back to a 2-column grid layout for medium/tablet screens.
  * **Spacing Adjustments**:
    * Decreased the vertical and horizontal column gap in `.four-col-grid` from `24px 32px` to **`12px 24px`**.
    * Decreased the space between field labels and input components in `.form-group` from `8px` to **`4px`** for a more dense, cohesive form appearance.
    * Reduced `.modal-body` outer view padding from `32px 40px 24px` to **`12px 16px`** to maximize available width and bring fields closer to sidebars.
    * Reduced the vertical gap between cards in `.two-column-dashboard` from `24px` to **`12px`**.
    * Shrunk inner padding of `.form-section-card` from `28px` to **`16px 20px`** and minimized `.section-title-wrapper` bottom margins/paddings from `24px` / `16px` to **`12px`** / **`8px`**.
    * Fixed double scrollbar issues under the sticky main Navbar by changing the viewport wrapper height from `100vh` to **`calc(100vh - 64px)`**.
    * Overrode global padding leakage (from `SupplierPage.css`) on `.erp-page-viewport-wrapper` by adding inline `padding: 0` to completely remove the blank space/gap between the main Navbar and the page title action bar (2nd navbar).
  * **Action Bar Button Updates**:
    * Removed the `Cancel` button, the `✕` close button, and the vertical divider from the right side of the action bar.
    * Changed the background color of the `Save` button from dark slate `#1e293b` to green **`#099268`** (matching the standard CRM green brand color).
  * **Typography Scale Alignment**:
    * Set main page title (`h2`) font size to **`24px`** and weight to **`700`** (bold).
    * Set form section headers (`.section-title`) to **`18px`** and weight to **`600`** (semi-bold).
    * Set form labels to **`14px`** and weight to **`500`** (medium).
    * Set input/select text to **`14px`** and weight to **`400`** (regular), using tabular numbers alignment.
    * Set items table headers to **`14px`** and weight to **`600`** (semi-bold) and items table cell contents to **`13px`** / **`400`**.

---

## 2. Framework & Library Fixes (Antigravity)

### Bcrypt & Passlib Compatibility Fix
* **Files:** [main.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/main.py) and [auth.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/auth.py)
* **Problem:** System Python package running `bcrypt >= 5.0.0` caused two main issues with `passlib`:
  1. `AttributeError: module 'bcrypt' has no attribute '__about__'` during version identification.
  2. `ValueError: password cannot be longer than 72 bytes, truncate manually if necessary` because newer `bcrypt` versions strictly validate maximum input byte sizes rather than truncating them silently, crashing the passlib startup detection sequence.
* **Fix:** Injected a global monkeypatch at the entrypoint of the application:
  ```python
  # Monkeypatch bcrypt to fix passlib compatibility with bcrypt >= 4.0.0 / 5.0.0
  import bcrypt
  
  _original_hashpw = bcrypt.hashpw
  def _patched_hashpw(password, salt):
      if isinstance(password, str):
          password_bytes = password.encode('utf-8')
      else:
          password_bytes = password
      if len(password_bytes) > 72:
          password_bytes = password_bytes[:72]
      return _original_hashpw(password_bytes, salt)
  bcrypt.hashpw = _patched_hashpw

  _original_checkpw = bcrypt.checkpw
  def _patched_checkpw(password, hashed_password):
      if isinstance(password, str):
          password_bytes = password.encode('utf-8')
      else:
          password_bytes = password
      if len(password_bytes) > 72:
          password_bytes = password_bytes[:72]
      return _original_checkpw(password_bytes, hashed_password)
  bcrypt.checkpw = _patched_checkpw

  # Add __about__ module to avoid AttributeError warning
  if not hasattr(bcrypt, "__about__"):
      bcrypt.__about__ = type('About', (object,), {'__version__': bcrypt.__version__})
  ```

### Bugfixes & UI Updates (Current Session)
* **Sales Person Form UI & Logic (`SalesPersonForm.jsx`)**:
  * **API Resilience**: Added individual `.catch()` handlers inside the `Promise.all()` fetching block so that a single failed endpoint (e.g., `401 Unauthorized` on `/api/users`) doesn't crash the entire form initialization.
  * **Dropdown Filtering**: Filtered the *Parent Sales Person* dropdown options to only display records where `is_group === true`.
  * **Layout Changes**: Removed the "Target Monthly Distribution" table from the UI layout, keeping only the primary "Sales Person Targets" table.
* **User Creation Backend (`users.py`)**:
  * **Foreign Key Violation Fix**: Added a check during user creation to ensure the `company_id` extracted from the active session's JWT actually exists in the `companies` table. If the ID is stale or deleted, the user's `company_id` safely defaults to `None`.
* **Database Sequence Desync (`users` table)**:
  * **Unique Key Violation Fix**: Created and executed `fix_seq.py` to fix a PostgreSQL sequence mismatch where the auto-incrementing ID for the `users` table got stuck on `id=3` due to manual DB manipulation. This resynchronized the sequence (`users_id_seq`) with the max ID of the `users` table.

---

### Sales Person Targets — Item Group Dropdown (2026-07-02)
* **File:** [SalesPersonForm.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/salesperson/SalesPersonForm.jsx)
* **Changes**:
  * **Item Group Dropdown**: Changed the `Item Group` column in the **Sales Person Targets** child table from a free-text input to a `<select>` dropdown.
    * Fetches all item groups from the API endpoint `GET /api/items/groups/?limit=500` on component mount via a dedicated `fetchItemGroups()` async function.
    * Dropdown lists all available item group names.
    * Added a **"+ Create New Item Group"** option (styled in blue, value `__create_new__`) at the bottom of the dropdown.
  * **Create New Item Group Modal**: Integrated the existing [`ItemGroupCreate`](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/item/ItemGroupCreate.jsx) modal component.
    * Selecting "+ Create New Item Group" in the dropdown opens the `ItemGroupCreate` modal.
    * After a new group is saved (`onSuccess` callback), `fetchItemGroups()` is called to refresh the dropdown list automatically, then the modal is closed.
  * **`GridTable` Component Updated**: Enhanced the internal `select` handler inside `GridTable` to detect the special `__create_new__` sentinel value and call the column's `onCreateNew` callback instead of updating the row state.
  * **State Added**:
    * `itemGroups` — array of item group name strings.
    * `showItemGroupModal` — boolean controlling the `ItemGroupCreate` modal visibility.
  * **Import Added**: `import ItemGroupCreate from "../item/ItemGroupCreate";`

---

### Fiscal Year Module (2026-07-02)
* **New Files:**
  * [FiscalYearForm.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/fiscalyear/FiscalYearForm.jsx)
  * [fiscal_year.py (API)](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/api/fiscal_year.py)
* **Modified Files:**
  * [models.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/models.py) — Added `FiscalYearDB` and `FiscalYearCompanyDB` ORM models.
  * [schemas.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/schemas.py) — Added `FiscalYearBase`, `FiscalYearCreate`, `FiscalYear`, `FiscalYearCompanyBase`, `FiscalYearCompanyCreate`, `FiscalYearCompany` Pydantic schemas.
  * [main.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/main.py) — Registered `fiscal_year.router`.
  * [UserRouter.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/Routes/UserRouter.jsx) — Added route `path="/fiscal-year/new"` pointing to `FiscalYearForm`.
* **Changes**:
  * **Backend — `models.py`**: Added 2 new SQLAlchemy ORM models:
    | Model | Table | Purpose |
    |---|---|---|
    | `FiscalYearDB` | `fiscal_years` | Master record — year name, disabled flag, short/long year flag, start/end dates |
    | `FiscalYearCompanyDB` | `fiscal_year_companies` | Child rows — one company per fiscal year |
    * `FiscalYearCompanyDB` is cascaded (`all, delete-orphan`) from `FiscalYearDB`.
  * **Backend — `api/fiscal_year.py`**: New `APIRouter` with prefix `/api` and tag `Fiscal Year`:
    * `POST /api/fiscal-years/` — Create a new fiscal year with nested company rows.
    * `GET /api/fiscal-years/` — List all fiscal years (paginated).
    * `GET /api/fiscal-years/{id}` — Fetch a single fiscal year by ID.
    * `PUT /api/fiscal-years/{id}` — Update fiscal year and replace company child rows.
    * `DELETE /api/fiscal-years/{id}` — Delete fiscal year (cascades to companies).
    * All endpoints require JWT authentication via `get_current_user`.
    * **Fix**: Replaced the incorrect standalone `FastAPI()` app instance with a proper `APIRouter` so `main.py`'s `include_router` works correctly.
  * **Frontend — `FiscalYearForm.jsx`**: Completely rewritten to match project theme:
    * **Removed**: Tailwind CSS classes, floating button, blue header bar.
    * **Added**: Vanilla CSS `<style>` block with Inter font and project green (`#099268`) brand color.
    * **Layout**: Top action bar (title + Cancel/Save buttons), two cards:
      * *Card 1*: Year Name (text), Disabled (checkbox), Is Short/Long Year (checkbox with helper text "More/Less than 12 months."), Year Start Date, Year End Date in a 2-column grid.
      * *Card 2*: Companies child table with No./Company columns, empty state, "+ Add Row" button and ✕ remove button per row.
    * **API**: Submits to `${API_BASE_URL}/fiscal-years/` with Bearer token auth; Cancel navigates back.
    * **Validation**: Client-side checks for required fields (Year Name, Start Date, End Date) before submit.

---

### Fiscal Year — Company Dropdown in Companies Table (2026-07-02)
* **File:** [FiscalYearForm.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/fiscalyear/FiscalYearForm.jsx)
* **Changes**:
  * **Company Dropdown**: Changed the `Company` column in the Companies child table from a free-text input to a `<select>` dropdown.
    * Fetches all companies from `GET /api/companies` on component mount via `fetchCompanies()`.
    * Dropdown lists all company names from the backend.
    * Added **"+ Create New Company"** option (styled in blue, sentinel value `__create_new__`) at the bottom.
  * **Create New Company Modal**: Integrated the existing [`CompanyCreateModal`](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/company/CompanyCreateModal.jsx).
    * Selecting "+ Create New Company" opens the `CompanyCreateModal`.
    * On `onSubmit` callback, `fetchCompanies()` refreshes the dropdown list and the modal closes.
  * **CSS Updated**: Replaced `.fy-table td input[type="text"]` selector with `.fy-table td select` to style the new dropdown consistently.
  * **State Added**:
    * `companyList` — array of company name strings fetched from API.
    * `showCompanyModal` — boolean controlling the `CompanyCreateModal` visibility.
  * **Import Added**: `import CompanyCreateModal from "../company/CompanyCreateModal";`

---

### Sales Person Targets — Fiscal Year Dropdown (2026-07-02)
* **File:** [SalesPersonForm.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/salesperson/SalesPersonForm.jsx)
* **Changes**:
  * **Fiscal Year Dropdown**: Changed the `Fiscal Year` column in the **Sales Person Targets** table from a free-text input to a `<select>` dropdown.
    * Fetches all fiscal years from `GET /api/fiscal-years/` on component mount via `fetchFiscalYears()`.
    * Lists all `year_name` values from the response.
    * Added **"+ Create New Fiscal Year"** option that opens `/fiscal-year/new` in a new browser tab (`window.open`).
  * **State Added**: `fiscalYears` — array of year name strings.
  * **`GridTable` reuse**: The existing `select` type with `onCreateNew` callback support already handles the sentinel value `__create_new__`.

### Fiscal Year Backend — Router Fix (2026-07-02)
* **File:** [fiscal_year.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/api/fiscal_year.py)
* **Fix**: Changed router pattern from `prefix="/api"` (double `/api` with `API_BASE_URL`) to `prefix="/api/fiscal-years"` matching the project's standard pattern (e.g., `sales_person.py`). Routes use `/` and `/{id}` paths. Uses `SessionLocal` directly instead of `get_db` dependency for consistency.
* **Impact**: All `POST/GET/PUT/DELETE /api/fiscal-years/` endpoints now resolve correctly.

---

### GridTable Component — Custom "+ Create New" Option Text (2026-07-02)
* **File:** [SalesPersonForm.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/salesperson/SalesPersonForm.jsx)
* **Changes**:
  * **Custom Option Text**: Added a `createNewText` field to column configuration objects of type `select`.
  * **Render Logic**: Updated `GridTable` to render `{c.createNewText || \`+ Create New \${c.label}\`}`.
  * **Result**:
    * **Item Group** dropdown shows: `+ Create New Item Group`
    * **Fiscal Year** dropdown shows: `+ Create New Fiscal Year` (opens in the same tab via `navigate`).

---

### Sidebar Navigation — Added "Sales Person" Module (2026-07-02)
* **File:** [Sidebar.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/Sidebar.jsx)
* **Changes**:
  * Added a new navigation item for **Sales Person** to the sidebar menu items list (`menuItems`).
  * Configured it with the path `/salesperson` and a user profile icon.
  * Clicking this menu item navigates the user to the sales person list screen.

---

### Sidebar Navigation — Quotes Route Mismatch Fixed (2026-07-02)
* **File:** [Sidebar.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/Sidebar.jsx)
* **Changes**:
  * Corrected the path mapping for the **Quotes** navigation link from `/quotes` to `/quotations`.
  * This matches the route configured in `UserRouter.jsx` (`/quotations`), resolving the navigation issue when clicking "Quotes".

---

### Sales Person List — Filter Relocation to Horizontal Bar (2026-07-02)
* **File:** [SalesPersonList.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/salesperson/SalesPersonList.jsx)
* **Changes**:
  * **Removed Left Sidebar**: Completely deleted the left `.sl-sidebar` container.
  * **Top Bar Filters Integration**: Integrated Status and Is Group dropdown filters directly inside the top action bar next to the search input, using compact `Status: All` and `Is Group: All` labels directly inside the dropdown option text. Removed the temporary horizontal `.sl-filterbar` container completely.
  * **Removed Filter Button**: Deleted the redundant "Filter" toggle button from the top navigation action bar.
  * **Sidebar Component Integrated**: Imported and rendered the `<Sidebar currentModule="salesperson" />` component on the left side of the root layout to align with global navigation.

---

### Sidebar Navigation — Orders Route Mismatch Fixed (2026-07-02)
* **File:** [Sidebar.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/Sidebar.jsx)
* **Changes**:
  * This matches the route configured in `UserRouter.jsx` (`/sales-orders`), resolving the navigation issue when clicking "Orders".

---

### Sales Orders List — Sidebar Component Integrated (2026-07-02)
* **File:** [ListSalesOrder.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/SalesOrder/ListSalesOrder.jsx)
* **Changes**:
  * Imported and rendered the global `Sidebar` component (`<Sidebar currentModule="orders" />`) on the left.
  * Added a `.so-root` container to act as a Flexbox layout wrapper, restricting the main content area (`.list-container`) to be scrollable next to the fixed sidebar.

---

### Cost Center API & Database Alignment (2026-07-03)
* **File:** [cost_center.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/api/cost_center.py)
* **Changes**:
  * Refactored endpoints to match the standard `/api/cost-centers` route structure expected by the frontend.
  * Replaced hardcoded tenant references with dynamic `db.active_schema` resolution.
  * Added `to_response_dict()` helper to smoothly translate between backend snake_case properties and PostgreSQL camelCase columns (`costCenterName`, `isGroup`, etc).
  
* **File:** [schemas.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/schemas.py)
* **Changes**:
  * Removed duplicate camelCase `CostCenterBase` definitions.
  * Set `created_at` and `updated_at` properties to `Optional[datetime]` inside `CostCenterResponse`. This resolves the `500 Internal Server Error` caused by missing timestamps in the database response.
  
* **File:** [database.py](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_backend/app/database.py)
* **Changes**:
  * Fixed `after_begin` event listener by safely removing hardcoded Windows filepath debug logging (`debug_schema.log`) which caused errors during HTTP transactions.

---

### Cost Center Creation UI & Sub-Navigation Flow (2026-07-03)
* **File:** [CostCenterForm.jsx (Page)](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/CostCenter/CostCenterForm.jsx)
* **Changes**:
  * Implemented historical back-navigation logic inside the Save success and Back buttons.
  * Checks `sessionStorage.getItem("navigatingFromItemModal")`. If `true`, the form stores the saved cost center's name into `lastCreatedCostCenter` in `sessionStorage`, and calls `navigate(-1)` instead of redirecting to the `/cost-centers` list.
  
* **File:** [ItemModal.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/item/ItemModal.jsx)
* **Changes**:
  * Updated the initial state loader inside `useState` to intercept returns from the Cost Center creation page.
  * Retrieves `lastCreatedCostCenter` from `sessionStorage` and actively binds it to `formData.cost_center`, ensuring seamless auto-population of the newly created cost center without losing previously filled item properties.
  
* **File:** [AccountModal.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/accounts/AccountModal.jsx)
* **Changes**:
  * Enhanced the save callback method to reliably parse the success response JSON and pass the returned account object accurately to the `onSuccess` dispatcher.

---

### React Router History Stack & Navigation Bug Fix (2026-07-03)
* **File:** [ItemModal.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/item/ItemModal.jsx)
* **Changes**:
  * Upgraded `saveModalState()` to inject a new property into `sessionStorage`: `itemModalReturnPath`. This captures the exact active URL string (`window.location.pathname + window.location.search`) right before the user leaves the Item Modal.
  * Migrated the cost center `onCreateNew` callback from an inline sub-modal back to full page navigation (`handleNavigateToCreateCostCenter`).
  * **Race Condition Fix**: Removed `window.location.hash = ''` from the `navigateAway` function. Manually resetting the hash was synchronously firing a `popstate` event that immediately executed the modal cleanup hook, deleting the `navigatingFromItemModal` flag from `sessionStorage` before the Cost Center page even had a chance to mount.
  * **React Strict Mode Double-Fire Bug Fix**: Introduced `initializedRef` (`useRef`) to prevent the primary `useEffect` on-mount hook from executing twice. In React development mode, `useEffect` was double-firing; the first pass correctly restored the form state and cleared the `sessionStorage` navigation flags, but the second pass saw the flags were missing and aggressively reverted the form back to blank `INITIAL_FORM` data, instantly wiping out the newly created Cost Center.

* **File:** [CostCenterForm.jsx (Page)](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/CostCenter/CostCenterForm.jsx)
* **Changes**:
  * Removed `navigate(-1)` from the Save success block and Back button logic due to unreliability in the React Router history stack when users refresh, open new tabs, or trigger Vite hot-reloads.
  * Replaced it with explicit absolute routing: retrieves `itemModalReturnPath` from `sessionStorage` and executes `navigate(returnPath, { replace: true })`, guaranteeing foolproof back-navigation to the precise Item page URL (e.g. `/items/new`) and carrying the created Cost Center context without fail.

---

### Opportunity Creation UI — Item Reload Bug Fix (2026-07-04)
* **File:** [CreateOpportunityPage.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/opportunity/CreateOpportunityPage.jsx)
* **Changes**:
  * Extracted the `fetchItems` data-fetching logic out of the initial `useEffect` on-mount block to make it an independent, reusable async function.
  * Replaced the aggressive `window.location.reload()` page refresh upon successful Item Creation inside the `ItemModal` submission handler with a direct call to `fetchItems()`.
  * **Result**: Newly created items now seamlessly fetch and appear in the Item Dropdown options instantaneously, without forcing a full page reload that previously wiped out all unsaved form progress on the Opportunity page.

### Opportunity Creation UI — Item Auto-Selection & State Persistence Fix (2026-07-04)
* **File:** [CreateOpportunityPage.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/opportunity/CreateOpportunityPage.jsx)
* **File:** [ItemModal.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/item/ItemModal.jsx)
* **Changes**:
  * **State Preservation Bug Fix (`CreateOpportunityPage`)**: Found and fixed a critical bug where the `items` array state was hardcoded to initialize to `[]`. This caused all previously added rows in the Items table to be permanently lost whenever the user navigated away to the `/items/new` page and came back. Fixed this by storing and restoring the `items` state in `sessionStorage` (as `oppItemsData`), matching how `formData` is handled.
  * **Context Passing via `sessionStorage` (`CreateOpportunityPage`)**: Updated the `+ Create a new Item` dropdown button logic. Before executing `navigate('/items/new')`, it now securely saves the active row ID (`oppCreatingItemRowId`) and the exact current URL path (`oppReturnUrl`) into `sessionStorage`.
  * **Intercepting Save Navigation (`ItemModal`)**: Modified the save success block (`response.ok`). Instead of blindly executing the default `onSubmit` (which navigates back to the general `/items` list), it now detects if `oppReturnUrl` exists. If true, it saves the newly created item payload into `sessionStorage` (as `oppCreatedItem`) and executes `navigate(oppReturnUrl, { replace: true })` to instantly transport the user back to their active Opportunity form.
  * **Seamless Auto-Fill (`CreateOpportunityPage`)**: Added a new `useEffect` hook that triggers instantly upon returning from the Item creation page. It retrieves `oppCreatedItem` and `oppCreatingItemRowId`, parses the newly created item's data, and uses `handleItemChange` wrapped in a `setTimeout` (to guarantee synchronization with form state restoration) to automatically populate the `itemCode`, `description`, and `rate` fields into the precise row the user had originally clicked from. Clean up (`removeItem`) is done immediately afterward.

### Item Group Creation — Payload Formatting & Error Handling Fixes (2026-07-04)
* **File:** [ItemGroupCreate.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/item/ItemGroupCreate.jsx)
* **Changes**:
  * **Payload Validation Bypass**: The backend (FastAPI) strictly required numeric or null values for specific tax fields (like `min_net_rate` and `max_net_rate`). However, the frontend was forwarding empty strings (`""`) from untouched inputs, resulting in a `422 Unprocessable Entity` validation crash. Addressed this by implementing an explicit `.map()` transformation on `filteredTaxes` just before submission, guaranteeing all empty strings are appropriately converted to `null` or valid float types.
  * **React Crash Prevention**: Discovered that a `422` error from the API returned a raw JSON object array representing the validation constraints. The frontend `catch/else` logic attempted to inject this raw array directly into a `setError()` state, which immediately crashed the React application when rendering the `{error}` prop in the UI ("Objects are not valid as a React child"). Patched the error handling block to safely intercept and parse `err.detail` into a clean, human-readable comma-separated string message.

### Item Modal — Price List Auto-Fill Fix (2026-07-04)
* **File:** [ItemModal.jsx](file:///c:/Users/sradh/OneDrive/Desktop/CRM/crm-test/crm_frontend/src/components/item/ItemModal.jsx)
* **Changes**:
  * **Missing Auto-Fill Logic Fixed**: Inside the "Price Lists" data table, attempting to create a new Price List successfully saved it, but left the active dropdown field empty. This was resolved similarly to previous auto-fill bugs by capturing the active row.
  * **Row Index Tracking**: Upgraded the reusable `DataTable` logic (`onCreateNew`) to formally pass the `index` argument up to the parent component.
  * **State Interception**: Implemented `pendingPriceListRowIndex` state inside `ItemModal`. When the `PriceListModal` returns success, the submit handler leverages this state index to insert the newly created price list directly into the specific data table row using `handlePriceListItemChange`.
  * **Name vs ID Binding**: Adjusted the insertion logic to correctly pass `found.price_list_name` into the row instead of the raw primary key `found.id`, as the dropdown utilizes string names for its options.
