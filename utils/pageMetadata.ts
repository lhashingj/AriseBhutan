import type { Metadata } from 'next'
import { SITE_URL, BUSINESS } from './site'

const DEFAULT_OG_IMAGE = '/images/tigers-nest-2.jpg'
const DEFAULT_OG_ALT = "Tiger's Nest Monastery — Arise Bhutan Tours"

/**
 * Complete per-page metadata: an absolute <title> (brand added exactly
 * once, by the caller), description, self-referencing canonical, and Open
 * Graph / Twitter cards that always carry an image.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_ALT,
  ogTitle,
  ogDescription,
  keywords,
}: {
  title: string
  description: string
  path: string
  image?: string
  imageAlt?: string
  ogTitle?: string
  ogDescription?: string
  keywords?: string
}): Metadata {
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`
  return {
    title: { absolute: title },
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url,
      siteName: BUSINESS.name,
      title: ogTitle || title,
      description: ogDescription || description,
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle || title,
      description: ogDescription || description,
      images: [image],
    },
  }
}
