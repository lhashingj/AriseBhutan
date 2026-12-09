import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bhutan-trekking-tours')
export const metadata = landingMetadata('bhutan-trekking-tours')

export default function Page() {
  return <LandingTemplate slug="bhutan-trekking-tours" />
}
