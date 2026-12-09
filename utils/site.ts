// Canonical origin for SEO: canonicals, sitemap, robots, Open Graph and
// structured data. arisebhutan.com redirects here (see next.config.mjs).
export const SITE_URL = 'https://www.arisebhutan.com'

// Private routes: dashboards, auth, APIs, booking vouchers (/itinerary/<ref>
// holds client details), invite links and the logged-in adventure builder.
// Disallowed in robots.txt AND sent with `X-Robots-Tag: noindex`
// (next.config.mjs), so a URL that leaks via a link never shows in search.
export const PRIVATE_PATHS = [
  '/admin/',
  '/client/',
  '/api/',
  '/auth/',
  '/itinerary/',
  '/voucher',
  '/join/',
  '/login',
  '/register',
  '/forgot-password',
  '/adventure-builder',
  '/monitoring',
]

export const BUSINESS = {
  name: 'Arise Bhutan Tours & Travels',
  shortName: 'Arise Bhutan',
  license: 'DOT License No. 50001567',
  licenseNumber: '50001567',
  phone: '+97577319405',
  phoneDisplay: '+975 77 319 405',
  whatsappNumber: '97577319405',
  email: 'arisebhutan@gmail.com',
  logo: `${SITE_URL}/images/logo.jpeg`,
  address: {
    streetAddress: 'Nyamaizampa',
    addressLocality: 'Paro',
    postalCode: '12001',
    addressCountry: 'BT',
  },
  geo: { latitude: 27.4211577, longitude: 89.4225462 },
  // Social profiles already linked from the site footer
  sameAs: [
    'https://www.facebook.com/profile.php?id=61581576474002',
    'https://www.instagram.com/arisebhutantour/',
    'https://www.tiktok.com/@arisebhutantourstravels',
  ],
} as const

export const whatsappLink = (text?: string) =>
  `https://wa.me/${BUSINESS.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`
