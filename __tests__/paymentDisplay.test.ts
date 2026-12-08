import { describe, it, expect, vi, beforeEach } from 'vitest'
import { isFullyPaid, computeBalanceDue } from '@/utils/pricingCalculator'
import { toInr, formatInr, inrRateOf } from '@/utils/inr'
import { normalizeBhutanPaymentsUrl, resolveBhutanPaymentsUrl } from '@/utils/bhutanPayments'

const RECEIPT = 'https://www.bhutanpayments.com/pay/bf6f2297-c427-44c1-bb7c-acd191f8c03a'
const PAY_LINK = 'https://www.bhutanpayments.com/pay/0b7a1c52-6f0e-4d0e-9a51-3c2e4b8f9d10'

describe('isFullyPaid', () => {
  it('is true when admin marked Fully Paid, even with a few cents of rounding left', () => {
    // Admin "Fully Paid" sets amount_paid = Math.round(grandTotal)
    const grand = 150.15
    const paid = Math.round(grand)
    expect(computeBalanceDue(grand, paid)).toBeGreaterThan(0)
    expect(isFullyPaid({ payment_status: 'fully_paid', grand_total: grand, amount_paid: paid, balance_due: computeBalanceDue(grand, paid) })).toBe(true)
  })

  it('accepts the human label "Fully Paid"', () => {
    expect(isFullyPaid({ payment_status: 'Fully Paid', balance_due: 5 })).toBe(true)
  })

  it('is true when balance <= 0 regardless of status', () => {
    expect(isFullyPaid({ payment_status: 'partial', balance_due: 0 })).toBe(true)
  })

  it('is false for a partial payment with a real balance', () => {
    expect(isFullyPaid({ payment_status: 'partial', amount_paid: 50, balance_due: 100.15 })).toBe(false)
  })

  it('is false for unpaid and for untracked legacy pricing', () => {
    expect(isFullyPaid({ payment_status: 'unpaid', balance_due: 150 })).toBe(false)
    expect(isFullyPaid({ grand_total: 150 })).toBe(false)
    expect(isFullyPaid({ payment_status: 'partial' })).toBe(false)
    expect(isFullyPaid(null)).toBe(false)
  })
})

describe('INR helpers', () => {
  it('formats the full grand total in INR (no truncation)', () => {
    expect(formatInr(toInr(150.15, 95))).toBe('₹14,264')
  })

  it('formats a partial balance in full', () => {
    expect(formatInr(toInr(100.15, 95))).toBe('₹9,514')
    expect(formatInr(toInr(1234.5, 95))).toBe('₹1,17,278')
  })

  it('falls back to the default rate for missing/invalid rates', () => {
    expect(inrRateOf(undefined)).toBe(83.5)
    expect(inrRateOf('')).toBe(83.5)
    expect(inrRateOf('95')).toBe(95)
  })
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

// ── PDF link annotations ──────────────────────────────────────
const linkCalls: Array<{ page: number; x: number; y: number; w: number; h: number; url: string }> = []

vi.mock('jspdf', () => {
  class jsPDF {
    pages = 1
    current = 1
    internal = { pageSize: { getWidth: () => 210, getHeight: () => 297 } }
    addImage() {}
    setFillColor() {}
    rect() {}
    addPage() { this.pages++; this.current = this.pages }
    getNumberOfPages() { return this.pages }
    setPage(n: number) { this.current = n }
    link(x: number, y: number, w: number, h: number, o: { url: string }) {
      linkCalls.push({ page: this.current, x, y, w, h, url: o.url })
    }
    save() {}
  }
  return { jsPDF }
})

vi.mock('html2canvas', () => ({
  // Captured element is 1000×3000 css px → canvas 2000×6000 (scale 2).
  // At 210mm wide that's 630mm tall → 3 A4 pages (297mm each).
  default: async (_el: HTMLElement, opts: any) => {
    const clone = document.createElement('div')
    const mk = (url: string, top: number, height: number) => {
      const a = document.createElement('a')
      a.setAttribute('data-pdf-link', url)
      a.getBoundingClientRect = () => ({ left: 100, top, width: 200, height, right: 300, bottom: top + height, x: 100, y: top, toJSON() {} }) as DOMRect
      clone.appendChild(a)
    }
    mk('https://www.arisebhutan.com/itinerary/ARB-2026-D39499', 100, 50) // page 1
    mk('https://pay.example.com/abc', 1400, 50)                          // straddles the page 1/2 break (1414px)
    mk('/relative/not-allowed', 200, 50)                                 // filtered out
    clone.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 3000, right: 1000, bottom: 3000, x: 0, y: 0, toJSON() {} }) as DOMRect
    opts.onclone(document, clone)
    return { width: 2000, height: 6000, toDataURL: () => 'data:image/jpeg;base64,' }
  },
}))

describe('generateVoucherPDF link annotations', () => {
  beforeEach(() => {
    linkCalls.length = 0
    document.body.innerHTML = '<div id="voucher-doc"></div>'
  })

  it('places clickable links over buttons, split across page breaks, absolute URLs only', async () => {
    const { generateVoucherPDF } = await import('@/utils/pdfGenerator')
    await generateVoucherPDF('voucher-doc', 'x.pdf')

    const mmPerPx = 210 / 1000
    const invoice = linkCalls.filter(c => c.url.includes('/itinerary/'))
    expect(invoice).toHaveLength(1)
    expect(invoice[0].page).toBe(1)
    expect(invoice[0].x).toBeCloseTo(100 * mmPerPx)
    expect(invoice[0].y).toBeCloseTo(100 * mmPerPx)
    expect(invoice[0].w).toBeCloseTo(200 * mmPerPx)
    expect(invoice[0].h).toBeCloseTo(50 * mmPerPx)

    const pay = linkCalls.filter(c => c.url === 'https://pay.example.com/abc')
    expect(pay.map(c => c.page)).toEqual([1, 2])
    expect(pay[1].y).toBeCloseTo(0)
    expect(pay[0].h + pay[1].h).toBeCloseTo(50 * mmPerPx)

    expect(linkCalls.some(c => c.url.startsWith('/'))).toBe(false)
  })
})
