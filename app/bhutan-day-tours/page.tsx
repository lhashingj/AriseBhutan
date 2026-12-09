import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bhutan-day-tours')
export const metadata = landingMetadata('bhutan-day-tours')

export default function Page() {
  return <LandingTemplate slug="bhutan-day-tours" />
}
