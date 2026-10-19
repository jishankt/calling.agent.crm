import { API_BASE_URL } from "../config";

/**
 * Looks up a barcode via /api/items/barcode/{barcode} and automatically adds or
 * increments the item in the transaction items table.
 *
 * @param {Object} options
 * @param {string} options.barcode - The scanned or manually typed barcode string.
 * @param {Array} options.items - Current items array in state.
 * @param {Function} options.setItems - State setter for items.
 * @param {"selling" | "purchase"} [options.priceType="selling"] - Which price to default to.
 * @param {string} [options.defaultWarehouse=""] - Warehouse to assign if newly added.
 * @param {Function} [options.onSuccess] - Callback with lookup data on success.
 * @param {Function} [options.onError] - Callback with error message string on failure.
 * @returns {Promise<boolean>} True if successfully matched and added/incremented, false otherwise.
 */
export async function scanBarcodeAndAddItem({
    barcode,
    items,
    setItems,
    priceType = "selling",
    defaultWarehouse = "",
    onSuccess,
    onError,
}) {
    if (!barcode || !barcode.trim()) {
        return false;
    }

    const cleanBarcode = barcode.trim();

    try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/items/barcode/${encodeURIComponent(cleanBarcode)}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        });

        if (!res.ok) {
            let errorMsg = `Barcode "${cleanBarcode}" not found`;
            try {
                const errData = await res.json();
                if (errData.detail) errorMsg = errData.detail;
            } catch (_) {}
            if (onError) onError(errorMsg);
            else alert(errorMsg);
            return false;
        }

        const data = await res.json();
        const itemCode = data.item_code;
        if (!itemCode) {
            const errorMsg = `No item associated with barcode "${cleanBarcode}"`;
            if (onError) onError(errorMsg);
            else alert(errorMsg);
            return false;
        }

        // Determine item rate
        let rate = 0;
        if (priceType === "purchase") {
            rate = data.purchase_price ?? data.standard_rate ?? 0;
        } else {
            rate = data.selling_price ?? data.standard_rate ?? 0;
        }
        rate = parseFloat(rate) || 0;

        const factor = parseFloat(data.conversion_factor) || 1;
        const uom = data.uom_name || data.uom_id || "";

        setItems((prevItems) => {
            const list = Array.isArray(prevItems) ? [...prevItems] : [];

            // 1. Check if the item already exists in the table -> Increment quantity
            const existingIdx = list.findIndex(
                (it) => it.item_code && it.item_code.toLowerCase() === itemCode.toLowerCase()
            );

            if (existingIdx !== -1) {
                const existing = list[existingIdx];
                const currentQty = parseFloat(existing.qty) || 0;
                const newQty = currentQty + factor;
                const itemRate = parseFloat(existing.rate) > 0 ? parseFloat(existing.rate) : rate;
                const amount = (newQty * itemRate).toFixed(2);

                list[existingIdx] = {
                    ...existing,
                    qty: newQty,
                    rate: itemRate,
                    amount: amount,
                    total: amount,
                };
                return list;
            }

            // 2. If table only has an empty row (user hasn't selected any item yet), replace it
            const emptyIdx = list.findIndex((it) => !it.item_code || !it.item_code.trim());
            const qty = factor;
            const amount = (qty * rate).toFixed(2);

            const newItemRow = {
                id: Date.now() + Math.random(),
                item_code: itemCode,
                item_name: data.item_name || itemCode,
                description: data.item_name || itemCode,
                uom: uom,
                qty: qty,
                rate: rate,
                amount: amount,
                tax: 0,
                discount: 0,
                total: amount,
                warehouse: defaultWarehouse || (emptyIdx !== -1 ? list[emptyIdx]?.warehouse : "") || "",
            };

            if (emptyIdx !== -1) {
                list[emptyIdx] = {
                    ...list[emptyIdx],
                    ...newItemRow,
                };
            } else {
                list.push(newItemRow);
            }

            return list;
        });

        if (onSuccess) {
            onSuccess(data);
        }
        return true;
    } catch (err) {
        console.error("Barcode scan lookup error:", err);
        const msg = "Network error while looking up barcode";
        if (onError) onError(msg);
        else alert(msg);
        return false;
    }
}
