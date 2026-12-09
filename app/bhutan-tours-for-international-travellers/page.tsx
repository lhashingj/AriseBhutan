import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('bhutan-tours-for-international-travellers')
export const metadata = landingMetadata('bhutan-tours-for-international-travellers')

export default function Page() {
  return <LandingTemplate slug="bhutan-tours-for-international-travellers" />
}
