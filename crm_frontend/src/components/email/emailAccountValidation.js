/**
 * Validate Email Account fields before saving/submitting and show a Warning toast on failure.
 * @param {object} formData
 * @param {object} emailCustom
 * @param {string} doctypeLabel
 * @returns {boolean}
 */
export function validateEmailAccountBeforeSave(
    formData,
    emailCustom,
    doctypeLabel = "Email Account"
) {
    const email = String(formData?.email_address || "").trim();
    if (!email) {
        window.alert("Please enter an Email Address before saving.", doctypeLabel);
        return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        window.alert("Please enter a valid Email Address before saving.", doctypeLabel);
        return false;
    }

    if (formData?.use_different_email_id) {
        const altEmail = String(formData?.alternative_email_id || "").trim();
        if (!altEmail) {
            window.alert("Please enter an Alternative Email ID before saving.", doctypeLabel);
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(altEmail)) {
            window.alert("Please enter a valid Alternative Email ID before saving.", doctypeLabel);
            return false;
        }
    }

    if (
        formData?.enable_incoming &&
        formData?.use_imap &&
        Array.isArray(formData?.imap_folder) &&
        formData.imap_folder.some((f) => !String(f?.folder_name || "").trim())
    ) {
        window.alert("Please enter a Folder Name before saving.", doctypeLabel);
        return false;
    }

    if (typeof emailCustom?.validateForm === "function") {
        const customVal = emailCustom.validateForm(formData, formData?.custom_fields || {});
        if (customVal && !customVal.valid && customVal.error) {
            const cleanWarn = String(customVal.error).replace(
                /^"([^"]+)"\s+is\s+required\s+and\s+cannot\s+be\s+empty\.?$/i,
                "Please enter $1 before saving."
            );
            window.alert(cleanWarn, doctypeLabel);
            return false;
        }
    }

    return true;
}

/**
 * Format server error response for Email Account notifications, escalating duplicates to Warning.
 * @param {string} msg
 * @returns {string}
 */
export function formatEmailAccountServerAlert(msg) {
    const text = String(msg || "An error occurred while saving.");
    if (text.toLowerCase().includes("already exists") && !text.toLowerCase().includes("warning")) {
        return `Warning: ${text}`;
    }
    return text;
}
