/**
 * Payment plans — "Full payment" or "50% deposit + 50% balance".
 *
 * Shared by the admin Payment Tracking editor, the client voucher page and
 * (because the PDF is printed from that page) the downloaded PDF, so all
 * three always agree. Everything is stored on the itinerary's pricing JSON:
 *
 *   payment_plan               'full' (default for old bookings) | 'deposit_balance'
 *   deposit_pct                number, default 50
 *   deposit_amount             resolved deposit (auto from %, or typed by admin)
 *   deposit_amount_is_manual   true when admin typed the amount by hand
 *   balance_amount             grand_total − deposit_amount
 *   deposit_due                'on_confirmation' (default) | 'date'
 *   deposit_due_date           YYYY-MM-DD, when deposit_due === 'date'
 *   balance_due_date           YYYY-MM-DD (default: 30 days before tour start)
 *   balance_due_date_is_manual true when admin picked the date by hand
 *   deposit_payment_url        Bhutan Payments link for the deposit
 *   balance_payment_url        Bhutan Payments link for the balance
 *   bhutan_payments_url        LEGACY single link — still honoured, see resolvePaymentLinks()
 */

import { normalizeBhutanPaymentsUrl } from './bhutanPayments'
import { isFullyPaid } from './pricingCalculator'

export const PLAN_FULL = 'full'
export const PLAN_DEPOSIT = 'deposit_balance'
export const DEFAULT_DEPOSIT_PCT = 50
export const BALANCE_DAYS_BEFORE_TOUR = 30

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

export function isDepositPlan(pricing) {
  return pricing?.payment_plan === PLAN_DEPOSIT
}

/** Deposit % (default 50, clamped 0–100). */
export function depositPctOf(value) {
  if (value === '' || value === null || value === undefined) return DEFAULT_DEPOSIT_PCT
  const n = Number(value)
  return Number.isFinite(n) ? clamp(n, 0, 100) : DEFAULT_DEPOSIT_PCT
}

/**
 * Deposit/balance split. `manualDeposit` ('' / null = auto) is the amount the
 * admin typed by hand; otherwise deposit = grand total × % (2 decimals).
 *
 * @param {number|string} grandTotal
 * @param {number|string|null|undefined} depositPct
 * @param {number|string|null|undefined} [manualDeposit]
 */
export function computeDepositSplit(grandTotal, depositPct, manualDeposit = '') {
  const total = round2(grandTotal)
  const pct = depositPctOf(depositPct)
  const isManual = manualDeposit !== '' && manualDeposit !== null && manualDeposit !== undefined
    && Number.isFinite(Number(manualDeposit))
  const deposit = isManual ? round2(clamp(Number(manualDeposit), 0, total)) : round2((total * pct) / 100)
  return { pct, deposit, balance: round2(total - deposit), isManual }
}

/** "Deposit (50%)" label percentage — the real share when typed by hand. */
export function effectivePct(deposit, total, fallbackPct) {
  if (!(total > 0)) return fallbackPct
  return Math.round((deposit / total) * 1000) / 10
}

/** YYYY-MM-DD, `days` before the tour start date ('' if no valid start date). */
export function defaultBalanceDueDate(tourStart, days = BALANCE_DAYS_BEFORE_TOUR) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(tourStart || ''))
  if (!m) return ''
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

/**
 * Deposit & balance payment/receipt links. A booking saved before deposit
 * plans existed may only have the single legacy `bhutan_payments_url`: it
 * becomes the deposit link if the booking isn't fully paid yet, or the
 * balance link if it is — so existing "Check Invoice" buttons keep working.
 */
export function resolvePaymentLinks(pricing) {
  let depositUrl = normalizeBhutanPaymentsUrl(pricing?.deposit_payment_url)
  let balanceUrl = normalizeBhutanPaymentsUrl(pricing?.balance_payment_url)
  if (!depositUrl && !balanceUrl) {
    const legacy = normalizeBhutanPaymentsUrl(pricing?.bhutan_payments_url)
      || normalizeBhutanPaymentsUrl(pricing?.bhutan_payments_id)
    if (legacy) {
      if (isFullyPaid(pricing)) balanceUrl = legacy
      else depositUrl = legacy
    }
  }
  // "Check Invoice" on a fully paid booking: balance link, else the only one there is
  return { depositUrl, balanceUrl, receiptUrl: balanceUrl || depositUrl }
}

function todayIso(today) {
  const d = today instanceof Date ? today : new Date(today)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * The client-facing schedule for a Deposit + Balance booking, or null for a
 * full-payment booking.
 *
 * @returns {null | {
 *   total: number,
 *   deposit: { amount: number, pct: number, status: 'paid'|'due', due: { type: 'on_confirmation' } | { type: 'date', date: string } },
 *   balance: { amount: number, pct: number, status: 'paid'|'due'|'overdue', dueDate: string },
 *   depositPaid: boolean, fullyPaid: boolean,
 * }}
 */
export function buildPaymentSchedule(pricing, today = new Date()) {
  if (!isDepositPlan(pricing)) return null
  const total = round2(pricing.grand_total)
  const { pct, deposit, balance } = computeDepositSplit(
    total, pricing.deposit_pct, pricing.deposit_amount_is_manual ? pricing.deposit_amount : '',
  )
  const fullyPaid = isFullyPaid(pricing)
  const depositPaid = fullyPaid || pricing.payment_status === 'partial'
  const dueDate = pricing.balance_due_date || ''
  const balanceStatus = fullyPaid ? 'paid' : (dueDate && todayIso(today) > dueDate ? 'overdue' : 'due')
  const depositPctShown = effectivePct(deposit, total, pct)
  return {
    total,
    deposit: {
      amount: deposit,
      pct: depositPctShown,
      status: depositPaid ? 'paid' : 'due',
      due: pricing.deposit_due === 'date' && pricing.deposit_due_date
        ? { type: 'date', date: pricing.deposit_due_date }
        : { type: 'on_confirmation' },
    },
    balance: { amount: balance, pct: round2(100 - depositPctShown), status: balanceStatus, dueDate },
    depositPaid,
    fullyPaid,
  }
}

/** "9 Feb 2027" — the schedule's date style. */
export function fmtScheduleDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''))
  if (!m) return ''
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}
