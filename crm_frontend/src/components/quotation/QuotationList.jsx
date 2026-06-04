import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const QuotationList = () => {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuotations();
  }, []);

  const fetchQuotations = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/quotations/');
      setQuotations(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching quotations:", error);
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Ordered': return 'text-success bg-success bg-opacity-10';
      case 'Submitted': return 'text-primary bg-primary bg-opacity-10';
      case 'Draft': return 'text-danger bg-danger bg-opacity-10';
      case 'Expired': return 'text-secondary bg-secondary bg-opacity-10';
      case 'Lost': return 'text-dark bg-dark bg-opacity-10';
      default: return 'text-secondary bg-secondary bg-opacity-10';
    }
  };

  return (
    <div className="bg-white min-vh-100 d-flex flex-column" style={{ fontSize: '13px', fontFamily: 'Inter, sans-serif' }}>
      
      {/* TOP HEADER SECTION */}
      <div className="px-4 py-3 border-bottom d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center gap-2">
          <i className="bi bi-house-door text-secondary cursor-pointer"></i>
          <span className="text-secondary">/ Selling /</span>
          <span className="fw-bold fs-6">Quotation</span>
        </div>
        <div className="d-flex gap-2 align-items-center">
          <button className="btn btn-light btn-sm border text-secondary fw-medium d-flex align-items-center gap-2">
            <i className="bi bi-list-task"></i> List View <i className="bi bi-chevron-down ms-1"></i>
          </button>
          <button className="btn btn-light btn-sm border text-secondary fw-medium d-flex align-items-center gap-2">
            Saved Filters <i className="bi bi-chevron-down ms-1"></i>
          </button>
          <button className="btn btn-light btn-sm border text-secondary px-2">
            <i className="bi bi-arrow-clockwise"></i>
          </button>
          <button className="btn btn-light btn-sm border text-secondary px-2">
            <i className="bi bi-three-dots"></i>
          </button>
          <button onClick={() => navigate('/quotations/new')} className="btn btn-dark btn-sm px-3 fw-medium ms-2">
            + Add Quotation
          </button>
        </div>
      </div>

      {/* FILTER BAR SECTION */}
      <div className="px-4 py-2 border-bottom bg-light bg-opacity-50">
        <div className="d-flex gap-2 align-items-center">
          <div className="input-group input-group-sm w-auto flex-grow-1">
            <input type="text" className="form-control bg-light border-0" placeholder="ID" />
            <span className="input-group-text bg-light border-0 text-secondary">≈</span>
          </div>
          <div className="input-group input-group-sm w-auto flex-grow-1">
            <input type="text" className="form-control bg-light border-0" placeholder="Quotation To" />
          </div>
          <div className="input-group input-group-sm w-auto flex-grow-1">
            <input type="text" className="form-control bg-light border-0" placeholder="Party" />
          </div>
          <div className="input-group input-group-sm w-auto flex-grow-1">
            <input type="text" className="form-control bg-light border-0" placeholder="Customer Name" />
            <span className="input-group-text bg-light border-0 text-secondary">≈</span>
          </div>
          <div className="input-group input-group-sm w-auto flex-grow-1">
            <input type="text" className="form-control bg-light border-0" placeholder="Date" />
          </div>
          <div className="input-group input-group-sm w-auto flex-grow-1">
            <select className="form-select bg-light border-0 text-secondary">
              <option>Order Type</option>
            </select>
          </div>
          <button className="btn btn-light btn-sm border d-flex align-items-center gap-1 text-nowrap px-3">
            <i className="bi bi-funnel"></i> Filters <span className="badge bg-secondary rounded-pill ms-1">1</span> <i className="bi bi-x ms-1"></i>
          </button>
          <button className="btn btn-light btn-sm border d-flex align-items-center gap-1 text-nowrap text-secondary">
            <i className="bi bi-sort-down"></i> Last Updated On <i className="bi bi-chevron-down ms-1"></i>
          </button>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="flex-grow-1 px-4 py-2">
        <div className="table-responsive">
          <table className="table table-borderless table-hover align-middle mb-0">
            <thead className="border-bottom text-secondary" style={{ fontSize: '12px' }}>
              <tr>
                <th style={{ width: '30px' }} className="fw-normal ps-2"><input type="checkbox" className="form-check-input shadow-none" /></th>
                <th className="fw-normal">Customer Name</th>
                <th className="fw-normal">Status</th>
                <th className="fw-normal">Date</th>
                <th className="fw-normal">Company</th>
                <th className="fw-normal text-end">Grand Total</th>
                <th className="fw-normal">ID</th>
                <th className="fw-normal text-end pe-2">1 of 1 <i className="bi bi-heart ms-2"></i></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-secondary">
                    <div className="spinner-border spinner-border-sm me-2" role="status"></div> Loading...
                  </td>
                </tr>
              ) : quotations.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-5 text-secondary">
                    No quotations found.
                  </td>
                </tr>
              ) : (
                quotations.map((q) => (
                  <tr key={q.id} className="cursor-pointer border-bottom" onClick={() => navigate(`/quotations/${q.id}`)}>
                    <td className="ps-2" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" className="form-check-input shadow-none" />
                    </td>
                    <td className="fw-medium text-dark">{q.customer}</td>
                    <td>
                      <span className={`badge rounded-pill fw-medium ${getStatusStyle(q.status)}`} style={{ padding: '4px 10px' }}>
                        {q.status}
                      </span>
                    </td>
                    <td className="text-secondary">{q.date}</td>
                    <td className="text-secondary">Kyle Solutions</td> {/* നിലവിൽ ഡാറ്റാബേസിൽ Company ഇല്ലാത്തതുകൊണ്ട് ഡിഫോൾട്ട് കൊടുത്തതാണ് */}
                    <td className="text-end text-secondary fw-medium">₹ {parseFloat(q.grand_total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td className="text-secondary">{q.series || `SAL-QTN-2026-${String(q.id).padStart(5, '0')}`}</td>
                    <td className="text-end text-secondary pe-2" onClick={(e) => e.stopPropagation()}>
                      <span className="me-3">2 M</span>
                      <i className="bi bi-chat-square me-1"></i> 1 
                      <i className="bi bi-heart ms-3"></i>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FOOTER PAGINATION */}
      <div className="px-4 py-3 border-top mt-auto bg-white">
        <div className="d-flex gap-2">
          <span className="btn btn-light btn-sm border px-2 py-1 bg-white text-dark fw-medium">20</span>
          <span className="btn btn-light btn-sm border px-2 py-1 text-secondary">100</span>
          <span className="btn btn-light btn-sm border px-2 py-1 text-secondary">500</span>
          <span className="btn btn-light btn-sm border px-2 py-1 text-secondary">2500</span>
        </div>
      </div>

    </div>
  );
};

export default QuotationList;