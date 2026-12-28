'use client';
import Image from 'next/image';
import {
  CalendarCheck,
  Smartphone,
  Hash,
  Compass,
  Ruler,
  PhoneCall,
  Home,
  Building2,
  KeyRound,
  Sparkles,
  Gem,
  Sun,
  type LucideIcon,
} from 'lucide-react';

const SLUG_TO_ICON: Record<string, LucideIcon> = {
  'book-appointment': CalendarCheck,
  'mobile-numerology': Smartphone,
  'numerology-analysis': Hash,
  'vastu-check': Compass,
  'smart-layout': Ruler,
  'vastu-consultancy': PhoneCall,
  'home-energy-analysis': Home,
  'business-vastu': Building2,
  'new-property-vastu': KeyRound,
  'gemstone-guidance': Gem,
  'rudraksha-recommendation': Sun,
};

// Reuse matching 3D studio renders where available
const SLUG_TO_IMAGE: Record<string, string> = {
  'gemstone-guidance': '/images/categories/gemstones.jpg',
  'rudraksha-recommendation': '/images/categories/rudraksha.jpg',
};

interface Props {
  slug: string;
  title?: string;
}

export default function ServiceIcon({ slug, title }: Props) {
  const image = SLUG_TO_IMAGE[slug];
  if (image) {
    return (
      <div
        className="relative w-14 h-14 rounded-2xl overflow-hidden mb-4 shadow-sm ring-1 ring-amber-200/70 transition-transform duration-300 group-hover:scale-105"
        style={{ background: '#FFF8EE' }}
      >
        <Image
          src={image}
          alt={title || slug}
          fill
          sizes="56px"
          unoptimized
          loading="eager"
          className="object-cover"
        />
      </div>
    );
  }

  const Icon = SLUG_TO_ICON[slug] || Sparkles;

  return (
    <div
      className="w-14 h-14 rounded-2xl mb-4 flex items-center justify-center transition-all duration-300 group-hover:scale-105 bg-gradient-to-br from-[#FFF8EC] to-[#F7E8CC] dark:from-[#2C1E14] dark:to-[#1E140E] border border-amber-200/80 dark:border-amber-500/30 shadow-sm"
      style={{
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7), 0 4px 14px rgba(201,155,46,0.12)',
      }}
    >
      <Icon
        size={26}
        strokeWidth={1.7}
        className="text-primary dark:text-[#E2B956] transition-colors"
      />
    </div>
  );
}
