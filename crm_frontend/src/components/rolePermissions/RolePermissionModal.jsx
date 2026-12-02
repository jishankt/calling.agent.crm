import { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";
import "../../styles/clp-theme.css";

const FALLBACK_DOCTYPES = [
  'Account', 'Address', 'Bank', 'BankAccount', 'BankAccountSubtype', 'BankAccountType',
  'Batch', 'BOM', 'Campaign', 'Company', 'Contact', 'CostCenter', 'Country', 'CouponCode',
  'Currency', 'Customer', 'CustomerGroup', 'DeliveryNote', 'DeliveryTrip', 'Department',
  'Driver', 'DriverLicenseCategory', 'EmailAccount', 'EmailDomain', 'Employee',
  'Estimation', 'EstimationBasedOn', 'ExchangeRate', 'FiscalYear', 'Gender', 'Industry',
  'Item', 'ItemAttribute', 'ItemGroup', 'JournalEntry', 'JournalEntryTemplate',
  'LandedCostVoucher', 'Lead', 'LeaveBlockList', 'MarketSegment', 'MaterialRequest',
  'ModeOfPayment', 'Opportunity', 'OpportunityType', 'PaymentEntry', 'PaymentTerm',
  'PaymentTermsTemplate', 'PickList', 'PriceList', 'PrintFormat', 'Project',
  'ProjectTemplate', 'ProjectType', 'PurchaseInvoice', 'PurchaseOrder', 'PurchaseReceipt',
  'PurchaseTaxesTemplate', 'Quotation', 'SalesInvoice', 'SalesOrder', 'SalesPerson',
  'SalesReturn', 'SalesStage', 'SalesTaxesTemplate', 'Salutation', 'SerialNo', 'Source',
  'State', 'StockEntry', 'StockEntryType', 'StockReconciliation', 'SubcontractingOrder',
  'Supplier', 'SupplierGroup', 'SupplierQuotation', 'TaxCategory', 'TaxTemplate',
  'TermsAndConditions', 'Territory', 'UOM', 'User', 'UserGroup', 'Vehicle',
  'Warehouse', 'WarehouseType', 'WorkOrder'
];

const ACTIONS = ['Create', 'Read', 'Write', 'Delete', 'Submit', 'Cancel'];

export default function RolePermissionModal({ roleName, onClose, readOnly = false }) {
  const [doctypes, setDoctypes] = useState(FALLBACK_DOCTYPES);
  const [searchTerm, setSearchTerm] = useState("");
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPermissions();
  }, [roleName]);

  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // 1. Fetch dynamically registered DocTypes from backend
      let availableDts = [...FALLBACK_DOCTYPES];
      try {
        const dtRes = await fetch(`${API_BASE_URL}/role-permissions/doctypes`, { headers });
        if (dtRes.ok) {
          const dtData = await dtRes.json();
          if (Array.isArray(dtData.doctypes) && dtData.doctypes.length > 0) {
            availableDts = dtData.doctypes;
          }
        }
      } catch (err) {
        console.warn('Could not fetch dynamic doctypes, falling back to standard list:', err);
      }

      // 2. Fetch permissions for role
      const res = await fetch(`${API_BASE_URL}/role-permissions/${encodeURIComponent(roleName)}`, { headers });
      const data = await res.json();

      // If backend has permissions for any other DocTypes, merge them
      if (data.permissions && Array.isArray(data.permissions)) {
        data.permissions.forEach(p => {
          if (p.doctype && !availableDts.includes(p.doctype)) {
            availableDts.push(p.doctype);
          }
        });
      }

      availableDts.sort((a, b) => a.localeCompare(b));
      setDoctypes(availableDts);

      // Initialize all doctypes with default permissions (false by default)
      const permsObj = {};
      availableDts.forEach(doctype => {
        permsObj[doctype] = {
          doctype,
          can_read: false,
          can_create: false,
          can_write: false,
          can_delete: false,
          can_submit: false,
          can_cancel: false,
          create_if_owner: false,
          read_if_owner: false,
          write_if_owner: false,
          delete_if_owner: false,
          submit_if_owner: false,
          cancel_if_owner: false,
        };
      });

      // Override with existing permissions from backend
      if (data.permissions && Array.isArray(data.permissions)) {
        data.permissions.forEach(p => {
          if (permsObj[p.doctype]) {
            permsObj[p.doctype] = { ...permsObj[p.doctype], ...p };
          } else {
            permsObj[p.doctype] = p;
          }
        });
      }

      setPermissions(permsObj);
    } catch (err) {
      console.error('Error in fetchPermissions:', err);
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = (doctype, action, isOwner = false) => {
    const key = isOwner ? `${action.toLowerCase()}_if_owner` : `can_${action.toLowerCase()}`;
    setPermissions(prev => ({
      ...prev,
      [doctype]: {
        ...prev[doctype],
        doctype,
        [key]: !prev[doctype]?.[key]
      }
    }));
  };

  const selectAllForRow = (doctype, isChecked) => {
    setPermissions(prev => {
      const currentPerm = prev[doctype] || {};
      const updatedPerm = { ...currentPerm, doctype };

      // Set all action permissions
      ACTIONS.forEach(action => {
        updatedPerm[`can_${action.toLowerCase()}`] = isChecked;
      });

      // Set all owner restrictions
      updatedPerm.read_if_owner = isChecked;
      updatedPerm.write_if_owner = isChecked;
      updatedPerm.delete_if_owner = isChecked;
      updatedPerm.submit_if_owner = isChecked;
      updatedPerm.cancel_if_owner = isChecked;
      updatedPerm.create_if_owner = isChecked;

      return {
        ...prev,
        [doctype]: updatedPerm
      };
    });
  };

  const savePermissions = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const permissionsList = doctypes.map(doctype => {
        const p = permissions[doctype] || {};
        return {
          doctype,
          can_create: p.can_create || false,
          can_read: p.can_read || false,
          can_write: p.can_write || false,
          can_delete: p.can_delete || false,
          can_submit: p.can_submit || false,
          can_cancel: p.can_cancel || false,
          create_if_owner: p.create_if_owner || false,
          read_if_owner: p.read_if_owner || false,
          write_if_owner: p.write_if_owner || false,
          delete_if_owner: p.delete_if_owner || false,
          submit_if_owner: p.submit_if_owner || false,
          cancel_if_owner: p.cancel_if_owner || false,
        };
      });

      const res = await fetch(`${API_BASE_URL}/role-permissions/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role_name: roleName, permissions: permissionsList })
      });

      if (res.ok) {
        alert('Permissions saved successfully!');
        onClose();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || 'Failed to save permissions');
      }
    } catch (err) {
      console.error('Error in savePermissions:', err);
      alert('An error occurred while saving permissions.');
    } finally {
      setSaving(false);
    }
  };

  const filteredDoctypes = doctypes.filter(dt =>
    dt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white', borderRadius: '12px', width: '95%',
          maxWidth: '1400px', maxHeight: '90vh', display: 'flex',
          flexDirection: 'column', overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        }}
      >
        {/* Modal header */}
        <div style={{
          padding: '16px 28px', borderBottom: '1px solid #e2e8f0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          gap: '16px', flexWrap: 'wrap'
        }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', margin: 0 }}>
              {roleName}
            </h2>
            <p style={{ fontSize: '13px', color: '#94a3b8', margin: '4px 0 0' }}>
              Role Permissions Manager ({doctypes.length} Document Types)
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Search Document Type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '7px 14px',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '13px',
                width: '240px',
                outline: 'none',
              }}
            />

            {readOnly ? (
              <span style={{
                fontSize: '13px',
                color: '#64748b',
                background: '#f1f5f9',
                padding: '6px 14px',
                borderRadius: '6px',
                border: '1px solid #e2e8f0',
              }}>
                View Only
              </span>
            ) : (
              <button
                onClick={savePermissions}
                disabled={saving}
                style={{
                  padding: '8px 20px', background: '#1e293b', color: 'white',
                  border: 'none', borderRadius: '6px', cursor: 'pointer',
                  fontSize: '14px', fontWeight: '500',
                }}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            )}
            <button
              onClick={onClose}
              style={{
                padding: '8px 16px', background: 'white',
                border: '1px solid #e2e8f0', borderRadius: '6px',
                cursor: 'pointer', fontSize: '14px', color: '#64748b',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              Loading permissions...
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                {/* Main header row */}
                <tr style={{ background: '#f8fafc' }}>
                  <th style={{ padding: '12px 20px', border: '1px solid #e2e8f0', textAlign: 'left', fontWeight: '600', color: '#475569', minWidth: '160px' }}>
                    Document Type
                  </th>
                  <th style={{ padding: '12px 16px', border: '1px solid #e2e8f0', textAlign: 'center', fontWeight: '600', color: '#475569', width: '80px' }}>
                    Select All
                  </th>
                  <th style={{ padding: '12px 16px', border: '1px solid #e2e8f0', textAlign: 'center', fontWeight: '600', color: '#475569', width: '100px' }}>
                    If Owner
                  </th>
                  {ACTIONS.map(action => (
                    <th key={action} style={{ padding: '12px 8px', border: '1px solid #e2e8f0', textAlign: 'center', fontWeight: '600', color: '#475569' }}>
                      {action}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredDoctypes.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
                      No matching Document Types found
                    </td>
                  </tr>
                ) : (
                  filteredDoctypes.map((doctype, i) => {
                    const perm = permissions[doctype] || {};

                    // Check if all actions are selected
                    const allActionsSelected = ACTIONS.every(action =>
                      perm[`can_${action.toLowerCase()}`] === true
                    );

                    // Check if owner restriction is enabled
                    const isOwnerSelected =
                      perm.read_if_owner ||
                      perm.write_if_owner ||
                      perm.delete_if_owner ||
                      perm.submit_if_owner ||
                      perm.cancel_if_owner ||
                      perm.create_if_owner;

                    // Select All is checked only if both actions and owner are selected
                    const isSelectAllChecked = allActionsSelected && isOwnerSelected;

                    return (
                      <tr key={doctype} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                        <td style={{ padding: '12px 20px', border: '1px solid #e2e8f0', fontWeight: '500', color: '#1e293b' }}>
                          {doctype}
                        </td>

                        {/* Select All column - selects both actions AND owner */}
                        <td style={{ padding: '12px 16px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', justifyContent: 'center' }} title="Select all actions and owner restrictions">
                            <ToggleSwitch
                              id={`rpm-select-all-${doctype}`}
                              checked={isSelectAllChecked}
                              onChange={(e) => selectAllForRow(doctype, e.target.checked)}
                              disabled={readOnly}
                            />
                          </div>
                        </td>

                        {/* If Owner column - single column for all actions */}
                        <td style={{ padding: '12px 16px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
                            <ToggleSwitch
                              id={`rpm-owner-${doctype}`}
                              checked={isOwnerSelected}
                              onChange={(e) => {
                                const isChecked = e.target.checked;
                                // Update all owner restrictions at once
                                setPermissions(prev => ({
                                  ...prev,
                                  [doctype]: {
                                    ...prev[doctype],
                                    doctype,
                                    read_if_owner: isChecked,
                                    write_if_owner: isChecked,
                                    delete_if_owner: isChecked,
                                    submit_if_owner: isChecked,
                                    cancel_if_owner: isChecked,
                                    create_if_owner: isChecked,
                                  }
                                }));
                              }}
                              disabled={readOnly}
                            />
                          </div>
                        </td>

                        {/* Action toggles */}
                        {ACTIONS.map(action => {
                          const baseKey = `can_${action.toLowerCase()}`;
                          const isAllowed = perm[baseKey] || false;

                          return (
                            <td key={action} style={{ padding: '12px 8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                              <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
                                <ToggleSwitch
                                  id={`rpm-${doctype}-${action}`}
                                  checked={isAllowed}
                                  onChange={() => togglePermission(doctype, action, false)}
                                  disabled={readOnly}
                                />
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

