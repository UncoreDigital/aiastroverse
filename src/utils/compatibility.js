import { ZODIAC_BY_ID } from '../data/zodiacSigns.js';
import {
  ASPECT_INFO,
  ELEMENT_INSIGHTS,
  ELEMENT_SCORES,
  FEATURED_PAIR_NOTES,
  MODALITY_MODIFIERS,
  MODALITY_NOTES,
} from '../data/compatibilityData.js';

const MIN_SCORE = 52;
const MAX_SCORE = 98;

/**
 * Clamps a numeric score to [MIN_SCORE, MAX_SCORE] and rounds to an integer.
 */
function clampScore(value) {
  return Math.max(MIN_SCORE, Math.min(MAX_SCORE, Math.round(value)));
}

/**
 * Returns a canonical order-independent key for any two strings.
 */
export function getCanonicalPairKey(first, second) {
  return [first, second].sort((a, b) => a.localeCompare(b)).join('-');
}

/**
 * Determines a friendly label for an overall compatibility score.
 */
export function getScoreLabel(score) {
  if (score >= 88) return 'Celestial Harmony';
  if (score >= 78) return 'Strong Alignment';
  if (score >= 68) return 'Balanced Potential';
  return 'Growth-Oriented Spark';
}

/**
 * Calculates deterministic, order-independent zodiac compatibility for any two
 * Western zodiac sign IDs (including same-sign pairings).
 *
 * Scoring formula (purely deterministic, astrology-inspired entertainment):
 * 1. Base score from symmetric Element matrix (Fire/Earth/Air/Water).
 * 2. Modality modifier from symmetric Modality matrix (Cardinal/Fixed/Mutable).
 * 3. Ptolemaic/minor aspect modifier based on shortest ring distance (0..6).
 * 4. Shared-ruler affinity bonus (+2 across categories when two distinct signs
 *    share a traditional planetary ruler, e.g. Venus for Taurus & Libra,
 *    Mercury for Gemini & Virgo).
 * 5. Sub-scores are clamped to [52, 98].
 * 6. Overall = round(0.40 * love + 0.32 * friendship + 0.28 * communication).
 */
export function calculateCompatibility(signAId, signBId) {
  const normA = typeof signAId === 'string' ? signAId.trim().toLowerCase() : '';
  const normB = typeof signBId === 'string' ? signBId.trim().toLowerCase() : '';

  const signA = ZODIAC_BY_ID.get(normA);
  const signB = ZODIAC_BY_ID.get(normB);

  if (!signA || !signB) {
    throw new Error('Please select two valid Western zodiac signs.');
  }

  // Sort canonically so reverse-order selections yield strictly identical results.
  const [first, second] =
    signA.index <= signB.index ? [signA, signB] : [signB, signA];

  const isSameSign = first.id === second.id;
  const elementKey = getCanonicalPairKey(first.element, second.element);
  const modalityKey = getCanonicalPairKey(first.modality, second.modality);
  const pairKey = getCanonicalPairKey(first.id, second.id);

  const rawDistance = Math.abs(first.index - second.index);
  const aspectDistance = Math.min(rawDistance, 12 - rawDistance);

  const base = ELEMENT_SCORES[elementKey];
  const modalityMod = MODALITY_MODIFIERS[modalityKey];
  const aspect = ASPECT_INFO[aspectDistance];
  const sharedRulerBonus = !isSameSign && first.ruler === second.ruler ? 2 : 0;

  const love = clampScore(
    base.love + modalityMod.love + aspect.modifier.love + sharedRulerBonus
  );
  const friendship = clampScore(
    base.friendship +
      modalityMod.friendship +
      aspect.modifier.friendship +
      sharedRulerBonus
  );
  const communication = clampScore(
    base.communication +
      modalityMod.communication +
      aspect.modifier.communication +
      sharedRulerBonus
  );

  const overall = clampScore(love * 0.4 + friendship * 0.32 + communication * 0.28);

  const elementInsight = ELEMENT_INSIGHTS[elementKey];
  const featuredNote = FEATURED_PAIR_NOTES[pairKey] ?? null;

  const tailoredStrength = isSameSign
    ? `Shared ${first.keyword} makes values and instincts immediately recognizable.`
    : `${first.name} brings ${first.keyword}, while ${second.name} contributes ${second.keyword}.`;

  return {
    pairKey,
    signs: [first, second],
    isSameSign,
    aspect: {
      name: aspect.name,
      angle: aspect.angle,
      theme: aspect.theme,
    },
    sharedRuler: first.ruler === second.ruler ? first.ruler : null,
    scores: {
      overall,
      love,
      friendship,
      communication,
    },
    scoreLabel: getScoreLabel(overall),
    summary: featuredNote?.summary ?? elementInsight.summary,
    modalityNote: MODALITY_NOTES[modalityKey],
    strengths: [tailoredStrength, ...elementInsight.strengths.slice(0, 2)],
    challenges: [...elementInsight.challenges],
    advice: featuredNote?.advice ?? elementInsight.advice,
    disclaimer:
      'Compatibility insights are offered as astrology-inspired reflection and entertainment, not scientific relationship predictions.',
  };
}
