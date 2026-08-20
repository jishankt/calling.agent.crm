import { API_BASE_URL } from "../config";

export const getExchangeRate = async (fromCurrency, toCurrency) => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = {};
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}/exchange-rate?from_currency=${fromCurrency}&to_currency=${toCurrency}`,
        { headers }
    );

    if (!response.ok) {
        let errorMsg = `Failed to fetch exchange rate: ${response.statusText}`;
        try {
            const errorData = await response.json();
            if (errorData.detail) {
                errorMsg = errorData.detail;
            }
        } catch (e) {
            if (response.status === 400) {
                errorMsg = "Exchange Rate API error. Please check your system settings or the selected currency.";
            }
        }
        throw new Error(errorMsg);
    }

    return await response.json();
};
