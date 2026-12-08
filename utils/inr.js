/**
 * Shared INR-equivalent helpers — used by BOTH the admin itinerary Pricing
 * tab and the client itinerary/invoice page so the two always show the same
 * figure.
 *
 * Keep the value numeric until the very last step: compute with toInr(),
 * then format only for display with formatInr(). Never parse a formatted
 * string (e.g. "14,264") back into a number.
 */

export const DEFAULT_INR_RATE = 83.5

/** Resolved INR rate — falls back to the default when missing/invalid. */
export function inrRateOf(rate) {
  const r = Number(rate)
  return r > 0 ? r : DEFAULT_INR_RATE
}

/** USD amount → INR amount, as an unrounded number. */
export function toInr(usdAmount, rate) {
  return (Number(usdAmount) || 0) * inrRateOf(rate)
}

/** Number → "₹14,264" (rounded to whole rupees, Indian digit grouping). */
export function formatInr(value) {
  return '₹' + Math.round(Number(value) || 0).toLocaleString('en-IN')
}
