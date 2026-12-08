import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import React from 'react'

vi.mock('next/navigation', () => ({
  useParams: () => ({ reference: 'ARB-2026-D39499' }),
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('next/image', () => ({ default: (p: any) => React.createElement('img', p) }))
vi.mock('@/utils/supabase/client', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: null } }) } },
}))
vi.mock('@/components/PaymentBadges', () => ({ default: () => React.createElement('div', null, 'PAYMENT-BADGES') }))

import ItineraryVoucherPage from '@/app/itinerary/[reference]/page'

const PAY_LINK = 'https://pay.example.com/checkout/abc'
const RECEIPT = 'https://www.bhutanpayments.com/pay/bf6f2297-c427-44c1-bb7c-acd191f8c03a'

function mockVoucher(pricing: Record<string, any>) {
  globalThis.fetch = vi.fn(async () => ({
    ok: true,
    json: async () => ({
      access: 'client',
      itinerary: {
        booking_reference: 'ARB-2026-D39499',
        status: 'confirmed',
        created_at: '2026-11-01',
        payment_link: PAY_LINK,
        client_info: { guest_name: 'Test Guest', nationality: 'United States' },
        tour_summary: { duration_nights: 1, group_size: 1 },
        pricing: {
          schema: 'v2', is_saarc: false, sdf_total: 100, visa_total: 40,
          package_cost: 147, gst: 3.15, grand_total: 150.15,
          inr_rate: 95, equivalent_inr: 150.15 * 95,
          balance_collection_method: 'card_on_arrival',
          ...pricing,
        },
      },
    }),
  })) as any
}

afterEach(() => cleanup())

describe('Itinerary page — fully paid (ARB-2026-D39499 scenario)', () => {
  it('shows Payment Complete + Check Invoice, hides card-on-arrival, full INR total', async () => {
    // Admin "Fully Paid" stores amount_paid = Math.round(150.15) = 150 → balance_due 0.15
    mockVoucher({ payment_status: 'fully_paid', amount_paid: 150, balance_due: 0.15, bhutan_payments_url: RECEIPT })
    render(React.createElement(ItineraryVoucherPage))

    const check = await screen.findByText('Check Invoice')
    const link = check.closest('a')!
    expect(link.getAttribute('href')).toBe(RECEIPT)
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    expect(link.getAttribute('data-pdf-link')).toBe(RECEIPT)

    const text = document.body.textContent || ''
    expect(text).toContain('Payment Complete')
    expect(text).toContain('PAID IN FULL')
    expect(text).toContain('Thank you! This booking has been paid in full. You can view or download your invoice below.')
    expect(text).toContain(`View invoice: ${RECEIPT}`)
    expect(text).toContain('Fully Paid ✓')
    expect(text).toContain('Approx. equivalent (INR @ ₹95) — total paid')
    expect(text).toContain('₹14,264')

    expect(text).not.toContain('Payable by Card upon Arrival')
    expect(text).not.toContain('Pay Remaining Balance')
    expect(text).not.toContain('Remaining Balance Due')
    expect(text).not.toContain('Total Balance Due')
    expect(text).not.toContain('— for balance')
    expect(text).not.toContain('SWIFT')
    expect(text).not.toContain('PAYMENT-BADGES')
    expect(text).not.toMatch(/₹14(?![,\d])/)
  })

  it('fully paid with no (or an invalid) Bhutan Payments link: no button, "receipt available on request"', async () => {
    mockVoucher({ payment_status: 'fully_paid', amount_paid: 150, balance_due: 0.15, bhutan_payments_url: 'not a link' })
    render(React.createElement(ItineraryVoucherPage))

    await screen.findByText('Payment Complete')
    const text = document.body.textContent || ''
    expect(text).toContain('Paid in full — receipt available on request.')
    expect(text).toContain('PAID IN FULL')
    expect(text).not.toContain('Check Invoice')
    expect(text).not.toContain('View invoice:')
    expect(document.querySelector('a[data-pdf-link]')).toBeNull()
  })
})

describe('Itinerary page — partially paid', () => {
  it('keeps the pay button, card-on-arrival note and full INR balance', async () => {
    mockVoucher({ payment_status: 'partial', amount_paid: 50, balance_due: 100.15 })
    render(React.createElement(ItineraryVoucherPage))

    const pay = await screen.findByText('Pay Remaining Balance ($100)')
    const a = pay.closest('a')!
    expect(a.getAttribute('href')).toBe(PAY_LINK)
    expect(a.getAttribute('data-pdf-link')).toBe(PAY_LINK)

    const text = document.body.textContent || ''
    expect(text).toContain('Remaining Balance Due')
    expect(text).toContain('Total Balance Due')
    expect(text).toContain('Payable by Card upon Arrival')
    expect(text).toContain('Approx. equivalent (INR @ ₹95) — for balance')
    expect(text).toContain('₹9,514')
    expect(text).toContain(`Pay online: ${PAY_LINK}`)
    expect(text).toContain('SWIFT')
    expect(text).toContain('PAYMENT-BADGES')

    expect(text).not.toContain('Check Invoice')
    expect(text).not.toContain('PAID IN FULL')
  })
})
