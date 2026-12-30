/**
 * Structured traditional astrology rule atoms for dynamic daily transit composition.
 *
 * IMPORTANT: Contains NO pre-written daily horoscope paragraphs or rotating strings.
 * Each entry is an atomic signification (planet, house, sign mode, aspect dynamic,
 * or lunar phase modifier) combined strictly from actual calculated positions.
 */

export const PLANET_SIGNIFICATIONS = Object.freeze({
  sun: {
    name: 'Sun',
    domain: 'vitality, clarity, and primary focus',
    shortRole: 'core focus',
    retrogradeNote: null,
  },
  moon: {
    name: 'Moon',
    domain: 'emotional tone, intuition, and daily needs',
    shortRole: 'emotional rhythm',
    retrogradeNote: null,
  },
  mercury: {
    name: 'Mercury',
    domain: 'communication, planning, and mental processing',
    shortRole: 'communication & planning',
    retrogradeNote: 'retrograde Mercury encourages reviewing messages, schedules, and assumptions carefully before committing',
  },
  venus: {
    name: 'Venus',
    domain: 'connection, aesthetics, values, and harmony',
    shortRole: 'values & harmony',
    retrogradeNote: 'retrograde Venus turns attention toward reassessing personal values, boundaries, and existing bonds',
  },
  mars: {
    name: 'Mars',
    domain: 'initiative, physical drive, and assertiveness',
    shortRole: 'energy & initiative',
    retrogradeNote: 'retrograde Mars slows direct pushes and favours recalibrating strategy before acting',
  },
  jupiter: {
    name: 'Jupiter',
    domain: 'perspective, learning, and constructive expansion',
    shortRole: 'growth & perspective',
    retrogradeNote: 'retrograde Jupiter encourages internal reflection on priorities before expanding outward',
  },
  saturn: {
    name: 'Saturn',
    domain: 'structure, accountability, and durable pacing',
    shortRole: 'structure & discipline',
    retrogradeNote: 'retrograde Saturn invites reviewing existing commitments and tightening practical foundations',
  },
  uranus: {
    name: 'Uranus',
    domain: 'innovation, independence, and fresh angles',
    shortRole: 'change & originality',
    retrogradeNote: 'retrograde Uranus internalizes restlessness, favouring quiet rethinking over abrupt disruption',
  },
  neptune: {
    name: 'Neptune',
    domain: 'imagination, empathy, and subtle perception',
    shortRole: 'intuition & imagination',
    retrogradeNote: 'retrograde Neptune gently strips back idealisation so impressions can be checked against facts',
  },
  pluto: {
    name: 'Pluto',
    domain: 'depth, focus, and meaningful transformation',
    shortRole: 'depth & renewal',
    retrogradeNote: 'retrograde Pluto shifts transformation inward toward honest self-examination',
  },
});

export const WHOLE_SIGN_HOUSE_FOCUS = Object.freeze({
  1: { name: '1st House', theme: 'self-direction, presence, and personal energy', arena: 'personal initiative' },
  2: { name: '2nd House', theme: 'finances, tangible resources, and personal values', arena: 'resources and priorities' },
  3: { name: '3rd House', theme: 'conversations, writing, errands, and close community', arena: 'everyday dialogue' },
  4: { name: '4th House', theme: 'home, private foundations, and emotional security', arena: 'home and rest' },
  5: { name: '5th House', theme: 'creativity, joy, romance, and playful expression', arena: 'creative expression' },
  6: { name: '6th House', theme: 'daily work, routines, service, and wellbeing', arena: 'work routines' },
  7: { name: '7th House', theme: 'partnerships, collaboration, and one-to-one agreements', arena: 'close partnerships' },
  8: { name: '8th House', theme: 'shared resources, deeper trust, and emotional honesty', arena: 'shared commitments' },
  9: { name: '9th House', theme: 'learning, big-picture meaning, travel, and philosophy', arena: 'learning and horizon' },
  10: { name: '10th House', theme: 'career, public visibility, and long-term direction', arena: 'career and goals' },
  11: { name: '11th House', theme: 'friendships, networks, and collective aspirations', arena: 'community ties' },
  12: { name: '12th House', theme: 'rest, solitude, closure, and inner reflection', arena: 'quiet reflection' },
});

export const SIGN_EXPRESSION_MODES = Object.freeze({
  aries: { style: 'direct and initiating', cue: 'take decisive first steps without rushing past details' },
  taurus: { style: 'steady and grounded', cue: 'favour durable choices and unhurried pacing' },
  gemini: { style: 'curious and adaptable', cue: 'ask clarifying questions and keep options tidy' },
  cancer: { style: 'protective and intuitive', cue: 'check emotional comfort before over-extending' },
  leo: { style: 'warm and expressive', cue: 'lead sincerely while leaving room for others' },
  virgo: { style: 'analytical and practical', cue: 'focus on useful refinements rather than perfection' },
  libra: { style: 'balanced and diplomatic', cue: 'weigh competing views transparently' },
  scorpio: { style: 'focused and perceptive', cue: 'prioritize depth, trust, and clear boundaries' },
  sagittarius: { style: 'expansive and candid', cue: 'connect vision to one concrete step' },
  capricorn: { style: 'structured and patient', cue: 'honour realistic timelines and steady follow-through' },
  aquarius: { style: 'independent and inventive', cue: 'test fresh ideas while staying empathetic' },
  pisces: { style: 'empathetic and imaginative', cue: 'balance creative openness with simple anchors' },
});

export const ASPECT_DYNAMICS = Object.freeze({
  conjunction: {
    label: 'conjunction',
    tone: 'blended',
    phrase: 'merges with',
    impact: 'concentrating both themes into one focal point',
    guidance: 'channel concentrated focus deliberately toward one priority',
  },
  sextile: {
    label: 'sextile',
    tone: 'supportive',
    phrase: 'supports',
    impact: 'opening constructive room for cooperation and curiosity',
    guidance: 'act lightly on small openings that invite collaboration',
  },
  square: {
    label: 'square',
    tone: 'challenging',
    phrase: 'presses against',
    impact: 'creating productive friction that calls for adjustment',
    guidance: 'pause before reacting and trim competing demands',
  },
  trine: {
    label: 'trine',
    tone: 'supportive',
    phrase: 'flows naturally with',
    impact: 'easing momentum between both areas',
    guidance: 'use natural ease to advance meaningful unfinished work',
  },
  opposition: {
    label: 'opposition',
    tone: 'challenging',
    phrase: 'mirrors across from',
    impact: 'highlighting polarity that asks for balanced compromise',
    guidance: 'listen to both sides of any tug-of-war before deciding',
  },
});

export const LUNAR_PHASE_MODIFIERS = Object.freeze({
  'new-moon': { label: 'New Moon', energy: 'quiet initiation and setting fresh intentions' },
  'waxing-crescent': { label: 'Waxing Crescent', energy: 'gathering momentum and clarifying early steps' },
  'first-quarter': { label: 'First Quarter', energy: 'active decision-making and adjusting plans' },
  'waxing-gibbous': { label: 'Waxing Gibbous', energy: 'refining effort before full visibility' },
  'full-moon': { label: 'Full Moon', energy: 'heightened awareness, culmination, and clarity' },
  'waning-gibbous': { label: 'Waning Gibbous', energy: 'sharing insights and integrating lessons' },
  'last-quarter': { label: 'Last Quarter', energy: 'releasing friction and trimming excess commitments' },
  'waning-crescent': { label: 'Waning Crescent', energy: 'rest, quiet integration, and clearing space' },
});
