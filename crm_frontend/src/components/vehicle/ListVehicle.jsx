import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import { Menu, Plus, Search } from "lucide-react";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListVehicle = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const [vehicles, setVehicles] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchVehicles();
    }, []);

    const fetchVehicles = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/vehicles`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setVehicles(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filtered = vehicles.filter(v =>
        (v.license_plate || "").toLowerCase().includes(search.toLowerCase()) ||
        (v.make || "").toLowerCase().includes(search.toLowerCase()) ||
        (v.model || "").toLowerCase().includes(search.toLowerCase())
    );

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 600; color: #1c1b2e; display: flex; align-items: center; gap: 8px;}
    
    .so-btn-primary { background: #0f172a; color: #ffffff; height: 32px; padding: 0 16px; border-radius: 6px; font-size: 13px; font-weight: 600; border: none; cursor: pointer; display: flex; align-items: center; gap: 6px; }
    .so-btn-primary:hover { background: #1e293b; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
    
    .list-header { padding: 16px 20px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; }
    .search-box { position: relative; width: 300px; }
    .search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #94a3b8; }
    .search-input { width: 100%; height: 34px; padding-left: 32px; padding-right: 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; outline: none; }
    .search-input:focus { border-color: #0f172a; }
    
    .so-table { width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 12px 20px; text-align: left; font-size: 12px; font-weight: 600; color: #64748b; border-bottom: 1px solid #e2e8f0; }
    .so-table td { padding: 12px 20px; border-bottom: 1px solid #e2e8f0; font-size: 13.5px; color: #1e293b; }
    .so-table tbody tr { transition: background 0.15s; cursor: pointer; }
    .so-table tbody tr:hover { background: #f8fafc; }
    .so-table tbody tr:last-child td { border-bottom: none; }
    
    .status-badge { display: inline-flex; padding: 2px 8px; border-radius: 12px; font-size: 11.5px; font-weight: 600; background: #f1f5f9; color: #475569; }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <Menu size={20} color="#64748b" style={{ marginRight: '8px', cursor: 'pointer' }} />
                        <span className="so-topbar-title">Vehicle</span>
                    </div>
                    <div className="so-topbar-right">
                        <button className="so-btn-primary" onClick={() => navigate("/vehicles/new")}>
                            <Plus size={16} /> Add Vehicle
                        </button>
                    </div>
                </div>

                <div className="so-body">
                    <main className="so-main">
                        <div className="so-card">
                            <div className="list-header">
                                <div className="search-box">
                                    <Search size={16} className="search-icon" />
                                    <input
                                        type="text"
                                        className="search-input"
                                        placeholder="Search vehicles..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                </div>
                            </div>

                            {loading ? (
                                <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>Loading...</div>
                            ) : (
                                <>
<div style={{ overflowX: 'auto' }}>
                                    <table className="so-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '60px' }}><input type="checkbox" /></th>
                                                <th>License Plate</th>
                                                <th>Make</th>
                                                <th>Model</th>
                                                <th>Fuel Type</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filtered.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>No vehicles found</td>
                                                </tr>
                                            ) : (
                                                paginateItems(filtered, __pgPage, __pgSize).map(vehicle => (
                                                    <tr key={vehicle.id} onClick={() => navigate(`/vehicles/${vehicle.id}`)}>
                                                        <td onClick={e => e.stopPropagation()}><input type="checkbox" /></td>
                                                        <td style={{ fontWeight: 600 }}>{vehicle.license_plate}</td>
                                                        <td>{vehicle.make}</td>
                                                        <td>{vehicle.model}</td>
                                                        <td><span className="status-badge">{vehicle.fuel_type}</span></td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
      <PaginationBar
        totalItems={(filtered || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
};

export default ListVehicle;

