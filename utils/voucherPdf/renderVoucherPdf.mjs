/**
 * Prints the live itinerary voucher page to PDF with headless Chromium.
 *
 * The PDF is produced from the SAME page clients see at /itinerary/[ref]
 * (in ?print=1 mode), not a separate template — so any change to the
 * voucher shows up in the PDF automatically. Output has real, sharp vector
 * text, the site's own web fonts, and native clickable links.
 *
 * Used by app/api/voucher-pdf/[reference]/route.ts (and the local preview
 * script). `browser` is a puppeteer-core Browser.
 */

// Dark voucher card colour (Tailwind stone-900) — fills the top/bottom page
// margins so continuation pages have breathing room without white bands.
const DARK_BG = '#1c1917'
const LIGHT_BG = '#ffffff'
const VOUCHER_WIDTH = 900          // #voucher-doc max-width on desktop
const A4_WIDTH_PX = 793.7          // 210mm at 96dpi

function band(bg, inner = '') {
  // Header/footer templates render in their own tiny document: no page CSS,
  // default font-size ~0 — everything must be inline.
  return `<div style="-webkit-print-color-adjust:exact;print-color-adjust:exact;width:100%;height:100%;margin:0 -1px;padding:0 12mm;background:${bg};display:flex;align-items:center;justify-content:space-between;font-family:Arial,Helvetica,sans-serif;font-size:8px;color:#d6d3d1;box-sizing:border-box;">${inner}</div>`
}

/**
 * @param {import('puppeteer-core').Browser} browser
 * @param {object} opts
 * @param {string} opts.url        absolute voucher URL, including ?print=1
 * @param {string|null} [opts.token]  requesting user's Supabase access token
 * @param {'dark'|'light'} [opts.theme]
 * @param {string} [opts.reference] booking reference, for the footer
 * @param {(page: import('puppeteer-core').Page) => Promise<void>} [opts.beforeNavigate]
 * @returns {Promise<Uint8Array>}
 */
export async function renderVoucherPdf(browser, { url, token = null, theme = 'dark', reference = '', beforeNavigate }) {
  const page = await browser.newPage()
  try {
    // Lay the page out at the desktop voucher width (900px — its max-width)
    // so the PDF wraps exactly like the on-screen voucher, then scale that
    // onto A4 (794 CSS px wide). Text stays vector, so scaling costs nothing.
    await page.setViewport({ width: VOUCHER_WIDTH, height: 1200, deviceScaleFactor: 2 })

    // Runs before any page script: pick the theme for next-themes and hand
    // over the auth token (kept out of the URL so it never lands in logs).
    await page.evaluateOnNewDocument((t, tok) => {
      try { localStorage.setItem('theme', t) } catch {}
      if (tok) window.__VOUCHER_PRINT_TOKEN__ = tok
    }, theme, token)

    if (beforeNavigate) await beforeNavigate(page)

    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30_000 })
    // The page sets this once data, web fonts and images are all loaded.
    await page.waitForSelector('html[data-voucher-ready]', { timeout: 25_000 })
    const state = await page.$eval('html', el => el.getAttribute('data-voucher-ready'))
    if (state !== '1') throw new Error('Voucher not found or not accessible')
    await page.evaluate(() => document.fonts.ready)

    const bg = theme === 'dark' ? DARK_BG : LIGHT_BG
    const ref = String(reference).replace(/[^A-Za-z0-9-]/g, '')
    return await page.pdf({
      format: 'A4',
      printBackground: true,
      scale: A4_WIDTH_PX / VOUCHER_WIDTH,
      displayHeaderFooter: true,
      headerTemplate: band(bg),
      footerTemplate: band(bg,
        `<span>Arise Bhutan Tours &amp; Travels${ref ? ` · ${ref}` : ''}</span>` +
        '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>'),
      margin: { top: '8mm', bottom: '10mm', left: '0', right: '0' },
    })
  } finally {
    await page.close().catch(() => {})
  }
}
