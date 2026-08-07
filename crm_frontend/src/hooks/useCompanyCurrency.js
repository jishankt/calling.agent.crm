import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export const useCompanyCurrency = () => {
  const [companyCurrency, setCompanyCurrency] = useState('AED');

  useEffect(() => {
    const fetchCurrency = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/companies`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          const companies = Array.isArray(data) ? data : (data.data || []);
          if (companies.length > 0 && companies[0].default_currency) {
            setCompanyCurrency(companies[0].default_currency);
          }
        }
      } catch (err) {
        console.error("Failed to fetch company currency:", err);
      }
    };

    fetchCurrency();
  }, []);

  return companyCurrency;
};
