import { pageMetadata } from '@/utils/pageMetadata'

// The gallery page is a client component, so its metadata lives here.
export const metadata = pageMetadata({
  // TODO(review): drafted title & description for the gallery
  title: 'Bhutan Photo Gallery — Dzongs, Festivals & Treks | Arise Bhutan',
  description: "Photos from our Bhutan tours: Tiger's Nest, masked cham dances, dzongs, Himalayan treks and everyday life across Paro, Thimphu and Punakha.",
  path: '/gallery',
  image: '/images/cham-dance-crowd.jpg',
  imageAlt: 'Crowd watching masked cham dances at a Bhutanese festival',
})

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
