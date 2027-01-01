/**
 * Structured local interpretation dataset for the Cosmic Calendar.
 * Separates factual astronomy from concise, plain-English reflections.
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
    theme: 'main focus and energy',
    reflection: 'Which single priority deserves your clearest effort today?',
  },
  moon: {
    name: 'Moon',
    symbol: '☽',
    theme: 'mood and everyday comfort',
    reflection: 'What small break helps you reset properly?',
  },
  mercury: {
    name: 'Mercury',
    symbol: '☿',
    theme: 'conversations, planning, and details',
    reflection: 'Which message or schedule deserves a quick second check?',
  },
  venus: {
    name: 'Venus',
    symbol: '♀',
    theme: 'closeness, comfort, and fairness',
    reflection: 'Where would simple honesty make things feel easier?',
  },
  mars: {
    name: 'Mars',
    symbol: '♂',
    theme: 'momentum, drive, and impatience',
    reflection: 'Where can steady action replace rushing?',
  },
  jupiter: {
    name: 'Jupiter',
    symbol: '♃',
    theme: 'perspective and widening options',
    reflection: 'What gets simpler when you zoom out?',
  },
  saturn: {
    name: 'Saturn',
    symbol: '♄',
    theme: 'patience, limits, and steady follow-through',
    reflection: 'Which small routine takes pressure off next week?',
  },
  uranus: {
    name: 'Uranus',
    symbol: '♅',
    theme: 'fresh angles and breaking stale habits',
    reflection: 'What small change keeps a tired routine workable?',
  },
  neptune: {
    name: 'Neptune',
    symbol: '♆',
    theme: 'imagination and checking assumptions',
    reflection: 'Where do your feelings need a quick fact check?',
  },
  pluto: {
    name: 'Pluto',
    symbol: '♇',
    theme: 'honesty and letting go of control',
    reflection: 'What outdated habit are you ready to drop?',
  },
});

export const LUNAR_EVENT_COPY = Object.freeze({
  'new-moon': {
    astronomy:
      'Conjunction in ecliptic longitude between the Sun and Moon; the nearside is unlit from Earth.',
    interpretation:
      'Good timing for a quiet reset—pick one practical intention instead of rewriting everything.',
    reflection: 'Choose one realistic goal for the next two weeks.',
  },
  'first-quarter': {
    astronomy:
      'Eastern quadrature (90° elongation); the right half of the lunar disc appears illuminated in the Northern Hemisphere.',
    interpretation:
      'Plans often hit small roadblocks here—adjust the approach and keep moving steadily.',
    reflection: 'What small tweak keeps your current plan moving?',
  },
  'full-moon': {
    astronomy:
      'Opposition between Sun and Moon (~180° elongation); Earth lies nearly between them, lighting ~100% of the visible face.',
    interpretation:
      'Feelings and loose ends show up more clearly right now—pause before making impulsive calls.',
    reflection: 'What feels ready to wrap up cleanly this week?',
  },
  'last-quarter': {
    astronomy:
      'Western quadrature (270° elongation); the left half of the lunar disc appears illuminated in the Northern Hemisphere.',
    interpretation:
      'Better for trimming clutter and unfinished obligations than launching something brand new.',
    reflection: 'What small task can you drop or delegate today?',
  },
});

export const ASPECT_EVENT_COPY = Object.freeze({
  conjunction: {
    meaning: 'Focus concentrates sharply—both themes show up in the same conversation or choice.',
    reflection: 'Give your attention to one clear priority instead of splitting it.',
  },
  sextile: {
    meaning: 'Small helpful openings appear if you reach out or follow up lightly.',
    reflection: 'Act on a modest tip before it passes.',
  },
  square: {
    meaning: 'Expect mild friction pushing you to adjust an assumption or pace.',
    reflection: 'Slow down before reacting and trim competing demands.',
  },
  trine: {
    meaning: 'Things run slightly smoother—good day to finish work you kept postponing.',
    reflection: 'Use the easier footing to clear a meaningful task.',
  },
  opposition: {
    meaning: 'Two valid needs pull in opposite directions, asking for fair middle ground.',
    reflection: 'Listen properly to the other side before locking into a stance.',
  },
});

export const RETROGRADE_COPY = Object.freeze({
  start: {
    label: 'Stations Retrograde',
    astronomy:
      'From Earth’s vantage point, the planet’s apparent eastward drift against background stars pauses and reverses westward (an optical orbital perspective, not physical reversal).',
    interpretation:
      'Good cue to slow down, revise unfinished work, and double-check details before launching ahead.',
    reflection: 'Review existing commitments before adding fresh ones.',
  },
  end: {
    label: 'Stations Direct',
    astronomy:
      'From Earth’s perspective, the planet’s apparent westward drift pauses and resumes forward eastward motion along the ecliptic.',
    interpretation:
      'Stalled topics gradually loosen up—move forward using what the pause clarified.',
    reflection: 'Carry one practical lesson forward as things pick up.',
  },
});
