/**
 * @param {number} amount
 * @param {string} [currency]
 * @returns {string}
 */
export function formatMoney(amount, currency = "FCFA") {
  return `${amount} ${currency}`;
}
