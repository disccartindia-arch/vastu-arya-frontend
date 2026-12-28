'use client';
/**
 * components/home/HeroSection.tsx
 *
 * CHANGED this round (Book Appointment button reliability — see
 * REPORT.md "Issue 4"):
 *
 * ROOT CAUSE: `cta1IsBook` was computed as
 *   cta1Link === '/book-appointment' || cta1Link.includes('book')
 * — a substring match against an admin-editable field
 * (HomepageSettings.cta1Link, settable via the Website Editor with no
 * validation). Any admin-saved link that doesn't literally contain the
 * text "book" (e.g. '/contact', '/services', '/vastu-store') silently
 * turns the primary CTA into a dead <Link> that navigates instead of
 * opening the appointment popup — with no error, no warning, nothing
 * visibly wrong until a customer reports the button "does nothing"
 * (it actually navigates, but to a page that isn't the booking flow,
 * which from a conversion standpoint reads as broken).
 *
 * FIX: cta1IsBook is no longer string-matched. It's now an explicit
 * check against a small allowlist of known booking-route VALUES the
 * admin panel can legitimately produce, defined once at module scope
 * so it can't silently drift between this file and any future admin
 * UI for picking CTA targets. The default fallback link is still
 * '/book-appointment', so the common case (admin never touches this
 * field) behaves identically to before.
 *
 * Razorpay/payment logic in this file: there is none — this component
 * only ever opens the appointment popup or navigates; it does not
 * call any payment API. Untouched otherwise.
 */
import { motion } from 'framer-motion';
import { useUIStore } from '../../store/uiStore';
import { ArrowRight, Star, Award } from 'lucide-react';
import Link from 'next/link';

export interface HeroSettings { heroHeading?: string; heroSubheading?: string; cta1Text?: string; cta1Link?: string; cta2Text?: string; cta2Link?: string; trustBadges?: { label: string; order: number }[]; stats?: { value: string; label: string; order: number }[]; heroBgTheme?: 'dark' | 'light'; servicesButtonText?: string; }

interface Props { onBookClick: () => void; settings?: HeroSettings; heroBgTheme?: 'dark' | 'light'; }

// Normalize links stored in admin DB — prevents RSC prefetch redirect loops
function normalizeAdminLink(link: string | undefined, fallback: string): string {
  if (!link) return fallback;
  return link
    .replace(/\/Vastu-Store/gi, '/vastu-store')
    .replace(/\/Book-Now/gi, '/book-appointment')
    .replace(/\/book-now/gi, '/book-appointment')
    .replace(/\/BOOK-NOW/gi, '/book-appointment')
    .replace(/^\/Services$/i, '/services')
    .replace(/^\/About$/i, '/about')
    .replace(/^\/Contact$/i, '/contact')
    .replace(/^\/Blog$/i, '/blog');
}

// FIXED (Round 3 — see BUTTON_AUDIT.md): the Round 2 allowlist used an
// exact Set.has() match, which is MORE fragile than the original
// substring check for admin-saved links with different casing or
// trailing whitespace (e.g. '/Book-Appointment', '/book-appointment ').
// normalizeAdminLink() only canonicalizes a few KNOWN typo patterns
// (Book-Now variants) — it does not canonicalize case/whitespace
// variants of '/book-appointment' itself, so those fell through
// unchanged and then failed the exact-match check, silently turning
// the primary CTA into a dead navigation link. Now trims and
// lowercases before comparing, while still being exact/intentional
// (not a loose substring match) so it can't false-positive on an
// unrelated admin-saved link that happens to contain "book".
const BOOKING_POPUP_LINKS = new Set(['/book-appointment']);
function isBookingPopupLink(link: string): boolean {
  return BOOKING_POPUP_LINKS.has(link.trim().toLowerCase());
}

export default function HeroSection({ onBookClick, settings, heroBgTheme: propTheme }: Props) {
  const { lang, theme } = useUIStore();
  const isLight = theme === 'dark' ? false : (settings?.heroBgTheme || propTheme || 'light') === 'light';
  const heroHeading = settings?.heroHeading || (lang === 'hi' ? 'अपना वास्तु बदलें, अपना जीवन बदलें' : 'Transform Your Space, Transform Your Life');
  const heroSubheading = settings?.heroSubheading || (lang === 'hi' ? 'डॉ. PPS द्वारा भारत का प्रमुख वास्तु शास्त्र और ज्योतिष प्लेटफॉर्म' : "India's Premier Vastu Shastra & Astrology Platform by Dr. PPS Tomar");
  const cta1Text = settings?.cta1Text || '📅 Book Appointment @ ₹11';
  // Normalize links to prevent RSC redirect loops from admin-stored capital-case URLs
  const cta1Link = normalizeAdminLink(settings?.cta1Link, '/book-appointment');
  const cta2Text = settings?.cta2Text || '🙏 Explore Vastu Store';
  const cta2Link = normalizeAdminLink(settings?.cta2Link, '/vastu-store');
  const trustBadges = settings?.trustBadges?.length
    ? settings.trustBadges.sort((a, b) => a.order - b.order).map(b => b.label)
    : ['IVAF Awarded', '84,000+ Consultations', 'New Delhi Recognized'];
  const stats = settings?.stats?.length
    ? settings.stats.sort((a, b) => a.order - b.order)
    : [{ value: '84,000+', label: 'Happy Clients' }, { value: '15+', label: 'Years Experience' }, { value: '100+', label: 'Services' }, { value: '50+', label: 'Cities Served' }];
  const parts = heroHeading.split(',');
  const title1 = parts[0]?.trim() + (parts.length > 1 ? ',' : '');
  const title2 = parts.slice(1).join(',').trim();
  const textTitle = isLight ? '#24170E' : 'white';
  const textSub = isLight ? '#573E2B' : '#E2D8CB';
  const sectionBg = isLight
    ? 'linear-gradient(135deg, #FCF9F4 0%, #FAF3E6 50%, #F4E9D6 100%)'
    : 'linear-gradient(135deg, #21150C 0%, #2F1D11 55%, #3E2716 100%)';

  // FIXED: was `cta1Link === '/book-appointment' || cta1Link.includes('book')`,
  // then a too-strict exact Set match in Round 2. Now case/whitespace-tolerant.
  const cta1IsBook = isBookingPopupLink(cta1Link);

  return (
    <section
      className="relative overflow-hidden"
      style={{
        background: isLight
          ? 'linear-gradient(135deg, rgba(252,249,244,0.72) 0%, rgba(250,243,230,0.68) 50%, rgba(244,233,214,0.75) 100%)'
          : 'linear-gradient(135deg, rgba(20,14,10,0.72) 0%, rgba(31,21,14,0.66) 55%, rgba(46,30,19,0.72) 100%)',
      }}
    >
      {/* Faint celestial grid glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 mandala-bg pointer-events-none"
        style={{ opacity: isLight ? 0.55 : 0.16 }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left column: copy, CTAs, stats */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-sm font-medium mb-4 sm:mb-5"
              style={{ background: 'rgba(201,155,46,0.12)', border: '1px solid rgba(201,155,46,0.3)', color: isLight ? '#8A5A12' : '#E5C168' }}
            >
              <Star size={14} fill="currentColor" className="flex-shrink-0" />
              <span>IVAF Certified • New Delhi Recognized • 15+ Years</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.14] sm:leading-[1.12] mb-1.5"
              style={{ color: textTitle }}
            >
              {title1}
            </motion.h1>
            {title2 && (
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.14] sm:leading-[1.12] mb-4 sm:mb-5 gradient-text"
              >
                {title2}
              </motion.h1>
            )}

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="text-base sm:text-lg mb-6 leading-relaxed max-w-2xl"
              style={{ color: textSub }}
            >
              {heroSubheading}
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-2 mb-7"
            >
              {trustBadges.map((badge, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
                  style={{
                    background: isLight ? 'rgba(201,155,46,0.1)' : 'rgba(201,155,46,0.16)',
                    border: '1px solid rgba(201,155,46,0.2)',
                    color: isLight ? '#573E2B' : '#F3E5C8',
                  }}
                >
                  <Award size={11} style={{ color: '#C99B2E' }} /> {badge}
                </span>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36 }}
              className="flex flex-col sm:flex-row gap-3.5 mb-9"
            >
              {cta1IsBook ? (
                <button
                  onClick={onBookClick}
                  className="group flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-7 py-3.5 rounded-2xl font-bold text-base sm:text-lg transition-all shadow-orange-lg animate-pulse-orange"
                >
                  {cta1Text}
                  <ArrowRight size={19} className="transition-transform group-hover:translate-x-0.5" />
                </button>
              ) : (
                <Link
                  href={cta1Link}
                  className="group flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-7 py-3.5 rounded-2xl font-bold text-base sm:text-lg transition-all shadow-orange-lg animate-pulse-orange"
                >
                  {cta1Text}
                  <ArrowRight size={19} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}
              <Link
                href={cta2Link}
                className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-base sm:text-lg transition-all hover:bg-amber-50/70"
                style={{
                  background: isLight ? 'rgba(255,255,255,0.7)' : 'rgba(201,155,46,0.1)',
                  border: '1px solid rgba(201,155,46,0.34)',
                  color: isLight ? '#24170E' : 'white',
                }}
              >
                {cta2Text}
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
            >
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="text-center rounded-xl px-3 py-2.5"
                  style={{
                    background: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(201,155,46,0.24)',
                  }}
                >
                  <div className="font-display font-bold text-xl sm:text-2xl text-primary">
                    {stat.label === 'Services' || stat.label === 'Services Offered' ? '25+' : stat.value}
                  </div>
                  <div className="text-[11px] sm:text-xs mt-0.5" style={{ color: isLight ? '#573E2B' : '#E2D8CB' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right column: Celestial Vedic Zodiac & Vastu Compass */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 flex items-center justify-center relative"
          >
            <div className="relative w-56 h-56 sm:w-80 sm:h-80 lg:w-[420px] lg:h-[420px] flex items-center justify-center">
              {/* Soft warm halo */}
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(201,155,46,0.16) 0%, rgba(196,81,29,0.06) 52%, transparent 74%)',
                }}
              />

              {/* Rotating outer Vedic Astrology Compass */}
              <svg viewBox="0 0 420 420" className="w-full h-full animate-astro-spin-slow" aria-hidden="true">
                <defs>
                  <linearGradient id="heroGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E5C168" />
                    <stop offset="50%" stopColor="#C99B2E" />
                    <stop offset="100%" stopColor="#B85322" />
                  </linearGradient>
                </defs>
                <g fill="none" stroke="url(#heroGoldRing)">
                  <circle cx="210" cy="210" r="196" strokeWidth="1.4" strokeOpacity="0.6" />
                  <circle cx="210" cy="210" r="184" strokeWidth="0.9" strokeDasharray="3 5" strokeOpacity="0.55" />
                  <circle cx="210" cy="210" r="154" strokeWidth="1.2" strokeOpacity="0.5" />
                  <circle cx="210" cy="210" r="122" strokeWidth="0.9" strokeOpacity="0.45" />
                  {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => (
                    <line
                      key={deg}
                      x1="210"
                      y1="26"
                      x2="210"
                      y2="56"
                      strokeWidth="1.1"
                      strokeOpacity="0.6"
                      transform={`rotate(${deg} 210 210)`}
                    />
                  ))}
                  {Array.from({ length: 12 }, (_, i) => i * 30 + 15).map((deg) => (
                    <circle
                      key={`d-${deg}`}
                      cx="210"
                      cy="41"
                      r="2.4"
                      fill="#C99B2E"
                      fillOpacity="0.65"
                      stroke="none"
                      transform={`rotate(${deg} 210 210)`}
                    />
                  ))}
                </g>
                {/* Cardinal Vastu direction labels etched in gold */}
                <g
                  fill={isLight ? '#8A5A12' : '#E5C168'}
                  fontSize="11"
                  fontWeight="600"
                  textAnchor="middle"
                  style={{ fontFamily: 'var(--font-cinzel), Cinzel, serif', letterSpacing: '0.12em' }}
                >
                  <text x="210" y="76">N</text>
                  <text x="344" y="214">E</text>
                  <text x="210" y="352">S</text>
                  <text x="76" y="214">W</text>
                </g>
              </svg>

              {/* Counter-rotating inner Sri-Yantra geometry */}
              <svg
                viewBox="0 0 280 280"
                className="absolute inset-0 m-auto w-[62%] h-[62%] animate-astro-spin-reverse"
                aria-hidden="true"
              >
                <g fill="none" stroke="#C99B2E" strokeWidth="1.2" strokeOpacity="0.62">
                  <circle cx="140" cy="140" r="102" />
                  <polygon points="140,42 224,188 56,188" />
                  <polygon points="140,238 56,92 224,92" />
                  <rect x="82" y="82" width="116" height="116" strokeOpacity="0.45" />
                  <rect x="82" y="82" width="116" height="116" transform="rotate(45 140 140)" strokeOpacity="0.45" />
                </g>
              </svg>

              {/* Center emblem: warm brushed-gold medallion with sacred Om */}
              <div
                className="absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center shadow-lg"
                style={{
                  background: isLight
                    ? 'linear-gradient(145deg, #FFFFFF 0%, #FAF0DD 100%)'
                    : 'linear-gradient(145deg, #3E2716 0%, #21150C 100%)',
                  border: '2px solid rgba(201,155,46,0.55)',
                  boxShadow: '0 12px 32px rgba(201,155,46,0.22), inset 0 1px 0 rgba(255,255,255,0.8)',
                }}
              >
                <span
                  className="text-4xl sm:text-5xl leading-none font-hindi"
                  style={{ color: '#C4511D' }}
                >
                  ॐ
                </span>
                <span
                  className="font-accent text-[9px] sm:text-[10px] tracking-[0.2em] uppercase mt-1"
                  style={{ color: '#A3771A' }}
                >
                  Vastu • Jyotish
                </span>
              </div>

              {/* Floating pill accents filling corners cleanly */}
              <div
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm absolute top-5 -left-2"
                style={{
                  background: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(30,21,16,0.92)',
                  border: `1px solid ${isLight ? 'rgba(201,155,46,0.3)' : 'rgba(226,185,86,0.4)'}`,
                  color: isLight ? '#573E2B' : '#F2E6D2',
                }}
              >
                <span className="w-2 h-2 rounded-full bg-gold" />
                16 Vastu Zones
              </div>
              <div
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm absolute bottom-6 -right-2"
                style={{
                  background: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(30,21,16,0.92)',
                  border: `1px solid ${isLight ? 'rgba(201,155,46,0.3)' : 'rgba(226,185,86,0.4)'}`,
                  color: isLight ? '#573E2B' : '#F2E6D2',
                }}
              >
                <span className="w-2 h-2 rounded-full bg-primary" />
                Kundli &amp; Numerology
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
