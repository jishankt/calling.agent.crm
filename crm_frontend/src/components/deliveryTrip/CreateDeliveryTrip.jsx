import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, ArrowLeft } from "lucide-react";

const CreateDeliveryTrip = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    series: "",
    company: "",
    driver: "",
    vehicle: "",
    driver_address: "",
    departure_time: "",
    initial_email_notification_sent: false,
    status: "Draft",
  });

  const [stops, setStops] = useState([
    { id: 1, customer: "", address_name: "", locked: false, delivery_note: "", estimated_arrival: "" },
  ]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleStopChange = (id, field, value) => {
    setStops(stops.map(stop => stop.id === id ? { ...stop, [field]: value } : stop));
  };

  const addStop = () => {
    setStops([...stops, { id: Date.now(), customer: "", address_name: "", locked: false, delivery_note: "", estimated_arrival: "" }]);
  };

  const removeStop = (id) => {
    setStops(stops.filter(stop => stop.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Saving Delivery Trip:", { ...formData, stops });
    navigate("/delivery-trips");
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #fff; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .so-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    
    .so-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .so-btn-primary:hover { background: #087f5b; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input.ro { background: #f8fafc; cursor: not-allowed; color: #64748b; }
    
    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .so-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .so-table tr:last-child td { border-bottom: none; }
    .so-ti { width: 100%; min-width: 80px; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .so-ti:hover, .so-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    .so-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; display: inline-flex; align-items: center; gap: 6px; }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="so-shell">
        {/* TOP BAR */}
        <div className="so-topbar">
          <div className="so-topbar-left">
            <button className="so-btn-secondary" style={{ padding: '0 10px', height: '32px' }} onClick={() => navigate('/delivery-trips')}>
              <ArrowLeft size={16} />
            </button>
            <div className="so-topbar-icon" style={{ marginLeft: '12px' }}>
              🚚
            </div>
            <span className="so-topbar-title">
              Create Delivery Trip
              <span className="so-topbar-sub">· Fill all required fields</span>
            </span>
          </div>

          <div className="so-topbar-right">
            <button type="button" className="so-btn so-btn-primary" onClick={handleSubmit}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Save
            </button>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="so-body">
          <main className="so-main">
            <form onSubmit={handleSubmit} style={{ width: '100%' }}>
              
              {/* 1. Details */}
              <div className="so-card">
                <div className="so-card-header">
                  <div className="so-section-badge">1</div>
                  <span className="so-card-title">General Details</span>
                </div>
                <div className="so-two-col">
                  <div className="so-fg">
                    <label className="so-label">Series</label>
                    <select className="so-select" name="series" value={formData.series} onChange={handleChange}>
                      <option value="">Select Series...</option>
                      <option value="MAT-DT-2023-">MAT-DT-2023-</option>
                    </select>
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Company <span className="so-star">*</span></label>
                    <input className="so-input" type="text" name="company" value={formData.company} onChange={handleChange} required placeholder="Enter company name" />
                  </div>
                  <div className="so-fg" style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1e293b', cursor: 'pointer' }}>
                      <input type="checkbox" name="initial_email_notification_sent" checked={formData.initial_email_notification_sent} onChange={handleChange} style={{ width: '16px', height: '16px' }} />
                      Initial Email Notification Sent
                    </label>
                  </div>
                </div>
              </div>

              {/* 2. Delivery Details */}
              <div className="so-card">
                <div className="so-card-header">
                  <div className="so-section-badge">2</div>
                  <span className="so-card-title">Delivery Details</span>
                </div>
                <div className="so-two-col">
                  <div className="so-fg">
                    <label className="so-label">Driver</label>
                    <input className="so-input" type="text" name="driver" value={formData.driver} onChange={handleChange} placeholder="Enter driver name" />
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Vehicle <span className="so-star">*</span></label>
                    <input className="so-input" type="text" name="vehicle" value={formData.vehicle} onChange={handleChange} required placeholder="Enter vehicle" />
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Driver Address</label>
                    <input className="so-input" type="text" name="driver_address" value={formData.driver_address} onChange={handleChange} placeholder="Enter address" />
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Departure Time</label>
                    <input className="so-input" type="datetime-local" name="departure_time" value={formData.departure_time} onChange={handleChange} />
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>Time zone: Asia/Kolkata</span>
                  </div>
                </div>
              </div>

              {/* 3. Delivery Stops */}
              <div className="so-card">
                <div className="so-card-header" style={{ justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="so-section-badge">3</div>
                    <span className="so-card-title">Delivery Stops</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="so-btn-ghost">Get stops from Delivery Note</button>
                    <button type="button" className="so-btn-ghost">Get stops from Sales Invoice</button>
                  </div>
                </div>
                
                <div className="so-table-wrap">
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
                        <th style={{ width: '60px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {stops.map((stop, index) => (
                        <tr key={stop.id}>
                          <td><input type="checkbox" /></td>
                          <td>{index + 1}</td>
                          <td><input className="so-ti" value={stop.customer} onChange={(e) => handleStopChange(stop.id, 'customer', e.target.value)} placeholder="Customer..." /></td>
                          <td><input className="so-ti" value={stop.address_name} onChange={(e) => handleStopChange(stop.id, 'address_name', e.target.value)} placeholder="Address..." /></td>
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

            </form>
          </main>
        </div>
      </div>
    </>
  );
};

export default CreateDeliveryTrip;
