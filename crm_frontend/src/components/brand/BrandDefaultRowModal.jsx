import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Copy, Keyboard } from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";

const modalCss = `
  .brand-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    padding: 20px;
  }
  .brand-modal-container {
    width: 100%;
    max-width: 960px;
    max-height: 90vh;
    background: var(--clp-card-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    box-shadow: var(--clp-card-elevated-shadow, 0 20px 50px rgba(0, 0, 0, 0.25));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: var(--clp-font-family, 'Inter', sans-serif);
  }
  .brand-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 20px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-header-bg, #ffffff);
    flex-shrink: 0;
  }
  .brand-modal-title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
  }
  .brand-modal-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .brand-rect-btn {
    height: 30px;
    padding: 0 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-btn-ghost-bg, #f1f5f9);
    color: var(--clp-btn-ghost-text, #334155);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.15s ease;
  }
  .brand-rect-btn:hover {
    background: var(--clp-btn-ghost-hover, #e2e8f0);
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .brand-rect-btn-danger {
    background: #dc2626 !important;
    border-color: #dc2626 !important;
    color: #ffffff !important;
  }
  .brand-rect-btn-danger:hover {
    background: #b91c1c !important;
    border-color: #b91c1c !important;
  }
  .brand-modal-body {
    padding: 20px 24px;
    overflow-y: auto;
    flex: 1;
    background: var(--clp-card-bg, #ffffff);
  }
  .brand-modal-section-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin: 0 0 14px 0;
  }
  .brand-modal-divider {
    border: none;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    margin: 20px 0;
  }
  .brand-modal-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 20px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-header-bg, #ffffff);
    flex-shrink: 0;
  }
  .brand-kbd {
    display: inline-block;
    padding: 2px 8px;
    font-size: 11px;
    font-weight: 600;
    color: var(--clp-text-secondary, #475569);
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 4px !important;
    font-family: inherit;
  }
`;

const LinkField = ({
    label,
    required = false,
    value,
    onChange,
    options = [],
    placeholder,
    onCreateNew,
    createNewText,
}) => (
    <div>
        <label className="clp-label" style={{ display: "block", marginBottom: "6px" }}>
            {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
        </label>
        <SearchableSelect
            value={value || ""}
            onChange={onChange}
            options={options.map((opt) => ({ value: opt, label: opt }))}
            placeholder={placeholder || `Select ${label}`}
            onCreateNew={onCreateNew}
            createNewText={createNewText}
            className="clp-select"
        />
    </div>
);

const BrandDefaultRowModal = ({
    row,
    rowIndex,
    totalRows,
    onChangeField,
    onDelete,
    onInsertBelow,
    onInsertAbove,
    onDuplicate,
    onMoveRow,
    onSelectRow,
    onClose,
    onNavigateToCreate,
    lookups,
}) => {
    const navigate = useNavigate();
    const goCreate = (path, fieldName) => {
        if (onNavigateToCreate) {
            onNavigateToCreate(path, fieldName);
        } else {
            navigate(path);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
            } else if (e.ctrlKey && e.key === "ArrowUp") {
                e.preventDefault();
                if (rowIndex > 0) onSelectRow(rowIndex - 1);
            } else if (e.ctrlKey && e.key === "ArrowDown") {
                e.preventDefault();
                if (rowIndex < totalRows - 1) onSelectRow(rowIndex + 1);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [rowIndex, totalRows, onClose, onSelectRow]);

    if (!row) return null;

    return (
        <>
            <style>{modalCss}</style>
            <div className="brand-modal-overlay" onClick={onClose}>
                <div className="brand-modal-container" onClick={(e) => e.stopPropagation()}>
                    {/* Modal Header */}
                    <div className="brand-modal-header">
                        <h3 className="brand-modal-title">Editing Row #{rowIndex + 1}</h3>
                        <div className="brand-modal-actions">
                            <button
                                type="button"
                                onClick={onDelete}
                                className="brand-rect-btn brand-rect-btn-danger"
                            >
                                Delete
                            </button>
                            <button type="button" onClick={onInsertBelow} className="brand-rect-btn">
                                Insert Below
                            </button>
                            <button type="button" onClick={onInsertAbove} className="brand-rect-btn">
                                Insert Above
                            </button>
                            <button type="button" onClick={onDuplicate} className="brand-rect-btn">
                                <Copy size={12} />
                                Duplicate
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    const target = window.prompt(
                                        `Move row #${rowIndex + 1} to position (1-${totalRows}):`,
                                        String(rowIndex + 1)
                                    );
                                    if (target) {
                                        const idx = parseInt(target, 10) - 1;
                                        if (!Number.isNaN(idx) && idx >= 0 && idx < totalRows) {
                                            onMoveRow(rowIndex, idx);
                                        }
                                    }
                                }}
                                className="brand-rect-btn"
                            >
                                Move
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                title="Close"
                                className="brand-rect-btn"
                                style={{ width: "30px", padding: 0, justifyContent: "center" }}
                            >
                                <ChevronDown size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Modal Body */}
                    <div className="brand-modal-body">
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 28px", marginBottom: "20px" }}>
                            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                <LinkField
                                    label="Company"
                                    required
                                    value={row.company}
                                    onChange={(val) => onChangeField("company", val)}
                                    options={lookups.companies}
                                    onCreateNew={() => goCreate("/companies/new", "company")}
                                    createNewText="+ Create a new Company"
                                />
                                <LinkField
                                    label="Default Warehouse"
                                    value={row.default_warehouse}
                                    onChange={(val) => onChangeField("default_warehouse", val)}
                                    options={lookups.warehouses}
                                    onCreateNew={() => goCreate("/warehouses/new", "default_warehouse")}
                                    createNewText="+ Create a new Warehouse"
                                />
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                                <LinkField
                                    label="Default Price List"
                                    value={row.default_price_list}
                                    onChange={(val) => onChangeField("default_price_list", val)}
                                    options={lookups.priceLists}
                                    onCreateNew={() => goCreate("/price-lists/new", "default_price_list")}
                                    createNewText="+ Create a new Price List"
                                />
                                <LinkField
                                    label="Default Discount Account"
                                    value={row.default_discount_account}
                                    onChange={(val) => onChangeField("default_discount_account", val)}
                                    options={lookups.accounts}
                                    onCreateNew={() => goCreate("/accounts/new", "default_discount_account")}
                                    createNewText="+ Create a new Account"
                                />
                                <LinkField
                                    label="Default Inventory Account"
                                    value={row.default_inventory_account}
                                    onChange={(val) => onChangeField("default_inventory_account", val)}
                                    options={lookups.accounts}
                                    onCreateNew={() => goCreate("/accounts/new", "default_inventory_account")}
                                    createNewText="+ Create a new Account"
                                />
                                <LinkField
                                    label="Inventory Account Currency"
                                    value={row.inventory_account_currency}
                                    onChange={(val) => onChangeField("inventory_account_currency", val)}
                                    options={lookups.currencies}
                                    onCreateNew={() => goCreate("/currencies/new", "inventory_account_currency")}
                                    createNewText="+ Create a new Currency"
                                />
                            </div>
                        </div>

                        <hr className="brand-modal-divider" />

                        {/* Purchase Defaults */}
                        <div>
                            <h4 className="brand-modal-section-title">Purchase Defaults</h4>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px 18px" }}>
                                <LinkField
                                    label="Default Buying Cost Center"
                                    value={row.buying_cost_center}
                                    onChange={(val) => onChangeField("buying_cost_center", val)}
                                    options={lookups.costCenters}
                                    onCreateNew={() => goCreate("/cost-centers/new", "buying_cost_center")}
                                    createNewText="+ Create a new Cost Center"
                                />
                                <LinkField
                                    label="Default Expense Account"
                                    value={row.expense_account}
                                    onChange={(val) => onChangeField("expense_account", val)}
                                    options={lookups.accounts}
                                    onCreateNew={() => goCreate("/accounts/new", "expense_account")}
                                    createNewText="+ Create a new Account"
                                />
                                <LinkField
                                    label="Purchase Expense Account"
                                    value={row.purchase_expense_account}
                                    onChange={(val) => onChangeField("purchase_expense_account", val)}
                                    options={lookups.accounts}
                                    onCreateNew={() => goCreate("/accounts/new", "purchase_expense_account")}
                                    createNewText="+ Create a new Account"
                                />
                                <LinkField
                                    label="Default Supplier"
                                    value={row.default_supplier}
                                    onChange={(val) => onChangeField("default_supplier", val)}
                                    options={lookups.suppliers}
                                    onCreateNew={() => goCreate("/create-supplier", "default_supplier")}
                                    createNewText="+ Create a new Supplier"
                                />
                                <LinkField
                                    label="Default Provisional Account (Service)"
                                    value={row.default_provisional_account}
                                    onChange={(val) => onChangeField("default_provisional_account", val)}
                                    options={lookups.accounts}
                                    onCreateNew={() => goCreate("/accounts/new", "default_provisional_account")}
                                    createNewText="+ Create a new Account"
                                />
                                <LinkField
                                    label="Purchase Expense Contra Account"
                                    value={row.purchase_expense_contra_account}
                                    onChange={(val) => onChangeField("purchase_expense_contra_account", val)}
                                    options={lookups.accounts}
                                    onCreateNew={() => goCreate("/accounts/new", "purchase_expense_contra_account")}
                                    createNewText="+ Create a new Account"
                                />
                            </div>
                        </div>

                        <hr className="brand-modal-divider" />

                        {/* Sales Defaults */}
                        <div>
                            <h4 className="brand-modal-section-title">Sales Defaults</h4>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 24px" }}>
                                <LinkField
                                    label="Default Selling Cost Center"
                                    value={row.selling_cost_center}
                                    onChange={(val) => onChangeField("selling_cost_center", val)}
                                    options={lookups.costCenters}
                                    onCreateNew={() => goCreate("/cost-centers/new", "selling_cost_center")}
                                    createNewText="+ Create a new Cost Center"
                                />
                                <LinkField
                                    label="Default Income Account"
                                    value={row.income_account}
                                    onChange={(val) => onChangeField("income_account", val)}
                                    options={lookups.accounts}
                                    onCreateNew={() => goCreate("/accounts/new", "income_account")}
                                    createNewText="+ Create a new Account"
                                />
                            </div>
                        </div>

                        <hr className="brand-modal-divider" />

                        {/* Cost of Goods Sold */}
                        <div>
                            <h4 className="brand-modal-section-title">Cost of Goods Sold</h4>
                            <div style={{ maxWidth: "440px" }}>
                                <LinkField
                                    label="Default COGS Account"
                                    value={row.default_cogs_account}
                                    onChange={(val) => onChangeField("default_cogs_account", val)}
                                    options={lookups.accounts}
                                    onCreateNew={() => goCreate("/accounts/new", "default_cogs_account")}
                                    createNewText="+ Create a new Account"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Modal Footer */}
                    <div className="brand-modal-footer">
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "var(--clp-text-secondary, #475569)" }}>
                            <Keyboard size={15} />
                            <span>Shortcuts:</span>
                            <kbd className="brand-kbd">Ctrl + Up</kbd>
                            <span>·</span>
                            <kbd className="brand-kbd">Ctrl + Down</kbd>
                            <span>·</span>
                            <kbd className="brand-kbd">ESC</kbd>
                        </div>
                        <button type="button" onClick={onInsertBelow} className="brand-rect-btn">
                            Insert Below
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default BrandDefaultRowModal;
