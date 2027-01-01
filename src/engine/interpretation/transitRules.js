/**
 * Structured plain-language astrology rule atoms for dynamic daily readings.
 * Zero pre-written rotating paragraphs; every entry translates directly into
 * ordinary everyday English (no house numbers, orbs, or aspect jargon required).
 */

export const PLANET_SIGNIFICATIONS = Object.freeze({
  sun: {
    name: 'Sun',
    domain: 'your main focus and energy',
    shortRole: 'clear focus',
    retrogradeNote: null,
  },
  moon: {
    name: 'Moon',
    domain: 'your mood and everyday comfort',
    shortRole: 'mood',
    retrogradeNote: null,
  },
  mercury: {
    name: 'Mercury',
    domain: 'conversations, planning, and small details',
    shortRole: 'planning',
    retrogradeNote: 'slow down and re-check messages, schedules, and assumptions before locking anything in',
  },
  venus: {
    name: 'Venus',
    domain: 'closeness, taste, and what feels fair',
    shortRole: 'relationships and values',
    retrogradeNote: 'revisit what you genuinely want from close bonds before making new promises',
  },
  mars: {
    name: 'Mars',
    domain: 'drive, impatience, and taking action',
    shortRole: 'momentum',
    retrogradeNote: 'pause before forcing an issue—re-thinking your approach beats pushing harder right now',
  },
  jupiter: {
    name: 'Jupiter',
    domain: 'perspective and widening options',
    shortRole: 'bigger perspective',
    retrogradeNote: 'step back and check whether your current plans actually fit before saying yes to more',
  },
  saturn: {
    name: 'Saturn',
    domain: 'patience, limits, and steady follow-through',
    shortRole: 'discipline',
    retrogradeNote: 'tighten existing commitments and finish unfinished work before starting something new',
  },
  uranus: {
    name: 'Uranus',
    domain: 'fresh angles and restlessness',
    shortRole: 'change',
    retrogradeNote: 'rethink stale habits quietly rather than making abrupt moves just to break routine',
  },
  neptune: {
    name: 'Neptune',
    domain: 'imagination and reading between the lines',
    shortRole: 'intuition',
    retrogradeNote: 'double-check impressions against real facts before reading too much into them',
  },
  pluto: {
    name: 'Pluto',
    domain: 'honesty and deeper priorities',
    shortRole: 'deep focus',
    retrogradeNote: 'look honestly at habits you have outgrown instead of holding on out of reflex',
  },
});

export const WHOLE_SIGN_HOUSE_FOCUS = Object.freeze({
  1: { name: 'personal energy', theme: 'how you show up and set your own pace', arena: 'your own pace' },
  2: { name: 'money and priorities', theme: 'spending, practical value, and personal comfort', arena: 'money and security' },
  3: { name: 'everyday conversations', theme: 'messages, errands, and quick decisions', arena: 'conversations' },
  4: { name: 'home and privacy', theme: 'emotional rest, family, and quiet space', arena: 'home life' },
  5: { name: 'joy and creativity', theme: 'play, romance, and expressing yourself freely', arena: 'creative fun' },
  6: { name: 'daily work and habits', theme: 'workload, routines, and stamina', arena: 'daily routines' },
  7: { name: 'close partnerships', theme: 'one-on-one trust and fair give-and-take', arena: 'partnerships' },
  8: { name: 'shared trust and depth', theme: 'shared resources and honest conversations', arena: 'shared commitments' },
  9: { name: 'learning and perspective', theme: 'big questions, travel plans, and stepping back', arena: 'the bigger picture' },
  10: { name: 'career and direction', theme: 'work visibility, duties, and long-term goals', arena: 'career goals' },
  11: { name: 'friendships and plans', theme: 'groups, networks, and longer-term ideas', arena: 'friends and goals' },
  12: { name: 'rest and quiet reflection', theme: 'wrapping up loose ends and recharging alone', arena: 'quiet rest' },
});

export const SIGN_EXPRESSION_MODES = Object.freeze({
  aries: { style: 'direct and brisk', cue: 'start with the simplest concrete move instead of over-planning' },
  taurus: { style: 'steady and unhurried', cue: 'stick with choices that actually last' },
  gemini: { style: 'curious and quick', cue: 'ask one sharp clarifying question before deciding' },
  cancer: { style: 'guarded and intuitive', cue: 'check how a choice actually feels before saying yes' },
  leo: { style: 'warm and candid', cue: 'speak plainly while still leaving space for others' },
  virgo: { style: 'practical and exact', cue: 'fix what genuinely helps and skip chasing perfection' },
  libra: { style: 'calm and fair-minded', cue: 'name your preference instead of defaulting to keep the peace' },
  scorpio: { style: 'focused and private', cue: 'keep boundaries clear and watch actions over words' },
  sagittarius: { style: 'honest and broad-minded', cue: 'tie big ideas to one small practical step today' },
  capricorn: { style: 'measured and serious', cue: 'pace your energy around realistic deadlines' },
  aquarius: { style: 'independent and cool-headed', cue: 'test a smarter option without shutting people out' },
  pisces: { style: 'gentle and perceptive', cue: 'protect quiet time so outside stress does not spill in' },
});

export const ASPECT_DYNAMICS = Object.freeze({
  conjunction: {
    label: 'closely aligned',
    tone: 'blended',
    phrase: 'reinforces',
    impact: 'pulling focus sharply onto one priority at a time',
    guidance: 'put your attention into the single thing that matters most right now',
  },
  sextile: {
    label: 'supportive',
    tone: 'supportive',
    phrase: 'works smoothly with',
    impact: 'making small helpful openings easier to spot',
    guidance: 'follow up lightly on a helpful tip or conversation',
  },
  square: {
    label: 'tense',
    tone: 'challenging',
    phrase: 'pushes against',
    impact: 'creating friction that pushes you to adjust your plan',
    guidance: 'pause before reacting and trim competing demands',
  },
  trine: {
    label: 'easy-flowing',
    tone: 'supportive',
    phrase: 'flows naturally with',
    impact: 'taking some drag off work you already started',
    guidance: 'use the smoother momentum to finish an important task cleanly',
  },
  opposition: {
    label: 'balancing',
    tone: 'challenging',
    phrase: 'pulls opposite',
    impact: 'highlighting a trade-off between two competing priorities',
    guidance: 'hear both sides out before locking into one extreme',
  },
});

export const LUNAR_PHASE_MODIFIERS = Object.freeze({
  'new-moon': { label: 'quiet reset', energy: 'keeping plans light and choosing one fresh starting point' },
  'waxing-crescent': { label: 'early build', energy: 'taking small first steps without rushing outcomes' },
  'first-quarter': { label: 'decision point', energy: 'making practical adjustments and clearing roadblocks' },
  'waxing-gibbous': { label: 'fine-tuning', energy: 'refining work already in motion before sharing it' },
  'full-moon': { label: 'high clarity', energy: 'noticing what feels complete and keeping emotions steady' },
  'waning-gibbous': { label: 'sharing lessons', energy: 'talking through what worked and easing off intensity' },
  'last-quarter': { label: 'clearing space', energy: 'dropping extra clutter and tying up loose ends' },
  'waning-crescent': { label: 'quiet recharge', energy: 'resting properly and keeping your schedule uncluttered' },
});
