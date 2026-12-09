import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('paro-tours')
export const metadata = landingMetadata('paro-tours')

export default function Page() {
  return <LandingTemplate slug="paro-tours" />
}
