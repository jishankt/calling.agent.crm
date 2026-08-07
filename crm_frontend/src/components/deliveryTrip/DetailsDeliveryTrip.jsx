import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, Edit, Trash2 } from 'lucide-react';

const DetailsDeliveryTrip = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  // Dummy data
  const tripData = {
    id: id,
    series: "MAT-DT-2023-00" + id,
    company: "KEPLER TECH LLC",
    driver: "John Doe",
    vehicle: "Van - V001",
    driver_address: "123 Main St, Dubai",
    departure_time: "2023-10-15T08:00",
    status: "Draft",
    stops: [
      { id: 1, customer: "Acme Corp", address_name: "Acme HQ", locked: true, delivery_note: "DN-001", estimated_arrival: "2023-10-15T09:00" },
      { id: 2, customer: "Globex", address_name: "Globex Branch", locked: false, delivery_note: "DN-002", estimated_arrival: "2023-10-15T10:30" }
    ]
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this trip?")) {
      navigate('/delivery-trips');
    }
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
    .so-btn-danger { background: #ef4444; color: #ffffff; border: 1px solid transparent; }
    .so-btn-danger:hover { background: #dc2626; }
    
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
    
    .read-only-value { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 7px; padding: 9px 12px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #334155; min-height: 38px; display: flex; align-items: center; }
    
    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .so-table td { padding: 9px 13px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; font-size: 13.5px; color: #334155; }
    .so-table tr:last-child td { border-bottom: none; }
    
    .status-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; background: #e0f2fe; color: #0284c7; }
    .status-draft { background: #f1f5f9; color: #475569; }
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
              {tripData.series}
              <span className="so-topbar-sub">
                <span className="status-badge status-draft" style={{ marginLeft: '6px' }}>{tripData.status}</span>
              </span>
            </span>
          </div>

          <div className="so-topbar-right">
            <button className="so-btn so-btn-secondary" onClick={() => navigate(`/delivery-trips/edit/${id}`)}>
              <Edit size={14} />
              Edit
            </button>
            <button className="so-btn so-btn-secondary">
              <Printer size={14} />
              Print
            </button>
            <button className="so-btn so-btn-danger" onClick={handleDelete}>
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="so-body">
          <main className="so-main">
            <div style={{ width: '100%' }}>
              
              {/* 1. Details */}
              <div className="so-card">
                <div className="so-card-header">
                  <div className="so-section-badge">1</div>
                  <span className="so-card-title">General Details</span>
                </div>
                <div className="so-two-col">
                  <div className="so-fg">
                    <label className="so-label">Company</label>
                    <div className="read-only-value">{tripData.company}</div>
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
                    <div className="read-only-value">{tripData.driver}</div>
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Vehicle</label>
                    <div className="read-only-value">{tripData.vehicle}</div>
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Driver Address</label>
                    <div className="read-only-value">{tripData.driver_address}</div>
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Departure Time</label>
                    <div className="read-only-value">{new Date(tripData.departure_time).toLocaleString()}</div>
                  </div>
                </div>
              </div>

              {/* 3. Delivery Stops */}
              <div className="so-card">
                <div className="so-card-header">
                  <div className="so-section-badge">3</div>
                  <span className="so-card-title">Delivery Stops</span>
                </div>
                
                <div className="so-table-wrap">
                  <table className="so-table">
                    <thead>
                      <tr>
                        <th style={{ width: '50px' }}>No.</th>
                        <th>Customer</th>
                        <th>Address Name</th>
                        <th style={{ textAlign: 'center' }}>Locked</th>
                        <th>Delivery Note</th>
                        <th>Estimated Arrival</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tripData.stops.map((stop, index) => (
                        <tr key={stop.id}>
                          <td>{index + 1}</td>
                          <td>{stop.customer}</td>
                          <td>{stop.address_name}</td>
                          <td style={{ textAlign: 'center' }}>
                            <input type="checkbox" checked={stop.locked} readOnly disabled />
                          </td>
                          <td>{stop.delivery_note}</td>
                          <td>{new Date(stop.estimated_arrival).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default DetailsDeliveryTrip;
