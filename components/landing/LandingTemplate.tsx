import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Check, ChevronRight, MessageCircle, Send, ShieldCheck, MapPin, Plane } from 'lucide-react'
import TourCard from '@/components/TourCard'
import { tours } from '@/data/tours'
import { faqs as siteFaqs } from '@/data/bhutanContent'
import {
  getLandingPage, landingPages, STANDARD_INCLUDED,
  type LandingPage, type LandingFaq,
} from '@/data/landingPages'
import { SITE_URL, BUSINESS, whatsappLink } from '@/utils/site'
import { ldJson, breadcrumbLd, faqPageLd } from '@/utils/structuredData'

/** All FAQs shown on a landing page: reused site FAQs first, then page-specific ones. */
export function landingFaqs(page: LandingPage): LandingFaq[] {
  const reused = (page.faqIds || [])
    .map((id) => (siteFaqs as { id: string; question: string; answer: string }[]).find((f) => f.id === id))
    .filter(Boolean)
    .map((f) => ({ question: f!.question, answer: f!.answer }))
  return [...reused, ...(page.faqs || [])]
}

const SECTION_LABEL: Record<LandingPage['kind'], { name: string; href: string }> = {
  service: { name: 'Bhutan Tours', href: '/tours' },
  arrival: { name: 'Getting to Bhutan', href: '/tours' },
  area:    { name: 'Places', href: '/tours' },
}

export function landingMetadata(slug: string): Metadata {
  const page = getLandingPage(slug)
  if (!page) return {}
  const url = `${SITE_URL}/${page.slug}`
  return {
    title: { absolute: page.title },
    description: page.metaDescription,
    alternates: { canonical: url },
    // Unreviewed draft copy stays out of search results until approved.
    robots: page.reviewed ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: 'website',
      url,
      siteName: BUSINESS.name,
      title: page.title,
      description: page.metaDescription,
      images: [{ url: page.heroImage, alt: page.heroAlt }],
    },
    twitter: { card: 'summary_large_image', title: page.title, description: page.metaDescription, images: [page.heroImage] },
  }
}

export default function LandingTemplate({ slug }: { slug: string }) {
  const page = getLandingPage(slug)
  if (!page) notFound()

  const pageTours = page.tourSlugs
    .map((s) => tours.find((t) => t.slug === s))
    .filter((t): t is (typeof tours)[number] => !!t)
  const faqList = landingFaqs(page)
  const included = [...STANDARD_INCLUDED, ...(page.extraIncluded || [])]
  const related = page.related.map((s) => landingPages.find((p) => p.slug === s)).filter((p): p is LandingPage => !!p)
  const section = SECTION_LABEL[page.kind]
  const waText = `Hello Arise Bhutan, I'm interested in: ${page.h1}.`

  const jsonLd = ldJson(
    breadcrumbLd([['Home', '/'], [section.name, section.href], [page.label, `/${page.slug}`]]),
    ...(faqList.length ? [faqPageLd(faqList)] : []),
  )

  return (
    <div className="bg-white dark:bg-stone-950 font-sans transition-colors duration-300">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      {/* ── Hero ── */}
      <section className="relative pt-[120px] pb-16 sm:pt-[140px] sm:pb-24 overflow-hidden">
        <Image
          src={page.heroImage}
          alt={page.heroAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/45 to-stone-950/85" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-white/70">
            <ol className="flex flex-wrap items-center gap-1">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li aria-hidden><ChevronRight className="w-3 h-3" /></li>
              <li><Link href={section.href} className="hover:text-white">{section.name}</Link></li>
              <li aria-hidden><ChevronRight className="w-3 h-3" /></li>
              <li aria-current="page" className="text-white/90">{page.label}</li>
            </ol>
          </nav>
          <span className="text-amber-400 font-semibold text-xs tracking-widest uppercase mb-4 block">{page.eyebrow}</span>
          <h1 className="font-serif text-white text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] mb-6 max-w-3xl">{page.h1}</h1>
          {page.intro.map((p, i) => (
            <p key={i} className="text-white/85 text-base sm:text-lg max-w-2xl leading-relaxed mb-3">{p}</p>
          ))}
          <div className="flex flex-wrap gap-3 mt-7">
            <a href={whatsappLink(waText)} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg transition-colors">
              <MessageCircle className="w-4 h-4" /> WhatsApp us
            </a>
            <Link href="/free-quote"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-bold shadow-lg transition-all"
              style={{ background: 'linear-gradient(135deg, #D97706, #B45309)' }}>
              <Send className="w-4 h-4" /> Get a free quote
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16 sm:space-y-20">
        {/* ── Highlights ── */}
        <section aria-labelledby="highlights">
          <h2 id="highlights" className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mb-6">Highlights</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {page.highlights.map((h) => (
              <li key={h} className="flex items-start gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 px-4 py-3.5">
                <Check className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed">{h}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Sample itineraries ── */}
        <section aria-labelledby="itineraries">
          <h2 id="itineraries" className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mb-2">
            {page.toursHeading || 'Sample itineraries'}
          </h2>
          <p className="text-stone-500 dark:text-stone-400 text-sm mb-6">
            Every tour is private and can be adjusted to your dates, pace and interests.
            {page.noToursNote ? ` ${page.noToursNote}` : ''}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pageTours.map((t) => <TourCard key={t.slug} tour={t} />)}
          </div>
          <Link href="/tours" className="inline-flex items-center gap-1 mt-6 text-sm font-semibold text-amber-700 dark:text-amber-400 hover:underline">
            See all Bhutan tours <ChevronRight className="w-4 h-4" />
          </Link>
        </section>

        {/* ── What's included ── */}
        <section aria-labelledby="included" className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-6 sm:p-8">
          <h2 id="included" className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mb-2">What&apos;s included</h2>
          <p className="text-stone-500 dark:text-stone-400 text-sm mb-6">Arranged by Arise Bhutan as a licensed tour operator ({BUSINESS.license}).</p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {included.map((i) => (
              <li key={i.label} className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-stone-800 dark:text-stone-100 text-sm">{i.label}</p>
                  <p className="text-stone-500 dark:text-stone-400 text-sm leading-relaxed">{i.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/bhutan-sdf-visa-assistance" className="inline-flex items-center gap-1 mt-6 text-sm font-semibold text-amber-700 dark:text-amber-400 hover:underline">
            How the SDF and visa work <ChevronRight className="w-4 h-4" />
          </Link>
        </section>

        {/* ── FAQ ── */}
        {faqList.length > 0 && (
          <section aria-labelledby="faq">
            <h2 id="faq" className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mb-6">Frequently asked questions</h2>
            <div className="divide-y divide-stone-200 dark:divide-stone-800 rounded-2xl border border-stone-200 dark:border-stone-800">
              {faqList.map((f) => (
                <details key={f.question} className="group px-5 py-4">
                  <summary className="cursor-pointer list-none flex items-start justify-between gap-4 font-semibold text-stone-800 dark:text-stone-100 text-sm sm:text-base">
                    {f.question}
                    <ChevronRight className="w-5 h-5 shrink-0 text-amber-600 transition-transform group-open:rotate-90" />
                  </summary>
                  <p className="mt-3 text-stone-600 dark:text-stone-400 text-sm leading-relaxed">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* ── Related: services, arrival points, places ── */}
        {related.length > 0 && (
          <section aria-labelledby="related">
            <h2 id="related" className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mb-6">Plan the rest of your trip</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {related.map((r) => {
                const Icon = r.kind === 'arrival' ? Plane : r.kind === 'area' ? MapPin : ChevronRight
                return (
                  <Link key={r.slug} href={`/${r.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-stone-200 dark:border-stone-800 px-4 py-3.5 hover:border-amber-400 dark:hover:border-amber-500/50 transition-colors">
                    <Icon className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span className="text-sm font-semibold text-stone-800 dark:text-stone-100">{r.h1}</span>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* ── CTA ── */}
        <section className="rounded-2xl overflow-hidden text-center px-6 py-12 sm:py-14" style={{ background: 'linear-gradient(135deg, #1C1007, #2D1A08)' }}>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-amber-400 mb-3">Plan your private Bhutan tour</h2>
          <p className="text-amber-100/80 text-sm sm:text-base max-w-xl mx-auto mb-7">
            Tell us your dates and interests. Our team in Paro will reply with a personalised itinerary and a fully itemised quote.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={whatsappLink(waText)} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors">
              <MessageCircle className="w-4 h-4" /> WhatsApp {BUSINESS.phoneDisplay}
            </a>
            <Link href="/free-quote" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-bold"
              style={{ background: 'linear-gradient(135deg, #D97706, #B45309)' }}>
              <Send className="w-4 h-4" /> Send an enquiry
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

