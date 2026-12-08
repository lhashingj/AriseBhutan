// @vitest-environment node
import { describe, it, expect, beforeAll } from 'vitest'
import React from 'react'
import fs from 'node:fs'
import path from 'node:path'
import { renderToBuffer, Font } from '@react-pdf/renderer'
import { registerPdfFonts } from '@/utils/itineraryPdf/fonts'
import { buildClientInvoiceModel } from '@/utils/itineraryPdf/model'
import { ClientInvoiceDocument } from '@/utils/itineraryPdf/ClientInvoiceDocument'
import { normalizeBhutanPaymentsUrl, resolveBhutanPaymentsUrl } from '@/utils/bhutanPayments'

const ROOT = path.resolve(__dirname, '..')
const RECEIPT = 'https://www.bhutanpayments.com/pay/bf6f2297-c427-44c1-bb7c-acd191f8c03a'
const PAY_LINK = 'https://www.bhutanpayments.com/pay/0b7a1c52-6f0e-4d0e-9a51-3c2e4b8f9d10'

function sampleItinerary(pricing: Record<string, any>, extra: Record<string, any> = {}) {
  return {
    booking_reference: 'ARB-2026-D39499',
    status: 'confirmed',
    created_at: '2026-11-20T10:00:00Z',
    payment_link: PAY_LINK,
    client_info: { guest_name: 'Sample Guest', email: 'guest@example.com', phone: '+1 555 0100', nationality: 'United States', passport_no: 'X1234567' },
    tour_summary: {
      tour_package: 'Paro Valley Short Break', category: 'Cultural', duration_nights: 1, group_size: 1,
      departure_date: '2027-03-14', return_date: '2027-03-15', guide_name: 'Assigned guide', vehicle_details: 'Private SUV + driver',
    },
    day_by_day: [
      { day: 1, date: '2027-03-14', title: 'Arrive Paro · Rinpung Dzong', location: 'Paro', accommodation_name: 'Hotel in Paro', meals: 'L, D' },
      { day: 2, date: '2027-03-15', title: 'Departure', location: 'Paro', accommodation_name: 'N/A', meals: 'B' },
    ],
    pricing: {
      schema: 'v2', is_saarc: false, sdf_total: 100, service_fee_total: 48, gst: 2.4,
      package_cost: 148, grand_total: 150.4, inr_rate: 95, equivalent_inr: 150.4 * 95,
      balance_collection_method: 'card_on_arrival',
      ...pricing,
    },
    ...extra,
  }
}

const FULLY_PAID = sampleItinerary({ payment_status: 'fully_paid', amount_paid: 150, balance_due: 0.4, bhutan_payments_url: RECEIPT })
const PAID_NO_LINK = sampleItinerary({ payment_status: 'fully_paid', amount_paid: 150, balance_due: 0.4 })
const PARTIAL = sampleItinerary(
  {
    payment_status: 'partial', sdf_total: 1200, guide_total: 600, vehicle_total: 700, hotel_total: 1440, service_fee_total: 300,
    gst: 15, package_cost: 4240, grand_total: 4255, equivalent_inr: 4255 * 95, amount_paid: 2000, balance_due: 2255,
  },
  {
    booking_reference: 'ARB-2026-P10203',
    tour_summary: {
      tour_package: 'Bhutan Highlights', category: 'Cultural', duration_nights: 6, group_size: 2,
      departure_date: '2027-04-02', return_date: '2027-04-08',
      guests: [
        { name: 'Guest One', nationality: 'United States', age_category: 'adult', passport_no: 'X1111111', passport_expiry: '2031-01-01' },
        { name: 'Guest Two', nationality: 'United States', age_category: 'adult', passport_no: 'X2222222', passport_expiry: '2030-06-30' },
      ],
      accommodations: [
        { hotel: 'Thimphu Hotel', city: 'Thimphu', tier: '4-Star', check_in: '2027-04-02', check_out: '2027-04-04', room_type: 'Double' },
        { hotel: 'Punakha Lodge', city: 'Punakha', tier: '4-Star', check_in: '2027-04-04', check_out: '2027-04-06', room_type: 'Double' },
        { hotel: 'Paro Resort', city: 'Paro', tier: '4-Star', check_in: '2027-04-06', check_out: '2027-04-08', room_type: 'Double' },
      ],
    },
    flights: [
      { sector: 'Delhi → Paro', date: '2027-04-02', flight_no: 'KB 201', departs: '07:00', arrives: '09:30', airline: 'Drukair' },
      { sector: 'Paro → Delhi', date: '2027-04-08', flight_no: 'KB 200', departs: '10:30', arrives: '12:30', airline: 'Drukair' },
    ],
    day_by_day: Array.from({ length: 7 }, (_, i) => ({
      day: i + 1, date: `2027-04-0${i + 2}`,
      title: ['Arrive Paro → Thimphu', 'Thimphu sightseeing', 'Dochula Pass → Punakha', 'Punakha Dzong & valley walk', 'Punakha → Paro', "Tiger's Nest hike", 'Departure'][i],
      location: ['Thimphu', 'Thimphu', 'Punakha', 'Punakha', 'Paro', 'Paro', 'Paro'][i],
      activities: ['Scenic drive along the Paro Chhu', 'Visit a local dzong', 'Evening at leisure'],
      accommodation_name: i === 6 ? 'N/A' : ['Thimphu Hotel', 'Thimphu Hotel', 'Punakha Lodge', 'Punakha Lodge', 'Paro Resort', 'Paro Resort'][i],
      meals: i === 6 ? 'B' : 'B, L, D',
    })),
  },
)

async function render(it: any) {
  const model = buildClientInvoiceModel(it)
  const buf = await renderToBuffer(React.createElement(ClientInvoiceDocument, { model, logoSrc: { data: fs.readFileSync(path.join(ROOT, 'public/images/logo.jpeg')), format: 'jpg' } }) as any)
  const out = process.env.PDF_OUT_DIR
  if (out) fs.writeFileSync(path.join(out, `${it.booking_reference}-${it.pricing.payment_status}${it.pricing.bhutan_payments_url ? '' : '-nolink'}.pdf`), buf)
  return { model, raw: buf.toString('latin1') }
}

beforeAll(() => {
  registerPdfFonts(Font, path.join(ROOT, 'public/fonts') + path.sep)
})

describe('Bhutan Payments link helpers', () => {
  it('accepts a full link or a bare payment ID; rejects anything else', () => {
    expect(normalizeBhutanPaymentsUrl(RECEIPT)).toBe(RECEIPT)
    expect(normalizeBhutanPaymentsUrl('bf6f2297-c427-44c1-bb7c-acd191f8c03a')).toBe(RECEIPT)
    expect(normalizeBhutanPaymentsUrl('http://www.bhutanpayments.com/pay/x')).toBeNull()
    expect(normalizeBhutanPaymentsUrl('https://evil.example.com/pay/x')).toBeNull()
    expect(normalizeBhutanPaymentsUrl('https://bhutanpayments.com.evil.io/pay')).toBeNull()
    expect(normalizeBhutanPaymentsUrl('javascript:alert(1)')).toBeNull()
    expect(normalizeBhutanPaymentsUrl('')).toBeNull()
  })
  it('manual URL overrides a stored payment ID', () => {
    expect(resolveBhutanPaymentsUrl({ bhutan_payments_id: 'bf6f2297-c427-44c1-bb7c-acd191f8c03a' })).toBe(RECEIPT)
    expect(resolveBhutanPaymentsUrl({ bhutan_payments_id: 'bf6f2297-c427-44c1-bb7c-acd191f8c03a', bhutan_payments_url: PAY_LINK })).toBe(PAY_LINK)
  })
})

describe('client-copy PDF', () => {
  it('fully paid: Check Invoice links to the Bhutan Payments receipt; brand fonts embedded', async () => {
    const { model, raw } = await render(FULLY_PAID)
    expect(model.payment!.mode).toBe('paid')
    expect(model.payment!.receiptUrl).toBe(RECEIPT)
    expect(model.pricing!.inr!.label).toBe('Approx. equivalent (INR @ ₹95) — total paid')
    expect(model.pricing!.inr!.value).toBe('₹14,288')
    expect(model.pricing!.balanceDue).toBeNull()
    expect(model.pricing!.methodLabel).toBeNull()

    expect(raw.startsWith('%PDF')).toBe(true)
    expect(raw).toContain(`/URI (${RECEIPT})`)
    expect(raw).not.toContain(`/URI (${PAY_LINK})`)
    expect(raw).toMatch(/\/BaseFont \/[A-Z]{6}\+Inter-Regular/)
    expect(raw).toMatch(/\/BaseFont \/[A-Z]{6}\+Inter-Bold/)
    expect(raw).toMatch(/\/BaseFont \/[A-Z]{6}\+PlayfairDisplay/)
    expect(raw).toMatch(/\/FontFile2/)
    expect(raw).not.toMatch(/\/BaseFont \/(Helvetica|Times)/)
  })

  it('fully paid without a receipt link: no link at all', async () => {
    const { model, raw } = await render(PAID_NO_LINK)
    expect(model.payment!.mode).toBe('paid')
    expect(model.payment!.receiptUrl).toBeNull()
    expect(raw).not.toContain('/URI (')
  })

  it('partially paid: pay link, card-on-arrival note and INR balance', async () => {
    const { model, raw } = await render(PARTIAL)
    expect(model.payment!.mode).toBe('pay')
    expect(model.payment!.payButton).toBe('Pay Remaining Balance ($2,255)')
    expect(model.pricing!.methodLabel).toBe('Payable by Card upon Arrival')
    expect(model.pricing!.inr!.label).toBe('Approx. equivalent (INR @ ₹95) — for balance')
    expect(model.pricing!.inr!.value).toBe('₹2,14,225')
    expect(raw).toContain(`/URI (${PAY_LINK})`)
  })
})
