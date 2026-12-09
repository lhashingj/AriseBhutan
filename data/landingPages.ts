/**
 * Service, arrival and area landing pages — one template (components/landing).
 *
 * ── REVIEW BEFORE GOING LIVE ────────────────────────────────────────────
 * Copy marked `// TODO(review)` was DRAFTED and must be checked by Arise
 * Bhutan. Facts reused from elsewhere on the site are noted `// source:`.
 * While a page has `reviewed: false` it is served with `noindex` and left
 * out of the sitemap, so unreviewed copy never reaches search engines.
 * Flip it to `true` (and update lastModified) once you've checked the page.
 *
 * Never add prices, dates, hotel names, flight times or reviews here that
 * aren't already confirmed elsewhere on the site. Tour prices come from
 * data/tours.ts via the tour cards.
 */

export type LandingKind = 'service' | 'arrival' | 'area'

export interface LandingFaq { question: string; answer: string }

export interface LandingPage {
  slug: string
  kind: LandingKind
  /** Short label for link lists and breadcrumbs */
  label: string
  /** Full <title> (used as-is, no site suffix added) */
  title: string
  metaDescription: string
  h1: string
  eyebrow: string
  heroImage: string
  heroAlt: string
  intro: string[]
  highlights: string[]
  /** Existing tours (data/tours.ts) shown as sample itineraries */
  tourSlugs: string[]
  /** Optional heading for the tours block */
  toursHeading?: string
  /** Shown when there is no matching tour yet */
  noToursNote?: string
  /** Extra "What's included" lines on top of the standard ones */
  extraIncluded?: { label: string; detail: string }[]
  /** Existing FAQs (data/bhutanContent.js `faqs`) by id */
  faqIds?: string[]
  /** Page-specific FAQs */
  faqs?: LandingFaq[]
  /** Related landing pages (interlinking) */
  related: string[]
  reviewed: boolean
  lastModified: string
}

// Shared "What's included" — source: components/SdfVisaTable.tsx, tour
// inclusions in data/tours.ts and the FAQ (SDF included in package prices).
export const STANDARD_INCLUDED = [
  { label: 'Sustainable Development Fee (SDF)', detail: 'USD 100 per person per night for international visitors; ₹1,200 for guests from India, Bangladesh & Maldives. Itemised on every quote.' },
  { label: 'Visa or entry permit', detail: 'Visa clearance (USD 40) arranged through the Tourism Council of Bhutan, or the Entry Permit for Indian, Bangladeshi & Maldivian guests.' },
  { label: 'Licensed guide', detail: 'English-speaking, DOT-certified guide with you throughout the tour.' },
  { label: 'Private vehicle & driver', detail: 'Your own vehicle and dedicated driver for all transfers and sightseeing.' },
  { label: 'Hotels', detail: 'Accommodation as per your itinerary, in the category you choose.' }, // TODO(review): confirm wording
]

const D = '2026-12-09'

export const landingPages: LandingPage[] = [
  // ═══════════════════════════ SERVICE PAGES ═══════════════════════════
  {
    slug: 'bhutan-cultural-tours',
    kind: 'service',
    label: 'Cultural Tours',
    title: 'Bhutan Cultural Tours — Private Dzong & Monastery Tours | Arise Bhutan',
    metaDescription: "Private Bhutan cultural tours from Paro: Tiger's Nest, Punakha Dzong, Thimphu and the Dochu La pass with a licensed local guide. SDF & visa handled.",
    h1: 'Bhutan Cultural Tours',
    eyebrow: 'Private tours · Licensed local guides',
    heroImage: '/images/couple-dzong.jpg',
    heroAlt: 'Travellers in front of a whitewashed Bhutanese dzong',
    // TODO(review): drafted intro & highlights (facts from data/tours.ts)
    intro: [
      "Bhutan's living culture is best seen up close — in the courtyards of centuries-old dzongs, at butter-lamp-lit temples, and in conversation with the people who keep these traditions alive.",
      'Every Arise Bhutan cultural tour is fully private and guided by a licensed local expert. Choose a 5-day introduction to Paro, Thimphu and Punakha, or travel deeper into central Bhutan.',
    ],
    highlights: [
      "Hike to Tiger's Nest Monastery (Paro Taktsang), 900m above the Paro valley",
      'Punakha Dzong at the confluence of two rivers',
      'The 108 chortens of Dochu La pass (3,100m) with Himalayan views on clear days',
      "Thimphu's markets, craft schools and the Buddha Dordenma",
    ],
    tourSlugs: ['classic-bhutan-cultural-tour', 'bhutan-heritage-trail', 'kingdom-of-happiness-tour'],
    faqIds: ['faq-best-time', 'faq-altitude', 'faq-sdf'],
    related: ['bhutan-festival-tours', 'bhutan-pilgrimage-tours', 'bhutan-day-tours', 'paro-tours', 'thimphu-tours', 'punakha-tours', 'bhutan-tours-from-paro-airport'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bhutan-festival-tours',
    kind: 'service',
    label: 'Festival (Tshechu) Tours',
    title: 'Bhutan Festival Tours — Paro & Thimphu Tshechu | Arise Bhutan',
    metaDescription: 'Plan your trip around a Bhutanese Tshechu: masked cham dances, sacred thangka unveilings and village celebrations. Private festival tours with a licensed guide.',
    h1: 'Bhutan Festival (Tshechu) Tours',
    eyebrow: 'Tshechu · Drubchen · Masked dances',
    heroImage: '/images/cham-dance-red.jpg',
    heroAlt: 'Masked cham dancer in red robes at a Bhutanese Tshechu festival',
    // TODO(review): drafted intro & highlights; festival facts from data/blog.ts & tours
    intro: [
      'Tshechus are religious festivals held in dzongs and temples across Bhutan, where monks and lay dancers perform masked cham dances that have been handed down for centuries.',
      "Festival dates follow the Bhutanese lunar calendar, so they move every year. Check our Festival Calendar, then we'll build a private itinerary around the festival you want to see.",
    ],
    highlights: [
      'Paro Tshechu and Thimphu Tshechu — the best-known festivals',
      'Punakha Drubchen — re-enactment of a historic battle',
      'Sacred masked cham dances performed in dzong courtyards',
      'Festival days combined with sightseeing in the surrounding valleys',
    ],
    tourSlugs: ['paro-tshechu-festival-tour', 'thimphu-tshechu-festival-tour', 'punakha-drubchen-festival-tour'],
    faqs: [
      { // TODO(review)
        question: 'When are the Bhutan festivals held?',
        answer: 'Festival dates follow the Bhutanese lunar calendar, so they change every year. Our Festival Calendar (arisebhutan.com/festival-calendar) lists confirmed dates for the coming years. Book early: festival periods are peak season.',
      },
    ],
    faqIds: ['faq-best-time'],
    related: ['bhutan-cultural-tours', 'bhutan-pilgrimage-tours', 'paro-tours', 'thimphu-tours', 'punakha-tours', 'bhutan-tours-from-paro-airport'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bhutan-trekking-tours',
    kind: 'service',
    label: 'Trekking Tours',
    title: 'Bhutan Trekking Tours — Druk Path & Jomolhari | Arise Bhutan',
    metaDescription: 'Guided Bhutan treks: the Druk Path between Paro and Thimphu and the Jomolhari Base Camp trek. Acclimatisation days, licensed guides, SDF & permits arranged.',
    h1: 'Bhutan Trekking Tours',
    eyebrow: 'High lakes · Himalayan passes · Yak herder camps',
    heroImage: '/images/trekkers-prayer-flags.jpg',
    heroAlt: 'Trekkers walking past prayer flags on a Bhutanese mountain ridge',
    // TODO(review): drafted intro & highlights (route facts from data/tours.ts)
    intro: [
      "Bhutan's trekking routes cross high ridgelines, alpine lakes and remote valleys where yak herders still move with the seasons.",
      'Our trekking programmes include cultural days and acclimatisation before you set out, a licensed guide, and all permits and SDF arranged by us.',
    ],
    highlights: [
      'Druk Path Trek between Paro and Thimphu (about 49 km)',
      'Jomolhari Base Camp at Jangothang (4,080m)',
      "Tiger's Nest acclimatisation hike before the trek",
      'Acclimatisation days built into every trekking programme',
    ],
    tourSlugs: ['druk-path-trek', 'jomolhari-base-camp-trek', 'tigers-nest-day-hike'],
    faqIds: ['faq-altitude', 'faq-best-time', 'faq-internet'],
    related: ['bhutan-day-tours', 'paro-tours', 'thimphu-tours', 'bhutan-tours-for-international-travellers', 'bhutan-tours-from-paro-airport'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bhutan-pilgrimage-tours',
    kind: 'service',
    label: 'Pilgrimage & Buddhist Tours',
    title: 'Bhutan Pilgrimage & Buddhist Tours | Arise Bhutan',
    metaDescription: "Private Buddhist pilgrimage tours in Bhutan: Tiger's Nest, Kyichu Lhakhang, Chimi Lhakhang and sacred festival days, with a licensed local guide.",
    h1: 'Bhutan Pilgrimage & Buddhist Tours',
    eyebrow: 'Sacred sites · Butter lamps · Blessings',
    heroImage: '/images/butter-lamps.jpg',
    heroAlt: 'Rows of lit butter lamps in a Bhutanese temple',
    // TODO(review): drafted page. There is no dedicated pilgrimage tour yet,
    // so the sample itineraries below are cultural tours that visit these sites.
    intro: [
      'Bhutan is one of the last Vajrayana Buddhist kingdoms, and its temples are active places of worship rather than museums.',
      'We plan pilgrimage journeys around the sites that matter to you, with time for prayer, offerings and blessings. Tell us what you would like to visit and we will build a private itinerary.',
    ],
    highlights: [
      "Paro Taktsang (Tiger's Nest)",
      'Kyichu Lhakhang, one of the oldest temples in Bhutan', // TODO(review)
      'Chimi Lhakhang, the fertility temple of the Divine Madman',
      'Festival days with masked cham dances and sacred unveilings',
    ],
    toursHeading: 'Itineraries that include these sacred sites',
    tourSlugs: ['classic-bhutan-cultural-tour', 'bhutan-heritage-trail', 'paro-tshechu-festival-tour'],
    related: ['bhutan-cultural-tours', 'bhutan-festival-tours', 'paro-tours', 'punakha-tours', 'bumthang-tours', 'bhutan-tours-for-indian-bangladeshi-maldivian-guests'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bhutan-day-tours',
    kind: 'service',
    label: 'Day Tours',
    title: 'Bhutan Day Tours — Paro & Thimphu Sightseeing | Arise Bhutan',
    metaDescription: "Short on time? Private Bhutan day tours and single-day sightseeing in Paro and Thimphu, including the Tiger's Nest day hike, with a licensed guide.",
    h1: 'Bhutan Day Tours',
    eyebrow: 'Short tours · Single-day sightseeing',
    heroImage: '/images/tigers-nest-1.jpg',
    heroAlt: "Tiger's Nest Monastery on a cliff above the Paro valley",
    // TODO(review): drafted. Confirm which day tours you offer, and their
    // prices, before publishing. Only the Tiger's Nest day hike has a price on the site.
    intro: [
      "Not every trip needs a week. If you have a day or two in Bhutan, a private day tour shows you the highlights of Paro or Thimphu with a licensed guide and driver.",
      "The Tiger's Nest day hike is our most popular single-day tour. For other day itineraries, message us with your dates and we will plan the day around you.",
    ],
    highlights: [
      "Tiger's Nest Monastery day hike from Paro",
      'Paro valley: Rinpung Dzong and the National Museum', // TODO(review)
      'Thimphu: Buddha Dordenma, Memorial Chorten and the weekend market', // TODO(review)
      'Licensed guide and private vehicle included',
    ],
    tourSlugs: ['tigers-nest-day-hike', 'classic-bhutan-cultural-tour'],
    faqIds: ['faq-sdf', 'faq-visa'],
    related: ['paro-tours', 'thimphu-tours', 'bhutan-cultural-tours', 'bhutan-tours-from-paro-airport', 'bhutan-tours-via-phuentsholing'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bhutan-tours-for-international-travellers',
    kind: 'service',
    label: 'Tours for International Travellers',
    title: 'Bhutan Tours for International Travellers — Visa, SDF & What to Expect | Arise Bhutan',
    metaDescription: 'Visiting Bhutan from abroad? How the visa works, what the SDF costs, how you arrive and what to expect — and how Arise Bhutan arranges it all for you.',
    h1: 'Bhutan Tours for International Travellers',
    eyebrow: 'Visa · SDF · Arrival · What to expect',
    heroImage: '/images/mountain-valley.jpg',
    heroAlt: 'Green Bhutanese mountain valley under a clear sky',
    // TODO(review): drafted intro; visa/SDF facts from FAQ & SdfVisaTable
    intro: [
      'Bhutan welcomes international visitors, but the way you travel is different from most countries: tourist visas are arranged through a licensed Bhutanese tour operator, and every visitor pays a daily Sustainable Development Fee.',
      'As a DOT-licensed operator based in Paro, we handle the visa clearance, SDF payment, guide, vehicle and hotels, so you can focus on the trip.',
    ],
    highlights: [
      'Visa clearance usually approved within 3–7 working days',
      'SDF of USD 100 per person per night, itemised on every quote',
      'Most travellers fly into Paro via Bangkok, Delhi or Kolkata',
      'Fully private itineraries with a licensed guide',
    ],
    tourSlugs: ['classic-bhutan-cultural-tour', 'bhutan-heritage-trail', 'tigers-nest-day-hike'],
    faqIds: ['faq-visa', 'faq-visa-on-arrival', 'faq-sdf', 'faq-flights', 'faq-cash', 'faq-internet'],
    related: ['bhutan-sdf-visa-assistance', 'bhutan-tours-from-paro-airport', 'bhutan-tours-via-phuentsholing', 'bhutan-cultural-tours', 'bhutan-day-tours'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bhutan-tours-for-indian-bangladeshi-maldivian-guests',
    kind: 'service',
    label: 'Tours for Indian, Bangladeshi & Maldivian Guests',
    title: 'Bhutan Tours for Indian, Bangladeshi & Maldivian Guests | Arise Bhutan',
    metaDescription: 'Bhutan tours for guests from India, Bangladesh and the Maldives: Entry Permit instead of a visa, the regional SDF rate, and how Arise Bhutan arranges your trip.',
    h1: 'Bhutan Tours for Indian, Bangladeshi & Maldivian Guests',
    eyebrow: 'Entry Permit · Regional SDF rate',
    heroImage: '/images/river-bridge.jpg',
    heroAlt: 'Traditional covered bridge over a river in Bhutan',
    // TODO(review): PLEASE CONFIRM all permit and SDF rules on this page.
    // Rates from components/SdfVisaTable.tsx and the FAQ; note the FAQ and
    // the table differ on child rates (table: age 6–12 ₹600 for India).
    intro: [
      'Guests from India, Bangladesh and the Maldives do not need a tourist visa for Bhutan. Instead, you receive an Entry Permit, and you pay the regional Sustainable Development Fee rather than the international rate.',
      'You still travel with a licensed Bhutanese tour operator, who arranges the permit and SDF. We handle the paperwork and plan a private itinerary around you, whether you fly into Paro or drive in through Phuentsholing.',
    ],
    highlights: [
      'Entry Permit instead of a visa — no advance visa fee',
      'SDF ₹1,200 per person per night (India: ₹600 for ages 6–12)',
      'Valid passport, or Indian government-issued voter ID for Indian citizens',
      'Fly into Paro or enter overland via Phuentsholing',
    ],
    tourSlugs: ['classic-bhutan-cultural-tour', 'bhutan-heritage-trail', 'tigers-nest-day-hike'],
    faqIds: ['faq-sdf-regional'],
    related: ['bhutan-tours-via-phuentsholing', 'phuentsholing-tours', 'bhutan-sdf-visa-assistance', 'bhutan-tours-from-paro-airport', 'bhutan-pilgrimage-tours', 'bhutan-day-tours'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bhutan-sdf-visa-assistance',
    kind: 'service',
    label: 'SDF & Visa Assistance',
    title: 'Bhutan SDF & Visa Assistance | Arise Bhutan',
    metaDescription: 'How the Bhutan visa and Sustainable Development Fee work, current rates and who is exempt — and how Arise Bhutan arranges your visa clearance and SDF.',
    h1: 'Bhutan SDF & Visa Assistance',
    eyebrow: 'Visa clearance · SDF payment · Entry permits',
    heroImage: '/images/monastery-architecture.jpg',
    heroAlt: 'Traditional Bhutanese monastery architecture',
    // TODO(review): drafted intro; rates from components/SdfVisaTable.tsx
    intro: [
      'Bhutan visas cannot be applied for directly by individual travellers — they are arranged through a licensed Bhutanese tour operator. Every visitor also pays the Sustainable Development Fee, which funds free education, healthcare and conservation.',
      'Arise Bhutan submits your visa clearance to the Tourism Council of Bhutan, pays the SDF on your behalf and itemises both fees on your quote, so there are no surprises on arrival.',
    ],
    highlights: [
      'International visitors: USD 100 per person per night SDF, USD 40 visa',
      'India, Bangladesh & Maldives: ₹1,200 per night SDF, Entry Permit, no visa fee',
      'The USD 100 international rate is confirmed through 31 August 2027',
      'Clearance usually approved within 3–7 working days',
    ],
    tourSlugs: ['classic-bhutan-cultural-tour', 'tigers-nest-day-hike'],
    toursHeading: 'Popular tours — SDF and visa included',
    faqIds: ['faq-sdf', 'faq-sdf-regional', 'faq-visa', 'faq-visa-on-arrival'],
    related: ['bhutan-tours-for-international-travellers', 'bhutan-tours-for-indian-bangladeshi-maldivian-guests', 'bhutan-tours-from-paro-airport', 'bhutan-tours-via-phuentsholing'],
    reviewed: false,
    lastModified: D,
  },

  // ═══════════════════════════ ARRIVAL PAGES ═══════════════════════════
  {
    slug: 'bhutan-tours-from-paro-airport',
    kind: 'arrival',
    label: 'Arriving at Paro Airport',
    title: 'Bhutan Tours from Paro Airport — Arrival & Pickup | Arise Bhutan',
    metaDescription: "Flying into Bhutan? Your guide meets you at Paro International Airport. What happens on arrival day, which airlines fly to Paro, and tours that start there.",
    h1: 'Bhutan Tours from Paro Airport',
    eyebrow: 'Flying in · Airport pickup · Arrival day',
    heroImage: '/images/prayer-flags-mountains.jpg',
    heroAlt: 'Prayer flags on a mountain above the Paro valley',
    // TODO(review): drafted. Airline facts from the FAQ (faq-flights) and
    // data/flightSchedule.ts — confirm the pickup / arrival-day wording.
    intro: [
      "Paro International Airport is Bhutan's only international airport. Your Arise Bhutan guide and driver meet you as you come out of the arrivals hall and stay with you for the rest of your trip.",
      "Most itineraries begin with a gentle first day in Paro or a short drive to Thimphu, giving you time to adjust to the altitude before bigger days like the Tiger's Nest hike.",
    ],
    highlights: [
      'Meet-and-greet with your guide at Paro International Airport',
      'Flights by Drukair (Royal Bhutan Airlines) and Bhutan Airlines',
      'Most travellers connect through Bangkok, Delhi or Kolkata',
      'Visa stamped on arrival once your clearance is verified',
    ],
    extraIncluded: [{ label: 'Airport transfers', detail: 'Pickup and drop-off at Paro International Airport.' }], // TODO(review)
    tourSlugs: ['classic-bhutan-cultural-tour', 'tigers-nest-day-hike', 'paro-tshechu-festival-tour'],
    faqIds: ['faq-flights', 'faq-visa-on-arrival', 'faq-internet'],
    related: ['paro-tours', 'thimphu-tours', 'bhutan-day-tours', 'bhutan-cultural-tours', 'bhutan-tours-via-phuentsholing', 'bhutan-sdf-visa-assistance'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bhutan-tours-via-phuentsholing',
    kind: 'arrival',
    label: 'Entering via Phuentsholing',
    title: 'Bhutan Tours via Phuentsholing — Overland Entry from India | Arise Bhutan',
    metaDescription: 'Entering Bhutan overland from India at Phuentsholing: border and immigration steps, the drive to Thimphu and Paro, and private tours that start at the border.',
    h1: 'Bhutan Tours via Phuentsholing',
    eyebrow: 'Overland from India · Border town',
    heroImage: '/images/forest-trail.jpg', // TODO(review): replace with a Phuentsholing photo
    heroAlt: 'Forest road in southern Bhutan',
    // TODO(review): ENTIRE PAGE DRAFTED — nothing on the site covers
    // Phuentsholing yet. Please check every step and add timings/rules.
    intro: [
      'Phuentsholing is the main overland gateway into Bhutan, on the border with India. Many guests from India — and travellers already in the region — begin their Bhutan tour here instead of flying into Paro.',
      'Your Arise Bhutan guide meets you at the border, helps with the immigration formalities, and then drives with you into the hills towards Thimphu and Paro.',
    ],
    highlights: [
      'Guide meets you at the Phuentsholing border', // TODO(review)
      'Help with immigration and Entry Permit / visa formalities', // TODO(review)
      'Scenic drive from the plains up to Thimphu', // TODO(review): add drive time
      'Tours can start in Phuentsholing and finish at Paro airport', // TODO(review)
    ],
    tourSlugs: ['classic-bhutan-cultural-tour', 'bhutan-heritage-trail'],
    toursHeading: 'Tours you can join from Phuentsholing',
    faqs: [
      { // TODO(review): confirm
        question: 'Do I need a visa to enter Bhutan at Phuentsholing?',
        answer: 'Guests from India, Bangladesh and the Maldives enter with an Entry Permit, not a visa. Other international travellers need visa clearance arranged in advance by a licensed tour operator. We arrange both and confirm the documents you need before you travel.',
      },
    ],
    faqIds: ['faq-sdf-regional'],
    related: ['phuentsholing-tours', 'bhutan-tours-for-indian-bangladeshi-maldivian-guests', 'thimphu-tours', 'paro-tours', 'bhutan-tours-from-paro-airport', 'bhutan-sdf-visa-assistance'],
    reviewed: false,
    lastModified: D,
  },

  // ════════════════════════════ AREA PAGES ═════════════════════════════
  {
    slug: 'paro-tours',
    kind: 'area',
    label: 'Paro',
    title: 'Private Tours in Paro | Arise Bhutan',
    metaDescription: "Private tours in Paro, Bhutan: Tiger's Nest, Rinpung Dzong and the Paro valley with a licensed local guide. Day tours and multi-day itineraries from our Paro base.",
    h1: 'Private Tours in Paro',
    eyebrow: 'Paro valley · 2,200m',
    heroImage: '/images/tigers-nest-2.jpg',
    heroAlt: "Tiger's Nest Monastery clinging to a cliff above the Paro valley",
    // TODO(review): drafted (elevation from data/bhutanLocations.ts)
    intro: [
      "Paro is home to Bhutan's international airport, to Tiger's Nest Monastery and to Arise Bhutan's own office. Almost every Bhutan journey begins or ends here.",
      'Spend a day in the valley, hike to Taktsang, or start a longer private tour from Paro.',
    ],
    highlights: [
      "Paro Taktsang (Tiger's Nest) hike",
      'Rinpung Dzong and Paro town', // TODO(review)
      'Kyichu Lhakhang', // TODO(review)
      'Our office is in Paro — local team on the ground',
    ],
    tourSlugs: ['tigers-nest-day-hike', 'classic-bhutan-cultural-tour', 'paro-tshechu-festival-tour', 'druk-path-trek'],
    faqIds: ['faq-altitude', 'faq-flights'],
    related: ['bhutan-tours-from-paro-airport', 'bhutan-day-tours', 'thimphu-tours', 'punakha-tours', 'bhutan-cultural-tours', 'bhutan-trekking-tours'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'thimphu-tours',
    kind: 'area',
    label: 'Thimphu',
    title: 'Private Tours in Thimphu | Arise Bhutan',
    metaDescription: "Private tours in Thimphu, Bhutan's capital: Buddha Dordenma, Tashichho Dzong, markets and craft schools. Day sightseeing and multi-day tours with a licensed guide.",
    h1: 'Private Tours in Thimphu',
    eyebrow: "Bhutan's capital · 2,300m",
    heroImage: '/images/buddha-dordenma.jpg',
    heroAlt: 'The giant Buddha Dordenma statue overlooking Thimphu',
    // TODO(review): drafted (elevation from data/bhutanLocations.ts)
    intro: [
      "Thimphu is Bhutan's capital — a small, walkable city where traditional architecture, government dzongs and a lively weekend market sit side by side.",
      'It is about an hour from Paro, so it fits easily into a day tour or the start of a longer itinerary.', // TODO(review): drive time
    ],
    highlights: [
      'Buddha Dordenma overlooking the valley',
      'Tashichho Dzong', // TODO(review)
      'Weekend market and craft schools', // TODO(review)
      'Thimphu Tshechu festival in autumn',
    ],
    tourSlugs: ['classic-bhutan-cultural-tour', 'thimphu-tshechu-festival-tour', 'bhutan-heritage-trail'],
    related: ['paro-tours', 'punakha-tours', 'bhutan-day-tours', 'bhutan-festival-tours', 'bhutan-tours-from-paro-airport', 'bhutan-tours-via-phuentsholing'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'punakha-tours',
    kind: 'area',
    label: 'Punakha',
    title: 'Private Tours in Punakha | Arise Bhutan',
    metaDescription: 'Private tours to Punakha: Punakha Dzong, Chimi Lhakhang and the Dochu La pass. Multi-day itineraries from Paro and Thimphu with a licensed guide.',
    h1: 'Private Tours in Punakha',
    eyebrow: 'Punakha valley · 1,200m',
    heroImage: '/images/river-temple.jpg',
    heroAlt: 'Temple beside a river in the Punakha valley',
    // TODO(review): drafted (facts from data/tours.ts and bhutanLocations.ts)
    intro: [
      "Lower and warmer than Paro or Thimphu, the Punakha valley is reached over the Dochu La pass and is home to one of Bhutan's most beautiful dzongs.",
      'Punakha is usually part of a multi-day itinerary from Paro and Thimphu.',
    ],
    highlights: [
      'Punakha Dzong at the confluence of two rivers',
      '108 chortens at Dochu La pass (3,100m)',
      'Chimi Lhakhang, the fertility temple of the Divine Madman',
      'Punakha Drubchen festival',
    ],
    tourSlugs: ['classic-bhutan-cultural-tour', 'bhutan-heritage-trail', 'punakha-drubchen-festival-tour'],
    related: ['thimphu-tours', 'paro-tours', 'bhutan-cultural-tours', 'bhutan-festival-tours', 'bhutan-pilgrimage-tours'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'bumthang-tours',
    kind: 'area',
    label: 'Bumthang',
    title: 'Private Tours in Bumthang | Arise Bhutan',
    metaDescription: "Private tours to Bumthang, Bhutan's spiritual heartland in central Bhutan. Tailor-made itineraries with a licensed guide, SDF and permits arranged.",
    h1: 'Private Tours in Bumthang',
    eyebrow: 'Central Bhutan · 2,600m',
    heroImage: '/images/old-man-chorten.jpg',
    heroAlt: 'Elderly man walking around a chorten in central Bhutan',
    // TODO(review): ENTIRE PAGE DRAFTED — no existing tour covers Bumthang.
    intro: [
      "Bumthang, in central Bhutan, is often called the kingdom's spiritual heartland, with some of its oldest temples spread across four valleys.",
      'We tailor Bumthang journeys as an extension of a western Bhutan tour. Message us and we will plan the route, time and travel with you.',
    ],
    highlights: [
      'Ancient temples across the Bumthang valleys', // TODO(review)
      'Extension of a central Bhutan itinerary via Trongsa', // TODO(review)
      'Fully private, tailor-made route',
      'Licensed guide, vehicle, SDF and permits arranged',
    ],
    toursHeading: 'Start from a central Bhutan itinerary',
    tourSlugs: ['kingdom-of-happiness-tour'],
    noToursNote: 'There is no fixed Bumthang itinerary yet — we tailor one for you.',
    related: ['bhutan-pilgrimage-tours', 'bhutan-cultural-tours', 'punakha-tours', 'bhutan-tours-from-paro-airport'],
    reviewed: false,
    lastModified: D,
  },
  {
    slug: 'phuentsholing-tours',
    kind: 'area',
    label: 'Phuentsholing',
    title: 'Private Tours in Phuentsholing | Arise Bhutan',
    metaDescription: "Private tours starting in Phuentsholing, Bhutan's southern border town. Overland entry from India, then onward to Thimphu, Paro and beyond with a licensed guide.",
    h1: 'Private Tours in Phuentsholing',
    eyebrow: 'Southern border town',
    heroImage: '/images/river-bridge.jpg', // TODO(review): replace with a Phuentsholing photo
    heroAlt: 'Traditional bridge in Bhutan',
    // TODO(review): ENTIRE PAGE DRAFTED — nothing on the site covers Phuentsholing yet.
    intro: [
      'Phuentsholing sits on the border with India and is the starting point for most overland journeys into Bhutan.',
      'From here your guide drives with you into the hills, usually towards Thimphu, Paro and the rest of western Bhutan.',
    ],
    highlights: [
      'Meet your guide at the border', // TODO(review)
      'Entry Permit / visa formalities handled with you', // TODO(review)
      'Onward drive to Thimphu and Paro', // TODO(review)
      'Combine with a flight out of Paro', // TODO(review)
    ],
    tourSlugs: ['classic-bhutan-cultural-tour', 'bhutan-heritage-trail'],
    related: ['bhutan-tours-via-phuentsholing', 'bhutan-tours-for-indian-bangladeshi-maldivian-guests', 'thimphu-tours', 'paro-tours', 'bhutan-day-tours'],
    reviewed: false,
    lastModified: D,
  },
]

export function getLandingPage(slug: string) {
  return landingPages.find((p) => p.slug === slug)
}

export const SERVICE_PAGES = landingPages.filter((p) => p.kind === 'service')
export const ARRIVAL_PAGES = landingPages.filter((p) => p.kind === 'arrival')
export const AREA_PAGES = landingPages.filter((p) => p.kind === 'area')
