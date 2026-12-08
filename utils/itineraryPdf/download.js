/**
 * Browser-only: builds the client-copy PDF for an itinerary and saves it.
 * Loaded lazily from the voucher page so @react-pdf/renderer only ships
 * when someone actually downloads.
 */

import { createElement } from 'react'
import { pdf, Font } from '@react-pdf/renderer'
import { registerPdfFonts } from './fonts'
import { buildClientInvoiceModel } from './model'
import { ClientInvoiceDocument } from './ClientInvoiceDocument'

export async function downloadItineraryClientPdf(itinerary, filename) {
  const origin = window.location.origin
  registerPdfFonts(Font, `${origin}/fonts/`)
  const model = buildClientInvoiceModel(itinerary)
  const blob = await pdf(createElement(ClientInvoiceDocument, { model, logoSrc: `${origin}/images/logo.jpeg` })).toBlob()

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
