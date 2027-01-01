/**
 * Plain-Language Personalised Daily Transit-to-Natal Synthesis Engine.
 *
 * Strictly reuses Phase 1 (`calculateTransitsToNatal`, `SIGN_TRADITIONAL_RULER`)
 * and Phase 2 (`computeDailySkySnapshot`, `getKolkataNoonUtc`, `transitRules.js`).
 *
 * Primary prose stays concise, human, and free of aspect/degree/orb dumps.
 * Full mathematical provenance remains intact inside `rankedTransits` and
 * expandable UI drawers.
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
import { dedupeSentences, withArticle } from '../interpretation/copyHelpers.js';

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
  const chartRulerId =
    ascSignIndex !== null
      ? SIGN_TRADITIONAL_RULER[natalChart.angles.ascendant.signId]
      : SIGN_TRADITIONAL_RULER[natalChart.bigThree.sun.signId];
  const chartRulerSource =
    ascSignIndex !== null ? 'Ascendant ruler' : 'Sun-sign ruler (birth time unknown)';

  const rawHits = calculateTransitsToNatal(natalChart, dateUtc, {
    orbLimit: PERSONAL_TRANSIT_ORBS.defaultOrbLimit,
    includeMoonTransit: true,
    includeOuterTransits: true,
    includeOuterNatal: true,
    includeAngles: !timeUnknown && Boolean(natalChart.angles),
    maxResults: 32,
  });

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
      }${hit.transitedHouse ? `, House ${hit.transitedHouse}` : ''}) forms ${withArticle(
        hit.aspectName.toLowerCase()
      )} (${hit.orb}° orb${hit.applyingStatus ? `, ${hit.applyingStatus}` : ''}) to your natal ${hit.natalBody} in ${hit.natalSign}.`;
      return {
        hit,
        score,
        factor: makeFactor(hit, score, rationale, limitNote),
      };
    })
    .sort((a, b) => b.score - a.score || a.hit.orb - b.hit.orb);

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

  // 1. Personal Overview (plain English, no orb/degree dump)
  const overviewText = dedupeSentences([
    lead
      ? `Today’s strongest personal pull brings ${PLANET_SIGNIFICATIONS[lead.hit.transitBodyId].domain} to the front, ${ASPECT_DYNAMICS[lead.hit.aspectId].impact}.`
      : 'Nothing unusually intense presses on your chart today, making it a solid day for steady routines.',
    rulerHouse
      ? `Your energy naturally circles around ${WHOLE_SIGN_HOUSE_FOCUS[rulerHouse].name}.`
      : null,
    moonHouseToday
      ? `Emotionally, you will feel things most around ${WHOLE_SIGN_HOUSE_FOCUS[moonHouseToday].arena}.`
      : `Pace favours ${skySnapshot.lunar.phaseEnergy}.`,
  ]);

  sections.overview = {
    title: 'Today at a Glance',
    text: overviewText,
    factors: lead ? [lead.factor] : [],
  };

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
    const text = dedupeSentences(compose(topHit, housePlanets));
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
        rationale: `${p.name} moves through your natal House ${p.natalHouse} (${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].name}).`,
        limitation: null,
      });
    }

    sections[id] = { title, text, factors };
  };

  buildDomain({
    id: 'career',
    title: 'Work & Decisions',
    targetBodies: ['midheaven', 'saturn', 'sun'],
    targetHouses: [10, 6],
    compose: (top, housePlanets) => {
      if (top) {
        return [
          `Work choices today centre on ${PLANET_SIGNIFICATIONS[top.hit.transitBodyId].domain}.`,
          top.hit.aspectId === 'square' || top.hit.aspectId === 'opposition'
            ? 'Trim competing tasks before committing to new deadlines.'
            : 'Use the clearer footing to finish one meaningful piece of work.',
        ];
      }
      const p = housePlanets[0];
      return [
        `Keep your work rhythm ${SIGN_EXPRESSION_MODES[p.signId].style} around ${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].arena}.`,
      ];
    },
  });

  buildDomain({
    id: 'relationships',
    title: 'People & Relationships',
    targetBodies: ['venus', 'moon', 'mars', 'ascendant'],
    targetHouses: [7, 5, 11],
    compose: (top, housePlanets) => {
      if (top) {
        return [
          `Close conversations highlight ${PLANET_SIGNIFICATIONS[top.hit.transitBodyId].shortRole} today—${ASPECT_DYNAMICS[top.hit.aspectId].guidance}.`,
        ];
      }
      const p = housePlanets[0];
      return [
        `Notice how energy flows around ${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].arena} with the people closest to you.`,
      ];
    },
  });

  buildDomain({
    id: 'money',
    title: 'Money & Priorities',
    targetBodies: ['venus', 'jupiter', 'saturn'],
    targetHouses: [2, 8],
    compose: (top, housePlanets) => {
      if (top) {
        return [
          'Double-check commitments around spending, sharing, or long-term value before saying yes.',
        ];
      }
      const p = housePlanets[0];
      return [
        `Practical choices around ${WHOLE_SIGN_HOUSE_FOCUS[p.natalHouse].arena} respond well to calm planning.`,
      ];
    },
  });

  buildDomain({
    id: 'wellbeing',
    title: 'Energy & Rest',
    targetBodies: ['moon', 'neptune'],
    targetHouses: [4, 12],
    compose: (top) => [
      top
        ? 'Your patience with noise may run thinner than usual—keep obligations lighter where you can.'
        : 'Give yourself a quiet stretch tonight to reset properly.',
    ],
  });

  const supportiveHits = ranked.filter(
    (r) => r.hit.aspectId === 'trine' || r.hit.aspectId === 'sextile' || r.hit.aspectId === 'conjunction'
  );
  if (supportiveHits.length > 0) {
    const topSup = supportiveHits[0];
    sections.growth = {
      title: 'Where Things Come Easier',
      text: `Momentum opens up naturally around ${PLANET_SIGNIFICATIONS[topSup.hit.transitBodyId].domain}. Take advantage of it instead of saving everything for later.`,
      factors: supportiveHits.slice(0, 2).map((s) => s.factor),
    };
  }

  const tenseHits = ranked.filter(
    (r) => r.hit.aspectId === 'square' || r.hit.aspectId === 'opposition'
  );
  if (tenseHits.length > 0) {
    const topTense = tenseHits[0];
    sections.challenges = {
      title: 'What to Watch For',
      text: `Expect mild friction around ${PLANET_SIGNIFICATIONS[topTense.hit.transitBodyId].shortRole}—${ASPECT_DYNAMICS[topTense.hit.aspectId].guidance}.`,
      factors: tenseHits.slice(0, 2).map((t) => t.factor),
    };
  }

  const guidanceCue = lead
    ? ASPECT_DYNAMICS[lead.hit.aspectId].guidance
    : rulerPlacement
    ? SIGN_EXPRESSION_MODES[rulerPlacement.signId].cue
    : 'keep focus uncluttered';
  sections.guidance = {
    title: 'Best Move Today',
    text: `${guidanceCue[0].toUpperCase()}${guidanceCue.slice(1)}.`,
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
          'Without a birth time, life-area emphasis and exact timing nuances are omitted rather than guessed.',
          natalChart.placementMap?.moon?.signUncertain
            ? 'Your Moon shifted signs on your birth date, so Moon-specific notes are excluded.'
            : 'Emotional timing is approximate without a birth time.',
        ]
      : natalChart.angles?.highLatitudeWarning
      ? [natalChart.angles.highLatitudeNote]
      : [],
    disclaimer:
      'Calculated locally from your birth chart and current sky positions. Offered for personal reflection, not guaranteed events.',
  };
}
