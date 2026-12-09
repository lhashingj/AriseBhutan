import { pageMetadata } from '@/utils/pageMetadata'
import type { Metadata } from 'next'
import HelicopterServices from '@/components/HelicopterServices';

export const metadata: Metadata = pageMetadata({
  title: "Helicopter Services in Bhutan | Arise Bhutan",
  description: "Scenic flights and point-to-point helicopter charters across Bhutan, operated by Royal Bhutan Helicopter Services and arranged by Arise Bhutan.",
  path: "/helicopter-services",
  image: "/images/helicopter-hero.jpg",
  imageAlt: "Helicopter flying over the Bhutanese Himalaya",
})

export default function HelicopterServicesPage() {
  return (
    <div>
      <HelicopterServices />
    </div>
  );
}
