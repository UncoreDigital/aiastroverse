/**
 * Phase 3 — Genuine Personalised Daily Transit-to-Natal Synthesis Engine.
 *
 * Strictly reuses Phase 1 (`calculateTransitsToNatal`, `SIGN_TRADITIONAL_RULER`)
 * and Phase 2 (`computeDailySkySnapshot`, `getKolkataNoonUtc`, `transitRules.js`).
 *
 * - Evaluates Sun–Pluto + Moon transits against the user's ACTUAL natal chart
 *   (including ASC & MC when birth time is known).
 * - Ranks significant influences via documented deterministic weights.
 * - Composes sections ONLY when supported by real calculated factors.
 * - Zero old static horoscope strings, zero randomness, zero fabricated houses/angles.
 */

import { getKolkataDateKey, isValidIsoDateString } from '../../utils/dateUtils.js';
import { SIGN_TRADITIONAL_RULER } from '../chart/dignities.js';
import { getWholeSignHouseNumber } from '../chart/houses.js';
import { calculateTransitsToNatal } from './transitEngine.js';
import { computeDailySkySnapshot, getKolkataNoonUtc } from './dailyTransitHoroscope.js';
import {
  ASPECT_DYNAMICS,
  PLANET_SIGNIFICATIONS,
  SIGN_EXPRESSION_MODES,
  WHOLE_SIGN_HOUSE_FOCUS,
} from '../interpretation/transitRules.js';
import { withArticle } from '../interpretation/natalSynthesis.js';

export const PERSONAL_TRANSIT_ORBS = Object.freeze({
  defaultOrbLimit: 3.5,
  moonOrbLimit: 2.5,
  outerTransitCap: 2.5,
});

const TRANSIT_BODY_WEIGHTS = Object.freeze({
  pluto: 5.0,
  neptune: 4.5,
  uranus: 4.5,
  saturn: 4.5,
  jupiter: 4.0,
  mars: 3.0,
  sun: 2.5,
  venus: 2.2,
  mercury: 2.0,
  moon: 1.2,
});

const NATAL_TARGET_WEIGHTS = Object.freeze({
  ascendant: 4.5,
  midheaven: 4.5,
  sun: 4.0,
  moon: 4.0,
  mercury: 2.8,
  venus: 2.8,
  mars: 2.8,
  jupiter: 2.0,
  saturn: 2.0,
  uranus: 1.2,
  neptune: 1.2,
  pluto: 1.2,
});

/**
 * Documented deterministic ranking score for a single transit-to-natal aspect.
 */
export function scorePersonalTransit(hit, chartRulerId = null) {
  const orbScore = Math.max(0, 4.0 - hit.orb) * 3.0;
  const bodyWeight = TRANSIT_BODY_WEIGHTS[hit.transitBodyId] ?? 1.5;
  const targetWeight = NATAL_TARGET_WEIGHTS[hit.natalBodyId] ?? 1.5;
  const rulerBonus =
    chartRulerId &&
    (hit.natalBodyId === chartRulerId || hit.transitBodyId === chartRulerId)
      ? 3.5
      : 0;
  const applyingBonus =
    hit.applyingStatus === 'exact'
      ? 4.0
      : hit.applyingStatus === 'applying'
      ? 2.0
      : 0;
  const approxPenalty = hit.approximate ? 2.0 : 0;

  return Math.round((orbScore + bodyWeight + targetWeight + rulerBonus + applyingBonus - approxPenalty) * 10) / 10;
}

function formatApplyingNote(hit) {
  if (hit.applyingStatus === 'exact') return 'exact';
  if (hit.applyingStatus === 'applying') return `applying, ${hit.orb}° orb`;
  if (hit.applyingStatus === 'separating') return `separating, ${hit.orb}° orb`;
  return `${hit.orb}° orb`;
}

function makeFactor(hit, score, rationale, limitation = null) {
  return {
    id: hit.id,
    transitingBody: hit.transitBody,
    transitingBodyId: hit.transitBodyId,
    transitingSymbol: hit.transitSymbol,
    transitingSign: hit.transitSign,
    transitingDegree: hit.transitDegree,
    transitingRetrograde: Boolean(hit.transitRetrograde),
    natalTarget: hit.natalBody,
    natalTargetId: hit.natalBodyId,
    natalSign: hit.natalSign,
    aspect: hit.aspectName,
    aspectSymbol: hit.aspectSymbol,
    aspectId: hit.aspectId,
    orb: hit.orb,
    applyingStatus: hit.applyingStatus,
    transitedHouse: hit.transitedHouse,
    weightScore: score,
    approximate: Boolean(hit.approximate),
    rationale,
    limitation,
  };
}

/**
 * Generates a genuinely personalised daily transit reading for a specific
 * calculated `natalChart` and Asia/Kolkata date key (`YYYY-MM-DD`).
 */
export function buildPersonalisedDailyReading({
  natalChart,
  dateKey = getKolkataDateKey(new Date()),
  skySnapshotOverride = null,
}) {
  if (!natalChart?.placements?.length || !natalChart?.bigThree?.sun) {
    return null;
  }
  if (!isValidIsoDateString(dateKey)) {
    return null;
  }

  const dateUtc = getKolkataNoonUtc(dateKey);
  const skySnapshot = skySnapshotOverride || computeDailySkySnapshot(dateUtc, dateKey);
  if (!skySnapshot?.placements?.length) {
    return null;
  }

  const timeUnknown = Boolean(natalChart.meta?.timeUnknown);
  const ascSignIndex = natalChart.angles?.ascendant?.signIndex ?? null;
  const chartRulerId = ascSignIndex !== null
    ? SIGN_TRADITIONAL_RULER[natalChart.angles.ascendant.signId]
    : SIGN_TRADITIONAL_RULER[natalChart.bigThree.sun.signId];
  const chartRulerSource = ascSignIndex !== null ? 'Ascendant ruler' : 'Sun-sign ruler (birth time unknown)';

  // Calculate Sun–Pluto + Moon transits against natal placements (+ ASC/MC when reliable)
  const rawHits = calculateTransitsToNatal(natalChart, dateUtc, {
    orbLimit: PERSONAL_TRANSIT_ORBS.defaultOrbLimit,
    includeMoonTransit: true,
    includeOuterTransits: true,
    includeOuterNatal: true,
    includeAngles: !timeUnknown && Boolean(natalChart.angles),
    maxResults: 32,
  });

  // Apply stricter orb limits for fast Moon & slow outer planets
  const filteredHits = rawHits.filter((hit) => {
    if (hit.transitBodyId === 'moon' && hit.orb > PERSONAL_TRANSIT_ORBS.moonOrbLimit) {
      return false;
    }
    if (
      ['uranus', 'neptune', 'pluto'].includes(hit.transitBodyId) &&
      hit.orb > PERSONAL_TRANSIT_ORBS.outerTransitCap
    ) {
      return false;
    }
    return true;
  });

  const ranked = filteredHits
    .map((hit) => {
      const score = scorePersonalTransit(hit, chartRulerId);
      const limitNote = hit.approximate
        ? 'Natal Moon degree is approximate because birth time is unknown.'
        : null;
      const rationale = `Transiting ${hit.transitBody} (${hit.transitDegree} ${hit.transitSign}${
        hit.transitRetrograde ? ' ℞' : ''
      }${hit.transitedHouse ? `, your House ${hit.transitedHouse}` : ''}) forms ${withArticle(
        hit.aspectName.toLowerCase()
      )} (${formatApplyingNote(hit)}) to your natal ${hit.natalBody} in ${hit.natalSign}.`;
      return {
        hit,
        score,
        factor: makeFactor(hit, score, rationale, limitNote),
      };
    })
    .sort((a, b) => b.score - a.score || a.hit.orb - b.hit.orb);

  // Transiting houses (strictly computed ONLY when birth time & Ascendant are known)
  const transitingPlacementsInHouses =
    ascSignIndex !== null
      ? skySnapshot.placements.map((p) => ({
          ...p,
          natalHouse: getWholeSignHouseNumber(p.signIndex, ascSignIndex),
        }))
      : [];

  const rulerPlacement = skySnapshot.placementMap[chartRulerId] || null;
  const rulerHouse =
    ascSignIndex !== null && rulerPlacement
      ? getWholeSignHouseNumber(rulerPlacement.signIndex, ascSignIndex)
      : null;

  const moonToday = skySnapshot.placementMap.moon;
  const moonHouseToday =
    ascSignIndex !== null && moonToday
      ? getWholeSignHouseNumber(moonToday.signIndex, ascSignIndex)
      : null;

  const sections = {};
  const lead = ranked[0] || null;

  // 1. Personal Overview (always grounded in real sky + natal chart)
  const overviewParts = [];
  const overviewFactors = [];

  if (lead) {
    const dyn = ASPECT_DYNAMICS[lead.hit.aspectId];
    overviewParts.push(
      `Your strongest calculated influence today is transiting ${lead.hit.transitBody} ${lead.hit.aspectName.toLowerCase()} your natal ${lead.hit.natalBody} (${formatApplyingNote(
        lead.hit
      )}), ${dyn.impact}.`
    );
    overviewFactors.push(lead.factor);
  } else {
    overviewParts.push(
      `No major transiting planets form tight aspects (within configured orbs) to your natal chart at 12:00 IST today, leaving quieter room for steady baseline routines.`
    );
  }

  if (rulerPlacement) {
    overviewParts.push(
      `Your ${chartRulerSource} (${rulerPlacement.name}) travels through ${rulerPlacement.signName} (${rulerPlacement.formattedDegree}${
        rulerPlacement.retrograde ? ' ℞' : ''
      })${rulerHouse ? `, activating your natal ${WHOLE_SIGN_HOUSE_FOCUS[rulerHouse].name}` : ''}.`
    );
  }

  if (moonToday) {
    overviewParts.push(
      `The ${skySnapshot.lunar.phaseLabel} Moon (${skySnapshot.lunar.illuminationPercent}%) sits in ${moonToday.signName}${
        moonHouseToday ? `, colouring your natal ${WHOLE_SIGN_HOUSE_FOCUS[moonHouseToday].name}` : ''
      }.`
    );
  }

  sections.overview = {
    title: 'Personal Overview',
    text: overviewParts.join(' '),
    factors: overviewFactors,
  };

  // Helper to construct domain sections strictly from real supporting transit hits / houses
  const buildDomain = ({ id, title, targetBodies, targetHouses, compose }) => {
    const matchingHits = ranked.filter(
      (r) =>
        targetBodies.includes(r.hit.natalBodyId) ||
        (r.hit.transitedHouse !== null && targetHouses.includes(r.hit.transitedHouse))
    );
    const housePlanets =
      ascSignIndex !== null
        ? transitingPlacementsInHouses.filter(
            (p) =>
              targetHouses.includes(p.natalHouse) &&
              ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'].includes(p.id)
          )
        : [];

    if (matchingHits.length === 0 && housePlanets.length === 0) return;

    const topHit = matchingHits[0] || null;
    const text = compose(topHit, housePlanets);
    const factors = matchingHits.slice(0, 3).map((m) => m.factor);
    if (factors.length === 0 && housePlanets.length > 0) {
      const p = housePlanets[0];
      factors.push({
        id: `house-${id}-${p.id}`,
        transitingBody: p.name,
        transitingBodyId: p.id,
        transitingSymbol: p.symbol,
        transitingSign: p.signName,
        transitingDegree: p.formattedDegree,
        transitingRetrograde: p.retrograde,
        natalTarget: `Natal House ${p.natalHouse}`,
        natalTargetId: `house-${p.natalHouse}`,
        natalSign: natalChart.houses?.[p.natalHouse - 1]?.signName || '',
        aspect: 'House Transit',
        aspectSymbol: '⌂',
        aspectId: 'house',
        orb: null,
        applyingStatus: null,
        transitedHouse: p.natalHouse,
        weightScore: TRANSIT_BODY_WEIGHTS[p.id] ?? 1.5,
        approximate: false,
        rationale: `Transiting ${p.name} moves through your natal ${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].name} (${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].theme}).`,
        limitation: null,
      });
    }

    sections[id] = { title, text, factors };
  };

  // 2. Career & Professional Direction
  buildDomain({
    id: 'career',
    title: 'Career & Professional Direction',
    targetBodies: ['midheaven', 'saturn', 'sun'],
    targetHouses: [10, 6],
    compose: (top, housePlanets) => {
      if (top) {
        return `Transiting ${top.hit.transitBody} ${top.hit.aspectName.toLowerCase()} your natal ${top.hit.natalBody} (${formatApplyingNote(
          top.hit
        )}) spotlights ${PLANET_SIGNIFICATIONS[top.hit.transitBodyId].domain} in your professional decisions${
          top.hit.transitedHouse ? ` via your natal ${WHOLE_SIGN_HOUSE_FOCUS[top.hit.transitedHouse].name}` : ''
        }.`;
      }
      const p = housePlanets[0];
      return `Transiting ${p.name} in ${p.signName} moves through your natal ${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].name} (${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].theme}), highlighting ${withArticle(
        SIGN_EXPRESSION_MODES[p.signId].style
      )} work rhythm.`;
    },
  });

  // 3. Relationships
  buildDomain({
    id: 'relationships',
    title: 'Relationships',
    targetBodies: ['venus', 'moon', 'mars', 'ascendant'],
    targetHouses: [7, 5, 11],
    compose: (top, housePlanets) => {
      if (top) {
        return `Transiting ${top.hit.transitBody} ${top.hit.aspectName.toLowerCase()} your natal ${top.hit.natalBody} (${formatApplyingNote(
          top.hit
        )}) brings ${PLANET_SIGNIFICATIONS[top.hit.transitBodyId].shortRole} into dialogue with your relational style—${ASPECT_DYNAMICS[top.hit.aspectId].guidance}.`;
      }
      const p = housePlanets[0];
      return `Transiting ${p.name} in ${p.signName} activates your natal ${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].name} (${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].theme}).`;
    },
  });

  // 4. Money & Resources
  buildDomain({
    id: 'money',
    title: 'Money & Resources',
    targetBodies: ['venus', 'jupiter', 'saturn'],
    targetHouses: [2, 8],
    compose: (top, housePlanets) => {
      if (top) {
        return `Transiting ${top.hit.transitBody} ${top.hit.aspectName.toLowerCase()} your natal ${top.hit.natalBody} (${formatApplyingNote(
          top.hit
        )}) encourages mindful choices around value, budgets, and durable commitments.`;
      }
      const p = housePlanets[0];
      return `Transiting ${p.name} moves through your natal ${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].name} (${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].theme}), emphasising ${PLANET_SIGNIFICATIONS[p.id].shortRole}.`;
    },
  });

  // 5. Emotional Wellbeing & Reflection
  buildDomain({
    id: 'wellbeing',
    title: 'Emotional Wellbeing & Reflection',
    targetBodies: ['moon', 'neptune'],
    targetHouses: [4, 12],
    compose: (top, housePlanets) => {
      if (top) {
        return `Transiting ${top.hit.transitBody} ${top.hit.aspectName.toLowerCase()} your natal ${top.hit.natalBody} (${formatApplyingNote(
          top.hit
        )}) heightens emotional attentiveness${
          top.hit.approximate ? ' (note: natal Moon timing is approximate without birth time)' : ''
        }; pace obligations gently.`;
      }
      const p = housePlanets[0];
      return `Transiting ${p.name} highlights your natal ${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].name} (${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].theme}), supporting quiet reflection and rest.`;
    },
  });

  // 6. Growth & Opportunities (only supportive/blended ranked hits or H9)
  const supportiveHits = ranked.filter(
    (r) => r.hit.aspectId === 'trine' || r.hit.aspectId === 'sextile' || r.hit.aspectId === 'conjunction'
  );
  if (supportiveHits.length > 0) {
    const topSup = supportiveHits[0];
    sections.growth = {
      title: 'Growth & Opportunities',
      text: `Supportive contact: transiting ${topSup.hit.transitBody} ${topSup.hit.aspectName.toLowerCase()} your natal ${topSup.hit.natalBody} (${formatApplyingNote(
        topSup.hit
      )}) opens constructive room for ${PLANET_SIGNIFICATIONS[topSup.hit.transitBodyId].domain}.`,
      factors: supportiveHits.slice(0, 2).map((s) => s.factor),
    };
  }

  // 7. Challenges & Areas Requiring Attention (only challenging squares/oppositions)
  const tenseHits = ranked.filter(
    (r) => r.hit.aspectId === 'square' || r.hit.aspectId === 'opposition'
  );
  if (tenseHits.length > 0) {
    const topTense = tenseHits[0];
    sections.challenges = {
      title: 'Challenges & Areas Requiring Attention',
      text: `Transiting ${topTense.hit.transitBody} ${topTense.hit.aspectName.toLowerCase()} your natal ${topTense.hit.natalBody} (${formatApplyingNote(
        topTense.hit
      )}) creates productive tension—${ASPECT_DYNAMICS[topTense.hit.aspectId].guidance}.`,
      factors: tenseHits.slice(0, 2).map((t) => t.factor),
    };
  }

  // 8. Practical Guidance
  const guidanceCue = lead
    ? ASPECT_DYNAMICS[lead.hit.aspectId].guidance
    : rulerPlacement
    ? SIGN_EXPRESSION_MODES[rulerPlacement.signId].cue
    : 'keep focus grounded and uncluttered';
  sections.guidance = {
    title: 'Practical Guidance',
    text: `Anchor today’s ${skySnapshot.lunar.phaseLabel} rhythm (${skySnapshot.lunar.phaseEnergy}) with a deliberate step to ${guidanceCue}.`,
    factors: lead ? [lead.factor] : [],
  };

  return {
    dateKey,
    calculationTimestampUtc: skySnapshot.calculationTimestampUtc,
    timePolicy: skySnapshot.timePolicy,
    source: 'The Cosmic Daily (Personalised Transit Engine)',
    birthTimeUnknown: timeUnknown,
    chartRuler: rulerPlacement
      ? {
          id: rulerPlacement.id,
          name: rulerPlacement.name,
          signName: rulerPlacement.signName,
          degree: rulerPlacement.formattedDegree,
          house: rulerHouse,
          source: chartRulerSource,
          retrograde: rulerPlacement.retrograde,
        }
      : null,
    lunarSummary: { ...skySnapshot.lunar, natalHouse: moonHouseToday },
    sections,
    rankedTransits: ranked.map((r) => r.factor),
    limitations: timeUnknown
      ? [
          'Birth time is unknown: Ascendant, Midheaven, natal Whole Sign Houses, and angle transits are intentionally omitted.',
          natalChart.placementMap?.moon?.signUncertain
            ? 'Moon changed zodiac signs on the birth date: natal Moon transits are excluded.'
            : 'Natal Moon transits use local noon (~±6.6° approximate degree).',
        ]
      : natalChart.angles?.highLatitudeWarning
      ? [natalChart.angles.highLatitudeNote]
      : [],
    disclaimer:
      'Transit angles, orbs, applying/separating states, and houses are calculated locally via astronomy-engine. Interpretations represent traditional Western astrology for self-reflection—not scientific predictions or guaranteed events.',
  };
}
