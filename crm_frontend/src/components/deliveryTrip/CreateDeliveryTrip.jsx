import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DeliveryTripStopsTable from "./DeliveryTripStopsTable";
import SearchableSelect from "../common/SearchableSelect";
import AddressModal from "../addressList/AddressModal";
import CustomerModal from "../customer/CustomerModal";

const CreateDeliveryTrip = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const sourceData = location.state?.sourceData;

  const [formData, setFormData] = useState({
    series: "",
    company: sourceData?.company || "",
    driver: "",
    vehicle: "",
    driver_address: "",
    departure_time: "",
    initial_email_notification_sent: false,
    status: "Draft",
  });

  const [stops, setStops] = useState(
    sourceData?.isFromDeliveryNote && sourceData?.deliveryNoteId ? [
      {
        id: 1,
        customer: sourceData.customer || "",
        address_name: sourceData.customer_address || sourceData.shipping_address_name || "",
        locked: false,
        delivery_note: sourceData.deliveryNoteId,
        estimated_arrival: ""
      }
    ] : [
      { id: 1, customer: "", address_name: "", locked: false, delivery_note: "", estimated_arrival: "" }
    ]
  );

  const [seriesOptions, setSeriesOptions] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressModalTarget, setAddressModalTarget] = useState(null);
  const [preModalAddresses, setPreModalAddresses] = useState(null);

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [customerModalTarget, setCustomerModalTarget] = useState(null);
  const [preModalCustomers, setPreModalCustomers] = useState(null);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch Series
      const seriesRes = await fetch(`${API_BASE_URL}/naming-series-setup/Delivery Trip?t=${new Date().getTime()}`, { headers });
      if (seriesRes.ok) {
        const seriesData = await seriesRes.json();
        if (seriesData && seriesData.series_list) {
          setSeriesOptions(seriesData.series_list.split('\n'));
        }
      }

      // Fetch Addresses
      const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers });
      if (addrRes.ok) {
        const addrData = await addrRes.json();
        setAddresses(addrData.data || addrData);
      }

      // Fetch Customers
      const custRes = await fetch(`${API_BASE_URL}/customers`, { headers });
      if (custRes.ok) {
        const custData = await custRes.json();
        setCustomers(custData.data || custData);
      }

      // Fetch Companies
      const compRes = await fetch(`${API_BASE_URL}/companies`, { headers });
      if (compRes.ok) {
        const compData = await compRes.json();
        const companiesList = compData.data || compData;
        setCompanies(companiesList);
        setFormData(prev => {
          if (!prev.company && companiesList.length > 0) {
            const defaultCompany = companiesList.find(c => c.is_default) || companiesList[0];
            return { ...prev, company: defaultCompany.company_name || defaultCompany.name || "" };
          }
          return prev;
        });
      }

      // VISHNU

      // Fetch Drivers
      const driverRes = await fetch(`${API_BASE_URL}/drivers`, { headers });
      if (driverRes.ok) {
        const driverData = await driverRes.json();
        setDrivers(driverData.data || driverData);
      }

      // Fetch Vehicles
      const vehicleRes = await fetch(`${API_BASE_URL}/vehicles`, { headers });
      if (vehicleRes.ok) {
        const vehicleData = await vehicleRes.json();
        setVehicles(vehicleData.data || vehicleData);
      }
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  const handleNavigateForCreation = (path, entityType, currentList) => {
    sessionStorage.setItem("deliveryTripDraft", JSON.stringify(formData));
    sessionStorage.setItem("deliveryTripDraftStops", JSON.stringify(stops));
    sessionStorage.setItem("awaitingNewEntity", entityType);
    sessionStorage.setItem("oldEntityIds", JSON.stringify(currentList.map(item => item.company_name || item.full_name || item.license_plate || item.name || item.id)));
    navigate(path, { state: { returnTo: location.pathname } });
  };

  useEffect(() => {
    const draft = sessionStorage.getItem("deliveryTripDraft");
    if (draft) {
      setFormData(JSON.parse(draft));
      sessionStorage.removeItem("deliveryTripDraft");
    }
    const draftStops = sessionStorage.getItem("deliveryTripDraftStops");
    if (draftStops) {
      setStops(JSON.parse(draftStops));
      sessionStorage.removeItem("deliveryTripDraftStops");
    }

    fetchData().then(() => {
      // Check if we are awaiting a new entity
      const awaiting = sessionStorage.getItem("awaitingNewEntity");
      if (awaiting) {
        // Will be handled in a separate useEffect watching the lists
      }
    });
  }, []);

  useEffect(() => {
    const awaiting = sessionStorage.getItem("awaitingNewEntity");
    if (!awaiting) return;

    const oldIdsStr = sessionStorage.getItem("oldEntityIds");
    if (!oldIdsStr) return;
    const oldIds = JSON.parse(oldIdsStr);

    let newList = [];
    let stateKey = "";

    if (awaiting === "company" && companies.length > 0) {
      newList = companies;
      stateKey = "company";
    } else if (awaiting === "driver" && drivers.length > 0) {
      newList = drivers;
      stateKey = "driver";
    } else if (awaiting === "vehicle" && vehicles.length > 0) {
      newList = vehicles;
      stateKey = "vehicle";
    }

    if (newList.length > 0) {
      const newItem = newList.find(item => !oldIds.includes(item.company_name || item.full_name || item.license_plate || item.name || item.id));
      if (newItem) {
        const val = newItem.company_name || newItem.full_name || newItem.license_plate || newItem.name || newItem.id;
        setFormData(prev => {
          const updates = { ...prev, [stateKey]: val };
          if (stateKey === "driver" && newItem.address) {
            updates.driver_address = newItem.address;
          }
          return updates;
        });
      }
      sessionStorage.removeItem("awaitingNewEntity");
      sessionStorage.removeItem("oldEntityIds");
    }
  }, [companies, drivers, vehicles]);

  const handleOpenAddressModal = (target) => {
    setPreModalAddresses(addresses.map(a => a.address_title || a.name || a.id));
    setAddressModalTarget(target);
    setShowAddressModal(true);
  };

  const handleCloseAddressModal = async () => {
    setShowAddressModal(false);
    try {
      const token = localStorage.getItem("access_token");
      const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
      if (addrRes.ok) {
        const addrData = await addrRes.json();
        const newAddresses = addrData.data || addrData;
        setAddresses(newAddresses);

        if (preModalAddresses && addressModalTarget) {
          const newItem = newAddresses.find(a => !preModalAddresses.includes(a.address_title || a.name || a.id));
          if (newItem) {
            const val = newItem.address_title || newItem.name || newItem.id;
            if (addressModalTarget === 'driver') {
              setFormData(prev => ({ ...prev, driver_address: val }));
            } else {
              setStops(prev => prev.map(s => s.id === addressModalTarget ? { ...s, address_name: val } : s));
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    setPreModalAddresses(null);
    setAddressModalTarget(null);
    fetchData(); // refresh other lists if needed
  };

  const handleOpenCustomerModal = (target) => {
    setPreModalCustomers(customers.map(c => c.customer_name || c.name || c.id));
    setCustomerModalTarget(target);
    setShowCustomerModal(true);
  };

  const handleCloseCustomerModal = async () => {
    setShowCustomerModal(false);
    try {
      const token = localStorage.getItem("access_token");
      const custRes = await fetch(`${API_BASE_URL}/customers`, { headers: { Authorization: `Bearer ${token}` } });
      if (custRes.ok) {
        const custData = await custRes.json();
        const newCustomers = custData.data || custData;
        setCustomers(newCustomers);

        if (preModalCustomers && customerModalTarget) {
          const newItem = newCustomers.find(c => !preModalCustomers.includes(c.customer_name || c.name || c.id));
          if (newItem) {
            const val = newItem.customer_name || newItem.name || newItem.id;
            // Customers are only in the stops table
            setStops(prev => prev.map(s => s.id === customerModalTarget ? { ...s, customer: val } : s));
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    setPreModalCustomers(null);
    setCustomerModalTarget(null);
    fetchData(); // refresh other lists if needed
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, stops };
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Delivery Trip saved successfully");
        navigate(`/delivery-trips/${data.id}`);
      } else {
        console.error("Failed to save Delivery Trip");
        alert("Failed to save Delivery Trip");
      }
    } catch (error) {
      console.error("Error saving delivery trip:", error);
      alert("Error saving delivery trip");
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
    .so-input[type="date"], .so-input[type="datetime-local"], .so-ti[type="datetime-local"] { position: relative; cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator, .so-input[type="datetime-local"]::-webkit-calendar-picker-indicator, .so-ti[type="datetime-local"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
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
              ??
            </div>
            <span className="so-topbar-title">
              Create Delivery Trip
              <span className="so-topbar-sub">— Fill all required fields</span>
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
                  <span className="so-card-title"> {getDoctypeAlias('General')} Details </span>
                </div>
                <div className="so-two-col">
                  <div className="so-fg">
                    <label className="so-label">Series</label>
                    <SearchableSelect
                      value={formData.series}
                      onChange={(val) => handleChange({ target: { name: "series", value: val } })}
                      options={seriesOptions.map(s => ({ value: s, label: s }))}
                      placeholder="Select Series..."
                      onCreateNew={() => navigate("/naming-series")}
                      createNewText="+ Create a new Series"
                    />
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Company <span className="so-star">*</span></label>
                    <SearchableSelect
                      value={formData.company}
                      onChange={(val) => handleChange({ target: { name: "company", value: val } })}
                      options={Array.isArray(companies) ? companies.map(c => ({ value: c.company_name || c.name || c.id, label: c.company_name || c.name })) : []}
                      placeholder="Select Company..."
                      onCreateNew={() => handleNavigateForCreation("/companies/new", "company", companies)}
                      createNewText="+ Create a new Company"
                    />
                  </div>

                </div>
              </div>

              {/* 2. Delivery Details */}
              <div className="so-card">
                <div className="so-card-header">
                  <div className="so-section-badge">2</div>
                  <span className="so-card-title"> {getDoctypeAlias('Delivery')} Details </span>
                </div>
                <div className="so-two-col">
                  <div className="so-fg">
                    <label className="so-label">Driver</label>
                    <SearchableSelect
                      value={formData.driver}
                      onChange={(val) => {
                        handleChange({ target: { name: "driver", value: val } });
                        const selectedDriver = Array.isArray(drivers) ? drivers.find(d => (d.full_name || d.name || d.id) === val) : null;
                        if (selectedDriver && selectedDriver.address) {
                          handleChange({ target: { name: "driver_address", value: selectedDriver.address } });
                        }
                      }}
                      options={Array.isArray(drivers) ? drivers.map(d => ({ value: d.full_name || d.name || d.id, label: d.full_name || d.name })) : []}
                      placeholder="Select Driver..."
                      onCreateNew={() => handleNavigateForCreation("/drivers/new", "driver", drivers)}
                      createNewText="+ Create a new Driver"
                    />
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Vehicle <span className="so-star">*</span></label>
                    <SearchableSelect
                      value={formData.vehicle}
                      onChange={(val) => handleChange({ target: { name: "vehicle", value: val } })}
                      options={Array.isArray(vehicles) ? vehicles.map(v => ({ value: v.license_plate || v.name || v.id, label: v.license_plate || v.name })) : []}
                      placeholder="Select Vehicle..."
                      onCreateNew={() => handleNavigateForCreation("/vehicles/new", "vehicle", vehicles)}
                      createNewText="+ Create a new Vehicle"
                    />
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Driver Address</label>
                    {formData.driver_address ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '6px', background: '#fff' }}>
                        <span
                          style={{ color: '#334155', cursor: 'pointer', fontWeight: '400', fontSize: '13px' }}
                          onClick={() => {
                            const obj = Array.isArray(addresses) ? addresses.find(a => (a.address_title || a.name || a.id) === formData.driver_address) : null;
                            if (obj) {
                              sessionStorage.setItem("deliveryTripDraft", JSON.stringify(formData));
                              sessionStorage.setItem("deliveryTripDraftStops", JSON.stringify(stops));
                              navigate(`/addresses/${obj.id || obj.name}`);
                            }
                          }}
                        >
                          {formData.driver_address}
                        </span>
                        <div
                          style={{ cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}
                          onClick={() => handleChange({ target: { name: "driver_address", value: "" } })}
                          title="Change Address"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </div>
                      </div>
                    ) : (
                      <SearchableSelect
                        value={formData.driver_address}
                        onChange={(val) => handleChange({ target: { name: "driver_address", value: val } })}
                        options={Array.isArray(addresses) ? addresses.map(a => ({ value: a.address_title || a.name || a.id, label: a.address_title || a.name })) : []}
                        placeholder="Select address..."
                        onCreateNew={() => handleOpenAddressModal('driver')}
                        createNewText="+ Create a new Address"
                      />
                    )}
                  </div>
                  <div className="so-fg">
                    <label className="so-label">Departure Time</label>
                    <input className="so-input" type="datetime-local" name="departure_time" value={formData.departure_time} onChange={handleChange} />
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>Time zone: Asia/Kolkata</span>
                  </div>
                </div>
              </div>

              {/* 3. Delivery Stops */}
              <DeliveryTripStopsTable
                stops={stops}
                setStops={setStops}
                customers={customers}
                addresses={addresses}
                onAddCustomer={(stopId) => handleOpenCustomerModal(stopId)}
                onAddAddress={(stopId) => handleOpenAddressModal(stopId)}
              />

            </form>
          </main>
        </div>
      </div>

      {showAddressModal && (
        <AddressModal
          isOpen={showAddressModal}
          onClose={handleCloseAddressModal}
        />
      )}

      <CustomerModal
        isOpen={showCustomerModal}
        onClose={handleCloseCustomerModal}
      />
    </>
  );
};

export default CreateDeliveryTrip;



