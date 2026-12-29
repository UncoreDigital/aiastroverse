/**
 * Synastry configuration: aspect definitions, configurable orb matrix by
 * planetary tier, visual styling tokens, and relationship category mapping.
 *
 * Keeping orbs in a standalone module makes tuning transparent and auditable.
 */

export const SYNASTRY_ASPECTS = Object.freeze([
  {
    id: 'conjunction',
    name: 'Conjunction',
    symbol: '☌',
    angle: 0,
    baseOrb: 8,
    tone: 'blended',
    toneLabel: 'Blended / Intense',
    color: '#dfc07a',
    dashArray: null,
    summary: 'Two placements occupy nearly the same ecliptic longitude and merge their expression.',
  },
  {
    id: 'sextile',
    name: 'Sextile',
    symbol: '⚹',
    angle: 60,
    baseOrb: 5,
    tone: 'harmonious',
    toneLabel: 'Supportive',
    color: '#88c5b4',
    dashArray: '4 3',
    summary: 'A 60° geometric angle traditionally associated with ease, curiosity, and cooperation.',
  },
  {
    id: 'square',
    name: 'Square',
    symbol: '□',
    angle: 90,
    baseOrb: 6,
    tone: 'dynamic',
    toneLabel: 'Dynamic / Tension',
    color: '#d9956e',
    dashArray: '2 2',
    summary: 'A 90° angle traditionally linked with friction, differing instincts, and active adjustment.',
  },
  {
    id: 'trine',
    name: 'Trine',
    symbol: '△',
    angle: 120,
    baseOrb: 7,
    tone: 'harmonious',
    toneLabel: 'Flowing',
    color: '#b7a9e6',
    dashArray: null,
    summary: 'A 120° angle connecting signs of the same element, traditionally associated with natural flow.',
  },
  {
    id: 'opposition',
    name: 'Opposition',
    symbol: '☍',
    angle: 180,
    baseOrb: 8,
    tone: 'dynamic',
    toneLabel: 'Polarizing / Mirroring',
    color: '#d47c8e',
    dashArray: '6 3',
    summary: 'A 180° angle across the wheel highlighting polarity, attraction through contrast, and balance.',
  },
]);

export const SYNASTRY_ASPECT_MAP = Object.freeze(
  Object.fromEntries(SYNASTRY_ASPECTS.map((asp) => [asp.id, asp]))
);

/**
 * Planetary orb tiers used for cross-chart synastry.
 * - Luminaries (Sun, Moon) and Ascendant receive slightly wider sensitivity
 *   because traditional astrology treats them as primary chart anchors.
 * - Personal planets (Mercury, Venus, Mars) use standard synastry orbs.
 * - Social planets (Jupiter, Saturn) use moderately tight orbs.
 * - Outer planets (Uranus, Neptune, Pluto) use tighter orbs to avoid broad
 *   generational aspects drowning out personal connections.
 */
export const BODY_TIERS = Object.freeze({
  sun: 'luminary',
  moon: 'luminary',
  ascendant: 'angle',
  mercury: 'personal',
  venus: 'personal',
  mars: 'personal',
  jupiter: 'social',
  saturn: 'social',
  uranus: 'outer',
  neptune: 'outer',
  pluto: 'outer',
});

/**
 * Maximum orb adjustments (added to or subtracted from aspect `baseOrb`)
 * keyed by the highest/lowest tier pair participating in the aspect.
 * Clamped to [minOrb, maxOrb] for deterministic, bounded behavior.
 */
export const ORB_CONFIG = Object.freeze({
  minOrb: 2,
  maxOrb: 9,
  tierAdjustments: Object.freeze({
    luminary: 1,
    angle: 0,
    personal: 0,
    social: -1,
    outer: -2,
  }),
  /**
   * Optional per-aspect orb caps when two outer planets aspect one another,
   * preventing slow generational cycles from inflating aspect counts.
   */
  outerToOuterMaxOrb: 3.5,
  /**
   * Slightly tighter orb cap for Ascendant contacts because small birth-time
   * rounding differences shift the Ascendant roughly 1° every 4 minutes.
   */
  ascendantMaxOrb: 6,
});

/**
 * Relationship report categories in presentation order.
 */
export const SYNASTRY_CATEGORIES = Object.freeze([
  {
    id: 'emotional',
    title: 'Emotional Connection',
    shortLabel: 'Emotional',
    anchorBodies: ['moon'],
    description: 'How both people express feelings, seek comfort, and respond to vulnerability.',
  },
  {
    id: 'communication',
    title: 'Communication',
    shortLabel: 'Communication',
    anchorBodies: ['mercury'],
    description: 'Mental pacing, listening habits, conversation style, and mutual understanding.',
  },
  {
    id: 'romance',
    title: 'Romance & Affection',
    shortLabel: 'Romance',
    anchorBodies: ['venus'],
    description: 'How affection is given and received, shared aesthetic tastes, and relational warmth.',
  },
  {
    id: 'attraction',
    title: 'Attraction & Energy',
    shortLabel: 'Attraction',
    anchorBodies: ['mars'],
    description: 'Motivation, physical pacing, assertiveness, and how both people handle sparks or friction.',
  },
  {
    id: 'longTerm',
    title: 'Long-Term Dynamics',
    shortLabel: 'Long-Term',
    anchorBodies: ['saturn'],
    description: 'Themes of responsibility, steadiness, boundaries, pacing, and mutual accountability.',
  },
  {
    id: 'growth',
    title: 'Growth & Expansion',
    shortLabel: 'Growth',
    anchorBodies: ['jupiter'],
    description: 'Optimism, shared learning, encouragement, and room to explore new horizons.',
  },
  {
    id: 'identity',
    title: 'Identity & First Impressions',
    shortLabel: 'Identity',
    anchorBodies: ['sun', 'ascendant'],
    description: 'Core vitality, self-expression, and—when birth times are known—rising-sign rapport.',
  },
]);

export const SYNASTRY_CATEGORY_MAP = Object.freeze(
  Object.fromEntries(SYNASTRY_CATEGORIES.map((cat) => [cat.id, cat]))
);

/**
 * Optional future Supabase table specification (documentation/save-ready metadata).
 * Kept distinct from `compatibility_reports` (which stores 78 Sun-sign scores) so
 * synastry never invents numeric compatibility scores where none are warranted.
 */
export const FUTURE_SYNASTRY_SCHEMA_NOTES = Object.freeze({
  table: 'synastry_reports',
  reasonSeparateFromCompatibilityReports:
    'The existing compatibility_reports table requires a numeric overall_score (0–100) tailored to the 78 Sun-sign pairing model. Full natal synastry reports are qualitative aspect-based comparisons and should not fabricate an overall score.',
  suggestedColumns: [
    'id (uuid primary key)',
    'user_id (uuid references auth.users)',
    'person_a_label (text)',
    'person_b_label (text)',
    'person_a_birth_meta (jsonb, opt-in only)',
    'person_b_birth_meta (jsonb, opt-in only)',
    'aspect_summary (jsonb)',
    'report_payload (jsonb)',
    'created_at (timestamptz)',
  ],
  privacyModel:
    'Row Level Security scoped to auth.uid(); no automatic saving, no anonymous access, no localStorage persistence.',
});
