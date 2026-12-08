import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import { renderVoucherPdf } from '@/utils/voucherPdf/renderVoucherPdf.mjs'

// Downloaded voucher PDF = the live voucher page printed by headless
// Chromium (see utils/voucherPdf/renderVoucherPdf.mjs). Never cached: it
// reflects live pricing/payment data.
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
)

const LOCAL_BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
]

async function launchBrowser() {
  const puppeteer = (await import('puppeteer-core')).default
  // Vercel / AWS Lambda: bundled serverless Chromium. Symbol fonts (₹ ✓ ✗ ●)
  // come from /fonts (DejaVu Sans), which fontconfig reads as /var/task/fonts.
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const chromium = (await import('@sparticuz/chromium')).default
    return puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: 'shell',
    })
  }
  // Local development: an installed Chrome / Edge.
  const executablePath = LOCAL_BROWSERS.find((p) => p && fs.existsSync(p))
  if (!executablePath) throw new Error('No local Chrome found — set CHROME_PATH')
  return puppeteer.launch({ executablePath, headless: true })
}

export async function GET(req: NextRequest, { params }: { params: { reference: string } }) {
  const reference = params.reference
  if (!/^[A-Za-z0-9-]{3,64}$/.test(reference)) {
    return NextResponse.json({ error: 'Invalid reference' }, { status: 400 })
  }

  // Only spin up a browser for a booking that exists. Who may see what is
  // still enforced by /api/voucher, which the printed page calls with the
  // requester's own token — so the PDF can never show more than the
  // on-screen voucher would show this user.
  const { data: exists } = await supabaseAdmin
    .from('itineraries').select('booking_reference').eq('booking_reference', reference).maybeSingle()
  if (!exists) return NextResponse.json({ error: 'Itinerary not found' }, { status: 404 })

  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || null
  const view = req.nextUrl.searchParams.get('view') === 'ops' ? 'ops' : 'client'
  const url = `${req.nextUrl.origin}/itinerary/${encodeURIComponent(reference)}?print=1${view === 'ops' ? '&view=ops' : ''}`

  let browser: Awaited<ReturnType<typeof launchBrowser>> | null = null
  try {
    browser = await launchBrowser()
    const pdf = await renderVoucherPdf(browser, { url, token, theme: 'light' }) // white-background PDF
    const filename = `Arise-Bhutan-${reference}-${view === 'ops' ? 'Ops-Copy' : 'Client-Copy'}.pdf`
    return new NextResponse(Buffer.from(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (e) {
    console.error('voucher-pdf failed:', e)
    return NextResponse.json({ error: 'PDF generation failed' }, { status: 500 })
  } finally {
    await browser?.close().catch(() => {})
  }
}
