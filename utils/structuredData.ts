/**
 * JSON-LD builders (schema.org). Only facts that already exist on the site.
 * Test pages at https://search.google.com/test/rich-results
 */
import { SITE_URL, BUSINESS } from './site'

export const ORG_ID = `${SITE_URL}/#organization`

/** TravelAgency / LocalBusiness — homepage. */
export function organizationLd() {
  return {
    '@type': 'TravelAgency',
    '@id': ORG_ID,
    name: BUSINESS.name,
    alternateName: BUSINESS.shortName,
    url: SITE_URL,
    logo: BUSINESS.logo,
    image: `${SITE_URL}/images/tigers-nest-2.jpg`,
    description:
      'Licensed Bhutan tour operator based in Paro, Bhutan. Fully private cultural tours, day tours, trekking, festival experiences and luxury retreats for international and regional guests.',
    email: BUSINESS.email,
    telephone: BUSINESS.phone,
    address: { '@type': 'PostalAddress', ...BUSINESS.address },
    geo: { '@type': 'GeoCoordinates', ...BUSINESS.geo },
    areaServed: { '@type': 'Country', name: 'Bhutan' },
    // Department of Tourism (DOT) operator licence
    identifier: { '@type': 'PropertyValue', propertyID: 'Bhutan Department of Tourism licence', value: BUSINESS.licenseNumber },
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'license',
      name: BUSINESS.license,
      recognizedBy: { '@type': 'GovernmentOrganization', name: 'Department of Tourism, Royal Government of Bhutan' },
    },
    priceRange: '$$$',
    openingHours: 'Mo-Su 08:00-18:00',
    // TODO(review): add your Google Business Profile, Tripadvisor and
    // GetYourGuide/Viator listing URLs to BUSINESS.sameAs in utils/site.ts.
    sameAs: [...BUSINESS.sameAs],
  }
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BUSINESS.name,
    publisher: { '@id': ORG_ID },
  }
}

/** BreadcrumbList from [name, path] pairs (path '' or '/' = home). */
export function breadcrumbLd(items: [string, string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: path === '/' || path === '' ? SITE_URL : `${SITE_URL}${path}`,
    })),
  }
}

export function faqPageLd(faqs: { question: string; answer: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

/** Serialise a @graph for <script type="application/ld+json">. */
export function ldJson(...nodes: object[]) {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')
}
