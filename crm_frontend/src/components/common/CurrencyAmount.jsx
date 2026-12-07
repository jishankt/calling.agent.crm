import React from "react";
import { getCurrencyConfig, getCurrencyLogoUrl } from "../../utils/currencyUtils";

export default function CurrencyAmount({ amount, currency = "INR", decimals = 2, style = {}, className = "" }) {
    const num = Number(amount);
    const safeNum = Number.isFinite(num) ? num : 0;
    const formatted = safeNum.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

    const cfg = getCurrencyConfig(currency);
    const logoUrl = getCurrencyLogoUrl(currency);
    const fallbackSymbol = cfg.symbol || String(currency || "").trim();

    const symbolNode = logoUrl ? (
        <img
            src={logoUrl}
            alt={currency}
            style={{
                height: "1em",
                width: "auto",
                verticalAlign: "-0.12em",
                objectFit: "contain",
                display: "inline-block",
            }}
        />
    ) : (
        <span>{fallbackSymbol}</span>
    );

    return (
        <span
            className={className}
            style={{ display: "inline-flex", alignItems: "center", gap: 4, ...style }}
        >
            {!cfg.symbol_on_right && symbolNode}
            <span>{formatted}</span>
            {cfg.symbol_on_right && symbolNode}
        </span>
    );
}