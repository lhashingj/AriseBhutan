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

const VOUCHER_WIDTH = 900          // #voucher-doc max-width on desktop
const A4_WIDTH_PX = 793.7          // 210mm at 96dpi

/**
 * @param {import('puppeteer-core').Browser} browser
 * @param {object} opts
 * @param {string} opts.url        absolute voucher URL, including ?print=1
 * @param {string|null} [opts.token]  requesting user's Supabase access token
 * @param {'dark'|'light'} [opts.theme]
 * @param {(page: import('puppeteer-core').Page) => Promise<void>} [opts.beforeNavigate]
 * @returns {Promise<Uint8Array>}
 */
export async function renderVoucherPdf(browser, { url, token = null, theme = 'light', beforeNavigate }) {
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

    // Margin 0: the page's own print CSS paints the background to the paper
    // edge and repeats top/bottom padding on every page (box-decoration-break).
    return await page.pdf({
      format: 'A4',
      printBackground: true,
      scale: A4_WIDTH_PX / VOUCHER_WIDTH,
      margin: { top: '0', bottom: '0', left: '0', right: '0' },
    })
  } finally {
    await page.close().catch(() => {})
  }
}
