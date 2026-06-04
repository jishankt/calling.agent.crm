import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const QuotationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quotation, setQuotation] = useState(null);
  const [activeTab, setActiveTab] = useState('Details');

  useEffect(() => {
    fetchQuotationDetails();
  }, [id]);

  const fetchQuotationDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/quotations/${id}`);
      setQuotation(response.data);
    } catch (error) {
      console.error("Error fetching details:", error);
    }
  };

  if (!quotation) return <div className="p-5 text-center">Loading...</div>;

  return (
    <div className="bg-light min-vh-100 p-3" style={{ fontSize: '13px' }}>
      <div className="container-fluid bg-white shadow-sm rounded border p-0">
        
        {/* ACTION BAR */}
        <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <span className="text-secondary">Selling / Quotation /</span>
            <span className="fw-bold">{quotation.series || `QTN-${id}`}</span>
            <span className="badge bg-success bg-opacity-10 text-success border border-success rounded-pill">{quotation.status}</span>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-light btn-sm border">Print</button>
            <button className="btn btn-light btn-sm border">Email</button>
            <button className="btn btn-primary btn-sm px-4">Submit</button>
          </div>
        </div>

        {/* TABS */}
        <div className="border-bottom px-4 pt-2">
            <ul className="nav nav-underline gap-4">
                {['Details', 'Address & Contact', 'Terms', 'More Info', 'Connections'].map(tab => (
                    <li className="nav-item" key={tab}>
                        <a className={`nav-link cursor-pointer ${activeTab === tab ? 'active text-dark fw-medium border-dark' : 'text-secondary'}`} 
                           onClick={() => setActiveTab(tab)}>{tab}</a>
                    </li>
                ))}
            </ul>
        </div>

        {/* CONTENT */}
        <div className="p-4 p-md-5">
            {activeTab === 'Details' && (
                <>
                    <div className="row g-5 mb-5">
                        <div className="col-md-6">
                            <p className="text-secondary mb-1">Customer</p>
                            <h6 className="fw-bold">{quotation.customer}</h6>
                        </div>
                        <div className="col-md-6 text-md-end">
                            <p className="text-secondary mb-1">Date</p>
                            <h6 className="fw-bold">{quotation.date}</h6>
                        </div>
                    </div>

                    <h6 className="fw-bold mb-3">Items</h6>
                    <div className="table-responsive border rounded">
                        <table className="table table-borderless align-middle mb-0">
                            <thead className="table-light text-secondary border-bottom">
                                <tr>
                                    <th>Item Code</th>
                                    <th className="text-end">Quantity</th>
                                    <th className="text-end">Rate</th>
                                    <th className="text-end">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quotation.items?.map((item, idx) => (
                                    <tr key={idx} className="border-bottom">
                                        <td>{item.item_code}</td>
                                        <td className="text-end">{item.qty}</td>
                                        <td className="text-end">₹ {item.rate.toFixed(2)}</td>
                                        <td className="text-end fw-semibold">₹ {item.amount.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="d-flex justify-content-end mt-4">
                        <div className="w-25 text-end">
                            <p className="mb-1">Grand Total: <span className="fw-bold fs-5">₹ {quotation.grand_total.toFixed(2)}</span></p>
                        </div>
                    </div>
                </>
            )}

            {activeTab !== 'Details' && (
                <div className="text-center py-5 text-secondary">
                    <h5>{activeTab} content will be displayed here.</h5>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default QuotationDetail;