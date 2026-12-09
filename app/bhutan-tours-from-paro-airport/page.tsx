import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bhutan-tours-from-paro-airport')
export const metadata = landingMetadata('bhutan-tours-from-paro-airport')

export default function Page() {
  return <LandingTemplate slug="bhutan-tours-from-paro-airport" />
}
