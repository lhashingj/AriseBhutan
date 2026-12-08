/**
 * Pure data model for the client-copy itinerary PDF — no React, no browser
 * APIs. Applies exactly the same paid/unpaid rules as the on-screen voucher
 * (app/itinerary/[reference]/page.jsx) so the two can never disagree.
 */

import { isFullyPaid } from '../pricingCalculator'
import { inrRateOf, toInr, formatInr } from '../inr'
import { resolveBhutanPaymentsUrl } from '../bhutanPayments'
import { parseDayProgramme } from '../dayProgramme'

// ── Shared voucher defaults (also used by the on-screen voucher) ──
export const DEFAULT_INCLUSIONS = [
  `Accommodation (${'{tier}'}) as per itinerary`,
  'Licensed English-speaking DOT-certified guide',
  'Private vehicle & dedicated driver',
  'Sustainable Development Fee (SDF) — $100/person/night',
  'All monument & dzong entry fees',
  'Meals as per itinerary',
  'International flights (economy class)',
]
export const DEFAULT_EXCLUSIONS = [
  'Travel & medical insurance',
  'Personal expenses',
  'Gratuities for guide & driver',
]
export const DEFAULT_CANCELLATION = [
  { period: 'Tour Package — 60+ days before departure',   policy: 'USD $250/person flat fee + bank transfer charges' },
  { period: 'Tour Package — 60–10 days before departure', policy: '45% of package cost retained' },
  { period: 'Tour Package — Under 10 days / No-show',     policy: '100% of package cost retained (non-refundable)' },
  { period: 'Air Ticket — 30+ days before travel',        policy: '75% refund' },
  { period: 'Air Ticket — 10–30 days before travel',      policy: '50% refund' },
  { period: 'Air Ticket — Under 4 days before travel',    policy: '25% refund' },
  { period: 'Air Ticket — Within 4 days / No-show',       policy: 'Non-refundable' },
]
export const BALANCE_METHOD_LABEL = {
  cash_on_arrival: 'Payable in Cash upon Arrival',
  card_on_arrival: 'Payable by Card upon Arrival',
  bank_transfer:   'Payable via Bank Transfer',
}
const STATUS_LABEL = {
  enquiry_pending: 'Under Review',
  pending_review:  'Under Review',
  quoted:          'Quoted',
  confirmed:       'Confirmed',
}

export const BANK_ACCOUNTS = [
  {
    title: 'Local Currency Account (BTN)',
    rows: [
      ['Account Holder', 'ARISE TOURS AND TRAVELS'],
      ['Currency',       'BTN — Bhutanese Ngultrum'],
      ['Account No.',    '642075256'],
      ['Bank',           'Bhutan National Bank Ltd. (Paro Branch)'],
      ['SWIFT Code',     'BNBTBTBT'],
    ],
  },
  {
    title: 'Foreign Currency Account (USD)',
    rows: [
      ['Account Holder', 'ARISE TOURS AND TRAVELS'],
      ['Currency',       'USD — US Dollars'],
      ['Account No.',    '642075482'],
      ['Bank',           'Bhutan National Bank Ltd. (Paro Branch)'],
      ['SWIFT Code',     'BNBTBTBT'],
    ],
    intermediary: [
      ['Bank',        'Standard Chartered Bank, New York'],
      ['SWIFT Code',  'SCBLUS33'],
      ['Account No.', '358-202-171-9001'],
    ],
  },
]

// ── Formatting ──
export function fmtDate(d) {
  if (!d) return '—'
  const dt = new Date(d + (String(d).includes('T') ? '' : 'T00:00:00'))
  if (Number.isNaN(dt.getTime())) return '—'
  return dt.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
}
function fmtShortDate(d) {
  if (!d) return '—'
  const dt = new Date(d + 'T00:00:00')
  if (Number.isNaN(dt.getTime())) return '—'
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
export function fmtMoney(n, dec = 0) {
  return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
}
function parseMeals(m) {
  if (!m) return []
  if (Array.isArray(m)) return m
  return String(m).split(/[,/\s]+/).map(x => x.trim().toUpperCase()[0]).filter(Boolean)
}

// ── Itemised price lines — mirrors the on-screen Cost Breakdown table ──
function buildPriceLines(px, info, nights, guests, currSym) {
  const lines = []
  const money = (n) => `${currSym}${fmtMoney(n)}`
  const isNewPricingFormat = px.service_total !== undefined || px.service_rate !== undefined

  if (px.sdf_total > 0) {
    lines.push({
      label: 'Sustainable Development Fee (SDF)',
      note: px.is_saarc
        ? `${info.nationality === 'India' ? '₹1,200/adult + ₹600/child' : '₹1,200'}/night · Royal Govt. levy`
        : `$100/pax/night × ${nights} night${nights === 1 ? '' : 's'} × ${guests} pax`,
      amount: money(px.sdf_total),
    })
  }
  if (px.is_saarc) {
    lines.push({ label: info.nationality === 'India' ? 'Entry Permit (Visa)' : 'Visa on Arrival', amount: 'Exempt', exempt: true })
  } else if (px.visa_total > 0) {
    lines.push({ label: 'Visa Processing Fee', note: `$40 × ${guests} pax`, amount: `$${fmtMoney(px.visa_total)}` })
  }

  if (px.schema !== 'v2') {
    if (isNewPricingFormat && px.service_total > 0) {
      lines.push({
        label: px.service_label || 'Guide, Vehicle, Meals & Service',
        note: `${currSym}${fmtMoney(px.service_rate)}/pax/night × ${nights} nights`,
        amount: money(px.service_total),
      })
    }
    if (!isNewPricingFormat && px.package_rate_per_pax > 0) {
      lines.push({ label: 'Package Rate (per person)', amount: `$${fmtMoney(Number(px.package_rate_per_pax) * guests)}` })
    }
    if (px.entrance_total > 0) lines.push({ label: px.entrance_label || 'Entrance Fees', amount: money(px.entrance_total) })
    if (px.specials_total > 0) lines.push({ label: px.specials_label || 'Signature Experiences & Special Meals', amount: money(px.specials_total) })
    if (px.flights_total > 0)  lines.push({ label: px.flight_label || 'International Flights', amount: money(px.flights_total) })
    if (px.wire_transfer > 0)  lines.push({ label: px.wire_label || 'Wire / Bank Transfer Fee', amount: money(px.wire_transfer) })
  } else {
    ;[
      { label: px.guide_label       || 'Guide Charge',                total: px.guide_total },
      { label: px.vehicle_label     || 'Vehicle & Transportation',    total: px.vehicle_total },
      { label: px.service_fee_label || 'Service Charge / Agency Fee', total: px.service_fee_total },
      { label: px.meals_label       || 'Meals',                       total: px.meals_total },
      { label: px.hotel_label       || 'Hotel / Accommodation',       total: px.hotel_total },
      { label: px.entrance_label    || 'Entrance & Monument Fees',    total: px.entrance_total },
      { label: px.specials_label    || 'Special Experiences',         total: px.specials_total },
      {
        label: px.flight_label || 'International Flights', total: px.flights_total,
        note: px.flights_total > 0 && px.flight_details ? px.flight_details : undefined,
      },
    ].filter(f => f.total > 0).forEach(f => lines.push({ label: f.label, note: f.note, amount: money(f.total) }))
  }

  ;(px.extra_costs || []).filter(c => c.total > 0)
    .forEach(c => lines.push({ label: c.label || 'Extra Cost', amount: money(c.total) }))

  return lines
}

/**
 * @param {object} it — the itinerary row as returned by /api/voucher/[reference]
 */
export function buildClientInvoiceModel(it) {
  const info   = it.client_info  || {}
  const tour   = it.tour_summary || {}
  const px     = it.pricing      || {}
  const nights = Number(tour.duration_nights) || 1
  const guests = Number(tour.group_size) || 1
  const currSym = px.is_saarc ? '₹' : '$'
  const currencyLabel = px.is_saarc ? 'INR / Nu.' : 'USD'
  const isPending = it.status === 'enquiry_pending' || it.status === 'pending_review'
  const showPricing = (it.status === 'quoted' || it.status === 'confirmed') && Number(px.grand_total) > 0

  // ── Payment state — identical rules to the on-screen voucher ──
  const paymentTracked = !!px.payment_status
  const fullyPaid      = isFullyPaid(px)
  const hasBalance     = paymentTracked && !fullyPaid && Number(px.balance_due) > 0
  const inrRate        = inrRateOf(px.inr_rate)

  let inr = null
  if (!px.is_saarc) {
    if (hasBalance) inr = { label: `Approx. equivalent (INR @ ₹${inrRate}) — for balance`, value: formatInr(toInr(px.balance_due, inrRate)) }
    else if (fullyPaid) inr = { label: `Approx. equivalent (INR @ ₹${inrRate}) — total paid`, value: formatInr(toInr(px.grand_total, inrRate)) }
    else if (px.equivalent_inr > 0) inr = { label: `Approx. equivalent (INR @ ₹${inrRate})`, value: formatInr(px.equivalent_inr) }
  }

  const methodLabel = BALANCE_METHOD_LABEL[px.balance_collection_method] || 'Payable before departure'
  const receiptUrl  = fullyPaid ? resolveBhutanPaymentsUrl(px) : null
  const payLink     = /^https?:\/\//i.test(it.payment_link || '') ? it.payment_link : null

  let paymentMode = 'pay'
  if (fullyPaid) paymentMode = 'paid'
  else if (hasBalance && px.balance_collection_method === 'cash_on_arrival') paymentMode = 'cash'

  const money = (n) => `${currSym}${fmtMoney(n)}`

  return {
    ref: it.booking_reference,
    issued: fmtDate(it.created_at),
    statusLabel: STATUS_LABEL[it.status] || 'Under Review',
    title: isPending ? 'Travel Enquiry & Itinerary Proposal' : 'Booking Confirmation & Itinerary Voucher',
    isPending,

    clientRows: [
      ['Guest Name',        info.guest_name],
      ['Email Address',     info.email],
      ['Phone / WhatsApp',  info.phone],
      ['Nationality',       info.nationality],
      ['Passport No.',      info.passport_no || info.passport_number],
      ['Passport Expiry',   info.passport_expiry ? fmtDate(info.passport_expiry) : null],
      ['Emergency Contact', info.emergency_contact],
    ].filter(([, v]) => v),

    tourRows: [
      ['Tour Package', tour.tour_package],
      ['Category',     tour.category],
      ['Duration',     tour.duration_nights ? `${Number(tour.duration_nights) + 1} Days / ${tour.duration_nights} Night${Number(tour.duration_nights) === 1 ? '' : 's'}` : null],
      ['Group Size',   tour.group_size ? `${tour.group_size} Pax` : null],
      ['Room Config',  tour.room_config],
      ['Arrival',      tour.departure_date ? fmtDate(tour.departure_date) : null],
      ['Departure',    tour.return_date ? fmtDate(tour.return_date) : null],
      ['Guide',        tour.guide_name || (isPending ? 'Assigned on confirmation' : null)],
      ['Vehicle',      tour.vehicle_details || (isPending ? 'Private vehicle + driver' : null)],
    ].filter(([, v]) => v && v !== '—'),

    guests: (tour.guests || []).length > 1 ? tour.guests.map((g, i) => ({
      n: i + 1,
      name: g.name || '—',
      nationality: g.nationality || '—',
      category: g.age_category === 'child_6_11' ? 'Child (6–11)' : g.age_category === 'infant' ? 'Infant / ≤5' : 'Adult (12+)',
      passport: g.passport_no || '—',
      expiry: g.passport_expiry ? fmtDate(g.passport_expiry) : '—',
    })) : [],

    flights: !isPending ? (it.flights || []).map(f => ({
      sector: f.sector || '—', date: f.date ? fmtDate(f.date) : '—', flightNo: f.flight_no || '—',
      departs: f.departs || '—', arrives: f.arrives || '—', airline: f.airline || '—',
    })) : [],

    days: (it.day_by_day || []).map((d, i) => {
      const { title, description, activities } = parseDayProgramme(d)
      return {
        day: String(d.day ?? i + 1).padStart(2, '0'),
        date: d.date ? fmtShortDate(d.date) : '—',
        title, description, activities: activities || [],
        location: d.location || null,
        accommodation: d.accommodation_name || 'N/A',
        meals: parseMeals(d.meals).join(' · ') || '—',
      }
    }),

    interests: (tour.travel_interests || []).map(ti => ({
      name: ti.name, category: ti.category || '—', price: ti.price_label || ti.priceLabel || '—',
    })),

    accommodations: !isPending ? (tour.accommodations || []).map(a => ({
      hotel: a.hotel || '—', city: a.city || '—', tier: a.tier || '—',
      checkIn: a.check_in ? fmtDate(a.check_in) : '—', checkOut: a.check_out ? fmtDate(a.check_out) : '—',
      room: a.room_type || '—',
    })) : [],

    pricing: showPricing ? {
      currencyLabel,
      lines: buildPriceLines(px, info, nights, guests, currSym),
      packageCost: money(px.package_cost || px.subtotal),
      gst: px.gst > 0 ? money(px.gst) : null,
      grandTotal: money(px.grand_total),
      paymentTracked, fullyPaid, hasBalance,
      amountPaid: Number(px.amount_paid) > 0 ? money(px.amount_paid) : null,
      amountPaidLabel: fullyPaid ? 'Amount Paid' : 'Deposit Paid (Online)',
      balanceDue: hasBalance ? money(px.balance_due) : null,
      methodLabel: hasBalance ? methodLabel : null,
      inr,
      notes: [
        'SDF is mandatory — set by Royal Govt. of Bhutan.',
        px.is_saarc
          ? (info.nationality === 'India'
              ? 'Indian nationals: SDF ₹1,200/adult/night, ₹600/child(6–11)/night. Children ≤5 exempt.'
              : 'Regional rate applies: SDF ₹1,200/pax/night.')
          : 'International SDF: $100/pax/night.',
        'GST (5%) applies only to designated taxable items, itemised above.',
        'Quote valid 14 days from issue date.',
      ],
      schedule: paymentTracked ? null : [
        '50% deposit to confirm your booking — secures flights & hotel rooms',
        'Remaining 50% due within 60 days of arrival — covers your SDF and starts visa processing',
        px.is_saarc ? 'Bank transfer (INR / Nu.)' : 'USD bank transfer or credit card (5% fee)',
      ],
    } : null,

    payment: showPricing ? {
      mode: paymentMode,
      receiptUrl,
      payLink,
      payTitle: hasBalance ? 'Pay Remaining Balance' : 'Pay via Credit / Debit Card',
      payButton: hasBalance ? `Pay Remaining Balance (${money(px.balance_due)})` : 'Pay via Credit Card',
      cashNote: paymentMode === 'cash' ? `Remaining balance of ${money(px.balance_due)} is payable in cash upon arrival.` : null,
    } : null,

    inclusions: (tour.inclusions?.length > 0) ? tour.inclusions : DEFAULT_INCLUSIONS.map(s => s.replace('{tier}', tour.hotel_tier || '5-Star')),
    exclusions: (tour.exclusions?.length > 0) ? tour.exclusions : DEFAULT_EXCLUSIONS,
    cancellation: ((tour.cancellation?.length > 0) ? tour.cancellation : DEFAULT_CANCELLATION)
      .map(r => ({ period: r.period, terms: r.refund || r.policy })),
  }
}
