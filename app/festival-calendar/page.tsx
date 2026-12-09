import { pageMetadata } from '@/utils/pageMetadata'
import type { Metadata } from 'next'
import FestivalCalendar from '@/components/FestivalCalendar';

export const metadata: Metadata = pageMetadata({
  title: "Bhutan Festival & Holiday Calendar 2026–2027 | Arise Bhutan",
  description: "Plan your journey around traditional Himalayan Tshechus, mask dances, and religious holidays.",
  path: "/festival-calendar",
  image: "/images/cham-dance-red.jpg",
  imageAlt: "Masked cham dancer at a Bhutanese Tshechu festival",
})

export default function FestivalCalendarPage() {
  return (
    <div>
      <FestivalCalendar />
    </div>
  );
}
