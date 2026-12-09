import { pageMetadata } from '@/utils/pageMetadata'
import type { Metadata } from 'next'
import FlightSchedule from '@/components/FlightSchedule';

export const metadata: Metadata = pageMetadata({
  title: "Drukair & Bhutan Airlines Flight Schedule | Arise Bhutan",
  description: "Search real Druk Air and Bhutan Airlines flight times to and from Paro International Airport to plan your journey to Bhutan.",
  path: "/flight-schedule",
  image: "/images/flight-schedule-hero.jpg",
  imageAlt: "Flight to Paro International Airport, Bhutan",
})

export default function FlightSchedulePage({ searchParams }: { searchParams: { airline?: string } }) {
  return <FlightSchedule airline={typeof searchParams.airline === 'string' ? searchParams.airline : undefined} />;
}
