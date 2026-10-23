import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

/**
 * Returns the clean currency symbol from any currency string
 * e.g. "AMD (֏)" -> "֏", "INR (₹)" -> "₹", "USD ($)" -> "$", "AMD" -> "֏", "EUR" -> "€"
 */
export const getCurrencySymbol = (curr) => {
  if (!curr) return "₹";
  const str = String(curr).trim();
  
  // 1. If format contains parentheses like "AMD (֏)" or "USD ($)"
  const parenMatch = str.match(/\(([^)]+)\)/);
  if (parenMatch && parenMatch[1]) {
    return parenMatch[1].trim();
  }

  // 2. Extract clean currency code, e.g. "AMD" from "AMD"
  const code = str.split(/[\s\-]/)[0].toUpperCase();

  const KNOWN_SYMBOLS = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    CNY: "¥",
    AMD: "֏",
    AED: "AED",
    SAR: "SAR",
    QAR: "QAR",
    OMR: "OMR",
    KWD: "KWD",
    BHD: "BHD",
    AUD: "A$",
    CAD: "C$",
    SGD: "S$",
    NZD: "NZ$",
    CHF: "CHF",
    RUB: "₽",
    BRL: "R$",
    ZAR: "R",
    KRW: "₩",
    TRY: "₺",
    THB: "฿",
    IDR: "Rp",
    MYR: "RM",
    PHP: "₱",
    VND: "₫",
    NGN: "₦",
    ILS: "₪",
    PLN: "zł"
  };

  if (KNOWN_SYMBOLS[code]) {
    return KNOWN_SYMBOLS[code];
  }

  try {
    const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: code });
    const parts = formatter.formatToParts(0);
    const currencyPart = parts.find(p => p.type === 'currency');
    if (currencyPart && currencyPart.value) {
      return currencyPart.value;
    }
  } catch (e) {
    // fallback
  }

  return code;
};

/**
 * Returns clean 3-letter currency code, e.g. "AMD (֏)" -> "AMD"
 */
export const getCleanCurrencyCode = (curr) => {
  if (!curr) return "INR";
  const str = String(curr).trim();
  return str.split(/[\s\-(]/)[0].toUpperCase() || "INR";
};

/**
 * Format an amount with currency symbol
 */
export const formatCurrency = (amount, curr) => {
  if (amount === undefined || amount === null || amount === '') return '--';
  const num = parseFloat(amount);
  if (isNaN(num)) return '--';
  const symbol = getCurrencySymbol(curr);
  return `${symbol} ${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const useCompanyCurrency = () => {
  const [companyCurrency, setCompanyCurrency] = useState(() => {
    return localStorage.getItem("company_currency") || '';
  });

  useEffect(() => {
    // Immediate reactive listener for currency updates across the SPA
    const handleCurrencyChange = (e) => {
      const newCurr = e?.detail?.currency || localStorage.getItem("company_currency");
      if (newCurr) {
        setCompanyCurrency(newCurr);
      }
    };

    window.addEventListener('companyCurrencyChanged', handleCurrencyChange);
    window.addEventListener('storage', handleCurrencyChange);

    const fetchCurrency = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        let userCompanyId = null;
        let userCompanyName = localStorage.getItem("setup_company_name");

        if (token) {
          try {
            const parts = token.split('.');
            if (parts.length === 3) {
              const payload = JSON.parse(atob(parts[1]));
              if (payload.company_id) userCompanyId = String(payload.company_id);
              if (!userCompanyName && payload.company_name) {
                userCompanyName = payload.company_name;
              }
            }
          } catch (e) {
            // Ignore token parsing error
          }
        }

        const res = await fetch(`${API_BASE_URL}/companies`, {
          headers: token ? { "Authorization": `Bearer ${token}` } : {}
        });
        
        if (res.ok) {
          const data = await res.json();
          const companies = Array.isArray(data) ? data : (data.data || []);
          let matched = null;
          if (userCompanyId) {
            matched = companies.find(c => String(c.id) === String(userCompanyId));
          }
          if (!matched && userCompanyName) {
            matched = companies.find(c => (c.company_name || c.name || '').toLowerCase() === userCompanyName.toLowerCase());
          }
          const chosen = matched || (companies.length > 0 ? companies[0] : null);
          const curr = chosen?.default_currency || 'INR';
          setCompanyCurrency(curr);
          localStorage.setItem("company_currency", curr);
        } else {
          setCompanyCurrency(prev => prev || 'INR');
        }
      } catch (err) {
        console.error("Failed to fetch company currency:", err);
        setCompanyCurrency(prev => prev || 'INR');
      }
    };

    fetchCurrency();

    return () => {
      window.removeEventListener('companyCurrencyChanged', handleCurrencyChange);
      window.removeEventListener('storage', handleCurrencyChange);
    };
  }, []);

  return companyCurrency || 'INR';
};
