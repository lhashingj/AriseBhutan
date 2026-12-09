import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bhutan-cultural-tours')
export const metadata = landingMetadata('bhutan-cultural-tours')

export default function Page() {
  return <LandingTemplate slug="bhutan-cultural-tours" />
}
