import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bhutan-festival-tours')
export const metadata = landingMetadata('bhutan-festival-tours')

export default function Page() {
  return <LandingTemplate slug="bhutan-festival-tours" />
}
