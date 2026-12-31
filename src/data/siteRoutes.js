/**
 * Central navigation structure and planned Astrology Academy curriculum slugs.
 * Keeping routes defined in one place guarantees Header, Footer, Homepage,
 * ComingSoonPage, and App router stay strictly synchronized with zero hash URLs.
 */

export const SITE_BASE_URL = 'https://the-cosmic-daily.vercel.app';

export const EXPLORE_LINKS = Object.freeze([
  { to: '/vedic', label: 'Vedic Kundli', desc: 'Sidereal D1, D9, Dasha & Gochar (Lahiri)' },
  { to: '/palm-reading', label: 'Live Palm Reading', desc: 'On-device landmarks & experimental analysis' },
  { to: '/compatibility', label: 'Compatibility', desc: 'Western · 78 Sun-sign pairings' },
  { to: '/synastry', label: 'Relationship Synastry', desc: 'Western · Two-chart comparison' },
  { to: '/tarot', label: 'Tarot', desc: 'Daily draw & full 78-card Arcana' },
  { to: '/moon', label: 'Moon Calendar', desc: 'Astronomical phases in IST' },
  { to: '/cosmic-calendar', label: 'Cosmic Calendar', desc: 'Ingresses, aspects & retrogrades in IST' },
]);

export const MY_SPACE_LINKS = Object.freeze([
  { to: '/my-cosmic-space', label: 'My Cosmic Space', desc: 'Personal dashboard & saved readings' },
  { to: '/vedic', label: 'My Vedic Kundli', desc: 'Primary sidereal chart (Lahiri)' },
  { to: '/birth-chart', label: 'Western Cosmic Profile', desc: 'Separate tropical natal chart' },
  { to: '/journal', label: 'Cosmic Journal', desc: 'Private local reflections (Stage 4)' },
  { to: '/year-ahead', label: 'Your Year Ahead', desc: 'Annual transit forecast (Stage 6)' },
]);

export const ACADEMY_LESSONS = Object.freeze([
  {
    slug: 'what-is-astrology',
    title: 'What Is Astrology?',
    category: 'Foundations',
    summary: 'How traditional astrology weaves sky cycles, symbolism, and self-reflection—and how it differs from astronomy.',
  },
  {
    slug: 'zodiac-signs',
    title: 'Understanding the 12 Zodiac Signs',
    category: 'Foundations',
    summary: 'A structured tour of Aries through Pisces, seasonal rhythm, and symbolic archetypes.',
  },
  {
    slug: 'four-elements',
    title: 'The Four Elements',
    category: 'Foundations',
    summary: 'Fire, Earth, Air, and Water—temperament, balance, and how elemental emphasis shapes a chart.',
  },
  {
    slug: 'three-modalities',
    title: 'The Three Modalities',
    category: 'Foundations',
    summary: 'Cardinal initiation, Fixed endurance, and Mutable adaptability across the zodiac wheel.',
  },
  {
    slug: 'planets',
    title: 'Understanding the Planets',
    category: 'Core Symbols',
    summary: 'Luminaries, personal planets, social cycles, and outer generational currents.',
  },
  {
    slug: 'birth-charts',
    title: 'Introduction to Birth Charts',
    category: 'Chart Reading',
    summary: 'What a natal snapshot captures, why exact birth time and coordinates matter, and tropical longitude.',
  },
  {
    slug: 'twelve-houses',
    title: 'Understanding the 12 Houses',
    category: 'Chart Reading',
    summary: 'The twelve arenas of life around the horizon wheel, anchored in Whole Sign Houses.',
  },
  {
    slug: 'aspects',
    title: 'Planetary Aspects',
    category: 'Chart Reading',
    summary: 'Conjunction, sextile, square, trine, and opposition—how geometric angles shape dialogue between planets.',
  },
  {
    slug: 'sun-moon-rising',
    title: 'Sun Sign vs Moon Sign vs Rising Sign',
    category: 'Big Three',
    summary: 'How your core vitality, emotional interior, and outward horizon presence work together.',
  },
  {
    slug: 'reading-your-chart',
    title: 'How to Read Your Birth Chart',
    category: 'Synthesis',
    summary: 'A step-by-step editorial method for bringing signs, planets, houses, and aspects into one coherent story.',
  },
]);

export const ACADEMY_BY_SLUG = new Map(
  ACADEMY_LESSONS.map((lesson) => [lesson.slug, lesson])
);
