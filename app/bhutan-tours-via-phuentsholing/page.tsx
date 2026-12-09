import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bhutan-tours-via-phuentsholing')
export const metadata = landingMetadata('bhutan-tours-via-phuentsholing')

export default function Page() {
  return <LandingTemplate slug="bhutan-tours-via-phuentsholing" />
}
