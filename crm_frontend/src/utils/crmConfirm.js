/**
 * Show the centralized CRM confirmation dialog via window.crmConfirm,
 * falling back to window.confirm when unavailable.
 */
export const confirmAction = async (
    message,
    { title = "Confirmation Required", doctype = "", isDestructive = true } = {}
) => {
    if (typeof window !== "undefined" && typeof window.crmConfirm === "function") {
        return await window.crmConfirm(message, {
            title,
            doctype,
            isDestructive,
        });
    }
    if (typeof window !== "undefined" && typeof window.confirm === "function") {
        return window.confirm(message, doctype);
    }
    return false;
};
