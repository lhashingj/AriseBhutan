import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import ConditionalShell from '@/components/ConditionalShell'
import ThemeProvider from '@/components/ThemeProvider'
import ChatWidget from '@/components/ChatWidgetLazy'
import ClarityAnalytics from '@/components/ClarityAnalytics'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  metadataBase: new URL('https://www.arisebhutan.com'),
  title: {
    default: 'Arise Bhutan Tours & Travels — Tour Agency in Bhutan',
    template: '%s | Arise Bhutan',
  },
  description: 'Licensed Bhutan tour operator based in Paro. Fully private cultural tours, Tiger\'s Nest hike, trekking, Tshechu festival packages & luxury wellness retreats. DOT Lic. No. 50001567.',
  keywords: [
    'tour agency in Bhutan',
    'tour operator Bhutan',
    'Bhutan tours',
    'Bhutan travel packages',
    'Bhutan trekking',
    "Tiger's Nest hike",
    'Paro Tshechu festival',
    'Thimphu Tshechu',
    'Punakha Dzong tour',
    'Bhutan cultural tour',
    'Bhutan luxury tour',
    'Bhutan festival tour',
    'DOT licensed Bhutan operator',
    'Arise Bhutan',
    'Kingdom of Happiness tour',
    'Bhutan visa assistance',
  ],
  authors: [{ name: 'Arise Bhutan Tours & Travels' }],
  creator: 'Arise Bhutan Tours & Travels',
  publisher: 'Arise Bhutan Tours & Travels',
  // No site-wide canonical here: it was inherited by every page without its
  // own and pointed them all at the homepage. Pages set their own canonical
  // (utils/pageMetadata.ts).
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Arise Bhutan Tours & Travels',
    title: 'Arise Bhutan Tours & Travels — Tour Agency in Bhutan',
    description: 'Licensed Bhutan tour operator in Paro. Cultural tours, trekking, Tshechu festivals & luxury retreats. Fully private. DOT Licensed.',
    images: [
      {
        url: '/images/tigers-nest-2.jpg',
        width: 1200,
        height: 630,
        alt: "Tiger's Nest Monastery — Arise Bhutan Tours",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Arise Bhutan Tours & Travels',
    description: 'Licensed tour agency in Bhutan. Cultural tours, trekking, festivals & luxury retreats in the Kingdom of Happiness.',
    images: ['/images/tigers-nest-2.jpg'],
  },
  // Google Search Console HTML-tag verification — only rendered when the
  // env var is set (not needed if the site is verified via DNS).
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased bg-white text-stone-800 dark:bg-stone-950 dark:text-stone-200 transition-colors duration-300">
        <ThemeProvider>
          <ConditionalShell>{children}</ConditionalShell>
          <ChatWidget />
          <ClarityAnalytics />
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
