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
 * Standard ISO 4217 Decimal Precision Map
 * Defines standard minor units (decimal places) for world currencies.
 */
export const ISO_CURRENCY_DECIMALS = {
  // 0 Decimals (Zero minor unit currencies)
  JPY: 0, KRW: 0, BIF: 0, CLP: 0, DJF: 0, GNF: 0, ISK: 0, PYG: 0, RWF: 0,
  UGX: 0, VND: 0, VUV: 0, XAF: 0, XOF: 0, XPF: 0, IDR: 0,

  // 3 Decimals
  BHD: 3, IQD: 3, JOD: 3, KWD: 3, LYD: 3, OMR: 3, TND: 3,

  // 4 Decimals
  CLF: 4, UYW: 4,
  
  // All other ISO 4217 currencies (INR, USD, EUR, GBP, AED, SAR, CAD, AUD, etc.) default to 2
};

/**
 * Country to ISO 4217 Currency mapping (for automatic currency resolution by country)
 */
export const COUNTRY_TO_CURRENCY = {
  "India": "INR",
  "United States": "USD",
  "United Kingdom": "GBP",
  "United Arab Emirates": "AED",
  "Saudi Arabia": "SAR",
  "Kuwait": "KWD",
  "Bahrain": "BHD",
  "Oman": "OMR",
  "Qatar": "QAR",
  "Japan": "JPY",
  "South Korea": "KRW",
  "Germany": "EUR",
  "France": "EUR",
  "Italy": "EUR",
  "Spain": "EUR",
  "Australia": "AUD",
  "Canada": "CAD",
  "Singapore": "SGD",
  "China": "CNY",
  "Vietnam": "VND",
  "Indonesia": "IDR",
  "Jordan": "JOD",
  "Iraq": "IQD",
  "Libya": "LYD",
  "Tunisia": "TND"
};

/**
 * Returns decimal places for a currency code (or currency string)
 */
export const getCurrencyDecimals = (curr, currencyMasterList = []) => {
  const code = getCleanCurrencyCode(curr);
  if (Array.isArray(currencyMasterList) && currencyMasterList.length > 0) {
    const match = currencyMasterList.find(c => {
      const cName = c.currency_name || c.name || c.currency;
      return getCleanCurrencyCode(cName) === code;
    });
    if (match && typeof match.decimal_places === 'number') {
      return match.decimal_places;
    }
  }
  return ISO_CURRENCY_DECIMALS[code] !== undefined ? ISO_CURRENCY_DECIMALS[code] : 2;
};

/**
 * Resolves currency code from country name if available
 */
export const getCurrencyForCountry = (countryName) => {
  if (!countryName) return null;
  return COUNTRY_TO_CURRENCY[countryName.trim()] || null;
};

/**
 * Format an amount with currency symbol and ISO decimal precision
 */
export const formatCurrency = (amount, curr, currencyMasterList = []) => {
  if (amount === undefined || amount === null || amount === '') return '--';
  const num = parseFloat(amount);
  if (isNaN(num)) return '--';
  const symbol = getCurrencySymbol(curr);
  const decimals = getCurrencyDecimals(curr, currencyMasterList);
  return `${symbol} ${num.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
};

export const getConfiguredCompanyCurrency = () => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem("company_currency");
    if (stored) return getCleanCurrencyCode(stored);
  }
  return "INR";
};

/**
 * Format an amount for list views using only the currency code (no symbol),
 * e.g. "INR 150000.00", dynamically using the record's currency or company currency.
 */
export const formatListCurrency = (amount, curr, fallbackCurrency = null, currencyMasterList = []) => {
  if (amount === undefined || amount === null || amount === '') return '--';
  const num = parseFloat(amount);
  if (isNaN(num)) return '--';
  const resolvedCurr = curr || fallbackCurrency || getConfiguredCompanyCurrency();
  const code = getCleanCurrencyCode(resolvedCurr);
  const decimals = getCurrencyDecimals(code, currencyMasterList);
  return `${code} ${num.toFixed(decimals)}`;
};

let _lastCurrencyFetchTime = 0;
let _cachedCompanyCurrency = (typeof window !== 'undefined' ? localStorage.getItem("company_currency") : '') || '';

export const useCompanyCurrency = () => {
  const [companyCurrency, setCompanyCurrency] = useState(() => {
    return _cachedCompanyCurrency || (typeof window !== 'undefined' ? localStorage.getItem("company_currency") : '') || '';
  });

  useEffect(() => {
    // Immediate reactive listener for currency updates across the SPA
    const handleCurrencyChange = (e) => {
      const newCurr = e?.detail?.currency || localStorage.getItem("company_currency");
      if (newCurr) {
        _cachedCompanyCurrency = newCurr;
        setCompanyCurrency(newCurr);
      }
    };

    window.addEventListener('companyCurrencyChanged', handleCurrencyChange);
    window.addEventListener('storage', handleCurrencyChange);

    const fetchCurrency = async () => {
      // If we already have a cached currency and fetched within the last 5 minutes, skip redundant network call
      const now = Date.now();
      const existing = _cachedCompanyCurrency || localStorage.getItem("company_currency");
      if (existing && (now - _lastCurrencyFetchTime < 300000)) {
        if (!companyCurrency) setCompanyCurrency(existing);
        return;
      }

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

        const res = await fetch(`${API_BASE_URL}/companies/lookup`, {
          headers: token ? { "Authorization": `Bearer ${token}` } : {}
        });
        
        _lastCurrencyFetchTime = Date.now();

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
          _cachedCompanyCurrency = curr;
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
