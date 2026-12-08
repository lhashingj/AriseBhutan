import { describe, it, expect } from 'vitest'
import {
  computeDepositSplit, defaultBalanceDueDate, resolvePaymentLinks, buildPaymentSchedule,
  fmtScheduleDate, PLAN_DEPOSIT,
} from '@/utils/paymentPlan'

const DEP = 'https://www.bhutanpayments.com/pay/11111111-1111-4111-8111-111111111111'
const BAL = 'https://www.bhutanpayments.com/pay/22222222-2222-4222-8222-222222222222'

describe('computeDepositSplit', () => {
  it('defaults to 50%, rounded to 2 decimals', () => {
    expect(computeDepositSplit(1233.15, '')).toEqual({ pct: 50, deposit: 616.58, balance: 616.57, isManual: false })
  })
  it('uses a custom % and a hand-typed amount', () => {
    expect(computeDepositSplit(1000, 30).deposit).toBe(300)
    expect(computeDepositSplit(1000, 50, '400')).toMatchObject({ deposit: 400, balance: 600, isManual: true })
    expect(computeDepositSplit(1000, 50, 5000).deposit).toBe(1000) // never more than the total
  })
})

describe('defaultBalanceDueDate', () => {
  it('is 30 days before the tour start date', () => {
    expect(defaultBalanceDueDate('2027-03-11')).toBe('2027-02-09')
    expect(defaultBalanceDueDate('')).toBe('')
    expect(fmtScheduleDate('2027-02-09')).toBe('9 Feb 2027')
  })
})

describe('resolvePaymentLinks', () => {
  it('uses the two new fields (bare IDs become full links)', () => {
    expect(resolvePaymentLinks({ deposit_payment_url: '11111111-1111-4111-8111-111111111111', balance_payment_url: BAL }))
      .toEqual({ depositUrl: DEP, balanceUrl: BAL, receiptUrl: BAL })
  })
  it('moves the legacy single link: deposit when not fully paid, balance when fully paid', () => {
    expect(resolvePaymentLinks({ payment_status: 'partial', balance_due: 500, bhutan_payments_url: DEP }))
      .toEqual({ depositUrl: DEP, balanceUrl: null, receiptUrl: DEP })
    expect(resolvePaymentLinks({ payment_status: 'fully_paid', balance_due: 0, bhutan_payments_url: BAL }))
      .toEqual({ depositUrl: null, balanceUrl: BAL, receiptUrl: BAL })
  })
})

describe('buildPaymentSchedule', () => {
  const base = { payment_plan: PLAN_DEPOSIT, grand_total: 1233.15, deposit_pct: 50, balance_due_date: '2027-02-09' }
  it('is null for full-payment (and old) bookings', () => {
    expect(buildPaymentSchedule({ grand_total: 100 })).toBeNull()
  })
  it('unpaid: both lines due', () => {
    const s = buildPaymentSchedule({ ...base, payment_status: 'unpaid', amount_paid: 0, balance_due: 1233.15 }, new Date(2026, 11, 8))!
    expect(s.deposit).toMatchObject({ amount: 616.58, pct: 50, status: 'due', due: { type: 'on_confirmation' } })
    expect(s.balance).toMatchObject({ amount: 616.57, pct: 50, status: 'due', dueDate: '2027-02-09' })
  })
  it('deposit paid: deposit PAID, balance DUE, then OVERDUE after the date', () => {
    const p = { ...base, payment_status: 'partial', amount_paid: 616.58, balance_due: 616.57 }
    expect(buildPaymentSchedule(p, new Date(2027, 1, 9))!.balance.status).toBe('due')
    expect(buildPaymentSchedule(p, new Date(2027, 1, 10))!.balance.status).toBe('overdue')
    expect(buildPaymentSchedule(p, new Date(2027, 1, 10))!.deposit.status).toBe('paid')
  })
  it('fully paid: both PAID, never overdue', () => {
    const s = buildPaymentSchedule({ ...base, payment_status: 'fully_paid', amount_paid: 1233.15, balance_due: 0 }, new Date(2028, 0, 1))!
    expect([s.deposit.status, s.balance.status]).toEqual(['paid', 'paid'])
  })
  it('hand-typed deposit shows its real share', () => {
    const s = buildPaymentSchedule({ ...base, grand_total: 1000, deposit_amount: 300, deposit_amount_is_manual: true, payment_status: 'unpaid' })!
    expect([s.deposit.pct, s.balance.pct, s.balance.amount]).toEqual([30, 70, 700])
  })
})
