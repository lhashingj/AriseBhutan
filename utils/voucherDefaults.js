/**
 * Default voucher content used when an itinerary doesn't override it —
 * inclusions, exclusions, cancellation terms and balance-collection labels.
 */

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
  bank_transfer:   'Payable via Bank Transfer (SWIFT)',
  online_link:     'Payable via online payment link',
}
