import { API_BASE_URL } from "../config";

const CACHE_KEY = "cached_currencies_map";

const DEFAULT_SYMBOLS = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    AED: "AED",
    SAR: "SAR",
    QAR: "QAR",
    OMR: "OMR",
    BHD: "BHD",
    KWD: "KWD",
    JPY: "¥",
    CNY: "¥",
    AUD: "A$",
    CAD: "C$",
    SGD: "S$",
};

let memoryCache = null;

function loadCache() {
    if (memoryCache) return memoryCache;
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
            memoryCache = JSON.parse(raw);
            return memoryCache;
        }
    } catch {
        // ignore storage errors
    }
    return {};
}

export function setCurrencyCache(currenciesList) {
    if (!Array.isArray(currenciesList)) return;
    const map = {};
    for (const c of currenciesList) {
        if (!c || !c.currency_name) continue;
        const key = String(c.currency_name).trim().toUpperCase();
        map[key] = {
            currency_name: c.currency_name,
            symbol: c.symbol || "",
            symbol_logo: c.symbol_logo || null,
            symbol_on_right: Boolean(c.symbol_on_right),
            number_format: c.number_format || "#,###.##",
        };
    }
    memoryCache = map;
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(map));
    } catch {
        // ignore storage errors
    }
}

export async function fetchAndCacheCurrencies(token) {
    try {
        const authToken = token || localStorage.getItem("access_token");
        const res = await fetch(`${API_BASE_URL}/currencies`, {
            headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        });
        if (!res.ok) return loadCache();
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.currencies || data.data || [];
        setCurrencyCache(list);
        return memoryCache;
    } catch {
        return loadCache();
    }
}

export function getCurrencyConfig(currencyCode) {
    const code = String(currencyCode || "INR").trim().toUpperCase();
    const cache = loadCache();
    if (cache[code]) {
        return cache[code];
    }
    return {
        currency_name: code,
        symbol: DEFAULT_SYMBOLS[code] || code,
        symbol_on_right: false,
        number_format: "#,###.##",
    };
}

export function getCurrencyLogoUrl(currencyCode) {
    const cfg = getCurrencyConfig(currencyCode);
    if (!cfg.symbol_logo) return null;
    if (cfg.symbol_logo.startsWith("http") || cfg.symbol_logo.startsWith("data:")) {
        return cfg.symbol_logo;
    }
    const origin = API_BASE_URL.replace(/\/api\/?$/, "");
    return `${origin}${cfg.symbol_logo}`;
}

export function getCurrencySymbol(currencyCode) {
    const cfg = getCurrencyConfig(currencyCode);
    return cfg.symbol || String(currencyCode || "INR").trim();
}

export function formatCurrency(amount, currencyCode = "INR", decimals = 2) {
    const num = Number(amount);
    const safeNum = Number.isFinite(num) ? num : 0;
    const formatted = safeNum.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
    const cfg = getCurrencyConfig(currencyCode);
    const sym = cfg.symbol || String(currencyCode || "").trim();
    if (!sym) return formatted;
    return cfg.symbol_on_right ? `${formatted} ${sym}` : `${sym} ${formatted}`;
}

export async function fetchLiveForexRate(currencyCode, baseCurrency = "AED", token) {
    try {
        const authToken = token || localStorage.getItem("access_token");
        const res = await fetch(
            `${API_BASE_URL}/forex/rate?currency=${encodeURIComponent(currencyCode)}&base_currency=${encodeURIComponent(baseCurrency)}`,
            { headers: authToken ? { Authorization: `Bearer ${authToken}` } : {} }
        );
        if (!res.ok) return { api_connected: false, rate: null };
        return await res.json();
    } catch {
        return { api_connected: false, rate: null };
    }
}

export async function logForexOverride(payload, token) {
    try {
        const authToken = token || localStorage.getItem("access_token");
        const res = await fetch(`${API_BASE_URL}/forex/override`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
            },
            body: JSON.stringify(payload),
        });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}