import Link from 'next/link'
import { Star, ExternalLink, MessageCircle } from 'lucide-react'
import Testimonials from '@/components/Testimonials'
import { pageMetadata } from '@/utils/pageMetadata'
import { reviewLinks, whatsappLink } from '@/utils/site'
import { ldJson, breadcrumbLd } from '@/utils/structuredData'

export const metadata = pageMetadata({
  // TODO(review): drafted title, description and intro copy
  title: 'Leave Us a Review | Arise Bhutan',
  description: 'Travelled with Arise Bhutan? Share your experience on Google, Trustpilot and other travel sites. Your review helps other travellers plan their Bhutan journey.',
  path: '/reviews',
  image: '/images/group-blessing.jpg',
  imageAlt: 'Travellers receiving a blessing at a Bhutanese temple',
})

// Real Google reviews are shown via <Testimonials /> (fetched from Google,
// refreshed daily). No review/AggregateRating structured data is added:
// Google ignores star ratings a business publishes about itself.
export default function ReviewsPage() {
  const platforms = reviewLinks().filter((p) => p.url)

  return (
    <div className="bg-white dark:bg-stone-950 transition-colors duration-300">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(breadcrumbLd([['Home', '/'], ['Leave a Review', '/reviews']])) }} />

      <section className="pt-36 pb-12 sm:pt-44 sm:pb-16 px-5 text-center bg-stone-50 dark:bg-stone-900">
        <span className="text-amber-700 dark:text-amber-400 font-semibold text-xs tracking-widest uppercase mb-4 block">Thank you</span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-stone-900 dark:text-stone-50 mb-5">Leave Us a Review</h1>
        <p className="max-w-2xl mx-auto text-stone-600 dark:text-stone-400 text-base sm:text-lg leading-relaxed">
          If you travelled with Arise Bhutan, we would love to hear how it went. An honest review — good or not — helps
          other travellers plan their journey and helps our team keep improving.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {platforms.map((p) => (
            <a key={p.id} href={p.url!} target="_blank" rel="noopener noreferrer"
              className="group flex flex-col rounded-2xl border border-stone-200 dark:border-stone-800 p-6 hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                <h2 className="font-semibold text-stone-900 dark:text-stone-50">Review us on {p.name}</h2>
              </div>
              <p className="text-sm text-stone-500 dark:text-stone-400 flex-1 mb-4">{p.blurb}</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-amber-400 group-hover:underline">
                Write a review <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
        <p className="text-center text-sm text-stone-500 dark:text-stone-400 mt-8">
          Something we could have done better? Tell us directly on{' '}
          <a href={whatsappLink('Hello Arise Bhutan, some feedback about my trip:')} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
          </a>{' '}or through our <Link href="/contact" className="font-semibold text-amber-700 dark:text-amber-400 hover:underline">contact page</Link>.
        </p>
      </section>

      {/* Real guest reviews from Google */}
      <Testimonials />
    </div>
  )
}
