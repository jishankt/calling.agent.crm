import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Printer, Trash2 } from "lucide-react";
import DeliveryTripStopsTable from "./DeliveryTripStopsTable";
import SearchableSelect from "../common/SearchableSelect";
import AddressModal from "../addressList/AddressModal";
import CustomerModal from "../customer/CustomerModal";
import RecordSidebar from "../common/RecordSidebar";
import PermissionGuard from "../PermissionGuard";
import ToggleSwitch from "../common/ToggleSwitch";

const DetailsDeliveryTrip = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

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

  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDirty, setIsDirty] = useState(false);

  const [seriesOptions, setSeriesOptions] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  // Live Summary Accordion State (Trip Overview open by default; multiple openable simultaneously)
  const [openSections, setOpenSections] = useState({
    overview: true,
    stops: false,
    logistics: false,
  });

  const toggleSidebarSection = (sectionKey) => {
    setOpenSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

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

      const seriesRes = await fetch(`${API_BASE_URL}/naming-series-setup/Delivery Trip?t=${new Date().getTime()}`, { headers });
      if (seriesRes.ok) {
        const seriesData = await seriesRes.json();
        if (seriesData && seriesData.series_list) {
          setSeriesOptions(seriesData.series_list.split('\n'));
        }
      }

      const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers });
      if (addrRes.ok) {
        const addrData = await addrRes.json();
        setAddresses(addrData.data || addrData);
      }

      const custRes = await fetch(`${API_BASE_URL}/customers`, { headers });
      if (custRes.ok) {
        const custData = await custRes.json();
        setCustomers(custData.data || custData);
      }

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

      const driverRes = await fetch(`${API_BASE_URL}/drivers/lookup`, { headers });
      if (driverRes.ok) {
        const driverData = await driverRes.json();
        setDrivers(driverData.data || driverData);
      }

      const vehicleRes = await fetch(`${API_BASE_URL}/vehicles/lookup`, { headers });
      if (vehicleRes.ok) {
        const vehicleData = await vehicleRes.json();
        setVehicles(vehicleData.data || vehicleData);
      }

      try {
        const usersRes = await fetch(`${API_BASE_URL}/users`, { headers });
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          const list = Array.isArray(usersData) ? usersData : (usersData.data || []);
          setOwnerOptions(list.map(u => ({ email: u.email, name: u.full_name || u.name || u.email })));
        }
      } catch (err) {
        console.error("Error fetching users for record sidebar:", err);
      }
    } catch (err) {
      console.error("Error fetching dependencies:", err);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const loadTrip = async () => {
      await fetchTripDetails(() => cancelled);
      if (!cancelled) {
        await fetchData();
      }
    };
    loadTrip();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const fetchTripDetails = async (isCancelled = () => false) => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/${id}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch delivery trip");
      const data = await response.json();
      if (isCancelled()) return;

      const draft = sessionStorage.getItem(`detailsDeliveryTripDraft_${id}`);
      if (draft) {
        setFormData(JSON.parse(draft));
        sessionStorage.removeItem(`detailsDeliveryTripDraft_${id}`);
        setIsDirty(true);
      } else {
        setFormData({
          series: data.series || "",
          company: data.company || "",
          driver: data.driver || "",
          vehicle: data.vehicle || "",
          driver_address: data.driver_address || "",
          departure_time: data.departure_time ? new Date(data.departure_time).toISOString().slice(0, 16) : "",
          initial_email_notification_sent: data.initial_email_notification_sent || false,
          status: data.status || "Draft",
        });
      }

      const draftStops = sessionStorage.getItem(`detailsDeliveryTripDraftStops_${id}`);
      if (draftStops) {
        setStops(JSON.parse(draftStops));
        sessionStorage.removeItem(`detailsDeliveryTripDraftStops_${id}`);
        setIsDirty(true);
      } else {
        setStops(data.stops || []);
      }

      if (data.assigned_to) setAssignedTo(data.assigned_to);
      if (data.tags) {
        setTags(Array.isArray(data.tags) ? data.tags : String(data.tags).split(",").map(t => t.trim()).filter(Boolean));
      }
    } catch (error) {
      if (!isCancelled()) {
        console.error("Error fetching trip details:", error);
        alert("Failed to load delivery trip details.");
      }
    } finally {
      if (!isCancelled()) {
        setLoading(false);
      }
    }
  };

  const handleNavigateForCreation = (path, entityType, currentList) => {
    sessionStorage.setItem(`detailsDeliveryTripDraft_${id}`, JSON.stringify(formData));
    sessionStorage.setItem(`detailsDeliveryTripDraftStops_${id}`, JSON.stringify(stops));
    sessionStorage.setItem("awaitingNewEntity", entityType);
    sessionStorage.setItem("oldEntityIds", JSON.stringify(currentList.map(item => item.company_name || item.full_name || item.license_plate || item.name || item.id)));
    navigate(path, { state: { returnTo: location.pathname } });
  };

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
      const newlyCreatedCompanyName = awaiting === "company" ? sessionStorage.getItem("newlyCreatedCompany") : null;
      const newItem = newList.find(item => !oldIds.includes(item.company_name || item.full_name || item.license_plate || item.name || item.id))
        || (newlyCreatedCompanyName ? newList.find(item => (item.company_name || item.name) === newlyCreatedCompanyName) : null);
      if (newItem) {
        const val = newItem.company_name || newItem.full_name || newItem.license_plate || newItem.name || newItem.id;
        setFormData(prev => {
          const updates = { ...prev, [stateKey]: val };
          if (stateKey === "driver" && newItem.address) {
            updates.driver_address = newItem.address;
          }
          return updates;
        });
        setIsDirty(true);
      }
      sessionStorage.removeItem("awaitingNewEntity");
      sessionStorage.removeItem("oldEntityIds");
      sessionStorage.removeItem("newlyCreatedCompany");
    }
  }, [companies, drivers, vehicles]);

  const handleOpenAddressModal = (target) => {
    setPreModalAddresses(addresses.map(a => a.address_title || a.name || a.id));
    setAddressModalTarget(target);
    setShowAddressModal(true);
  };

  const handleAddressCreated = (newAddr) => {
    if (!newAddr) return;
    const val = newAddr.address_title || newAddr.name || newAddr.id;
    if (val) {
      setAddresses(prev => {
        const exists = prev.some(a => (a.address_title || a.name || a.id) === val);
        return exists ? prev : [...prev, newAddr];
      });
      if (addressModalTarget === 'driver') {
        setFormData(prev => ({ ...prev, driver_address: val }));
      } else if (addressModalTarget) {
        setStops(prev => prev.map(s => s.id === addressModalTarget ? { ...s, address_name: val } : s));
      }
      setIsDirty(true);
    }
    setPreModalAddresses(null);
    setAddressModalTarget(null);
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
            setIsDirty(true);
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    setPreModalAddresses(null);
    setAddressModalTarget(null);
  };

  const handleOpenCustomerModal = (target) => {
    setPreModalCustomers(customers.map(c => c.customer_name || c.name || c.id));
    setCustomerModalTarget(target);
    setShowCustomerModal(true);
  };

  const handleCustomerCreated = async (newCust) => {
    setShowCustomerModal(false);
    if (newCust) {
      const val = newCust.customer_name || newCust.name || newCust.id;
      if (val) {
        setCustomers(prev => {
          const exists = prev.some(c => (c.customer_name || c.name || c.id) === val);
          return exists ? prev : [...prev, newCust];
        });
        if (customerModalTarget) {
          setStops(prev => prev.map(s => s.id === customerModalTarget ? { ...s, customer: val } : s));
          setIsDirty(true);
        }
      }
    }
    setPreModalCustomers(null);
    setCustomerModalTarget(null);
    try {
      const token = localStorage.getItem("access_token");
      const custRes = await fetch(`${API_BASE_URL}/customers`, { headers: { Authorization: `Bearer ${token}` } });
      if (custRes.ok) {
        const custData = await custRes.json();
        setCustomers(custData.data || custData);
      }
    } catch (e) {
      console.error(e);
    }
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
            setStops(prev => prev.map(s => s.id === customerModalTarget ? { ...s, customer: val } : s));
            setIsDirty(true);
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    setPreModalCustomers(null);
    setCustomerModalTarget(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setIsDirty(true);
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!formData.company || !formData.company.toString().trim()) {
      alert("Company is required. Please select a company.");
      return;
    }

    if (!formData.vehicle || !formData.vehicle.toString().trim()) {
      alert("Vehicle is required. Please select a vehicle.");
      return;
    }

    if (stops && stops.length > 0) {
      for (let i = 0; i < stops.length; i++) {
        const stop = stops[i];
        const hasSomeData = (stop.customer && stop.customer.trim()) ||
          (stop.address_name && stop.address_name.trim()) ||
          (stop.delivery_note && stop.delivery_note.trim()) ||
          (stop.estimated_arrival && stop.estimated_arrival.trim());
        if (hasSomeData && (!stop.customer || !stop.customer.trim())) {
          alert(`Row #${i + 1} in Delivery Stops: Customer is required.`);
          return;
        }
      }
    }

    const cleanedStops = stops.filter(s =>
      (s.customer && s.customer.trim()) ||
      (s.address_name && s.address_name.trim()) ||
      (s.delivery_note && s.delivery_note.trim()) ||
      (s.estimated_arrival && s.estimated_arrival.trim())
    );

    try {
      const payload = { ...formData, stops: cleanedStops };
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("Delivery Trip updated successfully!");
        setIsDirty(false);
      } else {
        const errorData = await response.json().catch(() => null);
        alert(errorData?.detail || "Failed to update Delivery Trip");
      }
    } catch (error) {
      console.error("Error updating delivery trip:", error);
      alert("Error updating delivery trip");
    }
  };

  const handleSubmitDocument = async () => {
    const confirmSubmit = window.confirm("Would you like to submit?");
    if (!confirmSubmit) return;
    if (isDirty) return alert("Please save changes before submitting.");
    try {
      const payload = { ...formData, stops, status: "Submitted" };
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        setFormData(prev => ({ ...prev, status: "Submitted" }));
      } else {
        alert("Failed to submit");
      }
    } catch (e) {
      console.error(e);
      alert("Error connecting to server");
    }
  };

  const handleCancelDocument = async () => {
    if (!window.confirm("Are you sure want to cancel this document?")) return;
    try {
      const payload = { ...formData, stops, status: "Cancelled" };
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        setFormData(prev => ({ ...prev, status: "Cancelled" }));
      } else {
        alert("Failed to cancel");
      }
    } catch (e) {
      console.error(e);
      alert("Error connecting to server");
    }
  };

  const handleAmendDocument = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/${id}/amend`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        const amendedTrip = await response.json();
        setFormData(prev => ({
          ...prev,
          ...(amendedTrip || {}),
          status: "Draft"
        }));
        if (Array.isArray(amendedTrip?.stops)) {
          setStops(amendedTrip.stops);
        }
        setIsDirty(true);
      } else {
        const errorData = await response.json().catch(() => null);
        console.error("Failed to amend:", errorData);
      }
    } catch (e) {
      console.error("Error connecting to server:", e);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this trip?")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        navigate('/delivery-trips');
      } else {
        alert("Failed to delete Delivery Trip");
      }
    } catch (error) {
      console.error("Error deleting trip:", error);
      alert("Error deleting delivery trip");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');

  :root {
    --pl-shell-bg: #f8fafc;
    --pl-header-bg: #ffffff;
    --pl-header-border: #e2e8f0;
    --pl-card-bg: #ffffff;
    --pl-card-border: #e2e8f0;
    --pl-card-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02);
    --pl-card-title-color: #0f172a;
    --pl-field-label: #334155;
    --pl-field-desc: #64748b;
    --pl-input-bg: #ffffff;
    --pl-input-border: #cbd5e1;
    --pl-input-text: #0f172a;
    --pl-btn-secondary-bg: #ffffff;
    --pl-btn-secondary-border: #cbd5e1;
    --pl-btn-secondary-text: #334155;
    --pl-btn-secondary-hover-bg: #f8fafc;
    --pl-scrollbar-thumb: #cbd5e1;
    --pl-checkbox-desc: #64748b;
  }

  html[data-theme="dark"],
  [data-theme="dark"],
  :root:not([data-theme="light"]) {
    --pl-shell-bg: #0b131e;
    --pl-header-bg: #111A24;
    --pl-header-border: #263445;
    --pl-card-bg: #111A24;
    --pl-card-border: #263445;
    --pl-card-shadow: 0 4px 20px rgba(0,0,0,0.4);
    --pl-card-title-color: #ffffff;
    --pl-field-label: #CBD5E1;
    --pl-field-desc: #94A3B8;
    --pl-input-bg: #1B2430;
    --pl-input-border: #263445;
    --pl-input-text: #ffffff;
    --pl-btn-secondary-bg: #1B2430;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #CBD5E1;
    --pl-btn-secondary-hover-bg: #222d3d;
    --pl-scrollbar-thumb: #263445;
    --pl-checkbox-desc: #94A3B8;
  }

  .pl-form-shell {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    background: var(--pl-shell-bg);
    font-family: 'DM Sans', sans-serif;
  }

  /* Sticky Top Header */
  .clp-header, .pl-header {
    height: 52px;
    background: var(--pl-header-bg);
    border-bottom: 1px solid var(--pl-header-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    flex-shrink: 0;
    z-index: 10;
    box-sizing: border-box;
    width: 100%;
  }

  .clp-header-left, .pl-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* Back Button (Matching Company Create Modal / PickList) */
  .uiverse-back-btn {
    position: relative;
    height: 28px;
    width: 88px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 9px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }
  .uiverse-back-btn .green-box,
  .uiverse-back-btn .back-arrow-box {
    position: absolute;
    left: 2.5px;
    top: 2.5px;
    height: 21px;
    width: 21px;
    background: #2563eb;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover .green-box,
  .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 11px;
    height: 11px;
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11px;
    font-weight: 600;
    color: #1e293b;
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
    pointer-events: none;
    padding-left: 18px;
    font-family: 'DM Sans', sans-serif;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }
  html[data-theme="dark"] .uiverse-back-btn,
  [data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .uiverse-back-btn:hover .green-box,
  html[data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  [data-theme="dark"] .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }
  .clp-title, .pl-title {
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: #0f172a;
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif !important;
  }
  html[data-theme="dark"] .clp-title,
  [data-theme="dark"] .clp-title,
  html[data-theme="dark"] .pl-title,
  [data-theme="dark"] .pl-title {
    color: #ffffff !important;
  }

  .clp-status-pill, .pl-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 7px;
    border-radius: 6px;
    font-size: 9.5px;
    font-weight: 700;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .clp-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #f59e0b;
    flex-shrink: 0;
  }
  .clp-status-dot.not-saved {
    background: #f59e0b;
  }
  .clp-status-pill.status-submitted {
    background: #ecfdf5;
    color: #065f46;
    border-color: #a7f3d0;
  }
  .clp-status-dot.status-submitted {
    background: #10b981;
  }
  .clp-status-pill.status-cancelled {
    background: #fef2f2;
    color: #991b1b;
    border-color: #fecaca;
  }
  .clp-status-dot.status-cancelled {
    background: #ef4444;
  }

  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html[data-theme="dark"] .pl-status-pill,
  [data-theme="dark"] .pl-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }
  html[data-theme="dark"] .clp-status-pill.status-submitted {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.3);
  }
  html[data-theme="dark"] .clp-status-pill.status-cancelled {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.3);
  }

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 27px;
    min-height: 27px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--pl-btn-secondary-border, #e2e8f0);
    background: var(--pl-btn-secondary-bg, #ffffff);
    color: var(--pl-btn-secondary-text, #334155);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
    text-decoration: none;
    font-family: 'DM Sans', sans-serif;
  }
  .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg, #f8fafc);
    border-color: #94a3b8;
  }
  .pl-btn-danger-outline {
    color: #ef4444 !important;
    border-color: rgba(239, 68, 68, 0.3) !important;
  }
  .pl-btn-danger-outline:hover:not(:disabled) {
    background: rgba(239, 68, 68, 0.08) !important;
    border-color: #ef4444 !important;
  }
  html[data-theme="dark"] .pl-btn-secondary {
    background: #111A24;
    border-color: #263445;
    color: #CBD5E1;
  }
  html[data-theme="dark"] .pl-btn-secondary:hover:not(:disabled) {
    background: #1B2430;
    border-color: #3b82f6;
    color: #ffffff;
  }

  /* 3D Primary Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.35);
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .primary-btn-3d::after {
    content: "";
    position: absolute;
    z-index: 0;
    width: calc(100% + 0.3em);
    height: calc(100% + 0.3em);
    top: -0.15em;
    left: -0.15em;
    border-radius: inherit;
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
    filter: blur(0.0125em);
    opacity: 0.15;
    mix-blend-mode: multiply;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12);
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 11px !important;
    height: 27px !important;
    min-height: 27px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
  }
  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px);
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.01em;
    font-weight: 600;
    font-size: 11px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
  }
  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }
  .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

  .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
  }
  .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    font-weight: 600 !important;
  }

  /* Blue 3D in Light Mode */
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact,
  :root:not([data-theme="dark"]) .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.15) !important;
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 600 !important;
  }

  /* Form Body & 2-Column Workspace Layout */
  .pl-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;
  }
  .pl-body::-webkit-scrollbar { width: 6px; }
  .pl-body::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  /* 2-Column Workspace Layout (Main Form + Live Summary Sidebar) */
  .pl-layout {
    display: flex;
    gap: 24px;
    width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
  }
  .pl-summary-column {
    flex: 0 0 310px;
    min-width: 290px;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column;
      gap: 20px;
    }
    .pl-summary-column {
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
      position: static;
    }
  }

  .pl-form-container {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 24px 28px;
    box-shadow: var(--pl-card-shadow);
  }

  .clp-section-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    box-shadow: var(--pl-card-shadow);
    overflow: visible;
  }

  .clp-section-header {
    padding: 12px 22px;
    border-bottom: 1px solid var(--pl-card-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--pl-card-bg);
    border-radius: 11px 11px 0 0;
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-section-body {
    padding: 20px 24px;
  }

  @media (max-width: 768px) {
    .clp-section-header { padding: 10px 14px; }
    .clp-section-body { padding: 14px; }
  }

  /* Section Header & Number Badge (Matching Company Create Modal: 01, 02, 03) */
  .card-header,
  .pl-section-header {
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .card-header-left,
  .pl-section-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .card-header-left .pl-section-title,
  .pl-section-header-left .pl-section-title {
    margin: 0 !important;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff !important;
    color: #2563eb !important;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }

  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
    border: 1px solid rgba(0, 168, 120, 0.3) !important;
  }

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0 !important;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
  }

  .pl-section-divider {
    border-top: 1px solid var(--pl-card-border);
    margin: 22px 0;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
  }

  @media (max-width: 768px) {
    .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; }
    .pl-body { padding: 14px; }
    .pl-form-container { padding: 16px 14px; }
    .clp-header, .pl-header { padding: 0 16px; }
  }

  .pl-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .pl-field-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .pl-field-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label);
  }
  .pl-field-label .req {
    color: #ef4444;
    margin-left: 2px;
    font-weight: 700;
  }

  .pl-field-help {
    font-size: 10.5px;
    color: var(--pl-checkbox-desc);
    line-height: 1.35;
  }

  /* Input & Select Styling */
  .pl-input, .pl-select, .so-select, .searchable-select-input {
    height: 32px !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    border-radius: 7px !important;
    padding: 0 10px !important;
    color: var(--pl-input-text) !important;
    font-size: 12px !important;
    outline: none !important;
    transition: border-color 0.2s, box-shadow 0.2s !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: 'Inter', sans-serif !important;
  }
  .pl-input:focus, .pl-select:focus, .so-select:focus, .searchable-select-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
  }

  /* Driver Address Display Pill */
  .pl-address-pill {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    height: 32px;
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    background: var(--pl-input-bg);
    box-sizing: border-box;
  }
  .pl-address-link {
    color: var(--pl-input-text);
    cursor: pointer;
    font-size: 12px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pl-address-link:hover {
    color: #2563eb;
    text-decoration: underline;
  }
  .pl-clear-icon {
    cursor: pointer;
    color: #94a3b8;
    display: flex;
    align-items: center;
    transition: color 0.15s;
    flex-shrink: 0;
    margin-left: 6px;
  }
  .pl-clear-icon:hover {
    color: #ef4444;
  }

  /* Checkbox Row Styling */
  .pl-checkbox-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    user-select: none;
    font-size: 12px;
    font-weight: 500;
    color: var(--pl-field-label);
  }
  .pl-checkbox {
    width: 16px;
    height: 16px;
    accent-color: #2563eb;
    cursor: pointer;
  }
  html[data-theme="dark"] .pl-checkbox {
    accent-color: #00A878;
  }
  .pl-empty-table {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 16px;
    color: var(--pl-checkbox-desc, #64748b);
    font-size: 12px;
  }

  /* ===== ACCORDION LIVE SUMMARY & RECORD ACTIONS ===== */
  .ls-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow-y: auto;
    max-height: calc(100vh - 120px);
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px 11px;
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .ls-panel-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    flex-shrink: 0;
    background: #eff6ff;
    color: #2563eb;
  }
  .ls-panel-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-panel-id {
    font-size: 11px;
    font-weight: 600;
    color: #94a3b8;
    letter-spacing: 0.02em;
    font-family: monospace;
  }

  .ls-section {
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-section:last-of-type,
  .ls-section:last-child {
    border-bottom: none;
  }
  .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    cursor: pointer;
    transition: background 0.15s ease;
    gap: 8px;
    user-select: none;
  }
  .ls-row:hover {
    background: #f8fafc;
  }
  .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .ls-row-icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #eff6ff;
    color: #2563eb;
  }
  .ls-row-label {
    font-size: 12.5px;
    font-weight: 600;
    color: #334155;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }
  .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .ls-row-preview {
    font-size: 11.5px;
    font-weight: 600;
    color: #64748b;
    white-space: nowrap;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ls-chevron {
    width: 14px;
    height: 14px;
    color: #94a3b8;
    flex-shrink: 0;
    transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-chevron.open {
    transform: rotate(90deg);
  }

  .ls-body {
    overflow: hidden;
    max-height: 0;
    transition: max-height 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-body.open {
    max-height: 600px;
  }
  .ls-body-inner {
    padding: 4px 16px 12px;
    border-top: 1px solid #f1f5f9;
  }
  .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 6px 0;
    border-bottom: 1px solid #f8fafc;
    gap: 8px;
  }
  .ls-kv:last-child {
    border-bottom: none;
  }
  .ls-k {
    font-size: 11px;
    color: #94a3b8;
    font-weight: 500;
    white-space: nowrap;
  }
  .ls-v {
    font-size: 12px;
    font-weight: 600;
    color: #1e293b;
    text-align: right;
    word-break: break-word;
    max-width: 170px;
  }

  /* Record Actions in sidebar */
  .ls-record-wrap {
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 0;
    border-top: none;
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 13px 16px 8px;
    border-bottom: none;
  }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-record-body {
    padding: 4px 0 6px;
  }

  /* Dark mode overrides for Live Summary */
  html[data-theme="dark"] .ls-panel, [data-theme="dark"] .ls-panel { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .ls-panel-head, [data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-heading, [data-theme="dark"] .ls-panel-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-panel-id, [data-theme="dark"] .ls-panel-id { color: #475569; }
  html[data-theme="dark"] .ls-section, [data-theme="dark"] .ls-section { border-color: #1E293B; }
  html[data-theme="dark"] .ls-row:hover, [data-theme="dark"] .ls-row:hover { background: #182330; }
  html[data-theme="dark"] .ls-row-label, [data-theme="dark"] .ls-row-label { color: #CBD5E1; }
  html[data-theme="dark"] .ls-row-preview, [data-theme="dark"] .ls-row-preview { color: #64748B; }
  html[data-theme="dark"] .ls-chevron, [data-theme="dark"] .ls-chevron { color: #475569; }
  html[data-theme="dark"] .ls-body-inner, [data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
  html[data-theme="dark"] .ls-kv, [data-theme="dark"] .ls-kv { border-color: #182330; }
  html[data-theme="dark"] .ls-k, [data-theme="dark"] .ls-k { color: #475569; }
  html[data-theme="dark"] .ls-v, [data-theme="dark"] .ls-v { color: #F1F5F9; }
  html[data-theme="dark"] .ls-section:last-of-type, [data-theme="dark"] .ls-section:last-of-type { border-bottom: none; }
  html[data-theme="dark"] .ls-record-wrap, [data-theme="dark"] .ls-record-wrap { border: none; border-top: none; }
  html[data-theme="dark"] .ls-record-head, [data-theme="dark"] .ls-record-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-panel-icon, [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #CBD5E1; }

  /* Overrides for RecordSidebar inline styles */
  .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
  .ls-record-body > div > div { border-bottom-color: #f1f5f9 !important; }
  html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body span { color: #CBD5E1 !important; }
  html[data-theme="dark"] .ls-record-body svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button { background: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body button svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button:hover { background: #334155 !important; }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  `;

  if (loading) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--pl-field-label)' }}>
            <div style={{ width: '20px', height: '20px', border: '2px solid rgba(37,99,235,0.2)', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <span style={{ fontSize: '13px', fontWeight: 600 }}>Loading Delivery Trip...</span>
          </div>
        </div>
      </>
    );
  }

  // Calculated metrics for Live Summary
  const uniqueCustomersCount = new Set((stops || []).map(s => s.customer).filter(Boolean)).size;
  const lockedStopsCount = (stops || []).filter(s => s.locked).length;
  const stopsWithNotesCount = (stops || []).filter(s => s.delivery_note).length;
  const firstStopCustomer = stops && stops.length > 0 ? stops[0].customer : "";
  const lastStopCustomer = stops && stops.length > 1 ? stops[stops.length - 1].customer : "";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell clp-page--detail">
        {/* Header - Matching CRM Design System */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate('/delivery-trips')}
              >
                <div className="back-arrow-box green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24">
                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {formData.series || getDoctypeAlias('Delivery Trip')}
              </h1>
              <div className="clp-status-pill" style={{ borderRadius: "6px" }}>
                <div className="clp-status-dot" />
                {formData.status || 'Draft'}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            {formData.status === "Draft" && isDirty && (
              <PermissionGuard doctype="Delivery Trip" action="write">
                <button
                  type="button"
                  className="primary-btn-3d clp-save-btn-compact"
                  onClick={handleSubmit}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Save
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>
            )}

            {formData.status === "Draft" && !isDirty && (
              <PermissionGuard doctype="Delivery Trip" action="submit">
                <button
                  type="button"
                  className="clp-btn-action clp-btn-submit"
                  onClick={handleSubmitDocument}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <span>Submit</span>
                </button>
              </PermissionGuard>
            )}

            {formData.status === "Submitted" && (
              <PermissionGuard doctype="Delivery Trip" action="cancel">
                <button
                  type="button"
                  className="clp-btn-action clp-btn-cancel"
                  onClick={handleCancelDocument}
                >
                  <span>Cancel</span>
                </button>
              </PermissionGuard>
            )}

            {formData.status === "Cancelled" && (
              <PermissionGuard doctype="Delivery Trip" action="amend">
                <button
                  type="button"
                  className="clp-btn-action clp-btn-amend"
                  onClick={handleAmendDocument}
                >
                  <span>Amend</span>
                </button>
              </PermissionGuard>
            )}
          </div>
        </div>

        {/* Form Body with 2-Column Workspace Layout */}
        <div className="pl-body">
          <div className="pl-layout">

            {/* Left Column: Separated Section Cards */}
            <div className="pl-main-column">
              <form onSubmit={handleSubmit} className="clp-section-stack">
                <fieldset className="clp-section-stack" disabled={formData.status !== "Draft"} style={{ border: 'none', padding: 0, margin: 0 }}>

                  {/* SECTION 1: GENERAL DETAILS */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            {getDoctypeAlias('General')} Details
                          </h3>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="pl-grid-2">
                        <div className="pl-col">
                          <div className="pl-field-group">
                            <label className="pl-field-label">Series</label>
                            <SearchableSelect
                              value={formData.series}
                              onChange={(val) => handleChange({ target: { name: "series", value: val } })}
                              options={seriesOptions.map(s => ({ value: s, label: s }))}
                              placeholder="Select Series..."
                              onCreateNew={() => navigate("/naming-series")}
                              createNewText="+ Create a new Series"
                              isReadOnly={formData.status !== "Draft"}
                            />
                          </div>
                        </div>

                        <div className="pl-col">
                          <div className="pl-field-group">
                            <label className="pl-field-label">
                              Company <span className="req">*</span>
                            </label>
                            <SearchableSelect
                              value={formData.company}
                              onChange={(val) => handleChange({ target: { name: "company", value: val } })}
                              options={Array.isArray(companies) ? companies.map(c => ({ value: c.company_name || c.name || c.id, label: c.company_name || c.name })) : []}
                              placeholder="Select Company..."
                              onCreateNew={() => handleNavigateForCreation("/companies/new", "company", companies)}
                              createNewText="+ Create a new Company"
                              isReadOnly={formData.status !== "Draft"}
                            />
                          </div>
                        </div>

                        <div className="pl-col" style={{ gridColumn: 'span 2' }}>
                          <ToggleSwitch
                            id="dt-initial-email-notification-sent"
                            name="initial_email_notification_sent"
                            checked={Boolean(formData.initial_email_notification_sent)}
                            onChange={handleChange}
                            disabled={formData.status !== "Draft"}
                            label="Initial Email Notification Sent"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: DELIVERY DETAILS */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            {getDoctypeAlias('Delivery')} Details
                          </h3>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="pl-grid-2">
                        <div className="pl-col">
                          <div className="pl-field-group">
                            <label className="pl-field-label">Driver</label>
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
                              isReadOnly={formData.status !== "Draft"}
                            />
                          </div>

                          <div className="pl-field-group">
                            <label className="pl-field-label">Driver Address</label>
                            <SearchableSelect
                              value={formData.driver_address}
                              onChange={(val) => handleChange({ target: { name: "driver_address", value: val } })}
                              options={Array.isArray(addresses) ? addresses.map(a => ({ value: a.address_title || a.name || a.id, label: a.address_title || a.name })) : []}
                              placeholder="Select address..."
                              onCreateNew={() => handleOpenAddressModal('driver')}
                              createNewText="+ Create a new Address"
                              isReadOnly={formData.status !== "Draft"}
                            />
                          </div>
                        </div>

                        <div className="pl-col">
                          <div className="pl-field-group">
                            <label className="pl-field-label">
                              Vehicle <span className="req">*</span>
                            </label>
                            <SearchableSelect
                              value={formData.vehicle}
                              onChange={(val) => handleChange({ target: { name: "vehicle", value: val } })}
                              options={Array.isArray(vehicles) ? vehicles.map(v => ({ value: v.license_plate || v.name || v.id, label: v.license_plate || v.name })) : []}
                              placeholder="Select Vehicle..."
                              onCreateNew={() => handleNavigateForCreation("/vehicles/new", "vehicle", vehicles)}
                              createNewText="+ Create a new Vehicle"
                              isReadOnly={formData.status !== "Draft"}
                            />
                          </div>

                          <div className="pl-field-group">
                            <label className="pl-field-label">Departure Time</label>
                            <input
                              className="pl-input"
                              type="datetime-local"
                              name="departure_time"
                              value={formData.departure_time}
                              onChange={handleChange}
                              disabled={formData.status !== "Draft"}
                            />
                            <span className="pl-field-help" style={{ marginLeft: 0, marginTop: '2px' }}>
                              Time zone: Asia/Kolkata
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: DELIVERY STOPS */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">03</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            Delivery Stops
                          </h3>
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--pl-checkbox-desc, #64748b)', fontWeight: 500 }}>
                        {stops.length} {stops.length === 1 ? 'stop' : 'stops'} configured
                      </span>
                    </div>
                    <div className="clp-section-body">
                      <DeliveryTripStopsTable
                        stops={stops}
                        setStops={(newStops) => {
                          setStops(newStops);
                          setIsDirty(true);
                        }}
                        customers={customers}
                        addresses={addresses}
                        onAddCustomer={(stopId) => handleOpenCustomerModal(stopId)}
                        onAddAddress={(stopId) => handleOpenAddressModal(stopId)}
                        isReadOnly={formData.status !== "Draft"}
                      />
                    </div>
                  </div>

                </fieldset>
              </form>
            </div>

            {/* Right Column: Live Summary Sidebar (Accordion Style matching CRM Design System) */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <path d="M9 9h6M9 12h6M9 15h4" />
                      </svg>
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span className="ls-panel-id">{formData.series || id}</span>
                </div>

                {/* Accordion Section 1: Trip Overview */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('overview')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Trip Overview</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.status}</span>
                      <svg className={`ls-chevron${openSections.overview ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.overview ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span className="ls-v">{formData.status}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company</span>
                        <span className="ls-v">{formData.company || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Vehicle</span>
                        <span className="ls-v">{formData.vehicle || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Driver</span>
                        <span className="ls-v">{formData.driver || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Total Stops</span>
                        <span className="ls-v">{stops.length}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Departure Time</span>
                        <span className="ls-v">
                          {formData.departure_time ? new Date(formData.departure_time).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion Section 2: Delivery Stops Progress */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('stops')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Stops Breakdown</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{stops.length} {stops.length === 1 ? 'Stop' : 'Stops'}</span>
                      <svg className={`ls-chevron${openSections.stops ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.stops ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Configured Stops</span>
                        <span className="ls-v">{stops.length}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Unique Customers</span>
                        <span className="ls-v">{uniqueCustomersCount}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Locked Stops</span>
                        <span className="ls-v">{lockedStopsCount}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">With Delivery Note</span>
                        <span className="ls-v">{stopsWithNotesCount}</span>
                      </div>
                      {firstStopCustomer && (
                        <div className="ls-kv">
                          <span className="ls-k">First Stop</span>
                          <span className="ls-v">{firstStopCustomer}</span>
                        </div>
                      )}
                      {lastStopCustomer && (
                        <div className="ls-kv">
                          <span className="ls-k">Final Stop</span>
                          <span className="ls-v">{lastStopCustomer}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Accordion Section 3: Logistics Details */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('logistics')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <rect x="1" y="3" width="15" height="13" />
                          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                          <circle cx="5.5" cy="18.5" r="2.5" />
                          <circle cx="18.5" cy="18.5" r="2.5" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Logistics & Driver</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.vehicle || '—'}</span>
                      <svg className={`ls-chevron${openSections.logistics ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.logistics ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Vehicle Plate</span>
                        <span className="ls-v">{formData.vehicle || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Assigned Driver</span>
                        <span className="ls-v">{formData.driver || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Driver Address</span>
                        <span className="ls-v">{formData.driver_address || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Email Notification</span>
                        <span className="ls-v">{formData.initial_email_notification_sent ? 'Sent' : 'No'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Record Actions Section in Live Summary */}
                <div className="ls-record-wrap">
                  <div className="ls-record-head">
                    <div className="ls-panel-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    </div>
                    <span className="ls-record-heading">Record Actions</span>
                  </div>
                  <div className="ls-record-body">
                    <RecordSidebar
                      doctype="delivery-trips"
                      docId={id}
                      assignedTo={assignedTo}
                      onAssignedTo={(email) => setAssignedTo(email)}
                      ownerOptions={ownerOptions}
                      tags={Array.isArray(tags) ? tags.join(", ") : (tags || "")}
                      onTagsChange={(newTags) => {
                        setTags(typeof newTags === 'string' ? newTags.split(",").map(t => t.trim()).filter(Boolean) : newTags);
                      }}
                    />
                  </div>
                </div>

              </div>
            </aside>

          </div>
        </div>
      </div>

      {showAddressModal && (
        <AddressModal
          isOpen={showAddressModal}
          onSubmit={handleAddressCreated}
          onClose={handleCloseAddressModal}
        />
      )}

      {showCustomerModal && (
        <CustomerModal
          isOpen={showCustomerModal}
          onSuccess={handleCustomerCreated}
          onClose={handleCloseCustomerModal}
        />
      )}
    </>
  );
};

export default DetailsDeliveryTrip;
