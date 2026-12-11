/**
 * Utility functions for Payment Terms and Payment Schedule calculations.
 */

/**
 * Extracts credit days from a payment term object or term name string.
 * Supports credit_days property or patterns like "net 55", "30 days", "Net 45", etc.
 *
 * @param {string|number} termValue - The name or value of the payment term (e.g. "Net 30", "net 55")
 * @param {object} termObj - Optional payment term object which may contain credit_days
 * @param {Array} paymentTermsList - Optional list of all payment term records to lookup against
 * @returns {number|null} Number of credit days or null if not determined
 */
export function getCreditDaysForTerm(termValue, termObj = null, paymentTermsList = []) {
  let days = null;

  // 1. Direct object credit_days property
  if (termObj && termObj.credit_days !== undefined && termObj.credit_days !== null && Number(termObj.credit_days) > 0) {
    return Number(termObj.credit_days);
  }

  // 2. Lookup in paymentTermsList
  if (Array.isArray(paymentTermsList) && paymentTermsList.length > 0) {
    const matched = paymentTermsList.find(t =>
      t.term_name === termValue ||
      t.name === termValue ||
      (t.id && String(t.id) === String(termValue))
    );
    if (matched) {
      if (matched.credit_days !== undefined && matched.credit_days !== null && Number(matched.credit_days) > 0) {
        return Number(matched.credit_days);
      }
      const match = String(matched.term_name || matched.name || '').match(/(\d+)\s*(?:day|days|d)?/i);
      if (match) return parseInt(match[1], 10);
    }
  }

  // 3. Fallback: Parse digits from term name or object fields
  const str = String(termValue || termObj?.term_name || termObj?.name || termObj?.description || '');
  const match = str.match(/(\d+)\s*(?:day|days|d)?/i);
  if (match) {
    return parseInt(match[1], 10);
  }

  return null;
}

/**
 * Calculates a due date (YYYY-MM-DD) based on a base date and payment term / days.
 *
 * @param {string|Date} baseDate - Base transaction or invoice date (e.g. "2026-11-16")
 * @param {string|number} termValue - Term name or term identifier
 * @param {object} termObj - Optional term object
 * @param {Array} paymentTermsList - Optional list of payment terms for lookup
 * @returns {string} Formatted date "YYYY-MM-DD" or empty string
 */
export function calculateDueDate(baseDate, termValue, termObj = null, paymentTermsList = []) {
  const days = getCreditDaysForTerm(termValue, termObj, paymentTermsList);
  const start = baseDate ? new Date(baseDate) : new Date();

  if (isNaN(start.getTime())) return '';

  const target = new Date(start.getTime());
  target.setDate(target.getDate() + (days || 0));
  return target.toISOString().split('T')[0];
}

/**
 * Builds payment schedule rows from a template and grand total,
 * automatically computing due dates from baseDate + credit days.
 *
 * @param {object} template - Payment terms template object containing rows
 * @param {number} totalAmount - Total amount (grand total or net total)
 * @param {string|Date} baseDate - Transaction / Invoice base date
 * @param {Array} paymentTermsList - Optional payment terms master list
 * @returns {Array} Array of schedule row objects with calculated due_date and payment_amount
 */
export function generateScheduleFromTemplate(template, totalAmount = 0, baseDate = '', paymentTermsList = []) {
  if (!template || !Array.isArray(template.rows)) return [];

  const total = parseFloat(totalAmount) || 0;

  return template.rows.map(row => {
    const portion = parseFloat(row.invoice_portion) || 0;
    const termData = row.payment_term || {};
    const matchedFromList = Array.isArray(paymentTermsList)
      ? paymentTermsList.find(pt =>
        (row.payment_term_id && String(pt.id) === String(row.payment_term_id)) ||
        (termData.term_name && pt.term_name === termData.term_name) ||
        (termData.name && pt.name === termData.name)
      )
      : null;
    const termName = termData.term_name || termData.name || matchedFromList?.term_name || matchedFromList?.name || row.term_name || '';
    const resolvedTerm = {
      ...(matchedFromList || {}),
      ...termData,
      description: row.description || termData.description || matchedFromList?.description || template.description || '',
      credit_days: termData.credit_days ?? matchedFromList?.credit_days
    };
    const dueDate = row.due_date || calculateDueDate(baseDate, termName, resolvedTerm, paymentTermsList);

    return {
      id: Date.now() + Math.random(),
      payment_term: termName,
      description: resolvedTerm.description,
      due_date: dueDate,
      invoice_portion: portion,
      payment_amount: ((total * portion) / 100).toFixed(2)
    };
  });
}
