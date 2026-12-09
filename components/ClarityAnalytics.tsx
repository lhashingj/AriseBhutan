'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { PRIVATE_PATHS } from '@/utils/site'

/**
 * Microsoft Clarity (heatmaps + session recordings).
 *
 * - Production only: needs NEXT_PUBLIC_CLARITY_ID, NODE_ENV=production, and
 *   on Vercel only the Production environment (never Preview deployments).
 * - Never on private routes (admin, client portal, booking vouchers, auth…):
 *   it isn't loaded if the visit starts there, and it's stopped if a visitor
 *   navigates into one. Those areas are also marked data-clarity-mask, so
 *   any recording that does reach them shows masked content only.
 * - Loaded lazily (after the page is idle) so it never slows the page down.
 */
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID
const VERCEL_ENV = process.env.NEXT_PUBLIC_VERCEL_ENV
const ENABLED =
  !!CLARITY_ID &&
  /^[a-z0-9]+$/i.test(CLARITY_ID) &&
  process.env.NODE_ENV === 'production' &&
  (!VERCEL_ENV || VERCEL_ENV === 'production')

export function isPrivatePath(pathname: string | null) {
  if (!pathname) return false
  return PRIVATE_PATHS.some((p) => {
    const base = p.replace(/\/$/, '')
    return pathname === base || pathname.startsWith(`${base}/`)
  })
}

declare global {
  interface Window { clarity?: (...args: unknown[]) => void }
}

export default function ClarityAnalytics() {
  const pathname = usePathname()
  const isPrivate = isPrivatePath(pathname)

  // Stop / restart recording on client-side navigation between public and
  // private areas (no-op if Clarity isn't loaded).
  useEffect(() => {
    if (!ENABLED || typeof window === 'undefined' || !window.clarity) return
    window.clarity(isPrivate ? 'stop' : 'start')
  }, [isPrivate])

  if (!ENABLED || isPrivate) return null

  return (
    <Script id="ms-clarity" strategy="lazyOnload">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${CLARITY_ID}");`}
    </Script>
  )
}
