import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import LandedCostVoucherRowEditor from "./LandedCostVoucherRowEditor";

const CreateLandedCostVoucher = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const amendData = location.state?.amendData;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [docId, setDocId] = useState(null);
  const [docStatus, setDocStatus] = useState("Draft");

  // States for accordions matching SalesOrder pattern
  const [openMainAccordions, setOpenMainAccordions] = useState({
    'BasicDetails': true,
    'PurchaseReceipts': true,
    'Taxes': true,
    'TaxesAndCharges': true,
    'Items': true
  });

  const toggleMainAccordion = (section) => {
    setOpenMainAccordions(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const [formData, setFormData] = useState(amendData ? {
    series: amendData.series || "",
    company: amendData.company || "",
    posting_date: amendData.posting_date || new Date().toISOString().split("T")[0],
    distribute_charges_based_on: amendData.distribute_charges_based_on || "Qty",
    total_taxes_and_charges: amendData.total_taxes_and_charges || 0,
    status: "Draft",
    remarks: amendData.remarks || ""
  } : {
    series: "",
    company: "",
    posting_date: new Date().toISOString().split("T")[0],
    distribute_charges_based_on: "Qty",
    total_taxes_and_charges: 0,
    status: "Draft",
    remarks: ""
  });

  const [purchaseReceipts, setPurchaseReceipts] = useState(amendData && amendData.purchase_receipts?.length > 0 ? amendData.purchase_receipts : [
    { id: Date.now(), receipt_document_type: "", receipt_document: "", supplier: "", grand_total: 0, checked: false }
  ]);

  const [taxesAndCharges, setTaxesAndCharges] = useState(amendData && amendData.taxes_and_charges?.length > 0 ? amendData.taxes_and_charges : [
    { id: Date.now(), expense_account: "", description: "", amount: 0, checked: false }
  ]);

  const [items, setItems] = useState(amendData && amendData.items?.length > 0 ? amendData.items : [
    { id: Date.now(), item_code: "", description: "", qty: 1, amount: 0, applicable_charges: 0, checked: false }
  ]);
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
  const [availablePurchaseReceipts, setAvailablePurchaseReceipts] = useState([]);
  const [availablePurchaseInvoices, setAvailablePurchaseInvoices] = useState([]);
  const [availableCompanies, setAvailableCompanies] = useState([]);
  const [availableCostCenters, setAvailableCostCenters] = useState([]);
  const [availableAccounts, setAvailableAccounts] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);

  // Editor State
  const [editorState, setEditorState] = useState({
    isOpen: false,
    rowIndex: null,
    rowData: null,
    tableType: null
  });

  const openEditor = (rowIndex, rowData, tableType) => {
    // Close first to force useEffect re-sync when clicking a different row
    setEditorState({ isOpen: false, rowIndex: null, rowData: null, tableType: null });
    setTimeout(() => {
      setEditorState({ isOpen: true, rowIndex, rowData: { ...rowData }, tableType });
    }, 0);
  };

  const closeEditor = () => {
    setEditorState({ isOpen: false, rowIndex: null, rowData: null, tableType: null });
  };

  const handleEditorSave = (idx, newData, tableType) => {
    if (tableType === "Purchase Receipts") {
       const updated = [...purchaseReceipts];
       updated[idx] = { ...updated[idx], ...newData };
       setPurchaseReceipts(updated);
    } else if (tableType === "Purchase Receipt Items") {
       const updated = [...items];
       updated[idx] = { ...updated[idx], ...newData };
       setItems(updated);
    } else if (tableType === "Taxes & Charges") {
       const updated = [...taxesAndCharges];
       updated[idx] = { ...updated[idx], ...newData };
       setTaxesAndCharges(updated);
    }
  };

  const handleEditorRemove = (idx) => {
    const { tableType } = editorState;
    if (tableType === "Purchase Receipts") removePurchaseReceiptRow(purchaseReceipts[idx].id);
    else if (tableType === "Purchase Receipt Items") removeItemRow(items[idx].id);
    else if (tableType === "Taxes & Charges") removeTaxRow(taxesAndCharges[idx].id);
  };

  const handleEditorInsertBelow = (idx) => {
    const { tableType } = editorState;
    if (tableType === "Purchase Receipts") {
      const arr = [...purchaseReceipts];
      arr.splice(idx + 1, 0, { id: Date.now(), receipt_document_type: "", receipt_document: "", supplier: "", grand_total: 0, checked: false });
      setPurchaseReceipts(arr);
    } else if (tableType === "Purchase Receipt Items") {
      const arr = [...items];
      arr.splice(idx + 1, 0, { id: Date.now(), item_code: "", description: "", qty: 1, amount: 0, applicable_charges: 0, checked: false });
      setItems(arr);
    } else if (tableType === "Taxes & Charges") {
      const arr = [...taxesAndCharges];
      arr.splice(idx + 1, 0, { id: Date.now(), expense_account: "", description: "", amount: 0, checked: false });
      setTaxesAndCharges(arr);
    }
  };

  const handleEditorInsertAbove = (idx) => {
    const { tableType } = editorState;
    if (tableType === "Purchase Receipts") {
      const arr = [...purchaseReceipts];
      arr.splice(idx, 0, { id: Date.now(), receipt_document_type: "", receipt_document: "", supplier: "", grand_total: 0, checked: false });
      setPurchaseReceipts(arr);
    } else if (tableType === "Purchase Receipt Items") {
      const arr = [...items];
      arr.splice(idx, 0, { id: Date.now(), item_code: "", description: "", qty: 1, amount: 0, applicable_charges: 0, checked: false });
      setItems(arr);
    } else if (tableType === "Taxes & Charges") {
      const arr = [...taxesAndCharges];
      arr.splice(idx, 0, { id: Date.now(), expense_account: "", description: "", amount: 0, checked: false });
      setTaxesAndCharges(arr);
    }
  };

  const handleEditorDuplicate = (idx, rowData) => {
    const { tableType } = editorState;
    const clone = { ...rowData, id: Date.now() };
    if (tableType === "Purchase Receipts") {
      const arr = [...purchaseReceipts];
      arr.splice(idx + 1, 0, clone);
      setPurchaseReceipts(arr);
    } else if (tableType === "Purchase Receipt Items") {
      const arr = [...items];
      arr.splice(idx + 1, 0, clone);
      setItems(arr);
    } else if (tableType === "Taxes & Charges") {
      const arr = [...taxesAndCharges];
      arr.splice(idx + 1, 0, clone);
      setTaxesAndCharges(arr);
    }
  };

  const handleEditorMove = (idx, direction) => {
    const { tableType } = editorState;
    const moveElement = (arr, from, to) => {
      if (to < 0 || to >= arr.length) return arr;
      const newArr = [...arr];
      const el = newArr.splice(from, 1)[0];
      newArr.splice(to, 0, el);
      return newArr;
    };
    if (tableType === "Purchase Receipts") {
      setPurchaseReceipts(prev => moveElement(prev, idx, direction === "up" ? idx - 1 : idx + 1));
    } else if (tableType === "Purchase Receipt Items") {
      setItems(prev => moveElement(prev, idx, direction === "up" ? idx - 1 : idx + 1));
    } else if (tableType === "Taxes & Charges") {
      setTaxesAndCharges(prev => moveElement(prev, idx, direction === "up" ? idx - 1 : idx + 1));
    }
  };

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const companiesUrl = API_BASE_URL.replace(/\/api$/, '') + '/api/companies';
        const [prRes, piRes, compRes, ccRes, accRes, itemsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/purchase-receipts/`, { headers: { "Authorization": `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/purchase-invoices/`, { headers: { "Authorization": `Bearer ${token}` } }),
          fetch(companiesUrl, { headers: { "Authorization": `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/cost-centers?limit=500`, { headers: { "Authorization": `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/accounts/?limit=1000&is_group=false`, { headers: { "Authorization": `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/items/?limit=1000`, { headers: { "Authorization": `Bearer ${token}` } })
        ]);
        
        if (prRes.ok) {
          const prData = await prRes.json();
          setAvailablePurchaseReceipts(prData);
        }
        if (piRes.ok) {
          const piData = await piRes.json();
          setAvailablePurchaseInvoices(piData);
        }
        if (compRes.ok) {
          const compData = await compRes.json();
          setAvailableCompanies(compData);
        }
        if (ccRes.ok) {
          const ccData = await ccRes.json();
          setAvailableCostCenters(ccData);
        }
        if (accRes.ok) {
          const accData = await accRes.json();
          // Filter out accounts that are not Expenses. Adjust filter as necessary based on exact DB representation.
          const expenseAccounts = accData.filter(a => a.root_type === "Expense" || a.account_type === "Expense Account");
          setAvailableAccounts(expenseAccounts.length > 0 ? expenseAccounts : accData);
        }
        if (itemsRes && itemsRes.ok) {
          const itemsData = await itemsRes.json();
          setAvailableItems(Array.isArray(itemsData) ? itemsData : (itemsData.items || []));
        }

        // Fetch Naming Series
        fetch(`${API_BASE_URL}/naming-series-setup/Landed Cost Voucher?t=${new Date().getTime()}`, { headers: { "Authorization": `Bearer ${token}` } })
          .then(res => res.ok ? res.json() : {})
          .then(data => {
            if (data && data.series_list) {
              const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
              setSeriesOptions(seriesArray);
              setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
            } else {
              setSeriesOptions([]);
            }
          })
          .catch(err => console.error("Error fetching naming series:", err));
          
      } catch (err) {
        console.error("Failed to fetch documents", err);
      }
    };
    fetchDocs();
  }, []);

  useEffect(() => {
    // Recalculate total taxes
    const total = taxesAndCharges.reduce((sum, row) => sum + (parseFloat(row.amount) || 0), 0);
    setFormData(prev => ({ ...prev, total_taxes_and_charges: total }));
  }, [taxesAndCharges]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- Purchase Receipts Handlers ---
  const addPurchaseReceiptRow = () => {
    setPurchaseReceipts([...purchaseReceipts, { id: Date.now(), receipt_document_type: "", receipt_document: "", supplier: "", grand_total: 0, checked: false }]);
  };

  const removePurchaseReceiptRow = (id) => {
    setPurchaseReceipts(purchaseReceipts.filter(row => row.id !== id));
  };

  const updatePurchaseReceiptRow = (id, field, value) => {
    setPurchaseReceipts(purchaseReceipts.map(row => {
      if (row.id !== id) return row;
      const updatedRow = { ...row, [field]: value };
      
      if (field === "receipt_document_type") {
        updatedRow.receipt_document = "";
        updatedRow.supplier = "";
        updatedRow.grand_total = 0;
      }
      
      // Auto-fetch data if receipt_document changes
      if (field === "receipt_document") {
        if (updatedRow.receipt_document_type === "Purchase Receipt") {
          const selectedPR = availablePurchaseReceipts.find(pr => pr.series === value || pr.id === value);
          if (selectedPR) {
            updatedRow.supplier = selectedPR.supplier || "";
            updatedRow.grand_total = selectedPR.grand_total || 0;
          }
        } else if (updatedRow.receipt_document_type === "Purchase Invoice") {
          const selectedPI = availablePurchaseInvoices.find(pi => pi.series === value || pi.id === value);
          if (selectedPI) {
            updatedRow.supplier = selectedPI.supplier || "";
            updatedRow.grand_total = selectedPI.grand_total || 0;
          }
        }
      }
      return updatedRow;
    }));
  };

  // --- Taxes & Charges Handlers ---
  const addTaxRow = () => {
    setTaxesAndCharges([...taxesAndCharges, { id: Date.now(), expense_account: "", description: "", amount: 0, checked: false }]);
  };

  const removeTaxRow = (id) => {
    setTaxesAndCharges(taxesAndCharges.filter(row => row.id !== id));
  };

  const deleteCheckedPurchaseReceipts = () => {
    setPurchaseReceipts(prev => prev.filter(r => !r.checked));
  };

  const deleteCheckedItems = () => {
    setItems(prev => prev.filter(r => !r.checked));
  };

  const deleteCheckedTaxes = () => {
    setTaxesAndCharges(prev => prev.filter(r => !r.checked));
  };

  const updateTaxRow = (id, field, value) => {
    setTaxesAndCharges(taxesAndCharges.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    ));
  };

  // --- Items Handlers ---
  const addItemRow = () => {
    setItems([...items, { 
      id: Date.now(), receipt_document: "", item_code: "", description: "", qty: 0, rate: 0, amount: 0, applicable_charges: 0, valuation_rate: 0, checked: false
    }]);
  };

  const removeItemRow = (id) => {
    setItems(items.filter(row => row.id !== id));
  };

  const updateItemRow = (id, field, value) => {
    setItems(items.map(row => {
      if (row.id === id) {
        const updatedRow = { ...row, [field]: value };
        if (field === "qty" || field === "rate") {
          updatedRow.amount = (parseFloat(updatedRow.qty) || 0) * (parseFloat(updatedRow.rate) || 0);
        }
        return updatedRow;
      }
      return row;
    }));
  };

  const handleSelectItem = (rowId, selectedItem) => {
    const code = selectedItem.item_code || selectedItem.id || "";
    const desc = selectedItem.description || selectedItem.item_name || code;
    const rate = parseFloat(selectedItem.standard_rate || selectedItem.valuation_rate || 0);

    setItems(prevItems => prevItems.map(row => {
      if (row.id === rowId) {
        const qty = parseFloat(row.qty) || 1;
        const finalRate = rate || parseFloat(row.rate) || 0;
        return {
          ...row,
          item_code: code,
          description: desc,
          rate: finalRate,
          qty: qty,
          amount: qty * finalRate
        };
      }
      return row;
    }));
  };

  // --- Fetch Items from PR ---
  const handleGetItemsFromPurchaseReceipts = async () => {
    try {
      setLoading(true);
      let allFetchedItems = [];
      let newItemId = Date.now();

      for (const pr of purchaseReceipts) {
        if (!pr.receipt_document) continue;
        
        const matchedPR = availablePurchaseReceipts.find(doc => (doc.series === pr.receipt_document || doc.id.toString() === pr.receipt_document.toString()));
        
        if (matchedPR) {
          if (matchedPR.items && matchedPR.items.length > 0) {
            matchedPR.items.forEach(item => {
              allFetchedItems.push({
                id: (newItemId++).toString(),
                receipt_document: pr.receipt_document,
                item_code: item.item_code,
                description: item.item_code,
                qty: item.qty || 0,
                rate: item.rate || 0,
                amount: item.amount || 0,
                applicable_charges: 0,
                valuation_rate: 0,
                checked: false
              });
            });
          } else {
            console.warn(`Purchase Receipt ${pr.receipt_document} has no items.`);
          }
        } else {
          console.warn(`Could not find Purchase Receipt ${pr.receipt_document} in available list.`);
        }
      }
      
      if (allFetchedItems.length > 0) {
        setItems(allFetchedItems);
        alert(`Successfully fetched ${allFetchedItems.length} items from Purchase Receipts.`);
      } else {
        alert("No items found or no Purchase Receipts selected.");
      }

    } catch (error) {
      console.error(error);
      alert("Error fetching items from purchase receipts.");
    } finally {
      setLoading(false);
    }
  };

  // --- Live Calculation of Applicable Charges & Valuation Rate ---
  useEffect(() => {
    const totalCharges = parseFloat(formData.total_taxes_and_charges) || 0;
    const distributionType = formData.distribute_charges_based_on || "Qty";

    if (items.length === 0) return;

    let totalQty = 0;
    let totalAmount = 0;
    items.forEach(item => {
      totalQty += parseFloat(item.qty) || 0;
      totalAmount += parseFloat(item.amount) || 0;
    });

    let hasChanges = false;
    const updatedItems = items.map(item => {
      let app_charges = 0;
      const qty = parseFloat(item.qty) || 0;
      const amount = parseFloat(item.amount) || 0;
      const rate = parseFloat(item.rate) || 0;

      if (distributionType === "Qty" && totalQty > 0) {
        app_charges = (totalCharges * qty) / totalQty;
      } else if (distributionType === "Amount" && totalAmount > 0) {
        app_charges = (totalCharges * amount) / totalAmount;
      } else if (distributionType === "Manually") {
        app_charges = totalCharges / items.length;
      }

      // Round to prevent floating point issues but keep values exact
      app_charges = parseFloat(app_charges.toFixed(2));
      const val_rate = parseFloat((rate + (qty > 0 ? (app_charges / qty) : 0)).toFixed(4));

      if (item.applicable_charges !== app_charges || item.valuation_rate !== val_rate) {
        hasChanges = true;
        return {
          ...item,
          applicable_charges: app_charges,
          valuation_rate: val_rate
        };
      }
      return item;
    });

    if (hasChanges) {
      setItems(updatedItems);
    }
  }, [items, formData.distribute_charges_based_on, formData.total_taxes_and_charges]);

  // --- Save / Submit ---
  const handleSave = async (submit = false) => {
    try {
      setLoading(true);
      setError(null);

      if (!formData.company) {
        alert("Company is required.");
        setLoading(false);
        return;
      }
      
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      
      const payload = {
        series: formData.series,
        company: formData.company,
        posting_date: formData.posting_date,
        distribute_charges_based_on: formData.distribute_charges_based_on,
        total_taxes_and_charges: formData.total_taxes_and_charges,
        status: submit ? "Submitted" : "Draft",
        remarks: formData.remarks,
        purchase_receipts: purchaseReceipts.map(pr => ({ receipt_document_type: pr.receipt_document_type, receipt_document: pr.receipt_document, supplier: pr.supplier, grand_total: parseFloat(pr.grand_total) || 0 })),
        taxes_and_charges: taxesAndCharges.map(tc => ({ description: tc.description, amount: parseFloat(tc.amount) || 0 })),
        items: items.map(i => ({
          receipt_document: i.receipt_document,
          item_code: i.item_code,
          qty: parseFloat(i.qty) || 0,
          rate: parseFloat(i.rate) || 0,
          amount: i.amount !== undefined ? parseFloat(i.amount) : 0,
          applicable_charges: i.applicable_charges !== undefined ? parseFloat(i.applicable_charges) : 0,
          valuation_rate: i.valuation_rate !== undefined ? parseFloat(i.valuation_rate) : 0
        }))
      };

      if (!isSaved) {
        // Initial Save -> POST
        const response = await fetch(`${API_BASE_URL}/landed-cost-vouchers/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const createdData = await response.json();
          setIsSaved(true);
          setDocId(createdData.id);
          setDocStatus(submit ? "Submitted" : "Draft");
          
          if (submit) {
            navigate(`/landed-cost-vouchers/${createdData.id}`);
          }
        } else {
          const errData = await response.json();
          let errorMessage = "Failed to create LCV.";
          if (errData.detail) {
            if (Array.isArray(errData.detail)) {
              errorMessage = errData.detail.map(d => `${d.loc?.[d.loc.length-1] || 'Field'}: ${d.msg}`).join(', ');
            } else {
              errorMessage = typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail);
            }
          }
          alert(errorMessage);
        }
      } else {
        // Update existing Draft -> PUT
        const response = await fetch(`${API_BASE_URL}/landed-cost-vouchers/${docId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          setDocStatus(submit ? "Submitted" : "Draft");
          if (submit) {
            navigate(`/landed-cost-vouchers/${docId}`);
          }
        } else {
          const errData = await response.json();
          let errorMessage = "Failed to update LCV.";
          if (errData.detail) {
            if (Array.isArray(errData.detail)) {
              errorMessage = errData.detail.map(d => `${d.loc?.[d.loc.length-1] || 'Field'}: ${d.msg}`).join(', ');
            } else {
              errorMessage = typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail);
            }
          }
          alert(errorMessage);
        }
      }
    } catch (err) {
      alert("Network error.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; width: 100%; overflow: hidden; }
    
    .clp-header { min-height: 48px; background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; flex-shrink: 0; z-index: 40; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02); width: 100%; box-sizing: border-box; }
    .clp-header-left { display: flex; align-items: center; gap: 16px; min-width: 0; flex: 1 1 auto; flex-wrap: wrap; }
    
    .uiverse-back-btn { position: relative; height: 32px; width: 104px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 24px; width: 24px; background: #2563eb; border-radius: 6px; display: flex; align-items: center; justify-content: flex-start; padding-left: 5px; transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease; z-index: 10; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); background: #2563eb; }
    .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; fill: #ffffff; flex-shrink: 0; }
    .uiverse-back-btn .btn-label { font-size: 11.5px; font-weight: 600; color: #0f172a; z-index: 11; transition: color 0.3s ease; user-select: none; pointer-events: none; padding-left: 24px; }
    .uiverse-back-btn:hover .btn-label { color: #ffffff; }

    .clp-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .clp-title { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 16px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em; margin: 0; white-space: nowrap; }
    
    .status-badge { display: inline-flex; align-items: center; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.02em; text-transform: uppercase; }
    .status-draft { background: rgba(148, 163, 184, 0.1); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.2); }
    html[data-theme="light"] .status-draft { background: #f1f5f9; color: #64748b; border-color: #e2e8f0; }

    .clp-header-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    
    .primary-btn-3d { all: unset; cursor: pointer; position: relative; border-radius: 100em; background-color: rgba(0, 0, 0, 0.75); box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
    .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.25; mix-blend-mode: multiply; }
    .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25); }
    .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
    .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 16px !important; height: 34px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, #1e3a8a, #172554); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; overflow: clip; clip-path: inset(0 0 0 0 round 100em); }
    .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em); }
    .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.02em; font-weight: 700; font-size: 13.5px; color: #ffffff; display: flex; align-items: center; gap: 6px; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    
    .clp-edit-btn-compact .button-inner { height: 30px !important; padding: 0 13px !important; }
    .clp-edit-btn-compact .button-inner span { font-size: 12px !important; gap: 5px !important; }

    .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 13px !important; }
    .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 5px !important; }

    .submit-btn-outline {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background-color: #e0e7ff;
      color: #2563eb;
      border: 1px solid #93c5fd;
      border-radius: 8px;
      padding: 0 16px;
      height: 30px;
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease-in-out;
    }
    .submit-btn-outline:hover {
      background-color: #2563eb;
      color: #ffffff;
      border-color: #2563eb;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
      transform: translateY(-1px);
    }
    .submit-btn-outline:active {
      transform: translateY(0);
      box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
    }

    html[data-theme="light"] .clp-save-btn-compact, [data-theme="light"] .clp-save-btn-compact { background-color: rgba(37, 99, 235, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-outer, [data-theme="light"] .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact:hover .button-outer, [data-theme="light"] .clp-save-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner, [data-theme="light"] .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 14px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner span, [data-theme="light"] .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 6px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 700 !important; }

    html[data-theme="light"] .clp-edit-btn-compact { background-color: rgba(37, 99, 235, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="light"] .clp-edit-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 64, 175, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 64, 175, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-edit-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 64, 175, 0.6), 0 0 0 0 rgba(30, 64, 175, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-edit-btn-compact .button-inner { height: 30px !important; padding: 0 14px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important; }
    html[data-theme="light"] .clp-edit-btn-compact .button-inner span { font-size: 12px !important; gap: 6px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 700 !important; }
    
    .so-split-layout { display: flex; flex: 1; overflow: hidden; min-width: 0; }
    .so-main-column { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; min-width: 0; display: flex; flex-direction: column; gap: 16px; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    
    .clp-section-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); overflow: visible; }
    .clp-section-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 22px; border-bottom: 1px solid #f1f5f9; cursor: pointer; user-select: none; background: #ffffff; border-radius: 11px 11px 0 0; }
    .clp-section-header.is-collapsed { border-bottom: none; border-radius: 11px; }
    .clp-section-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .clp-section-number-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .clp-section-title-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
    .clp-section-title { font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    .clp-section-body { padding: 20px 24px; }
    html[data-theme="dark"] .clp-section-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
    html[data-theme="dark"] .clp-section-header { background: #111A24; border-color: #1E293B; }
    html[data-theme="dark"] .clp-section-number-badge { background: rgba(16, 185, 129, 0.15); color: #34D399; border-color: rgba(16, 185, 129, 0.25); }
    html[data-theme="dark"] .clp-section-title { color: #F1F5F9; }
    
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 22px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; cursor: pointer; user-select: none; }
    .so-section-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .so-card-title-wrap { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
    .so-card-title { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-span2 { grid-column: span 2; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 10.5px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    
    .so-input, .so-select { height: 34px; padding: 0 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:disabled, .so-select:disabled { background: #f8fafc; cursor: not-allowed; color: #475569; border-color: #e2e8f0; }
    
    .so-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .so-table th { font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; padding: 8px 12px; border-bottom: 1px solid #e2e8f0; }
    .so-table td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; }
    .so-table input { width: 100%; height: 30px; padding: 0 8px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 12px; color: #1e293b; outline: none; background: #ffffff; }
    .so-table input:disabled { background: #f8fafc; color: #475569; }
    .so-table button { background: none; border: none; color: #ef4444; cursor: pointer; font-size: 18px; }


    
    /* Dark Theme */
    html[data-theme="dark"] { --bg-disabled: #0D141D; }
    .lcv-get-items-btn { margin-top: 0; background-color: #f4f5f6; border: 1px solid #9bb4d6; border-radius: 4px; padding: 6px 12px; font-size: 12px; color: #1e3a8a; cursor: pointer; font-family: 'Inter', -apple-system, sans-serif; transition: background 0.2s, color 0.2s, border-color 0.2s; }
    .lcv-get-items-btn:hover { background-color: #e2e8f0; }
    html[data-theme="dark"] .lcv-get-items-btn { background-color: #182330; border-color: #263445; color: #3b82f6; }
    html[data-theme="dark"] .lcv-get-items-btn:hover { background-color: #1e293b; color: #60a5fa; border-color: #334155; }

    html[data-theme="dark"] .so-shell, html[data-theme="dark"] .so-split-layout { background: #0B1118; color: #F1F5F9; }
    html[data-theme="dark"] .clp-header { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .clp-title { color: #F1F5F9; }
    html[data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn:hover { border-color: #099268; box-shadow: 0 3px 10px rgba(9, 146, 104, 0.25); }
    html[data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn .green-box { background: #099268; }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box { background: #099268; }
    
    html[data-theme="dark"] .so-main { background: #0B1118; }
    html[data-theme="dark"] .so-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
    html[data-theme="dark"] .so-card-header { border-color: #1E293B; }
    html[data-theme="dark"] .so-section-badge { background: rgba(16, 185, 129, 0.15); color: #10b981; border-color: rgba(16, 185, 129, 0.25); }
    html[data-theme="dark"] .so-card-title { color: #F1F5F9; }
    html[data-theme="dark"] .so-label { color: #94A3B8; }
    html[data-theme="dark"] .so-input, html[data-theme="dark"] .so-select { background: #182330; border-color: #263445; color: #F1F5F9; }
    html[data-theme="dark"] .so-input:disabled, html[data-theme="dark"] .so-select:disabled { background: #0D141D; border-color: #1E293B; color: #94A3B8; }
    
    html[data-theme="dark"] .so-table th { color: #94A3B8; border-color: #1E293B; }
    html[data-theme="dark"] .so-table td { border-color: #1E293B; }
    html[data-theme="dark"] .so-table input { background: #182330; border-color: #263445; color: #F1F5F9; }
    html[data-theme="dark"] .so-table input:disabled { background: #0D141D; color: #94A3B8; border-color: #1E293B; }


    
    @media (max-width: 900px) {
      .so-split-layout { flex-direction: column; overflow: visible; }
      .so-main-column { overflow: visible; }
      .so-summary-column { width: 100%; border-left: none; border-top: 1px solid #e2e8f0; height: auto; max-height: none; padding: 24px 32px; position: static; }
      .so-main { overflow: visible; }
      .so-shell { overflow-y: auto; height: 100vh; display: block; }
      .ls-panel { overflow: visible; }
      .so-two-col { grid-template-columns: 1fr; } 
      .so-span2 { grid-column: span 1; } 
    }
    @media (max-width: 600px) {
      .so-main { padding: 16px; }
      .so-summary-column { padding: 16px; }
      .clp-header { padding: 12px 16px; }
      .so-card { padding: 16px; }
    }

    /* Frappe v15 Table Styles */
    .frappe-table-container { border: 1px solid #e2e8f0; border-radius: 6px; overflow: visible; background: #ffffff; width: 100%; margin-top: 10px; }
    .frappe-table { width: 100%; border-collapse: collapse; }
    .frappe-table th { font-family: 'Inter', -apple-system, sans-serif; font-size: 12px; font-weight: 500; color: #64748b; text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; background: #f8fafc; }
    .frappe-table th:last-child { border-right: none; }
    .frappe-table td { padding: 0; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; font-family: 'Inter', -apple-system, sans-serif; font-size: 13px; color: #1e293b; }
    .frappe-table td:last-child { border-right: none; }
    .frappe-table tr:last-child td { border-bottom: none; }
    .frappe-table td:nth-child(2) { padding: 0 12px; }
    .frappe-input { width: 100%; height: 38px; padding: 0 12px; border: 1px solid transparent; border-radius: 4px; background: transparent; font-size: 13px; color: inherit; outline: none; font-family: inherit; transition: border-color 0.2s; }
    .frappe-input:focus { border-color: #099268; background: #ffffff; box-shadow: 0 0 0 1px rgba(9, 146, 104, 0.1); }
    html[data-theme="dark"] .frappe-input:focus { background: #182330; border-color: #099268; }
    html[data-theme="dark"] .frappe-input:disabled { background: #0D141D !important; border-color: #1E293B !important; color: #94A3B8 !important; }
    .frappe-action-btn { background: none; border: none; color: #94a3b8; cursor: pointer; height: 38px; width: 100%; display: flex; align-items: center; justify-content: center; transition: color 0.2s, background 0.2s; }
    .frappe-action-btn:hover { color: #ef4444; background: #fef2f2; }
    .frappe-add-btn { background: transparent; border: 1px dashed #cbd5e1; border-radius: 4px; padding: 6px 12px; font-size: 12px; font-weight: 600; color: #475569; cursor: pointer; transition: background 0.2s; font-family: 'Inter', -apple-system, sans-serif; margin-top: 12px; }
    .frappe-add-btn:hover { background: #f8fafc; border-color: #94a3b8; color: #1e293b; }

    .lcv-delete-btn { background: #fef2f2; border: 1px solid #fecaca; border-radius: 4px; padding: 6px 12px; font-size: 12px; font-weight: 500; color: #dc2626; cursor: pointer; font-family: 'Inter', -apple-system, sans-serif; margin-top: 0; transition: background 0.2s, border-color 0.2s, color 0.2s; }
    .lcv-delete-btn:hover { background: #dc2626; border-color: #dc2626; color: #ffffff; }
    html[data-theme="dark"] .lcv-delete-btn { background: rgba(220, 38, 38, 0.1); border-color: rgba(220, 38, 38, 0.3); color: #f87171; }
    html[data-theme="dark"] .lcv-delete-btn:hover { background: #dc2626; border-color: #dc2626; color: #ffffff; }

    html[data-theme="dark"] .frappe-table-container { border-color: #1E293B; background: #0D141D; }
    html[data-theme="dark"] .frappe-table th { background: #111A24; border-color: #1E293B; color: #94A3B8; }
    html[data-theme="dark"] .frappe-table td { border-color: #1E293B; color: #F1F5F9; }
    html[data-theme="dark"] .frappe-action-btn:hover { background: rgba(239, 68, 68, 0.1); }
    html[data-theme="dark"] .frappe-add-btn { border-color: #334155; color: #94A3B8; }
    html[data-theme="dark"] .frappe-add-btn:hover { background: #1E293B; border-color: #475569; color: #F1F5F9; }

    .frappe-dropdown { position: absolute; top: calc(100% + 2px); left: 0; width: 100%; min-width: 200px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); z-index: 50; max-height: 250px; overflow-y: auto; display: flex; flex-direction: column; }
    .frappe-dropdown-item { padding: 10px 12px; font-size: 13px; color: #1e293b; cursor: pointer; transition: background 0.2s; border-bottom: 1px solid #f1f5f9; font-family: 'Inter', -apple-system, sans-serif; }
    .frappe-dropdown-item:hover { background: #f8fafc; }
    .frappe-dropdown-action { padding: 10px 12px; font-size: 13px; font-weight: 500; color: #2563eb; cursor: pointer; background: #ffffff; transition: background 0.2s; text-align: left; position: sticky; bottom: 0; border-top: 1px solid #e2e8f0; font-family: 'Inter', -apple-system, sans-serif; }
    .frappe-dropdown-action:hover { background: #f8fafc; }

    html[data-theme="dark"] .frappe-dropdown { background: #111A24; border-color: #263445; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
    html[data-theme="dark"] .frappe-dropdown-item { color: #F1F5F9; border-color: #1E293B; }
    html[data-theme="dark"] .frappe-dropdown-item:hover { background: #182330; }
    html[data-theme="dark"] .frappe-dropdown-action { background: #111A24; color: #3b82f6; border-color: #1E293B; }
    html[data-theme="dark"] .frappe-dropdown-action:hover { background: #182330; }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="so-shell">
        <div className="clp-header">
          <div className="clp-header-left">
            <button type="button" className="uiverse-back-btn" onClick={() => navigate(-1)}>
              <div className="green-box">
                <svg viewBox="0 0 24 24" className="back-arrow-icon" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>
            <div className="clp-title-row">
              <h1 className="clp-title">New Landed Cost Voucher</h1>
              <span className={`status-badge status-${docStatus.toLowerCase()}`}>{docStatus}</span>
            </div>
          </div>

          <div className="clp-header-actions">
            {!isSaved ? (
              <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={() => handleSave(false)} disabled={loading}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12" /></svg>
                      Save
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <button type="button" className="submit-btn-outline" onClick={() => handleSave(true)} disabled={loading}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                <span>Submit</span>
              </button>
            )}
          </div>
        </div>

        <div className="so-split-layout">
          <div className="so-main-column">
            <main className="so-main">
              {error && <div style={{ color: "#ef4444", marginBottom: "16px", fontWeight: "600" }}>{error}</div>}

              {/* Section 01: Basic Details */}
              <div className="clp-section-card">
                <div
                  className={`clp-section-header ${!openMainAccordions['BasicDetails'] ? 'is-collapsed' : ''}`}
                  onClick={() => toggleMainAccordion('BasicDetails')}
                >
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h3 className="clp-section-title">Basic Details</h3>
                    </div>
                  </div>
                  <div style={{ marginLeft: 'auto', transform: openMainAccordions['BasicDetails'] ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                  </div>
                </div>
                {openMainAccordions['BasicDetails'] && (
                  <div className="clp-section-body">
                  <div className="so-two-col">
                    <div className="so-fg">
                      <label className="so-label">Series <span style={{ color: "#ef4444" }}>*</span></label>
                      <div style={{ position: 'relative' }}>
                        <input 
                          type="text" 
                          className="so-input" 
                          name="series" 
                          value={formData.series || ''} 
                          onChange={handleInputChange} 
                          onFocus={() => setActiveDropdownId('series')}
                          onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                          placeholder="Select Series"
                          style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                        />
                        {activeDropdownId === 'series' && (
                          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', zIndex: 10, marginTop: '4px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            {seriesOptions
                              .map(s => (
                                <div 
                                  key={s} 
                                  style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    setFormData(prev => ({ ...prev, series: s }));
                                    setActiveDropdownId(null);
                                  }}
                                >
                                  {s}
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Posting Date</label>
                      <input type="date" className="so-input" name="posting_date" value={formData.posting_date || ''} onChange={handleInputChange} />
                    </div>
                    <div className="so-fg" style={{ position: "relative" }}>
                      <label className="so-label">Company</label>
                      <input 
                        type="text" 
                        className="so-input" 
                        name="company" 
                        value={formData.company || ''} 
                        onChange={handleInputChange} 
                        onFocus={() => setActiveDropdownId('company')}
                        onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                        placeholder="Select Company"
                        autoComplete="off"
                      />
                      {activeDropdownId === 'company' && (
                        <div className="frappe-dropdown">
                          {availableCompanies
                            .filter(comp => (comp.company_name || comp.id).toLowerCase().includes((formData.company || "").toLowerCase()))
                            .map(comp => (
                            <div key={comp.id} className="frappe-dropdown-item" onMouseDown={(e) => {
                              e.preventDefault();
                              setFormData(prev => ({ ...prev, company: comp.company_name || comp.id }));
                              setActiveDropdownId(null);
                            }}>
                              {comp.company_name || comp.id}
                            </div>
                          ))}
                          {availableCompanies
                            .filter(comp => (comp.company_name || comp.id).toLowerCase().includes((formData.company || "").toLowerCase())).length === 0 && (
                              <div className="frappe-dropdown-item" style={{ color: "#94a3b8", cursor: "default", fontStyle: "italic" }}>No items found</div>
                          )}
                          <div className="frappe-dropdown-action" onMouseDown={(e) => {
                            e.preventDefault();
                            navigate("/companies/new");
                          }}>
                            + Create New Company
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  </div>
                )}
              </div>

              {/* Section 02: Purchase Receipts */}
              <div className="clp-section-card">
                <div
                  className={`clp-section-header ${!openMainAccordions['PurchaseReceipts'] ? 'is-collapsed' : ''}`}
                  onClick={() => toggleMainAccordion('PurchaseReceipts')}
                >
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">02</div>
                    <div className="clp-section-title-wrap">
                      <h3 className="clp-section-title">Purchase Receipts</h3>
                    </div>
                  </div>
                  <div style={{ marginLeft: 'auto', transform: openMainAccordions['PurchaseReceipts'] ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                  </div>
                </div>
                {openMainAccordions['PurchaseReceipts'] && (
                  <div className="clp-section-body">
                    <div style={{ overflowX: "auto", width: "100%" }}>
                    <div className="frappe-table-container" style={{ minWidth: "680px" }}>
                      <table className="frappe-table">
                        <thead>
                          <tr>
                            <th style={{ width: "40px", textAlign: "center" }}>
                              <input type="checkbox" />
                            </th>
                            <th style={{ width: "50px" }}>No.</th>
                            <th style={{ width: "20%" }}>Receipt Document Type <span style={{ color: "#ef4444" }}>*</span></th>
                            <th style={{ width: "25%" }}>Receipt Document <span style={{ color: "#ef4444" }}>*</span></th>
                            <th>Supplier</th>
                            <th style={{ width: "150px", textAlign: "right" }}>Grand Total</th>
                            <th style={{ width: "40px", textAlign: "center" }}>
                              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {purchaseReceipts.map((row, idx) => (
                            <tr key={row.id}>
                              <td style={{ textAlign: "center" }}>
                                <input type="checkbox" checked={row.checked || false} onChange={e => updatePurchaseReceiptRow(row.id, "checked", e.target.checked)} />
                              </td>
                              <td>{idx + 1}</td>
                              <td style={{ position: "relative" }}>
                                <input 
                                  type="text" 
                                  className="frappe-input" 
                                  value={row.receipt_document_type} 
                                  onChange={e => updatePurchaseReceiptRow(row.id, "receipt_document_type", e.target.value)}
                                  onFocus={e => { const r = e.target.getBoundingClientRect(); setDropdownPos({ top: r.bottom, left: r.left, width: r.width }); setActiveDropdownId(`type_${row.id}`); }}
                                  onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                                  placeholder="Select Type"
                                  style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                                />
                                {activeDropdownId === `type_${row.id}` && (
                                  <div className="frappe-dropdown" style={{ position: 'fixed', top: dropdownPos.top + 2, left: dropdownPos.left, width: dropdownPos.width, zIndex: 9999 }}>
                                    {["Purchase Receipt", "Purchase Invoice"]
                                      .map(t => (
                                        <div key={t} className="frappe-dropdown-item" onMouseDown={(e) => {
                                          e.preventDefault();
                                          updatePurchaseReceiptRow(row.id, "receipt_document_type", t);
                                          setActiveDropdownId(null);
                                        }}>
                                          {t}
                                        </div>
                                      ))}
                                  </div>
                                )}
                              </td>
                              <td style={{ position: "relative" }}>
                                {(row.receipt_document_type === "Purchase Receipt" || row.receipt_document_type === "Purchase Invoice") ? (
                                  <>
                                    <input 
                                      type="text" 
                                      className="frappe-input" 
                                      placeholder="Select Document" 
                                      value={row.receipt_document} 
                                      onChange={e => updatePurchaseReceiptRow(row.id, "receipt_document", e.target.value)}
                                      onFocus={e => { const r = e.target.getBoundingClientRect(); setDropdownPos({ top: r.bottom, left: r.left, width: r.width }); setActiveDropdownId(row.id); }}
                                      onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                                      style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                                    />
                                    {activeDropdownId === row.id && (
                                      <div className="frappe-dropdown" style={{ position: 'fixed', top: dropdownPos.top + 2, left: dropdownPos.left, width: dropdownPos.width, zIndex: 9999 }}>
                                        {(row.receipt_document_type === "Purchase Receipt" ? availablePurchaseReceipts : availablePurchaseInvoices)
                                          .map(doc => (
                                          <div key={doc.id} className="frappe-dropdown-item" onMouseDown={(e) => {
                                            e.preventDefault();
                                            updatePurchaseReceiptRow(row.id, "receipt_document", doc.series || doc.id);
                                            setActiveDropdownId(null);
                                          }}>
                                            {doc.series || doc.id}
                                          </div>
                                        ))}
                                        {(row.receipt_document_type === "Purchase Receipt" ? availablePurchaseReceipts : availablePurchaseInvoices)
                                          .filter(doc => (doc.series || doc.id).toLowerCase().includes((row.receipt_document || "").toLowerCase())).length === 0 && (
                                            <div className="frappe-dropdown-item" style={{ color: "#94a3b8", cursor: "default", fontStyle: "italic" }}>No items found</div>
                                        )}
                                        <div className="frappe-dropdown-action" onMouseDown={(e) => {
                                          e.preventDefault();
                                          if (row.receipt_document_type === "Purchase Receipt") navigate("/purchase-receipts/new");
                                          else navigate("/purchase-invoices/new");
                                        }}>
                                          + Create New {row.receipt_document_type}
                                        </div>
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <input type="text" className="frappe-input" placeholder="Select Type First" value={row.receipt_document} onChange={e => updatePurchaseReceiptRow(row.id, "receipt_document", e.target.value)} disabled style={{ backgroundColor: "var(--bg-disabled, #f8fafc)", cursor: "not-allowed" }} />
                                )}
                              </td>
                              <td><input type="text" className="frappe-input" placeholder="Supplier" value={row.supplier || ''} onChange={e => updatePurchaseReceiptRow(row.id, "supplier", e.target.value)} disabled={row.receipt_document_type === "Purchase Receipt" || row.receipt_document_type === "Purchase Invoice"} style={{ backgroundColor: (row.receipt_document_type === "Purchase Receipt" || row.receipt_document_type === "Purchase Invoice") ? "var(--bg-disabled, #f8fafc)" : "transparent", cursor: (row.receipt_document_type === "Purchase Receipt" || row.receipt_document_type === "Purchase Invoice") ? "not-allowed" : "text" }} />
                              </td>
                              <td>
                                <input type="number" className="frappe-input" placeholder="0" style={{ textAlign: "right", backgroundColor: (row.receipt_document_type === "Purchase Receipt" || row.receipt_document_type === "Purchase Invoice") ? "var(--bg-disabled, #f8fafc)" : "transparent", cursor: (row.receipt_document_type === "Purchase Receipt" || row.receipt_document_type === "Purchase Invoice") ? "not-allowed" : "text" }} value={row.grand_total} onChange={e => updatePurchaseReceiptRow(row.id, "grand_total", e.target.value)} disabled={row.receipt_document_type === "Purchase Receipt" || row.receipt_document_type === "Purchase Invoice"} />
                              </td>
                              <td style={{ textAlign: "center" }}>
                                <button type="button" className="frappe-action-btn" onClick={() => openEditor(idx, row, "Purchase Receipts")} title="Edit Row">
                                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--text-muted, #64748b)" }}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "12px" }}>
                      <button type="button" className="frappe-add-btn" style={{ marginTop: 0 }} onClick={addPurchaseReceiptRow}>
                        Add Row
                      </button>
                      {purchaseReceipts.some(r => r.checked) && (
                        <button 
                          type="button" 
                          className="lcv-delete-btn"
                          onClick={deleteCheckedPurchaseReceipts}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Section 03: Purchase Receipt Items */}
              <div className="clp-section-card">
                <div
                  className={`clp-section-header ${!openMainAccordions['Items'] ? 'is-collapsed' : ''}`}
                  onClick={() => toggleMainAccordion('Items')}
                >
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">03</div>
                    <div className="clp-section-title-wrap">
                      <h3 className="clp-section-title">Purchase Receipt Items</h3>
                    </div>
                  </div>
                  <div style={{ marginLeft: 'auto', transform: openMainAccordions['Items'] ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                  </div>
                </div>
                {openMainAccordions['Items'] && (
                  <div className="clp-section-body">
                    <div style={{ marginBottom: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div style={{ display: "flex", gap: "10px" }}>
                        <button 
                          type="button" 
                          className="lcv-get-items-btn"
                          onClick={handleGetItemsFromPurchaseReceipts}
                          disabled={loading}
                        >
                          Get Items From Purchase Receipts
                        </button>
                      </div>
                    </div>
                    <div style={{ overflowX: "auto", width: "100%" }}>
                    <div className="frappe-table-container" style={{ minWidth: "780px" }}>
                      <table className="frappe-table" style={{ minWidth: "800px" }}>
                        <thead>
                          <tr>
                            <th style={{ width: "40px", textAlign: "center" }}>
                              <input type="checkbox" />
                            </th>
                            <th style={{ width: "50px" }}>No.</th>
                            <th style={{ width: "20%" }}>Item Code <span style={{ color: "#ef4444" }}>*</span></th>
                            <th style={{ width: "25%" }}>Description <span style={{ color: "#ef4444" }}>*</span></th>
                            <th style={{ width: "100px", textAlign: "right" }}>Qty</th>
                            <th style={{ width: "120px", textAlign: "right" }}>Amount <span style={{ color: "#ef4444" }}>*</span></th>
                            <th style={{ width: "140px", textAlign: "right" }}>Applicable Charges</th>
                            <th style={{ width: "40px", textAlign: "center" }}>
                              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((row, idx) => (
                            <tr key={row.id}>
                              <td style={{ textAlign: "center" }}>
                                <input type="checkbox" checked={row.checked || false} onChange={e => updateItemRow(row.id, "checked", e.target.checked)} />
                              </td>
                              <td>{idx + 1}</td>
                              <td style={{ position: "relative" }}>
                                <input 
                                  type="text" 
                                  className="frappe-input" 
                                  placeholder="Select Item" 
                                  value={row.item_code || ''} 
                                  onChange={e => updateItemRow(row.id, "item_code", e.target.value)}
                                  onFocus={e => { 
                                    const r = e.target.getBoundingClientRect(); 
                                    setDropdownPos({ top: r.bottom, left: r.left, width: r.width }); 
                                    setActiveDropdownId(`item_${row.id}`); 
                                  }}
                                  onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                                  style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                                />
                                {activeDropdownId === `item_${row.id}` && (
                                  <div className="frappe-dropdown" style={{ position: 'fixed', top: dropdownPos.top + 2, left: dropdownPos.left, width: Math.max(dropdownPos.width, 240), zIndex: 9999, maxHeight: '220px', overflowY: 'auto' }}>
                                    {availableItems
                                      .filter(opt => {
                                        const q = (row.item_code || "").toLowerCase();
                                        return !q || 
                                          (opt.item_code && opt.item_code.toLowerCase().includes(q)) || 
                                          (opt.item_name && opt.item_name.toLowerCase().includes(q));
                                      })
                                      .map(opt => (
                                        <div key={opt.id || opt.item_code} className="frappe-dropdown-item" onMouseDown={(e) => {
                                          e.preventDefault();
                                          handleSelectItem(row.id, opt);
                                          setActiveDropdownId(null);
                                        }}>
                                          <div style={{ fontWeight: 500 }}>{opt.item_code}</div>
                                          {opt.item_name && opt.item_name !== opt.item_code && (
                                            <div style={{ fontSize: "11px", color: "var(--text-muted, #64748b)" }}>{opt.item_name}</div>
                                          )}
                                        </div>
                                      ))}
                                    {availableItems.filter(opt => {
                                      const q = (row.item_code || "").toLowerCase();
                                      return !q || 
                                        (opt.item_code && opt.item_code.toLowerCase().includes(q)) || 
                                        (opt.item_name && opt.item_name.toLowerCase().includes(q));
                                    }).length === 0 && (
                                      <div className="frappe-dropdown-item" style={{ color: "#94a3b8", cursor: "default", fontStyle: "italic" }}>No items found</div>
                                    )}
                                    <div className="frappe-dropdown-action" onMouseDown={(e) => {
                                      e.preventDefault();
                                      navigate("/items/new");
                                    }}>
                                      + Create New Item
                                    </div>
                                  </div>
                                )}
                              </td>
                              <td><input type="text" className="frappe-input" value={row.description || ''} onChange={e => updateItemRow(row.id, "description", e.target.value)} /></td>
                              <td><input type="number" className="frappe-input" style={{ textAlign: "right" }} value={row.qty} onChange={e => updateItemRow(row.id, "qty", e.target.value)} /></td>
                              <td><input type="number" className="frappe-input" style={{ textAlign: "right" }} value={row.amount} onChange={e => updateItemRow(row.id, "amount", e.target.value)} /></td>
                              <td><input type="number" className="frappe-input" style={{ textAlign: "right", background: "var(--bg-disabled, #f8fafc)", cursor: "not-allowed" }} value={row.applicable_charges} disabled /></td>
                              <td style={{ textAlign: "center" }}>
                                <button type="button" className="frappe-action-btn" onClick={() => openEditor(idx, row, "Purchase Receipt Items")} title="Edit Row">
                                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--text-muted, #64748b)" }}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    </div>
                    <div style={{ marginTop: "12px", display: "flex", gap: "8px", alignItems: "center" }}>
                      <button type="button" className="frappe-add-btn" style={{ marginTop: 0 }} onClick={addItemRow}>
                        Add Row
                      </button>
                      {items.some(r => r.checked) && (
                        <button
                          type="button"
                          className="lcv-delete-btn"
                          onClick={deleteCheckedItems}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Section 04: Taxes & Charges */}
              <div className="clp-section-card">
                <div
                  className={`clp-section-header ${!openMainAccordions['Taxes'] ? 'is-collapsed' : ''}`}
                  onClick={() => toggleMainAccordion('Taxes')}
                >
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">04</div>
                    <div className="clp-section-title-wrap">
                      <h3 className="clp-section-title">Taxes & Charges</h3>
                    </div>
                  </div>
                  <div style={{ marginLeft: 'auto', transform: openMainAccordions['Taxes'] ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                  </div>
                </div>
                {openMainAccordions['Taxes'] && (
                  <div className="clp-section-body">
                    <div className="so-two-col" style={{ marginBottom: "16px" }}>
                      <div className="so-fg">
                        <label className="so-label">Distribute Charges Based On</label>
                        <div style={{ position: 'relative' }}>
                          <input 
                            type="text" 
                            className="so-input" 
                            name="distribute_charges_based_on" 
                            value={formData.distribute_charges_based_on || 'Qty'} 
                            onChange={handleInputChange} 
                            onFocus={() => setActiveDropdownId('distribute_charges_based_on')}
                            onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                            placeholder="Select Distribution"
                            style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                          />
                          {activeDropdownId === 'distribute_charges_based_on' && (
                            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', zIndex: 10, marginTop: '4px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                              {["Qty", "Amount", "Manually"]
                                .map(s => (
                                  <div 
                                    key={s} 
                                    style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      setFormData(prev => ({ ...prev, distribute_charges_based_on: s }));
                                      setActiveDropdownId(null);
                                    }}
                                  >
                                    {s}
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div style={{ overflowX: "auto", width: "100%" }}>
                    <div className="frappe-table-container" style={{ minWidth: "560px" }}>
                      <table className="frappe-table">
                        <thead>
                          <tr>
                            <th style={{ width: "40px", textAlign: "center" }}>
                              <input type="checkbox" />
                            </th>
                            <th style={{ width: "50px" }}>No.</th>
                            <th style={{ width: "30%" }}>Expense Account</th>
                            <th style={{ width: "40%" }}>Description <span style={{ color: "#ef4444" }}>*</span></th>
                            <th style={{ width: "150px", textAlign: "right" }}>Amount <span style={{ color: "#ef4444" }}>*</span></th>
                            <th style={{ width: "40px", textAlign: "center" }}>
                              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {taxesAndCharges.map((row, idx) => (
                            <tr key={row.id}>
                              <td style={{ textAlign: "center" }}>
                                <input type="checkbox" checked={row.checked || false} onChange={e => updateTaxRow(row.id, "checked", e.target.checked)} />
                              </td>
                              <td>{idx + 1}</td>
                              <td style={{ position: "relative" }}>
                                <input 
                                  type="text" 
                                  className="frappe-input" 
                                  placeholder="Select Account" 
                                  value={row.expense_account || ''} 
                                  onChange={e => updateTaxRow(row.id, "expense_account", e.target.value)}
                                  onFocus={e => { const r = e.target.getBoundingClientRect(); setDropdownPos({ top: r.bottom, left: r.left, width: r.width }); setActiveDropdownId(`acc_${row.id}`); }}
                                  onBlur={() => setTimeout(() => setActiveDropdownId(null), 200)}
                                  style={{ cursor: "text", background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>\") no-repeat right 8px center" }}
                                />
                                {activeDropdownId === `acc_${row.id}` && (
                                  <div className="frappe-dropdown" style={{ position: 'fixed', top: dropdownPos.top + 2, left: dropdownPos.left, width: dropdownPos.width, zIndex: 9999 }}>
                                    {availableAccounts
                                      .map(acc => (
                                        <div key={acc.id} className="frappe-dropdown-item" onMouseDown={(e) => {
                                          e.preventDefault();
                                          updateTaxRow(row.id, "expense_account", acc.account_name);
                                          setActiveDropdownId(null);
                                        }}>
                                          {acc.account_name}
                                        </div>
                                      ))}
                                    {availableAccounts
                                      .filter(acc => (acc.account_name || "").toLowerCase().includes((row.expense_account || "").toLowerCase())).length === 0 && (
                                        <div className="frappe-dropdown-item" style={{ color: "#94a3b8", cursor: "default", fontStyle: "italic" }}>No accounts found</div>
                                    )}
                                    <div className="frappe-dropdown-action" onMouseDown={(e) => {
                                      e.preventDefault();
                                      navigate('/accounting/accounts/new');
                                    }}>
                                      + Create New Account
                                    </div>
                                  </div>
                                )}
                              </td>
                              <td>
                                <input type="text" className="frappe-input" placeholder="Description" value={row.description} onChange={e => updateTaxRow(row.id, "description", e.target.value)} />
                              </td>
                              <td>
                                <input type="number" className="frappe-input" placeholder="0" style={{ textAlign: "right" }} value={row.amount} onChange={e => updateTaxRow(row.id, "amount", e.target.value)} />
                              </td>
                              <td style={{ textAlign: "center" }}>
                                <button type="button" className="frappe-action-btn" onClick={() => openEditor(idx, row, "Taxes & Charges")} title="Edit Row">
                                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--text-muted, #64748b)" }}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    </div>
                    <div style={{ marginTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <button type="button" className="frappe-add-btn" style={{ marginTop: 0 }} onClick={addTaxRow}>
                          Add Row
                        </button>
                        {taxesAndCharges.some(r => r.checked) && (
                          <button 
                            type="button" 
                            className="lcv-delete-btn"
                            onClick={deleteCheckedTaxes}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: "13px", color: "var(--text-main, #0f172a)" }}>
                        Total: <span style={{ marginLeft: "8px" }}>{formData.total_taxes_and_charges.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>


            </main>
          </div>

        </div>
      </div>

      {/* Single modal-overlay RowEditor - serves all 3 tables */}
      <LandedCostVoucherRowEditor
        isOpen={editorState.isOpen}
        onClose={closeEditor}
        rowIndex={editorState.rowIndex !== null ? editorState.rowIndex : 0}
        rowData={editorState.rowData}
        tableType={editorState.tableType}
        onSave={handleEditorSave}
        onRemove={handleEditorRemove}
        onInsertBelow={handleEditorInsertBelow}
        onInsertAbove={handleEditorInsertAbove}
        onDuplicate={handleEditorDuplicate}
        onMove={handleEditorMove}
        availablePurchaseReceipts={availablePurchaseReceipts}
        availablePurchaseInvoices={availablePurchaseInvoices}
        availableCostCenters={availableCostCenters}
        availableAccounts={availableAccounts}
        availableItems={availableItems}
      />
    </>
  );
};

export default CreateLandedCostVoucher;