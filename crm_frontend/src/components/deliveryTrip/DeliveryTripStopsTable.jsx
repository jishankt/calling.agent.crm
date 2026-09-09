import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React from "react";
import { Plus, Trash2 } from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";

const DeliveryTripStopsTable = ({ stops, setStops, customers = [], addresses = [], onAddCustomer, onAddAddress, isReadOnly }) => {
    const handleStopChange = (id, field, value) => {
        setStops(stops.map(stop => stop.id === id ? { ...stop, [field]: value } : stop));
    };

    const addStop = () => {
        setStops([...stops, { id: Date.now(), customer: "", address_name: "", locked: false, delivery_note: "", estimated_arrival: "" }]);
    };

    const removeStop = (id) => {
        setStops(stops.filter(stop => stop.id !== id));
    };

    return (
        <div className="so-card">
            <div className="so-card-header" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="so-section-badge">3</div>
                    <span className="so-card-title">Delivery Stops</span>
                </div>

            </div>

            <div className="so-table-wrap" style={{ overflow: 'visible' }}>
                <table className="so-table">
                    <thead>
                        <tr>
                            <th style={{ width: '40px' }}><input type="checkbox" /></th>
                            <th style={{ width: '40px' }}>No.</th>
                            <th>Customer</th>
                            <th>Address Name</th>
                            <th style={{ textAlign: 'center' }}>Locked</th>
                            <th>Delivery Note</th>
                            <th>Estimated Arrival</th>
                            <th style={{ width: '60px' }}>✕</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stops.map((stop, index) => (
                            <tr key={stop.id}>
                                <td><input type="checkbox" /></td>
                                <td>{index + 1}</td>
                                <td style={{ minWidth: '180px' }}>
                                    <SearchableSelect
                                        value={stop.customer}
                                        onChange={(val) => handleStopChange(stop.id, 'customer', val)}
                                        options={Array.isArray(customers) ? customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name })) : []}
                                        placeholder="Customer..."
                                        onCreateNew={onAddCustomer}
                                        createNewText={`+ Create ${getDoctypeAlias('Customer')}`}
                                        isReadOnly={isReadOnly}
                                    />
                                </td>
                                <td style={{ minWidth: '180px' }}>
                                    <SearchableSelect
                                        value={stop.address_name}
                                        onChange={(val) => handleStopChange(stop.id, 'address_name', val)}
                                        options={Array.isArray(addresses) ? addresses.map(a => ({ value: a.address_title || a.name || a.id, label: a.address_title || a.name })) : []}
                                        placeholder="Address..."
                                        onCreateNew={onAddAddress}
                                        createNewText={`+ Create ${getDoctypeAlias('Address')}`}
                                        isReadOnly={isReadOnly}
                                    />
                                </td>
                                <td style={{ textAlign: 'center' }}><input type="checkbox" checked={stop.locked} onChange={(e) => handleStopChange(stop.id, 'locked', e.target.checked)} /></td>
                                <td><input className="so-ti" value={stop.delivery_note} onChange={(e) => handleStopChange(stop.id, 'delivery_note', e.target.value)} placeholder="Note..." /></td>
                                <td><input className="so-ti" type="datetime-local" value={stop.estimated_arrival} onChange={(e) => handleStopChange(stop.id, 'estimated_arrival', e.target.value)} /></td>
                                <td style={{ textAlign: 'center' }}>
                                    <button type="button" className="del-btn" onClick={() => removeStop(stop.id)}><Trash2 size={16} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div style={{ marginTop: '14px' }}>
                <button type="button" className="so-btn-ghost" onClick={addStop}>
                    <Plus size={14} /> Add Row
                </button>
            </div>
        </div>
    );
};

export default DeliveryTripStopsTable;

