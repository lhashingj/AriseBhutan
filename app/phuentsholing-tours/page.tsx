import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('phuentsholing-tours')
export const metadata = landingMetadata('phuentsholing-tours')

export default function Page() {
  return <LandingTemplate slug="phuentsholing-tours" />
}
