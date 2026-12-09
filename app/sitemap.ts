import { MetadataRoute } from 'next'
import { tours } from '@/data/tours'
import { blogPosts } from '@/data/blog'
import { landingPages } from '@/data/landingPages'
import { SITE_URL } from '@/utils/site'

// Public, indexable pages. Private routes (admin, client, vouchers, API,
// auth…) are never listed — see PRIVATE_PATHS in utils/site.ts.
//
// lastModified = the date the page's content last changed (from git
// history). Update the date when you change a page's content, so search
// engines get a truthful signal rather than "everything changed today".
const PAGES: { path: string; lastModified: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/',                    lastModified: '2026-07-30', priority: 1.0, changeFrequency: 'weekly'  },
  { path: '/tours',               lastModified: '2026-07-30', priority: 0.9, changeFrequency: 'weekly'  },
  { path: '/about',               lastModified: '2026-07-02', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contact',             lastModified: '2026-07-02', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/free-quote',          lastModified: '2026-07-22', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/faq',                 lastModified: '2026-07-30', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/gallery',             lastModified: '2026-07-02', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/festival-calendar',   lastModified: '2026-07-30', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/flight-schedule',     lastModified: '2026-07-29', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/helicopter-services', lastModified: '2026-07-29', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog',                lastModified: '2026-07-30', priority: 0.7, changeFrequency: 'weekly'  },
  { path: '/reviews',             lastModified: '2026-12-09', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/privacy-policy',      lastModified: '2026-07-30', priority: 0.2, changeFrequency: 'yearly'  },
  { path: '/terms-conditions',    lastModified: '2026-07-30', priority: 0.2, changeFrequency: 'yearly'  },
]

// All tour pages share data/tours.ts — last content change to that file.
const TOURS_LAST_MODIFIED = '2026-07-30'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = PAGES.map((p) => ({
    url: p.path === '/' ? SITE_URL : `${SITE_URL}${p.path}`,
    lastModified: p.lastModified,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }))

  const tourPages: MetadataRoute.Sitemap = tours.map((tour) => ({
    url: `${SITE_URL}/tours/${tour.slug}`,
    lastModified: TOURS_LAST_MODIFIED,
    changeFrequency: 'monthly',
    priority: 0.9,
  }))

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.publishedDate,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  // Service / arrival / area landing pages — only once their draft copy has
  // been reviewed (unreviewed ones are noindex too).
  const landing: MetadataRoute.Sitemap = landingPages
    .filter((p) => p.reviewed)
    .map((p) => ({
      url: `${SITE_URL}/${p.slug}`,
      lastModified: p.lastModified,
      changeFrequency: 'monthly',
      priority: p.kind === 'service' ? 0.9 : 0.8,
    }))

  return [...pages, ...landing, ...tourPages, ...blogPages]
}
