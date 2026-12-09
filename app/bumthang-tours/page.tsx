import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bumthang-tours')
export const metadata = landingMetadata('bumthang-tours')

export default function Page() {
  return <LandingTemplate slug="bumthang-tours" />
}
