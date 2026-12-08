/**
 * Client-copy itinerary / invoice PDF — @react-pdf/renderer.
 *
 * A clean, printable, light document (not a screenshot of the website):
 * real selectable text, embedded Inter + Playfair Display, native clickable
 * links, a running header/footer with page numbers, and rows/cards that never
 * split across pages. All data and paid/unpaid rules come from model.js.
 *
 * Fonts must be registered first — see fonts.js.
 */

import { Document, Page, View, Text, Image, Link, StyleSheet } from '@react-pdf/renderer'
import { PDF_FONT_BODY, PDF_FONT_HEADING } from './fonts'
import { BANK_ACCOUNTS } from './model'

// ── Brand palette ──
export const C = {
  orange: '#D97706',
  gold:   '#E0A526',
  ink:    '#1C1917',
  muted:  '#6B625A',
  border: '#E7E0D6',
  cream:  '#FBF8F3',
  green:  '#059669',
  greenTint: '#ECF7F2',
  maroon: '#9A3412',
  maroonTint: '#FBF1EC',
  white:  '#FFFFFF',
}

const s = StyleSheet.create({
  page: {
    fontFamily: PDF_FONT_BODY, fontSize: 10, color: C.ink, backgroundColor: C.white,
    paddingTop: 46, paddingBottom: 66, paddingHorizontal: 40, lineHeight: 1.35,
  },

  // Running header (pages 2+) and footer (every page)
  runningHeader: {
    position: 'absolute', top: 20, left: 40, right: 40,
    fontSize: 8, color: C.muted, textAlign: 'right',
  },
  footer: {
    position: 'absolute', bottom: 18, left: 40, right: 40, height: 30,
    borderTopWidth: 0.75, borderTopColor: C.gold, paddingTop: 6,
  },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between' },
  pageNum: { position: 'absolute', top: 841.89 - 22 - 9, left: 40, right: 40, textAlign: 'right', fontSize: 7.5, color: C.muted, fontWeight: 600 },
  footerText: { fontSize: 7.5, color: C.muted },
  footerStrong: { fontSize: 7.5, color: C.ink, fontWeight: 600 },

  // First-page header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  brand: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 50, height: 50, borderRadius: 25, marginRight: 12, borderWidth: 1, borderColor: C.border },
  brandName: { fontFamily: PDF_FONT_HEADING, fontWeight: 700, fontSize: 18, color: C.ink, lineHeight: 1.15 },
  brandSub: { fontSize: 8.5, color: C.muted, marginTop: 2, letterSpacing: 0.4 },
  docTitle: { fontSize: 10, color: C.orange, fontWeight: 600, marginTop: 4 },
  refBlock: { alignItems: 'flex-end' },
  refLabel: { fontSize: 7.5, color: C.muted, letterSpacing: 1, fontWeight: 600 },
  refValue: { fontSize: 14, fontWeight: 700, color: C.ink, marginTop: 2, letterSpacing: 0.5 },
  refIssued: { fontSize: 9, color: C.muted, marginTop: 2 },
  pillRow: { flexDirection: 'row', marginTop: 6 },
  pill: {
    fontSize: 8, fontWeight: 700, letterSpacing: 0.6, paddingHorizontal: 8, paddingTop: 4, paddingBottom: 3,
    borderRadius: 9, borderWidth: 1, lineHeight: 1,
  },
  divider: { height: 1.5, backgroundColor: C.gold, marginTop: 14, marginBottom: 4 },

  // Sections
  section: { marginTop: 16 },
  h2: { fontFamily: PDF_FONT_HEADING, fontWeight: 600, fontSize: 14, color: C.ink, lineHeight: 1.25 },
  h2Rule: { width: 28, height: 2, backgroundColor: C.gold, marginTop: 5, marginBottom: 8 },
  smallNote: { fontSize: 8.5, color: C.muted, marginTop: 4 },

  // Cards
  grid2: { flexDirection: 'row' },
  col: { flex: 1 },
  colGap: { width: 12 },
  card: { borderWidth: 0.75, borderColor: C.border, borderRadius: 4 },
  cardHead: {
    backgroundColor: C.cream, borderBottomWidth: 0.75, borderBottomColor: C.border,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  cardLabel: { fontSize: 8, fontWeight: 700, color: C.orange, letterSpacing: 1, textTransform: 'uppercase' },
  kv: { flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 3.5 },
  kvLabel: { width: 92, fontSize: 9, color: C.muted },
  kvValue: { flex: 1, fontSize: 10, fontWeight: 500 },

  // Tables
  table: { borderWidth: 0.75, borderColor: C.border, borderRadius: 4 },
  th: { flexDirection: 'row', backgroundColor: C.cream, borderBottomWidth: 0.75, borderBottomColor: C.border },
  thCell: { fontSize: 8, fontWeight: 700, color: C.muted, letterSpacing: 0.6, textTransform: 'uppercase', paddingHorizontal: 7, paddingVertical: 5 },
  tr: { flexDirection: 'row', borderBottomWidth: 0.75, borderBottomColor: C.border },
  trLast: { flexDirection: 'row' },
  td: { fontSize: 10, paddingHorizontal: 7, paddingVertical: 5 },
  tdNote: { fontSize: 8.5, color: C.muted, marginTop: 1 },
  right: { textAlign: 'right' },
  bold: { fontWeight: 700 },
  semi: { fontWeight: 600 },

  // Pricing footer rows
  rowCream: { flexDirection: 'row', backgroundColor: C.cream, borderBottomWidth: 0.75, borderBottomColor: C.border },
  grandRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1.5, borderTopColor: C.orange, paddingVertical: 8 },
  grandLabel: { flex: 1, fontSize: 11, fontWeight: 700, paddingHorizontal: 7, lineHeight: 1 },
  grandValue: { fontSize: 16, fontWeight: 700, color: C.orange, paddingHorizontal: 7, textAlign: 'right', lineHeight: 1 },
  badge: { fontSize: 7.5, fontWeight: 700, color: C.white, backgroundColor: C.green, borderRadius: 7, paddingHorizontal: 6, paddingTop: 3.5, paddingBottom: 2.5, letterSpacing: 0.6, lineHeight: 1 },

  // Payment
  paidBox: { borderWidth: 1, borderColor: C.green, backgroundColor: C.greenTint, borderRadius: 5, padding: 12 },
  payBox: { borderWidth: 0.75, borderColor: C.gold, backgroundColor: C.cream, borderRadius: 5, padding: 12 },
  alertBox: { borderWidth: 1, borderColor: C.maroon, backgroundColor: C.maroonTint, borderRadius: 5, padding: 12 },
  boxRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  boxMain: { flex: 1, marginRight: 14 },
  boxTitle: { fontFamily: PDF_FONT_HEADING, fontWeight: 600, fontSize: 13 },
  boxText: { fontSize: 10, color: C.ink, marginTop: 3 },
  button: { backgroundColor: C.orange, borderRadius: 5, paddingHorizontal: 16, paddingVertical: 8, textDecoration: 'none', flexShrink: 0 },
  buttonText: { color: C.white, fontSize: 10, fontWeight: 700, textDecoration: 'none' },
  urlText: { fontSize: 8, color: C.muted, marginTop: 8 },
  urlLink: { color: C.orange, textDecoration: 'none' },

  bullet: { flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 3 },
  bulletMark: { width: 12, fontWeight: 700 },
  bulletText: { flex: 1, fontSize: 9.5 },

  closing: { fontFamily: PDF_FONT_HEADING, fontWeight: 600, fontSize: 13, color: C.orange, marginTop: 18, textAlign: 'center' },
  closingSub: { fontSize: 9, color: C.muted, textAlign: 'center', marginTop: 3 },
})

// ── Building blocks ──

function Section({ title, children, keepTogether = false }) {
  return (
    <View style={s.section} wrap={!keepTogether}>
      {/* minPresenceAhead keeps a heading from being stranded at a page bottom */}
      <View minPresenceAhead={70}>
        <Text style={s.h2}>{title}</Text>
        <View style={s.h2Rule} />
      </View>
      {children}
    </View>
  )
}

function Card({ label, children, style }) {
  return (
    <View style={[s.card, style]} wrap={false}>
      <View style={s.cardHead}><Text style={s.cardLabel}>{label}</Text></View>
      <View style={{ paddingVertical: 4 }}>{children}</View>
    </View>
  )
}

function KV({ rows }) {
  return rows.map(([label, val]) => (
    <View key={label} style={s.kv}>
      <Text style={s.kvLabel}>{label}</Text>
      <Text style={s.kvValue}>{val}</Text>
    </View>
  ))
}

/** cols: [{ label, flex?, width?, align? }]; rows: arrays of cell nodes/strings */
function Table({ cols, rows }) {
  const cellStyle = (c) => [s.td, c.width ? { width: c.width } : { flex: c.flex || 1 }, c.align === 'right' ? s.right : null]
  return (
    <View style={s.table}>
      <View style={s.th} wrap={false} fixed>
        {cols.map((c, i) => (
          <Text key={i} style={[s.thCell, c.width ? { width: c.width } : { flex: c.flex || 1 }, c.align === 'right' ? s.right : null]}>{c.label}</Text>
        ))}
      </View>
      {rows.map((r, ri) => (
        <View key={ri} style={ri === rows.length - 1 ? s.trLast : s.tr} wrap={false}>
          {r.map((cell, ci) => (
            typeof cell === 'string' || typeof cell === 'number'
              ? <Text key={ci} style={cellStyle(cols[ci])}>{cell}</Text>
              : <View key={ci} style={cellStyle(cols[ci])}>{cell}</View>
          ))}
        </View>
      ))}
    </View>
  )
}

function Bullets({ items, mark, color }) {
  return items.map((t, i) => (
    <View key={i} style={s.bullet} wrap={false}>
      <Text style={[s.bulletMark, { color }]}>{mark}</Text>
      <Text style={s.bulletText}>{t}</Text>
    </View>
  ))
}

// ── Pricing ──

function PricingSection({ p }) {
  const priceRow = (label, value, { note, style, valueStyle, key } = {}) => (
    <View key={key} style={style || s.tr} wrap={false}>
      <View style={[s.td, { flex: 1 }]}>
        <Text>{label}</Text>
        {note ? <Text style={s.tdNote}>{note}</Text> : null}
      </View>
      <Text style={[s.td, s.right, { width: 120 }, s.semi, valueStyle]}>{value}</Text>
    </View>
  )

  return (
    <Section title="Package Cost & Pricing Summary" keepTogether>
      <View style={s.table} wrap={false}>
        <View style={s.th} wrap={false}>
          <Text style={[s.thCell, { flex: 1 }]}>Item</Text>
          <Text style={[s.thCell, s.right, { width: 120 }]}>Amount ({p.currencyLabel})</Text>
        </View>
        {p.lines.map((l, i) => priceRow(l.label, l.amount, {
          key: i, note: l.note, valueStyle: l.exempt ? { color: C.green } : null,
        }))}
        {priceRow('Package Cost', p.packageCost, { style: s.rowCream, valueStyle: s.bold })}
        {p.gst && priceRow('GST (5%)', p.gst, { note: 'Applicable on designated taxable items only' })}

        <View style={s.grandRow} wrap={false}>
          <Text style={s.grandLabel}>Grand Total ({p.currencyLabel})</Text>
          <Text style={s.grandValue}>{p.grandTotal}</Text>
        </View>

        {p.paymentTracked && p.amountPaid && (
          <View style={[s.tr, { borderTopWidth: 0.75, borderTopColor: C.border, alignItems: 'center' }]} wrap={false}>
            <Text style={[s.td, { flex: 1, color: C.green }]}>{p.amountPaidLabel}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: 7 }}>
              <Text style={[s.td, s.semi, { color: C.green, paddingRight: 6 }]}>− {p.amountPaid}</Text>
              <Text style={s.badge}>PAID</Text>
            </View>
          </View>
        )}

        {p.paymentTracked && (p.hasBalance ? (
          <View style={[s.tr, { backgroundColor: C.maroonTint }]} wrap={false}>
            <View style={[s.td, { flex: 1 }]}>
              <Text style={[s.bold, { color: C.maroon }]}>TOTAL BALANCE DUE</Text>
              <Text style={s.tdNote}>({p.methodLabel})</Text>
            </View>
            <Text style={[s.td, s.right, { width: 120, fontSize: 12, fontWeight: 700, color: C.maroon }]}>{p.balanceDue}</Text>
          </View>
        ) : (
          <View style={[s.tr, { backgroundColor: C.greenTint }]} wrap={false}>
            <Text style={[s.td, { flex: 1, textAlign: 'center', fontWeight: 700, color: C.green }]}>✓ Fully Paid — Thank You!</Text>
          </View>
        ))}

        {p.inr && (
          <View style={s.trLast} wrap={false}>
            <Text style={[s.td, { flex: 1, fontSize: 9, color: C.muted }]}>{p.inr.label}</Text>
            <Text style={[s.td, s.right, { width: 120 }, s.semi]}>{p.inr.value}</Text>
          </View>
        )}
      </View>

      <View style={[s.grid2, { marginTop: 10 }]} wrap={false}>
        <View style={s.col}>
          {p.paymentTracked ? (
            <Card label="Payment Status">
              <KV rows={[
                ['Total Tour Cost', p.grandTotal],
                ...(p.amountPaid ? [[p.fullyPaid ? 'Amount Paid' : 'Amount Paid (Deposit)', p.amountPaid]] : []),
              ]} />
              {p.hasBalance ? (
                <View style={s.kv}>
                  <Text style={[s.kvLabel, { color: C.maroon, fontWeight: 600 }]}>Balance Due</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 10, color: C.maroon, fontWeight: 700 }}>{p.balanceDue}</Text>
                    <Text style={s.tdNote}>{p.methodLabel}</Text>
                  </View>
                </View>
              ) : (
                <View style={s.kv}>
                  <Text style={s.kvLabel}>Payment</Text>
                  <Text style={[s.kvValue, { color: C.green, fontWeight: 700 }]}>Fully Paid ✓</Text>
                </View>
              )}
            </Card>
          ) : (
            <Card label="Payment Schedule">
              <Bullets items={p.schedule} mark="›" color={C.orange} />
            </Card>
          )}
        </View>
        <View style={s.colGap} />
        <View style={s.col}>
          <Card label="Pricing Notes">
            <Bullets items={p.notes} mark="›" color={C.gold} />
          </Card>
        </View>
      </View>
    </Section>
  )
}

function PaymentSection({ pay, paid }) {
  if (pay.mode === 'paid') {
    return (
      <Section title="Payment" keepTogether>
        <View style={s.paidBox} wrap={false}>
          <View style={s.boxRow}>
            <View style={s.boxMain}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[s.boxTitle, { color: C.green, marginRight: 8 }]}>Payment Complete</Text>
                <Text style={s.badge}>PAID IN FULL</Text>
              </View>
              <Text style={s.boxText}>
                {pay.receiptUrl
                  ? 'Thank you! This booking has been paid in full. You can view or download your invoice below.'
                  : 'Paid in full — receipt available on request.'}
              </Text>
            </View>
            {pay.receiptUrl && (
              <Link src={pay.receiptUrl} style={s.button}>
                <Text style={s.buttonText}>Check Invoice</Text>
              </Link>
            )}
          </View>
          {pay.receiptUrl && (
            <Text style={s.urlText}>
              View invoice: <Link src={pay.receiptUrl} style={s.urlLink}>{pay.receiptUrl}</Link>
            </Text>
          )}
        </View>
      </Section>
    )
  }

  return (
    <Section title="Payment Options">
      {pay.mode === 'cash' ? (
        <View style={s.alertBox} wrap={false}>
          <Text style={{ color: C.maroon, fontWeight: 600 }}>{pay.cashNote}</Text>
        </View>
      ) : (
        <>
          {pay.payLink && (
            <View style={s.payBox} wrap={false}>
              <View style={s.boxRow}>
                <View style={s.boxMain}>
                  <Text style={[s.boxTitle, { color: C.ink }]}>{pay.payTitle}</Text>
                  <Text style={[s.boxText, { color: C.muted }]}>
                    Credit card payments are processed securely via Bhutan Payments / BNB. International processing fees may apply.
                  </Text>
                </View>
                <Link src={pay.payLink} style={s.button}>
                  <Text style={s.buttonText}>{pay.payButton}</Text>
                </Link>
              </View>
              <Text style={s.urlText}>
                Pay online: <Link src={pay.payLink} style={s.urlLink}>{pay.payLink}</Link>
              </Text>
            </View>
          )}

          <Text style={[s.cardLabel, { color: C.muted, marginTop: 12, marginBottom: 6 }]} minPresenceAhead={120}>
            {pay.payLink ? 'Or pay by international wire transfer (SWIFT)' : 'International wire transfer (SWIFT)'}
          </Text>
          <View style={s.grid2} wrap={false}>
            {BANK_ACCOUNTS.map((acc, i) => (
              <View key={acc.title} style={{ flexDirection: 'row', flex: 1 }}>
                {i > 0 && <View style={s.colGap} />}
                <Card label={acc.title} style={{ flex: 1 }}>
                  <KV rows={acc.rows} />
                  {acc.intermediary && (
                    <View style={{ marginTop: 3, paddingTop: 3, borderTopWidth: 0.75, borderTopColor: C.border }}>
                      <Text style={[s.tdNote, { paddingHorizontal: 10 }]}>Intermediary bank (for USD SWIFT wires)</Text>
                      <KV rows={acc.intermediary} />
                    </View>
                  )}
                </Card>
              </View>
            ))}
          </View>
          <View style={[s.payBox, { marginTop: 10, padding: 10 }]} wrap={false}>
            <Text style={{ fontSize: 9 }}>
              <Text style={s.bold}>Important: </Text>
              When initiating your wire transfer, SWIFT Field 71A must be set to “OUR” (sender pays all transfer fees),
              not SHA or BEN, so the full quoted amount reaches Arise Bhutan without deduction.
            </Text>
          </View>
        </>
      )}
    </Section>
  )
}

// ── Document ──

export function ClientInvoiceDocument({ model: m, logoSrc }) {
  const paid = m.pricing?.fullyPaid
  return (
    <Document
      title={`Arise Bhutan — ${m.ref} — Client Copy`}
      author="Arise Bhutan Tours & Travels"
      subject={m.title}
      creator="arisebhutan.com"
      producer="arisebhutan.com"
    >
      <Page size="A4" style={s.page}>
        {/* Running header — pages 2+ */}
        <Text
          fixed
          style={s.runningHeader}
          render={({ pageNumber }) => (pageNumber > 1 ? `Arise Bhutan Tours & Travels  ·  ${m.ref}  ·  Client Copy` : '')}
        />


        {/* Header */}
        <View style={s.header}>
          <View style={s.brand}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt prop */}
            {logoSrc ? <Image src={logoSrc} style={s.logo} /> : null}
            <View>
              <Text style={s.brandName}>Arise Bhutan Tours &amp; Travels</Text>
              <Text style={s.brandSub}>DOT Certified Tour Operator  ·  Paro, Bhutan</Text>
              <Text style={s.docTitle}>{m.title}</Text>
            </View>
          </View>
          <View style={s.refBlock}>
            <Text style={s.refLabel}>BOOKING REFERENCE</Text>
            <Text style={s.refValue}>{m.ref}</Text>
            <Text style={s.refIssued}>Issued {m.issued}</Text>
            <View style={s.pillRow}>
              <Text style={[s.pill, { color: C.orange, borderColor: C.orange }]}>{m.statusLabel.toUpperCase()}</Text>
              {paid && <Text style={[s.pill, { marginLeft: 5, color: C.white, backgroundColor: C.green, borderColor: C.green }]}>PAID IN FULL</Text>}
            </View>
          </View>
        </View>
        <View style={s.divider} />

        {m.isPending && (
          <View style={[s.payBox, { marginTop: 10 }]} wrap={false}>
            <Text style={s.semi}>Bespoke package pricing under concierge review</Text>
            <Text style={[s.boxText, { color: C.muted }]}>
              Your travel concierge is preparing a personalised pricing proposal. A complete cost breakdown will be shared within 24 hours.
            </Text>
          </View>
        )}

        {/* Client + tour */}
        <View style={[s.grid2, { marginTop: 12 }]} wrap={false}>
          <View style={s.col}><Card label="Client Information"><KV rows={m.clientRows} /></Card></View>
          <View style={s.colGap} />
          <View style={s.col}><Card label="Tour Summary"><KV rows={m.tourRows} /></Card></View>
        </View>

        {m.guests.length > 0 && (
          <Section title="Guest & Passenger Details" keepTogether={m.guests.length <= 10}>
            <Table
              cols={[{ label: '#', width: 26 }, { label: 'Guest Name', flex: 2 }, { label: 'Nationality', flex: 1.3 }, { label: 'Category', flex: 1.2 }, { label: 'Passport No.', flex: 1.3 }, { label: 'Expiry', flex: 1.4 }]}
              rows={m.guests.map(g => [String(g.n), g.name, g.nationality, g.category, g.passport, g.expiry])}
            />
          </Section>
        )}

        {m.flights.length > 0 && (
          <Section title="Flight Details" keepTogether>
            <Table
              cols={[{ label: 'Sector', flex: 1.6 }, { label: 'Date', flex: 1.4 }, { label: 'Flight', flex: 0.9 }, { label: 'Departs', flex: 0.8 }, { label: 'Arrives', flex: 0.8 }, { label: 'Airline', flex: 1.3 }]}
              rows={m.flights.map(f => [f.sector, f.date, f.flightNo, f.departs, f.arrives, f.airline])}
            />
            <Text style={s.smallNote}>Please confirm flight schedules directly with the airline.</Text>
          </Section>
        )}

        {m.days.length > 0 && (
          <Section title="Day-by-Day Itinerary">
            <Table
              cols={[{ label: 'Day', width: 34 }, { label: 'Date', width: 84 }, { label: 'Programme & Activities', flex: 1 }, { label: 'Accommodation', width: 104 }, { label: 'Meals', width: 52 }]}
              rows={m.days.map(d => [
                d.day,
                d.date,
                <View key="p">
                  <Text style={s.semi}>{d.title || 'Programme TBC'}</Text>
                  {d.location ? <Text style={s.tdNote}>{d.location}</Text> : null}
                  {d.description ? <Text style={[s.tdNote, { color: C.ink }]}>{d.description}</Text> : null}
                  {d.activities.map((a, i) => <Text key={i} style={s.tdNote}>›  {a}</Text>)}
                </View>,
                d.accommodation,
                d.meals,
              ])}
            />
            <Text style={s.smallNote}>B = Breakfast  ·  L = Lunch  ·  D = Dinner</Text>
          </Section>
        )}

        {m.interests.length > 0 && (
          <Section title="Requested Travel Experiences" keepTogether={m.interests.length <= 10}>
            <Table
              cols={[{ label: 'Experience', flex: 2 }, { label: 'Category', flex: 1 }, { label: 'Price Indication', flex: 1.2, align: 'right' }]}
              rows={m.interests.map(t => [t.name, t.category, t.price])}
            />
          </Section>
        )}

        {m.accommodations.length > 0 && (
          <Section title="Accommodation Schedule" keepTogether={m.accommodations.length <= 8}>
            <Table
              cols={[{ label: 'Hotel', flex: 1.6 }, { label: 'Location', flex: 1 }, { label: 'Category', flex: 0.9 }, { label: 'Check-in', flex: 1.2 }, { label: 'Check-out', flex: 1.2 }, { label: 'Room', flex: 1 }]}
              rows={m.accommodations.map(a => [a.hotel, a.city, a.tier, a.checkIn, a.checkOut, a.room])}
            />
          </Section>
        )}

        {m.pricing && <PricingSection p={m.pricing} />}
        {m.payment && <PaymentSection pay={m.payment} />}

        <Section title="Package Inclusions & Exclusions" keepTogether>
          <View style={s.grid2}>
            <View style={s.col}><Card label="Included in Package"><Bullets items={m.inclusions} mark="✓" color={C.green} /></Card></View>
            <View style={s.colGap} />
            <View style={s.col}><Card label="Not Included"><Bullets items={m.exclusions} mark="×" color={C.maroon} /></Card></View>
          </View>
        </Section>

        <Section title="Cancellation & Refund Policy" keepTogether>
          <Table
            cols={[{ label: 'Cancellation Period', flex: 1.3 }, { label: 'Refund Terms', flex: 1 }]}
            rows={m.cancellation.map(r => [r.period, r.terms])}
          />
          <Text style={s.smallNote}>
            Flight reschedules requested less than 72 hours before departure incur a USD $50 fee per change. Force majeure events are handled case by case. Travel insurance is strongly recommended.
          </Text>
        </Section>

        <View wrap={false}>
          <Text style={s.closing}>To Arise is to Awaken.</Text>
          <Text style={s.closingSub}>This document is computer-generated and valid without a signature.  ·  Issued {m.issued}</Text>
        </View>

        {/* Footer — every page */}
        <Text fixed style={s.pageNum} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        <View fixed style={s.footer}>
          <View style={s.footerRow}>
            <Text style={s.footerStrong}>Arise Bhutan Tours &amp; Travels</Text>
            <Text style={s.footerText}>+975 77 319 405  ·  +61 435 341 033  ·  arisebhutan@gmail.com  ·  www.arisebhutan.com</Text>
          </View>
          <View style={[s.footerRow, { marginTop: 2 }]}>
            <Text style={s.footerText}>DOT License No. 50001567  ·  Nyamaizampa, Paro 12001, Bhutan  ·  Ref {m.ref}</Text>
          </View>
        </View>
      </Page>
    </Document>
  )
}
