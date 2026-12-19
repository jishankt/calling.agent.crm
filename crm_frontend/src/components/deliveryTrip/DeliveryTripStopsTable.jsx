import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React from "react";
import { Plus, Trash2 } from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";

const DeliveryTripStopsTable = ({ stops = [], setStops, customers = [], addresses = [], onAddCustomer, onAddAddress, isReadOnly }) => {
    const handleStopChange = (id, field, value) => {
        setStops(stops.map(stop => stop.id === id ? { ...stop, [field]: value } : stop));
    };

    const addStop = () => {
        setStops([...stops, { id: Date.now(), customer: "", address_name: "", locked: false, delivery_note: "", estimated_arrival: "" }]);
    };

    const removeStop = (id) => {
        const target = stops.find(s => s.id === id);
        if (target?.locked) return;
        setStops(stops.filter(stop => stop.id !== id));
    };

    return (
        <div className="pl-table-section">
            <div className="pl-table-wrapper so-table-wrap">
                <table className="pl-table so-table">
                    <thead>
                        <tr>
                            <th style={{ width: '40px', textAlign: 'center' }}>
                                <input type="checkbox" className="pl-checkbox" disabled={isReadOnly} />
                            </th>
                            <th style={{ width: '40px', textAlign: 'center' }}>No.</th>
                            <th style={{ width: '22%' }}>Customer</th>
                            <th style={{ width: '22%' }}>Address Name</th>
                            <th style={{ width: '70px', textAlign: 'center' }}>Locked</th>
                            <th>Delivery Note</th>
                            <th style={{ width: '180px' }}>Estimated Arrival</th>
                            <th style={{ width: '50px', textAlign: 'center' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stops.length === 0 ? (
                            <tr>
                                <td colSpan="8">
                                    <div className="pl-empty-table">
                                        No delivery stops added yet. Click &quot;Add Row&quot; below to add your first stop.
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            stops.map((stop, index) => (
                                <tr key={stop.id}>
                                    <td style={{ textAlign: 'center' }}>
                                        <input type="checkbox" className="pl-checkbox" disabled={isReadOnly} />
                                    </td>
                                    <td style={{ textAlign: 'center', color: 'var(--pl-text-muted, #64748b)', fontSize: '11px', fontWeight: 600 }}>
                                        {index + 1}
                                    </td>
                                    <td>
                                        <SearchableSelect
                                            value={stop.customer}
                                            onChange={(val) => handleStopChange(stop.id, 'customer', val)}
                                            options={Array.isArray(customers) ? customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name })) : []}
                                            placeholder="Customer..."
                                            onCreateNew={onAddCustomer ? () => onAddCustomer(stop.id) : undefined}
                                            createNewText={`+ Create ${getDoctypeAlias('Customer')}`}
                                            isReadOnly={isReadOnly || Boolean(stop.locked)}
                                            usePortal={true}
                                        />
                                    </td>
                                    <td>
                                        <SearchableSelect
                                            value={stop.address_name}
                                            onChange={(val) => handleStopChange(stop.id, 'address_name', val)}
                                            options={Array.isArray(addresses) ? addresses.map(a => ({ value: a.address_title || a.name || a.id, label: a.address_title || a.name })) : []}
                                            placeholder="Address..."
                                            onCreateNew={onAddAddress ? () => onAddAddress(stop.id) : undefined}
                                            createNewText={`+ Create ${getDoctypeAlias('Address')}`}
                                            isReadOnly={isReadOnly || Boolean(stop.locked)}
                                            usePortal={true}
                                        />
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <div style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}>
                                            <ToggleSwitch
                                                id={`stop-locked-${stop.id}`}
                                                checked={Boolean(stop.locked)}
                                                onChange={(e) => handleStopChange(stop.id, 'locked', e.target.checked)}
                                                disabled={isReadOnly}
                                            />
                                        </div>
                                    </td>
                                    <td>
                                        <input
                                            className="pl-table-input so-ti"
                                            value={stop.delivery_note || ""}
                                            onChange={(e) => handleStopChange(stop.id, 'delivery_note', e.target.value)}
                                            placeholder="Delivery note..."
                                            disabled={isReadOnly || Boolean(stop.locked)}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            className="pl-table-input so-ti"
                                            type="datetime-local"
                                            value={stop.estimated_arrival || ""}
                                            onChange={(e) => handleStopChange(stop.id, 'estimated_arrival', e.target.value)}
                                            disabled={isReadOnly || Boolean(stop.locked)}
                                        />
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        {!isReadOnly && (
                                            <button
                                                type="button"
                                                className="pl-row-action-btn del-btn"
                                                onClick={() => removeStop(stop.id)}
                                                disabled={Boolean(stop.locked)}
                                                title={stop.locked ? "Unlock stop to remove" : "Remove Stop"}
                                                style={stop.locked ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            {!isReadOnly && (
                <div style={{ marginTop: '12px' }}>
                    <button type="button" className="pl-btn-secondary so-btn-ghost" onClick={addStop}>
                        <Plus size={13} /> Add Row
                    </button>
                </div>
            )}
        </div>
    );
};

export default DeliveryTripStopsTable;
