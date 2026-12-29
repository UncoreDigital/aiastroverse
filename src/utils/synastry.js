/**
 * Modular Synastry Calculation Engine.
 *
 * Reuses existing astronomy-engine wrappers from `birthChart.js` and
 * wrap-around angular utilities from `cosmicCalendar.js` so there is
 * strictly ONE ephemeris source of truth across The Cosmic Daily.
 */

import {
  BODY_TIERS,
  FUTURE_SYNASTRY_SCHEMA_NOTES,
  ORB_CONFIG,
  SYNASTRY_ASPECTS,
  SYNASTRY_CATEGORIES,
} from '../data/synastryConfig.js';
import { getSynastryAspectInterpretation } from '../data/synastryData.js';
import { calculateNatalChart, validateBirthInput } from './birthChart.js';
import { signedAngleDiff } from './cosmicCalendar.js';
import { getKolkataDateKey } from './dateUtils.js';

/**
 * Validates one person's synastry birth inputs.
 * Wraps the existing `validateBirthInput` and additionally enforces that
 * birth dates cannot be in the future (evaluated against Asia/Kolkata today).
 */
export function validateSynastryInput(input, todayKey = getKolkataDateKey(new Date())) {
  const errors = validateBirthInput(input || {});

  if (!errors.dateOfBirth && input?.dateOfBirth) {
    if (input.dateOfBirth > todayKey) {
      errors.dateOfBirth =
        'Birth date cannot be in the future. Please enter an existing birth date.';
    }
  }

  return errors;
}

/**
 * Returns the wrap-around-safe minimum angular separation [0, 180] between two
 * ecliptic longitudes in degrees (handles 359° <-> 1° = 2° cleanly).
 */
export function getAngularSeparation(lonA, lonB) {
  return Math.abs(signedAngleDiff(lonA, lonB));
}

/**
 * Resolves the configured maximum orb (degrees) for a specific cross-chart
 * planet pair and aspect definition.
 */
export function getSynastryOrb(bodyAId, bodyBId, aspectDef, config = ORB_CONFIG) {
  const tierA = BODY_TIERS[bodyAId] || 'personal';
  const tierB = BODY_TIERS[bodyBId] || 'personal';

  const adjA = config.tierAdjustments[tierA] ?? 0;
  const adjB = config.tierAdjustments[tierB] ?? 0;
  // Take the more generous adjustment when a luminary is involved,
  // while tightening appropriately when both bodies are outer planets.
  let maxOrb;
  if (tierA === 'outer' && tierB === 'outer') {
    maxOrb = Math.min(aspectDef.baseOrb + adjA, config.outerToOuterMaxOrb);
  } else {
    const netAdjustment = Math.max(adjA, adjB) + (Math.min(adjA, adjB) < 0 ? Math.min(adjA, adjB) * 0.5 : 0);
    maxOrb = aspectDef.baseOrb + netAdjustment;
  }

  if (tierA === 'angle' || tierB === 'angle') {
    maxOrb = Math.min(maxOrb, config.ascendantMaxOrb);
  }

  return Math.max(config.minOrb, Math.min(config.maxOrb, maxOrb));
}

/**
 * Extracts reliable comparable points from a calculated natal chart.
 * - Omits bodies flagged `signUncertain` (e.g., Moon on an unknown-time sign-change day).
 * - Includes Ascendant only when `chart.angles?.ascendant` is present (birth time known).
 */
function extractComparablePoints(chart) {
  if (!chart?.placements?.length) return [];

  const points = chart.placements
    .filter((p) => !p.signUncertain && Number.isFinite(p.longitude))
    .map((p) => ({
      id: p.id,
      name: p.name,
      symbol: p.symbol,
      longitude: p.longitude,
      signId: p.signId,
      signName: p.signName,
      formattedDegree: p.formattedDegree,
      retrograde: Boolean(p.retrograde),
      house: p.house ?? null,
    }));

  if (chart.angles?.ascendant && Number.isFinite(chart.angles.ascendant.longitude)) {
    const asc = chart.angles.ascendant;
    points.push({
      id: 'ascendant',
      name: 'Ascendant',
      symbol: 'AC',
      longitude: asc.longitude,
      signId: asc.signId,
      signName: asc.signName,
      formattedDegree: asc.formattedDegree,
      retrograde: false,
      house: 1,
    });
  }

  return points;
}

/**
 * Compares every reliable point in Person A's chart against every reliable point
 * in Person B's chart across the five major Ptolemaic aspects.
 *
 * Duplicate prevention:
 * - Each ordered cross-chart pair `(pointA.id, pointB.id)` is evaluated exactly once.
 * - At most one aspect (the tightest orb within configured bounds) is emitted per pair.
 * - Never fabricates missing Ascendants or uncertain placements.
 *
 * Note on applying/separating status:
 * Static natal-to-natal synastry compares two fixed moments in time, so planets
 * do not move relative to one another; `applyingStatus` is explicitly `null`.
 */
export function calculateSynastryAspects(
  chartA,
  chartB,
  {
    personALabel = 'Person A',
    personBLabel = 'Person B',
    aspectsDef = SYNASTRY_ASPECTS,
    orbConfig = ORB_CONFIG,
  } = {}
) {
  const pointsA = extractComparablePoints(chartA);
  const pointsB = extractComparablePoints(chartB);
  const aspects = [];
  const seenPairs = new Set();

  for (const ptA of pointsA) {
    for (const ptB of pointsB) {
      const pairKey = `${ptA.id}::${ptB.id}`;
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);

      const exactSeparation = getAngularSeparation(ptA.longitude, ptB.longitude);
      let bestMatch = null;

      for (const asp of aspectsDef) {
        const maxOrb = getSynastryOrb(ptA.id, ptB.id, asp, orbConfig);
        const orb = Math.abs(exactSeparation - asp.angle);
        if (orb <= maxOrb && (!bestMatch || orb < bestMatch.orb)) {
          bestMatch = { asp, orb, maxOrb };
        }
      }

      if (!bestMatch) continue;

      const { asp, orb, maxOrb } = bestMatch;
      const meta = getSynastryAspectInterpretation({
        bodyAId: ptA.id,
        bodyBId: ptB.id,
        aspectDef: asp,
        exactSeparation,
        orb,
        signAName: ptA.signName,
        signBName: ptB.signName,
        personALabel,
        personBLabel,
      });

      aspects.push({
        id: `syn-${ptA.id}-${asp.id}-${ptB.id}`,
        bodyAId: ptA.id,
        bodyA: ptA.name,
        bodyASymbol: ptA.symbol,
        bodyASign: ptA.signName,
        bodyADegree: ptA.formattedDegree,
        bodyALongitude: ptA.longitude,
        bodyBId: ptB.id,
        bodyB: ptB.name,
        bodyBSymbol: ptB.symbol,
        bodyBSign: ptB.signName,
        bodyBDegree: ptB.formattedDegree,
        bodyBLongitude: ptB.longitude,
        aspectId: asp.id,
        aspectName: asp.name,
        aspectSymbol: asp.symbol,
        angle: asp.angle,
        color: asp.color,
        dashArray: asp.dashArray,
        tone: asp.tone,
        toneLabel: asp.toneLabel,
        exactSeparation: Math.round(exactSeparation * 100) / 100,
        orb: Math.round(orb * 100) / 100,
        maxOrb: Math.round(maxOrb * 10) / 10,
        applyingStatus: null,
        applyingNote:
          'Not applicable to static natal-to-natal synastry (both charts represent fixed birth instants).',
        category: meta.category,
        astronomyFact: meta.astronomyFact,
        interpretation: meta.interpretation,
        reflection: meta.reflection,
      });
    }
  }

  return aspects.sort((a, b) => a.orb - b.orb);
}

/**
 * Generates a balanced, transparent synastry report built strictly from
 * calculated natal charts and cross-chart aspects.
 */
export function buildSynastryReport({
  personALabel = 'Person A',
  personBLabel = 'Person B',
  chartA,
  chartB,
  aspects = [],
}) {
  if (!chartA || !chartB) {
    return null;
  }

  const timeUnknownA = Boolean(chartA.meta?.timeUnknown);
  const timeUnknownB = Boolean(chartB.meta?.timeUnknown);
  const moonUncertainA = Boolean(chartA.placementMap?.moon?.signUncertain);
  const moonUncertainB = Boolean(chartB.placementMap?.moon?.signUncertain);

  const precisionWarnings = [];
  if (timeUnknownA || timeUnknownB) {
    const names = [
      timeUnknownA ? personALabel : null,
      timeUnknownB ? personBLabel : null,
    ].filter(Boolean);
    precisionWarnings.push(
      `Birth time is unknown for ${names.join(' and ')}. Ascendant (Rising sign), Midheaven, Whole Sign Houses, and Ascendant synastry aspects are intentionally omitted rather than estimated.`
    );
  }
  if (moonUncertainA || moonUncertainB) {
    const names = [
      moonUncertainA ? personALabel : null,
      moonUncertainB ? personBLabel : null,
    ].filter(Boolean);
    precisionWarnings.push(
      `The Moon changed zodiac signs during the birth day for ${names.join(' and ')}. Moon-to-planet aspects involving that chart are excluded so no inaccurate emotional aspects are shown.`
    );
  } else if (timeUnknownA || timeUnknownB) {
    precisionWarnings.push(
      'Without an exact birth time, the Moon is calculated for local noon and can differ by up to ~6° earlier or later on the birth day. Treat tight Moon orbs as approximate.'
    );
  }

  const toneCounts = {
    harmonious: 0,
    blended: 0,
    dynamic: 0,
  };
  for (const asp of aspects) {
    toneCounts[asp.tone] = (toneCounts[asp.tone] || 0) + 1;
  }

  // Build each thematic section directly from matching calculated aspects.
  const categories = SYNASTRY_CATEGORIES.map((catDef) => {
    const matching = aspects.filter((asp) => asp.category === catDef.id);
    const hasMoonUncertainty =
      catDef.id === 'emotional' && (moonUncertainA || moonUncertainB);
    const hasAscendantOmission =
      catDef.id === 'identity' && (timeUnknownA || timeUnknownB);
    const hasNoonMoonApprox =
      catDef.id === 'emotional' &&
      !hasMoonUncertainty &&
      (timeUnknownA || timeUnknownB);

    let precisionStatus = 'full';
    let precisionNote = null;
    if (hasMoonUncertainty) {
      precisionStatus = 'reduced';
      precisionNote =
        'Reduced precision: one or both Moons changed signs on the birth date, so uncertain Moon aspects were excluded.';
    } else if (hasNoonMoonApprox) {
      precisionStatus = 'reduced';
      precisionNote =
        'Approximate Moon precision: local noon was used because birth time is unknown (Moon moves ~13° per day).';
    } else if (hasAscendantOmission) {
      precisionStatus = 'reduced';
      precisionNote =
        'Sun-based identity is complete; Ascendant aspects are omitted because one or both birth times are unknown.';
    }

    const summary =
      matching.length > 0
        ? `Based on ${matching.length} calculated cross-chart ${
            matching.length === 1 ? 'aspect' : 'aspects'
          }, led by ${matching[0].bodyA} ${matching[0].aspectSymbol} ${matching[0].bodyB} (${matching[0].orb.toFixed(1)}° orb).`
        : hasMoonUncertainty
        ? 'No verified aspects could be listed in this section because birth time uncertainty affects the Moon placement.'
        : `No major cross-chart aspects fell within the configured orb for ${catDef.title.toLowerCase()}. Traditional astrology treats quiet sections as neutral space shaped by everyday choices rather than a deficit.`;

    return {
      id: catDef.id,
      title: catDef.title,
      shortLabel: catDef.shortLabel,
      description: catDef.description,
      aspectCount: matching.length,
      aspects: matching,
      precisionStatus,
      precisionNote,
      summary,
    };
  });

  // Natural strengths: tightest harmonious/blended personal & social aspects
  const strengths = aspects
    .filter((a) => a.tone === 'harmonious' || a.tone === 'blended')
    .slice(0, 5)
    .map((a) => ({
      id: a.id,
      heading: `${personALabel}’s ${a.bodyA} ${a.aspectSymbol} ${personBLabel}’s ${a.bodyB} (${a.orb.toFixed(1)}° orb)`,
      detail: a.interpretation,
      category: a.category,
    }));

  // Potential friction points: tightest dynamic aspects (square/opposition)
  const frictionPoints = aspects
    .filter((a) => a.tone === 'dynamic')
    .slice(0, 5)
    .map((a) => ({
      id: a.id,
      heading: `${personALabel}’s ${a.bodyA} ${a.aspectSymbol} ${personBLabel}’s ${a.bodyB} (${a.orb.toFixed(1)}° orb)`,
      detail: a.interpretation,
      category: a.category,
    }));

  // Deduplicated reflective suggestions anchored to the tightest calculated contacts
  const seenReflections = new Set();
  const reflections = [];
  for (const asp of aspects) {
    if (!asp.reflection || seenReflections.has(asp.reflection)) continue;
    seenReflections.add(asp.reflection);
    reflections.push({
      id: `ref-${asp.id}`,
      context: `${asp.bodyA} ${asp.aspectSymbol} ${asp.bodyB}`,
      prompt: asp.reflection,
    });
    if (reflections.length >= 6) break;
  }

  const overview =
    aspects.length === 0
      ? `No cross-chart planetary pairs fell within the configured synastry orbs between ${personALabel} and ${personBLabel}. That does not indicate a lack of connection—it simply means their primary planets form wider angles outside the major Ptolemaic orbs.`
      : `${aspects.length} major cross-chart ${
          aspects.length === 1 ? 'aspect was' : 'aspects were'
        } calculated between ${personALabel} and ${personBLabel}: ${toneCounts.harmonious} flowing/supportive, ${toneCounts.blended} blended/conjunction, and ${toneCounts.dynamic} dynamic/mirroring. Rather than predicting outcomes, these patterns offer a symbolic lens for noticing natural rapport and moments requiring care.`;

  // Save-ready payload shaped for future opt-in Supabase persistence (`synastry_reports`).
  // Never automatically transmitted or persisted to localStorage.
  const saveReadyPayload = {
    schemaVersion: 1,
    targetTable: FUTURE_SYNASTRY_SCHEMA_NOTES.table,
    personALabel,
    personBLabel,
    timePrecision: {
      personATimeUnknown: timeUnknownA,
      personBTimeUnknown: timeUnknownB,
      moonUncertainA,
      moonUncertainB,
    },
    aspectCounts: {
      total: aspects.length,
      ...toneCounts,
    },
    aspects: aspects.map((a) => ({
      bodyAId: a.bodyAId,
      bodyBId: a.bodyBId,
      aspectId: a.aspectId,
      exactSeparation: a.exactSeparation,
      orb: a.orb,
      category: a.category,
    })),
    disclaimer:
      'Traditional astrology-inspired self-reflection only. Not a scientific prediction of relationship outcomes.',
  };

  return {
    personALabel,
    personBLabel,
    overview,
    totalAspects: aspects.length,
    toneCounts,
    categories,
    strengths,
    frictionPoints,
    reflections,
    precisionWarnings,
    hasReducedPrecision: precisionWarnings.length > 0,
    saveReadyPayload,
    schemaNotes: FUTURE_SYNASTRY_SCHEMA_NOTES,
  };
}

/**
 * End-to-end helper to validate inputs, calculate both natal charts via the
 * existing `birthChart.js` engine, compute synastry aspects, and assemble the
 * structured report.
 */
export function runSynastryAnalysis(personAInput, personBInput, todayKey) {
  const errorsA = validateSynastryInput(personAInput, todayKey);
  const errorsB = validateSynastryInput(personBInput, todayKey);

  if (Object.keys(errorsA).length > 0 || Object.keys(errorsB).length > 0) {
    return {
      ok: false,
      errorsA,
      errorsB,
      chartA: null,
      chartB: null,
      aspects: [],
      report: null,
    };
  }

  const labelA = String(personAInput.name || '').trim() || 'Person A';
  const labelB = String(personBInput.name || '').trim() || 'Person B';

  const chartA = calculateNatalChart({ ...personAInput, name: labelA });
  const chartB = calculateNatalChart({ ...personBInput, name: labelB });

  const aspects = calculateSynastryAspects(chartA, chartB, {
    personALabel: labelA,
    personBLabel: labelB,
  });

  const report = buildSynastryReport({
    personALabel: labelA,
    personBLabel: labelB,
    chartA,
    chartB,
    aspects,
  });

  return {
    ok: true,
    errorsA: {},
    errorsB: {},
    chartA,
    chartB,
    aspects,
    report,
  };
}

/**
 * Pure SVG coordinate helper shared by `SynastryWheel.jsx` and unit tests so
 * visual wheel placement math is directly verifiable.
 */
export function getSynastryWheelPoint(longitude, rotationOffset, radius, cx = 230, cy = 230) {
  const relative = longitude - rotationOffset;
  const rad = ((180 - relative) * Math.PI) / 180;
  return {
    x: cx + Math.cos(rad) * radius,
    y: cy + Math.sin(rad) * radius,
  };
}
