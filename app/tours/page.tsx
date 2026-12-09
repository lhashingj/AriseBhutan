'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import TourCard from '@/components/TourCard'
import { tours, categories, type Tour } from '@/data/tours'
import { Search, SlidersHorizontal } from 'lucide-react'

// Reads ?cat= from the URL. Kept in its own tiny Suspense boundary so the
// rest of the page (H1, filters and every tour card) is server-rendered —
// previously the whole page waited for the URL and crawlers saw no tours.
function CategoryFromUrl({ onCategory }: { onCategory: (cat: string) => void }) {
  const searchParams = useSearchParams()
  useEffect(() => {
    const cat = searchParams.get('cat')
    if (cat) onCategory(cat)
  }, [searchParams, onCategory])
  return null
}

function ToursContent() {
  const [activecat, setActivecat] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'price' | 'duration'>('price')

  const filtered = tours
    .filter((t) => {
      const matchCat = activecat === 'all' || t.category === activecat
      const matchSearch = search === '' ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.subtitle.toLowerCase().includes(search.toLowerCase()) ||
        t.locations.some((l) => l.toLowerCase().includes(search.toLowerCase()))
      return matchCat && matchSearch
    })
    .sort((a, b) => {
      if (sortBy === 'price') return a.startingFrom - b.startingFrom
      if (sortBy === 'duration') return a.days - b.days
      return 0
    })

  return (
    <>
      <Suspense fallback={null}>
        <CategoryFromUrl onCategory={setActivecat} />
      </Suspense>
      {/* Hero */}
      <section
        className="relative pt-36 pb-20 sm:pt-44 sm:pb-24 text-white text-center overflow-hidden"
        style={{ backgroundImage: 'url(/images/trekkers-valley.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-stone-900/65" />
        <div className="relative z-10 max-w-3xl mx-auto px-5">
          <span className="text-amber-400 font-semibold text-xs tracking-widest uppercase mb-4 block">Our Tours</span>
          <h1 className="font-serif text-[2rem] sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-5 leading-tight">
            Explore Bhutan — Every Way Possible
          </h1>
          <p className="text-white/80 text-base sm:text-lg">
            From sacred monastery hikes to luxury valley retreats — find the Bhutan journey that speaks to your soul.
          </p>
        </div>
      </section>

      {/* Sticky filters */}
      <section className="sticky top-18 z-30 bg-white dark:bg-stone-950 border-b border-stone-100 dark:border-stone-800 shadow-sm dark:shadow-black/30 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex flex-col gap-3">
            {/* Category tabs — horizontal scroll on mobile */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 sm:mx-0 px-4 sm:px-0 pb-0.5 flex-nowrap sm:flex-wrap">
              {categories.map(({ id, label, count }) => (
                <button
                  key={id}
                  onClick={() => setActivecat(id)}
                  className={`text-xs sm:text-sm font-semibold px-3.5 sm:px-4 py-2 rounded-full transition-all whitespace-nowrap flex-shrink-0 ${
                    activecat === id
                      ? 'bg-amber-600 text-white shadow-md'
                      : 'bg-stone-100 text-stone-600 hover:bg-amber-50 hover:text-amber-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-amber-500/15 dark:hover:text-amber-400'
                  }`}
                >
                  {label} <span className="opacity-60">({count})</span>
                </button>
              ))}
            </div>

            {/* Search + Sort */}
            <div className="flex gap-2 sm:gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tours..."
                  className="w-full pl-9 pr-4 py-2 border border-stone-200 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 rounded-xl text-sm focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="relative">
                <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="pl-9 pr-7 py-2 border border-stone-200 dark:border-stone-700 rounded-xl text-sm text-stone-700 dark:text-stone-200 focus:outline-none focus:border-amber-500 appearance-none bg-white dark:bg-stone-900 transition-colors"
                >
                  <option value="price">Price: Low to High</option>
                  <option value="duration">Shortest First</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tours grid */}
      <section className="py-12 sm:py-16 bg-stone-50 dark:bg-stone-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="text-center py-20 sm:py-24">
              <p className="text-stone-400 text-base sm:text-lg">No tours match your search. Try a different keyword or category.</p>
              <button onClick={() => { setSearch(''); setActivecat('all') }} className="btn-primary mt-6">
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <p className="text-stone-500 dark:text-stone-400 text-sm mb-6 sm:mb-8">
                Showing {filtered.length} tour{filtered.length !== 1 ? 's' : ''}
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
                {filtered.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Custom Trip CTA */}
      <section className="py-14 sm:py-16 bg-amber-50 dark:bg-stone-950 border-t border-amber-100 dark:border-stone-800 transition-colors duration-300">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mb-3">
            Don&apos;t See the Perfect Trip?
          </h2>
          <p className="text-stone-600 dark:text-stone-400 mb-7 text-sm sm:text-base">
            Every Arise Bhutan tour can be fully customized. Tell us your dates, interests, and budget — we&apos;ll build it from scratch.
          </p>
          <a href="/contact" className="btn-primary">Request a Custom Itinerary</a>
        </div>
      </section>
    </>
  )
}

export default function ToursPage() {
  return (
    <div>
      <ToursContent />
    </div>
  )
}
