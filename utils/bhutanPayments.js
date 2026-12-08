/**
 * Bhutan Payments receipt/invoice links — one per booking.
 *
 * Stored on the itinerary's pricing JSON:
 *   pricing.bhutan_payments_url — admin-entered link (Edit Itinerary → Pricing →
 *                                 Payment Tracking). Manual override; wins if valid.
 *   pricing.bhutan_payments_id  — payment UUID, if one is ever recorded
 *                                 automatically (e.g. a future webhook). Used to
 *                                 build https://www.bhutanpayments.com/pay/<id>.
 *
 * Anything that isn't a real https Bhutan Payments link resolves to null, so
 * the UI never renders a broken "Check Invoice" link.
 */

export const BHUTAN_PAYMENTS_PAY_BASE = 'https://www.bhutanpayments.com/pay/'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Accepts a full URL or a bare payment UUID. Returns a safe absolute URL or null. */
export function normalizeBhutanPaymentsUrl(input) {
  const raw = String(input ?? '').trim()
  if (!raw) return null
  if (UUID_RE.test(raw)) return BHUTAN_PAYMENTS_PAY_BASE + raw.toLowerCase()
  let url
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  const host = url.hostname.toLowerCase()
  if (url.protocol !== 'https:') return null
  if (host !== 'bhutanpayments.com' && !host.endsWith('.bhutanpayments.com')) return null
  return url.toString()
}

/** The receipt link for a booking's pricing, or null if there isn't a valid one. */
export function resolveBhutanPaymentsUrl(pricing) {
  return normalizeBhutanPaymentsUrl(pricing?.bhutan_payments_url)
      || normalizeBhutanPaymentsUrl(pricing?.bhutan_payments_id)
}
