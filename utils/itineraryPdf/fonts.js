/**
 * Registers the brand fonts with @react-pdf/renderer so they're embedded in
 * the PDF (never a Helvetica/Times fallback). `base` is where the files in
 * public/fonts are reachable: an absolute URL in the browser
 * (`${origin}/fonts/`) or a filesystem path in Node/tests.
 */

export const PDF_FONT_BODY    = 'Inter'
export const PDF_FONT_HEADING = 'Playfair Display'

let registeredFor = null

export function registerPdfFonts(Font, base) {
  const b = base.endsWith('/') ? base : base + '/'
  if (registeredFor === b) return
  Font.register({
    family: PDF_FONT_BODY,
    fonts: [
      { src: b + 'Inter-Regular.woff',  fontWeight: 400 },
      { src: b + 'Inter-Medium.woff',   fontWeight: 500 },
      { src: b + 'Inter-SemiBold.woff', fontWeight: 600 },
      { src: b + 'Inter-Bold.woff',     fontWeight: 700 },
    ],
  })
  Font.register({
    family: PDF_FONT_HEADING,
    fonts: [
      { src: b + 'PlayfairDisplay-600.woff', fontWeight: 600 },
      { src: b + 'PlayfairDisplay-700.woff', fontWeight: 700 },
    ],
  })
  // Don't hyphenate words such as booking references or URLs.
  Font.registerHyphenationCallback((word) => [word])
  registeredFor = b
}
