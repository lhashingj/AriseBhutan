import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('punakha-tours')
export const metadata = landingMetadata('punakha-tours')

export default function Page() {
  return <LandingTemplate slug="punakha-tours" />
}
