import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bhutan-pilgrimage-tours')
export const metadata = landingMetadata('bhutan-pilgrimage-tours')

export default function Page() {
  return <LandingTemplate slug="bhutan-pilgrimage-tours" />
}
