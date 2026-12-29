/**
 * Structured local interpretation dataset for the Cosmic Calendar.
 * Strictly separates factual astronomy descriptions from traditional reflective
 * astrological interpretations. Zero medical, financial, or fear-based claims.
 */

export const EVENT_CATEGORIES = Object.freeze([
  { id: 'all', label: 'All Events' },
  { id: 'lunar', label: 'Lunar Phases' },
  { id: 'ingress', label: 'Sign Ingresses' },
  { id: 'retrograde', label: 'Retrogrades' },
  { id: 'aspect', label: 'Major Aspects' },
]);

export const PLANET_THEMES = Object.freeze({
  sun: {
    name: 'Sun',
    symbol: '☉',
    theme: 'vitality, clarity, and creative direction',
    reflection: 'Where could your energy feel most authentic and steady today?',
  },
  moon: {
    name: 'Moon',
    symbol: '☽',
    theme: 'emotional rhythm, intuition, and comfort',
    reflection: 'What small pause helps your nervous system feel grounded?',
  },
  mercury: {
    name: 'Mercury',
    symbol: '☿',
    theme: 'communication, learning, and everyday thinking',
    reflection: 'Which conversation or detail benefits from a slower second look?',
  },
  venus: {
    name: 'Venus',
    symbol: '♀',
    theme: 'affection, aesthetics, harmony, and personal values',
    reflection: 'What simple pleasure or kind gesture brings warmth today?',
  },
  mars: {
    name: 'Mars',
    symbol: '♂',
    theme: 'initiative, focus, courage, and physical momentum',
    reflection: 'Where can calm, intentional action replace hurried urgency?',
  },
  jupiter: {
    name: 'Jupiter',
    symbol: '♃',
    theme: 'curiosity, learning, growth, and perspective',
    reflection: 'Which horizon feels inviting when you zoom out?',
  },
  saturn: {
    name: 'Saturn',
    symbol: '♄',
    theme: 'structure, patience, craft, and thoughtful boundaries',
    reflection: 'What small routine makes your long-term goals feel lighter?',
  },
  uranus: {
    name: 'Uranus',
    symbol: '♅',
    theme: 'originality, curiosity, and fresh viewpoints',
    reflection: 'Where might a playful experiment unlock a better approach?',
  },
  neptune: {
    name: 'Neptune',
    symbol: '♆',
    theme: 'imagination, empathy, artistry, and quiet wonder',
    reflection: 'How can creative rest restore subtle clarity today?',
  },
  pluto: {
    name: 'Pluto',
    symbol: '♇',
    theme: 'depth, honesty, renewal, and meaningful transitions',
    reflection: 'What outdated expectation are you gently ready to simplify?',
  },
});

export const LUNAR_EVENT_COPY = Object.freeze({
  'new-moon': {
    astronomy:
      'Conjunction in ecliptic longitude between the Sun and Moon; the nearside is unlit from Earth.',
    interpretation:
      'Traditionally viewed as a quiet starting threshold ideal for setting calm intentions and simplifying plans.',
    reflection: 'Write down one modest intention you want to nurture over the next two weeks.',
  },
  'first-quarter': {
    astronomy:
      'Eastern quadrature (90° elongation); the right half of the lunar disc appears illuminated in the Northern Hemisphere.',
    interpretation:
      'Symbolically linked with active adjustment, momentum, and addressing practical steps with steady focus.',
    reflection: 'What small course correction keeps an emerging plan on track?',
  },
  'full-moon': {
    astronomy:
      'Opposition between Sun and Moon (~180° elongation); Earth lies nearly between them, lighting ~100% of the visible face.',
    interpretation:
      'Traditionally regarded as a moment of illumination, clarity, and pausing to appreciate progress made.',
    reflection: 'Notice what feels complete right now and what you are ready to unwind.',
  },
  'last-quarter': {
    astronomy:
      'Western quadrature (270° elongation); the left half of the lunar disc appears illuminated in the Northern Hemisphere.',
    interpretation:
      'Symbolically associated with rebalancing commitments, forgiving loose ends, and clearing space thoughtfully.',
    reflection: 'What small clutter—digital, mental, or scheduled—can you gently let go of?',
  },
});

export const ASPECT_EVENT_COPY = Object.freeze({
  conjunction: {
    meaning:
      'Traditionally signifies a fresh blend of both planetary themes, drawing attention and focus together.',
    reflection: 'Notice where two areas of life invite unified intention today.',
  },
  sextile: {
    meaning:
      'Traditionally seen as a supportive, open angle encouraging creative collaboration and small constructive steps.',
    reflection: 'Lean into an easy opportunity or reach out to share an idea.',
  },
  square: {
    meaning:
      'Traditionally frames productive tension between distinct drives—inviting flexibility and conscious choice.',
    reflection: 'Pause before reacting and ask what thoughtful compromise serves both needs.',
  },
  trine: {
    meaning:
      'Traditionally viewed as an easeful, flowing aspect where similar elements reinforce one another smoothly.',
    reflection: 'Use natural momentum to advance a creative or meaningful task.',
  },
  opposition: {
    meaning:
      'Traditionally highlights perspective and polarity—balancing inner needs with outside viewpoints.',
    reflection: 'Look for calm middle ground rather than choosing extremes.',
  },
});

export const RETROGRADE_COPY = Object.freeze({
  start: {
    label: 'Stations Retrograde',
    astronomy:
      'From Earth’s vantage point, the planet’s apparent eastward drift against background stars pauses and reverses westward (an optical orbital perspective, not physical reversal).',
    interpretation:
      'In traditional astrology, retrograde stations symbolically invite review, revision, reflection, and unhurried patience around that planet’s themes.',
    reflection: 'Slow down slightly to review existing work, notes, or plans before starting fresh commitments.',
  },
  end: {
    label: 'Stations Direct',
    astronomy:
      'From Earth’s perspective, the planet’s apparent westward drift pauses and resumes forward eastward motion along the ecliptic.',
    interpretation:
      'Traditionally seen as a gradual turn toward clearer forward rhythm after a period of thoughtful reassessment.',
    reflection: 'Carry forward one insight gained during the past few weeks as you move ahead.',
  },
});
