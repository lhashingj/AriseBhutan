import LandingTemplate, { landingMetadata } from '@/components/landing/LandingTemplate'

// Content: data/landingPages.ts ('thimphu-tours')
export const metadata = landingMetadata('thimphu-tours')

export default function Page() {
  return <LandingTemplate slug="thimphu-tours" />
}
