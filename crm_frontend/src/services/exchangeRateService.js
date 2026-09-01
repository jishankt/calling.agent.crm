import { API_BASE_URL } from "../config";

export const getExchangeRate = async (fromCurrency, toCurrency) => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = {};
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    // We swap the arguments in the query because the application always calls this with 
    // (baseCompanyCurrency, documentCurrency), but the math and UI expect the exchange rate
    // to be "1 documentCurrency = X baseCompanyCurrency", which is from_currency=toCurrency & to_currency=fromCurrency.
    const response = await fetch(
        `${API_BASE_URL}/exchange-rate?from_currency=${toCurrency}&to_currency=${fromCurrency}`,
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
