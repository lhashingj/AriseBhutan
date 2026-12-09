import { MetadataRoute } from 'next'
import { SITE_URL, PRIVATE_PATHS } from '@/utils/site'

// Search engines and AI search/answer crawlers we explicitly welcome.
const NAMED_BOTS = [
  'Googlebot',
  'Bingbot',
  'Applebot',
  'Applebot-Extended',
  'Google-Extended',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckDuckBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Named groups: a crawler obeys only the most specific group that
      // matches it, so each one repeats the same private-path rules.
      ...NAMED_BOTS.map((userAgent) => ({ userAgent, allow: '/', disallow: PRIVATE_PATHS })),
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
