import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import { Menu, Plus, Search, Trash2 } from "lucide-react";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const ListDriver = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const [drivers, setDrivers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/drivers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setDrivers(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filtered = drivers.filter(d =>
        (d.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
        (d.employee || "").toLowerCase().includes(search.toLowerCase())
    );

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this driver?")) return;
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/drivers/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setDrivers(drivers.filter(d => d.id !== id));
            } else {
                alert("Failed to delete driver");
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting driver");
        }
    };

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
    
    .status-badge { display: inline-flex; padding: 2px 8px; border-radius: 12px; font-size: 11.5px; font-weight: 600; }
    .status-Active { background: #dcfce7; color: #166534; }
    .status-Inactive { background: #f1f5f9; color: #475569; }
    .status-Suspended { background: #fee2e2; color: #991b1b; }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <Menu size={20} color="#64748b" style={{ marginRight: '8px', cursor: 'pointer' }} />
                        <span className="so-topbar-title">Driver</span>
                    </div>
                    <div className="so-topbar-right">
                        <button className="so-btn-primary" onClick={() => navigate("/drivers/new")}>
                            <Plus size={16} /> Add Driver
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
                                        placeholder="Search drivers..."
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
                                                <th>Full Name</th>
                                                <th>Status</th>
                                                <th>Employee</th>
                                                <th>Cellphone</th>
                                                <th style={{ width: '50px', textAlign: 'center' }}>✕</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filtered.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>No drivers found</td>
                                                </tr>
                                            ) : (
                                                paginateItems(filtered, __pgPage, __pgSize).map(driver => (
                                                    <tr key={driver.id} onClick={() => navigate(`/drivers/${driver.id}`)}>
                                                        <td onClick={e => e.stopPropagation()}><input type="checkbox" /></td>
                                                        <td style={{ fontWeight: 500 }}>{driver.full_name}</td>
                                                        <td><span className={`status-badge status-${driver.status}`}>{driver.status}</span></td>
                                                        <td>{driver.employee || "-"}</td>
                                                        <td>{driver.cellphone_number || "-"}</td>
                                                        <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                                                            <button onClick={(e) => handleDelete(driver.id, e)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}>
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </td>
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

export default ListDriver;


