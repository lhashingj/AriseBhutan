/**
 * PDF generation utility — browser-only (html2canvas + jsPDF loaded dynamically).
 * Call generateVoucherPDF() only from client components / event handlers.
 *
 * This is the FALLBACK for the itinerary voucher: the primary path is
 * /api/voucher-pdf, which prints the same page with headless Chromium
 * (vector text, native links). This captures the on-screen voucher as an
 * image — keeping its current theme and colours — and lays clickable link
 * areas over every link.
 */

/**
 * Captures the DOM element identified by `elementId` and saves it as a
 * multi-page A4 PDF. Handles long documents by slicing the canvas across pages.
 *
 * @param {string} elementId   id attribute of the element to capture
 * @param {string} filename    output filename (default: Arise-Bhutan-Voucher.pdf)
 */
export async function generateVoucherPDF(
  elementId,
  filename = 'Arise-Bhutan-Voucher.pdf'
) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ])

  const el = document.getElementById(elementId)
  if (!el) throw new Error(`Element #${elementId} not found`)

  // Wait for all images in the element to fully load before capturing
  await Promise.all(
    Array.from(el.querySelectorAll('img')).map(img =>
      img.complete
        ? Promise.resolve()
        : new Promise(resolve => {
            img.onload = resolve
            img.onerror = resolve
          })
    )
  )

  try { await document.fonts?.ready } catch {}

  // Keep the voucher's own background (dark or light theme) on every page.
  const bg = getComputedStyle(el).backgroundColor
  const bgColor = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' ? bg : '#ffffff'

  // html2canvas flattens the page into one image, so <a> links are lost.
  // Every <a href> (and any element marked data-pdf-link="…") gets a real
  // clickable link annotation laid over its position in the PDF. Positions
  // are measured on the *clone* (after it's resized to the 900px desktop
  // layout), since that's the layout html2canvas actually renders.
  // Stored as fractions of the captured element so canvas scale is irrelevant.
  let linkBoxes = []

  const canvas = await html2canvas(el, {
    scale: 2.5,
    useCORS: true,
    allowTaint: true,
    backgroundColor: bgColor,
    logging: false,
    onclone: (_doc, clone) => {
      clone.style.width = '900px'
      clone.style.maxWidth = 'none'
      clone.style.boxShadow = 'none'
      const root = clone.getBoundingClientRect()
      if (!root.width || !root.height) return
      linkBoxes = Array.from(clone.querySelectorAll('[data-pdf-link], a[href]'))
        .map((node) => {
          const url = node.getAttribute('data-pdf-link') || node.href
          const r = node.getBoundingClientRect()
          return {
            url,
            x: (r.left - root.left) / root.width,
            y: (r.top  - root.top)  / root.height,
            w: r.width  / root.width,
            h: r.height / root.height,
          }
        })
        .filter((b) => /^(https?:\/\/|mailto:|tel:)/i.test(b.url || '') && b.w > 0 && b.h > 0)
    },
  })

  const imgData = canvas.toDataURL('image/jpeg', 0.93)
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const pageW = pdf.internal.pageSize.getWidth()   // 210 mm
  const pageH = pdf.internal.pageSize.getHeight()  // 297 mm
  const imgW = pageW
  const imgH = (canvas.height / canvas.width) * imgW

  // Paint the page background first so the space below the voucher on the
  // last page matches the voucher (dark theme stays dark).
  const paintBg = () => {
    const rgb = /^rgba?\(/i.test(bgColor) ? bgColor.match(/[\d.]+/g).slice(0, 3).map(Number) : [255, 255, 255]
    pdf.setFillColor(rgb[0], rgb[1], rgb[2])
    pdf.rect(0, 0, pageW, pageH, 'F')
  }

  // First page
  paintBg()
  pdf.addImage(imgData, 'JPEG', 0, 0, imgW, imgH)

  // Additional pages if the voucher is taller than one A4 sheet
  let remaining = imgH - pageH
  let yShift = -pageH
  while (remaining > 1) {
    pdf.addPage()
    paintBg()
    pdf.addImage(imgData, 'JPEG', 0, yShift, imgW, imgH)
    yShift -= pageH
    remaining -= pageH
  }

  // Clickable link areas — page N shows the image shifted up by N*pageH, so a
  // box at absolute y lands on page floor(y / pageH). A box straddling a page
  // break is split so both visible halves stay clickable.
  const pageCount = pdf.getNumberOfPages()
  for (const b of linkBoxes) {
    const x = b.x * imgW
    const w = b.w * imgW
    const top = b.y * imgH
    const bottom = top + b.h * imgH
    for (let p = Math.floor(top / pageH); p < pageCount && p * pageH < bottom; p++) {
      const segTop    = Math.max(top, p * pageH)
      const segBottom = Math.min(bottom, (p + 1) * pageH)
      if (segBottom - segTop < 0.5) continue
      pdf.setPage(p + 1)
      pdf.link(x, segTop - p * pageH, w, segBottom - segTop, { url: b.url })
    }
  }

  pdf.save(filename)
}

/**
 * Pure pricing calculator — no browser APIs, safe to call anywhere.
 *
 * @param {object} pricing
 * @param {number} pricing.pricePerPerson
 * @param {number} pricing.pax
 * @param {number} pricing.sdfPerPersonPerNight
 * @param {number} pricing.nights
 * @param {number} [pricing.serviceFeePerPax=150]
 * @param {number} [pricing.gstRate=0.05]
 * @param {number} [pricing.inrRate=83.5]
 * @returns {{ packageTotal, sdfTotal, serviceTotal, subtotal, gst, totalUSD, totalINR }}
 */
export function computePricing(pricing) {
  const {
    pricePerPerson,
    pax,
    sdfPerPersonPerNight,
    nights,
    serviceFeePerPax = 150,
    gstRate = 0.05,
    inrRate = 83.5,
  } = pricing

  const packageTotal  = pricePerPerson * pax
  const sdfTotal      = sdfPerPersonPerNight * nights * pax
  const serviceTotal  = serviceFeePerPax * pax
  const subtotal      = packageTotal + sdfTotal + serviceTotal
  const gst           = parseFloat((subtotal * gstRate).toFixed(2))
  const totalUSD      = parseFloat((subtotal + gst).toFixed(2))
  const totalINR      = Math.round(totalUSD * inrRate)

  return { packageTotal, sdfTotal, serviceTotal, subtotal, gst, totalUSD, totalINR }
}
