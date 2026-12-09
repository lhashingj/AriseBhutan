import Link from 'next/link'
import { Compass } from 'lucide-react'
import { SERVICE_PAGES } from '@/data/landingPages'

// Custom 404. Next.js serves it with a 404 status and noindex.
export const metadata = {
  title: 'Page not found',
}

const POPULAR = [
  { label: 'All Bhutan tours', href: '/tours' },
  { label: "Tiger's Nest Day Hike", href: '/tours/tigers-nest-day-hike' },
  { label: 'Festival Calendar', href: '/festival-calendar' },
  { label: 'Travel FAQ', href: '/faq' },
  { label: 'Contact us', href: '/contact' },
]

export default function NotFound() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-5 pt-32 pb-20 bg-white dark:bg-stone-950">
      <div className="max-w-xl text-center">
        <Compass className="w-12 h-12 text-amber-600 dark:text-amber-400 mx-auto mb-5" />
        <p className="text-amber-700 dark:text-amber-400 text-xs font-bold tracking-widest uppercase mb-3">404 · Page not found</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-50 mb-4">
          This trail doesn&apos;t lead anywhere
        </h1>
        <p className="text-stone-600 dark:text-stone-400 mb-8">
          The page you were looking for has moved or no longer exists. Try one of these instead:
        </p>
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {[...POPULAR, ...SERVICE_PAGES.slice(0, 3).map((p) => ({ label: p.h1, href: `/${p.slug}` }))].map((l) => (
            <Link key={l.href} href={l.href}
              className="text-sm font-semibold px-4 py-2 rounded-full border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-400 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>
        <Link href="/" className="btn-primary">Back to the homepage</Link>
      </div>
    </section>
  )
}
