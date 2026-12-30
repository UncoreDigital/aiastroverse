/**
 * Genuine astronomy-driven Daily Horoscope Engine (Phase 2).
 *
 * Uses `src/engine/` exclusively to calculate:
 * - Sun through Pluto tropical geocentric longitudes & velocities
 * - Apparent retrograde states
 * - Exact active transiting aspects, orbs, and applying/separating status
 * - Lunar position, illumination, and phase
 * - Same-day IST sign ingresses
 * - Sign-specific Whole Sign House activations (each sign treated as House 1)
 *
 * Composes structured, traceable daily horoscope sections dynamically from
 * atomic rules in `transitRules.js` — ZERO rotating static horoscope strings.
 */

import { ZODIAC_SIGNS } from '../../data/zodiacSigns.js';
import { formatApiReadingDate, getKolkataDateKey, isValidIsoDateString } from '../../utils/dateUtils.js';
import { SIGN_TRADITIONAL_RULER, getEssentialDignity } from '../chart/dignities.js';
import { calculateAspects } from '../chart/aspects.js';
import { getWholeSignHouseNumber } from '../chart/houses.js';
import { getLunarState, SYNODIC_MONTH_DAYS } from '../chart/lunar.js';
import { longitudeToSign } from '../math/angles.js';
import {
  NATAL_BODIES,
  getBodyLongitude,
  getBodyVelocityDegPerDay,
  isBodyRetrograde,
} from '../math/ephemeris.js';
import {
  ASPECT_DYNAMICS,
  LUNAR_PHASE_MODIFIERS,
  PLANET_SIGNIFICATIONS,
  SIGN_EXPRESSION_MODES,
  WHOLE_SIGN_HOUSE_FOCUS,
} from '../interpretation/transitRules.js';

export const DAILY_HOROSCOPE_SOURCE = 'The Cosmic Daily (Transit Engine)';
const IST_OFFSET_MS = 330 * 60 * 1000; // UTC+05:30

/**
 * Returns the explicit canonical calculation timestamp (12:00 IST / 06:30 UTC)
 * for any Asia/Kolkata calendar date key (`YYYY-MM-DD`).
 */
export function getKolkataNoonUtc(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0) - IST_OFFSET_MS);
}

/**
 * Maps lunar elongation/age into one of the 8 canonical phase IDs.
 */
function resolveLunarPhaseId({ ageDays, illumination, waxing }) {
  if (ageDays < 1.0 || ageDays > SYNODIC_MONTH_DAYS - 1.0) return 'new-moon';
  if (Math.abs(ageDays - SYNODIC_MONTH_DAYS / 2) < 1.0) return 'full-moon';
  if (waxing) {
    if (illumination < 0.45) return 'waxing-crescent';
    if (illumination <= 0.55) return 'first-quarter';
    return 'waxing-gibbous';
  }
  if (illumination > 0.55) return 'waning-gibbous';
  if (illumination >= 0.45) return 'last-quarter';
  return 'waning-crescent';
}

/**
 * Computes the complete sky snapshot for a specific UTC calculation instant.
 */
export function computeDailySkySnapshot(dateUtc, dateKey = getKolkataDateKey(dateUtc)) {
  if (!(dateUtc instanceof Date) || Number.isNaN(dateUtc.getTime())) {
    return null;
  }

  const dayStartUtc = new Date(Date.UTC(...dateKey.split('-').map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))), 0, 0, 0) - IST_OFFSET_MS);
  const dayEndUtc = new Date(dayStartUtc.getTime() + 86400000 - 1000);

  const placements = NATAL_BODIES.map((def) => {
    const longitude = getBodyLongitude(def.body, dateUtc);
    const velocityDegPerDay = getBodyVelocityDegPerDay(def.body, dateUtc);
    const signInfo = longitudeToSign(longitude);
    const retrograde = isBodyRetrograde(def.body, dateUtc);
    const essentialDignity = getEssentialDignity(def.id, signInfo.signId);

    // Detect if body changes zodiac sign during this Asia/Kolkata calendar day
    const startSign = longitudeToSign(getBodyLongitude(def.body, dayStartUtc));
    const endSign = longitudeToSign(getBodyLongitude(def.body, dayEndUtc));
    const ingressedToday = startSign.signId !== endSign.signId;

    return {
      id: def.id,
      name: def.name,
      symbol: def.symbol,
      luminary: def.luminary,
      longitude,
      velocityDegPerDay,
      ...signInfo,
      retrograde,
      essentialDignity,
      ingressedToday,
      previousSignName: ingressedToday ? startSign.signName : null,
      nextSignName: ingressedToday ? endSign.signName : null,
    };
  });

  const placementMap = Object.fromEntries(placements.map((p) => [p.id, p]));
  const aspects = calculateAspects(placements);
  const lunarRaw = getLunarState(dateUtc);
  const phaseId = resolveLunarPhaseId(lunarRaw);

  return {
    dateKey,
    calculationTimestampUtc: dateUtc.toISOString(),
    timezone: 'Asia/Kolkata',
    timePolicy: '12:00 IST (06:30 UTC) canonical daily snapshot',
    placements,
    placementMap,
    aspects,
    activeRetrogrades: placements.filter((p) => p.retrograde).map((p) => p.id),
    ingressesToday: placements
      .filter((p) => p.ingressedToday)
      .map((p) => ({
        bodyId: p.id,
        bodyName: p.name,
        fromSign: p.previousSignName,
        toSign: p.nextSignName,
      })),
    lunar: {
      phaseId,
      phaseLabel: LUNAR_PHASE_MODIFIERS[phaseId].label,
      phaseEnergy: LUNAR_PHASE_MODIFIERS[phaseId].energy,
      illuminationPercent: lunarRaw.illuminationPercent,
      ageDays: lunarRaw.ageDays,
      waxing: lunarRaw.waxing,
      moonSignId: placementMap.moon.signId,
      moonSignName: placementMap.moon.signName,
      moonDegree: placementMap.moon.formattedDegree,
    },
  };
}

function makePlacementFactor(p, house, rationale) {
  return {
    id: `pos-${p.id}-h${house}`,
    type: 'placement',
    planetId: p.id,
    planet: p.name,
    symbol: p.symbol,
    signName: p.signName,
    degree: p.formattedDegree,
    house,
    retrograde: p.retrograde,
    dignity: p.essentialDignity?.label || null,
    aspect: null,
    orb: null,
    applyingStatus: null,
    rationale,
  };
}

function makeAspectFactor(asp, houseA, houseB, rationale) {
  return {
    id: `asp-${asp.id}`,
    type: 'aspect',
    planetId: asp.bodyAId,
    planet: `${asp.bodyA} ${asp.aspectSymbol} ${asp.bodyB}`,
    symbol: asp.aspectSymbol,
    signName: `H${houseA} / H${houseB}`,
    degree: `${asp.angle}°`,
    house: houseA,
    secondaryHouse: houseB,
    retrograde: false,
    aspect: asp.aspectName,
    orb: asp.orb,
    applyingStatus: asp.applyingStatus || null,
    rationale,
  };
}

function formatPlanetPosition(p) {
  return `${p.name} in ${p.signName} (${p.formattedDegree}${p.retrograde ? ' ℞' : ''})`;
}

function formatApplyingClause(asp) {
  if (asp.applyingStatus === 'exact') return 'exact';
  if (asp.applyingStatus === 'applying') return `applying, ${asp.orb}° orb`;
  if (asp.applyingStatus === 'separating') return `separating, ${asp.orb}° orb`;
  return `${asp.orb}° orb`;
}

/**
 * Scores relevance of an active sky aspect for a specific Sun sign.
 */
function scoreAspectForSign(asp, signRulerId, placementHouseMap) {
  let score = Math.max(0, 10 - asp.orb);
  const involvesRuler = asp.bodyAId === signRulerId || asp.bodyBId === signRulerId;
  const involvesSun = asp.bodyAId === 'sun' || asp.bodyBId === 'sun';
  const involvesMoon = asp.bodyAId === 'moon' || asp.bodyBId === 'moon';
  const hA = placementHouseMap[asp.bodyAId];
  const hB = placementHouseMap[asp.bodyBId];
  const angular = [1, 4, 7, 10].includes(hA) || [1, 4, 7, 10].includes(hB);

  if (involvesRuler) score += 6;
  if (involvesSun) score += 4;
  if (involvesMoon) score += 2.5;
  if (angular) score += 3;
  if (asp.applyingStatus === 'exact') score += 3;
  else if (asp.applyingStatus === 'applying') score += 1.5;

  return score;
}

/**
 * Composes one zodiac sign's complete, traceable daily transit reading from a
 * computed `skySnapshot` (purely deterministic; zero static rotating paragraphs).
 */
export function composeDailySignReading({ sign, skySnapshot }) {
  if (!sign || !skySnapshot?.placementMap || !skySnapshot?.placements?.length) {
    return null;
  }

  const rulerId = SIGN_TRADITIONAL_RULER[sign.id];
  const placementsWithHouse = skySnapshot.placements.map((p) => ({
    ...p,
    house: getWholeSignHouseNumber(p.signIndex, sign.index),
  }));
  const houseByBody = Object.fromEntries(placementsWithHouse.map((p) => [p.id, p.house]));
  const bodyById = Object.fromEntries(placementsWithHouse.map((p) => [p.id, p]));

  const sun = bodyById.sun;
  const moon = bodyById.moon;
  const ruler = bodyById[rulerId];
  const rulerMode = SIGN_EXPRESSION_MODES[ruler.signId];
  const sunHouseInfo = WHOLE_SIGN_HOUSE_FOCUS[sun.house];
  const rulerHouseInfo = WHOLE_SIGN_HOUSE_FOCUS[ruler.house];
  const moonHouseInfo = WHOLE_SIGN_HOUSE_FOCUS[moon.house];

  const rankedAspects = [...skySnapshot.aspects]
    .map((asp) => ({
      asp,
      score: scoreAspectForSign(asp, rulerId, houseByBody),
    }))
    .sort((a, b) => b.score - a.score || a.asp.orb - b.asp.orb);

  const leadAspectObj = rankedAspects[0] || null;
  const leadAspect = leadAspectObj ? leadAspectObj.asp : null;

  const sections = {};
  const allFactors = [];
  const pushFactor = (f) => {
    if (!allFactors.some((x) => x.id === f.id)) allFactors.push(f);
    return f;
  };

  // --- 1. Overall Theme (anchored in Sun, Sign Ruler, Moon phase/house & lead aspect) ---
  const overallFactors = [
    pushFactor(
      makePlacementFactor(
        sun,
        sun.house,
        `Sun illuminates your ${sunHouseInfo.name} (${sunHouseInfo.theme}).`
      )
    ),
    pushFactor(
      makePlacementFactor(
        ruler,
        ruler.house,
        `${ruler.name} rules ${sign.name} and currently activates your ${rulerHouseInfo.name} (${rulerHouseInfo.theme})${
          ruler.retrograde ? ' while retrograde' : ''
        }.`
      )
    ),
    pushFactor(
      makePlacementFactor(
        moon,
        moon.house,
        `${skySnapshot.lunar.phaseLabel} Moon (${skySnapshot.lunar.illuminationPercent}%) activates your ${moonHouseInfo.name} (${moonHouseInfo.theme}).`
      )
    ),
  ];

  const overallSentences = [
    `The Sun highlights your ${sunHouseInfo.name} (${sunHouseInfo.theme}), while your traditional ruler ${formatPlanetPosition(ruler)} focuses attention on your ${rulerHouseInfo.name} in a ${rulerMode.style} tone.`,
    `With the ${skySnapshot.lunar.phaseLabel} Moon in ${moon.signName} activating your ${moonHouseInfo.name}, the emotional rhythm favours ${skySnapshot.lunar.phaseEnergy} around ${moonHouseInfo.arena}.`,
  ];

  if (ruler.retrograde && PLANET_SIGNIFICATIONS[ruler.id].retrogradeNote) {
    overallSentences.push(
      `Because ${ruler.name} is retrograde, ${PLANET_SIGNIFICATIONS[ruler.id].retrogradeNote}.`
    );
  }

  if (sun.ingressedToday || ruler.ingressedToday) {
    const ing = sun.ingressedToday ? sun : ruler;
    overallSentences.push(
      `Today marks an exact sign ingress: ${ing.name} moves from ${ing.previousSignName} into ${ing.nextSignName}, shifting emphasis into your ${WHOLE_SIGN_HOUSE_FOCUS[ing.house].name}.`
    );
  }

  if (leadAspect) {
    const dyn = ASPECT_DYNAMICS[leadAspect.aspectId];
    const fAsp = pushFactor(
      makeAspectFactor(
        leadAspect,
        houseByBody[leadAspect.bodyAId],
        houseByBody[leadAspect.bodyBId],
        `${leadAspect.bodyA} ${dyn.phrase} ${leadAspect.bodyB} (${formatApplyingClause(leadAspect)}), ${dyn.impact}.`
      )
    );
    overallFactors.push(fAsp);
    overallSentences.push(
      `Key sky dialogue: ${leadAspect.bodyA} ${leadAspect.aspectName.toLowerCase()} ${leadAspect.bodyB} (${formatApplyingClause(leadAspect)}) ${dyn.impact}.`
    );
  }

  sections.overall = {
    title: 'Overall Theme',
    text: overallSentences.join(' '),
    factors: overallFactors,
  };

  // --- 2. Helper for domain-specific Whole Sign house sections ---
  const buildHouseSection = ({ id, title, targetHouses, relevantPlanets, buildText }) => {
    const occupants = placementsWithHouse.filter(
      (p) => targetHouses.includes(p.house) && relevantPlanets.includes(p.id)
    );
    if (occupants.length === 0) return;

    const sectionFactors = occupants.map((p) =>
      pushFactor(
        makePlacementFactor(
          p,
          p.house,
          `${p.name} (${PLANET_SIGNIFICATIONS[p.id].shortRole}) activates your ${WHOLE_SIGN_HOUSE_FOCUS[p.house].name} (${WHOLE_SIGN_HOUSE_FOCUS[p.house].theme})${
            p.retrograde ? ' while retrograde' : ''
          }.`
        )
      )
    );

    const linkedAspect = rankedAspects.find(({ asp }) =>
      occupants.some((o) => o.id === asp.bodyAId || o.id === asp.bodyBId) && asp.orb <= 4.5
    );
    if (linkedAspect) {
      const a = linkedAspect.asp;
      sectionFactors.push(
        pushFactor(
          makeAspectFactor(
            a,
            houseByBody[a.bodyAId],
            houseByBody[a.bodyBId],
            `Aspect active (${formatApplyingClause(a)}) shaping this area.`
          )
        )
      );
    }

    sections[id] = {
      title,
      text: buildText(occupants, linkedAspect?.asp || null),
      factors: sectionFactors,
    };
  };

  // Career & Work (Houses 10 & 6)
  buildHouseSection({
    id: 'career',
    title: 'Career & Work',
    targetHouses: [10, 6],
    relevantPlanets: ['sun', 'mercury', 'mars', 'jupiter', 'saturn', 'pluto'],
    buildText: (occ, asp) => {
      const lead = occ[0];
      const hInfo = WHOLE_SIGN_HOUSE_FOCUS[lead.house];
      const pSig = PLANET_SIGNIFICATIONS[lead.id];
      const parts = [
        `${formatPlanetPosition(lead)} activates your ${hInfo.name} (${hInfo.theme}), bringing ${pSig.domain} into your workflow.`,
      ];
      if (lead.retrograde && pSig.retrogradeNote) {
        parts.push(`With ${lead.name} retrograde, focus on refining ongoing tasks rather than forcing hasty launches.`);
      }
      if (asp) {
        const dyn = ASPECT_DYNAMICS[asp.aspectId];
        parts.push(
          `Its ${asp.aspectName.toLowerCase()} with ${asp.bodyAId === lead.id ? asp.bodyB : asp.bodyA} (${formatApplyingClause(asp)}) highlights ${dyn.impact}.`
        );
      }
      return parts.join(' ');
    },
  });

  // Relationships (Houses 7, 5, 11)
  buildHouseSection({
    id: 'relationships',
    title: 'Relationships',
    targetHouses: [7, 5, 11],
    relevantPlanets: ['venus', 'moon', 'mars', 'sun', 'jupiter', 'saturn'],
    buildText: (occ, asp) => {
      const lead = occ.find((p) => p.id === 'venus' || p.id === 'moon') || occ[0];
      const hInfo = WHOLE_SIGN_HOUSE_FOCUS[lead.house];
      const mode = SIGN_EXPRESSION_MODES[lead.signId];
      const parts = [
        `${formatPlanetPosition(lead)} occupies your ${hInfo.name} (${hInfo.theme}), colouring interactions in a ${mode.style} register.`,
      ];
      if (lead.retrograde && PLANET_SIGNIFICATIONS[lead.id].retrogradeNote) {
        parts.push(`Pause for honest reflection before redefining agreements.`);
      }
      if (asp) {
        const other = asp.bodyAId === lead.id ? asp.bodyB : asp.bodyA;
        parts.push(
          `Active ${asp.aspectName.toLowerCase()} to ${other} (${formatApplyingClause(asp)}) encourages ${ASPECT_DYNAMICS[asp.aspectId].guidance}.`
        );
      }
      return parts.join(' ');
    },
  });

  // Money & Resources (Houses 2 & 8)
  buildHouseSection({
    id: 'money',
    title: 'Money & Resources',
    targetHouses: [2, 8],
    relevantPlanets: ['venus', 'jupiter', 'saturn', 'mercury', 'pluto', 'sun'],
    buildText: (occ, asp) => {
      const lead = occ[0];
      const hInfo = WHOLE_SIGN_HOUSE_FOCUS[lead.house];
      const parts = [
        `${formatPlanetPosition(lead)} moves through your ${hInfo.name} (${hInfo.theme}), drawing focus toward ${PLANET_SIGNIFICATIONS[lead.id].shortRole}.`,
      ];
      if (lead.id === 'saturn' || lead.retrograde) {
        parts.push('Review commitments and budgets carefully before making new promises.');
      } else if (lead.id === 'jupiter' || lead.id === 'venus') {
        parts.push('Balance optimism around value with realistic, grounded priorities.');
      }
      if (asp) {
        parts.push(
          `A ${asp.aspectName.toLowerCase()} (${formatApplyingClause(asp)}) underlines weighing practical trade-offs.`
        );
      }
      return parts.join(' ');
    },
  });

  // Personal Growth (Houses 1, 3, 4, 9, 12)
  buildHouseSection({
    id: 'growth',
    title: 'Personal Growth',
    targetHouses: [1, 3, 4, 9, 12],
    relevantPlanets: ['sun', 'moon', 'mercury', 'jupiter', 'uranus', 'neptune', 'pluto'],
    buildText: (occ) => {
      const names = occ.slice(0, 2).map((p) => `${p.name} (${WHOLE_SIGN_HOUSE_FOCUS[p.house].name})`).join(' and ');
      const lead = occ[0];
      const mode = SIGN_EXPRESSION_MODES[lead.signId];
      return `${names} spotlight ${WHOLE_SIGN_HOUSE_FOCUS[lead.house].theme}. Lean into ${mode.cue} as ${skySnapshot.lunar.phaseLabel} energy shapes your pacing.`;
    },
  });

  // --- 3. Potential Challenges (ONLY when real dynamic aspects or retrogrades exist) ---
  const tenseAspects = rankedAspects
    .filter(({ asp }) => (asp.aspectId === 'square' || asp.aspectId === 'opposition') && asp.orb <= 5)
    .slice(0, 2)
    .map(({ asp }) => asp);
  const keyRetros = placementsWithHouse.filter(
    (p) => p.retrograde && (p.id === rulerId || ['mercury', 'venus', 'mars'].includes(p.id))
  );

  if (tenseAspects.length > 0 || keyRetros.length > 0) {
    const chFactors = [];
    const chParts = [];

    for (const asp of tenseAspects) {
      const dyn = ASPECT_DYNAMICS[asp.aspectId];
      chFactors.push(
        pushFactor(
          makeAspectFactor(
            asp,
            houseByBody[asp.bodyAId],
            houseByBody[asp.bodyBId],
            `${asp.bodyA} ${asp.aspectName.toLowerCase()} ${asp.bodyB} (${formatApplyingClause(asp)}) creates friction between H${houseByBody[asp.bodyAId]} and H${houseByBody[asp.bodyBId]}.`
          )
        )
      );
      chParts.push(
        `${asp.bodyA} ${asp.aspectName.toLowerCase()} ${asp.bodyB} (${formatApplyingClause(asp)}) pulls between ${WHOLE_SIGN_HOUSE_FOCUS[houseByBody[asp.bodyAId]].arena} and ${WHOLE_SIGN_HOUSE_FOCUS[houseByBody[asp.bodyBId]].arena}, calling for ${dyn.guidance}.`
      );
    }

    for (const rx of keyRetros.slice(0, 2)) {
      chFactors.push(
        pushFactor(
          makePlacementFactor(
            rx,
            rx.house,
            `${rx.name} retrograde in ${rx.signName} (${WHOLE_SIGN_HOUSE_FOCUS[rx.house].name}) encourages review over haste.`
          )
        )
      );
      if (PLANET_SIGNIFICATIONS[rx.id].retrogradeNote) {
        chParts.push(
          `${rx.name} is retrograde in your ${WHOLE_SIGN_HOUSE_FOCUS[rx.house].name}: ${PLANET_SIGNIFICATIONS[rx.id].retrogradeNote}.`
        );
      }
    }

    sections.challenges = {
      title: 'Potential Challenges',
      text: chParts.join(' '),
      factors: chFactors,
    };
  }

  // --- 4. Practical Guidance (synthesized from ruler mode, dominant aspect & lunar phase) ---
  const guidanceCue = leadAspect
    ? ASPECT_DYNAMICS[leadAspect.aspectId].guidance
    : rulerMode.cue;
  sections.guidance = {
    title: 'Practical Guidance',
    text: `With ${ruler.name} in ${ruler.signName} (${rulerHouseInfo.name}), ${rulerMode.cue}. Pair today’s ${skySnapshot.lunar.phaseLabel} focus (${skySnapshot.lunar.phaseEnergy}) with a deliberate choice to ${guidanceCue}.`,
    factors: [overallFactors[1], overallFactors[2]].filter(Boolean),
  };

  // Concise primary horoscope text strictly composed from actual transits (zero static pool!)
  const personalRxAlert = placementsWithHouse.find(
    (p) => p.retrograde && p.id !== ruler.id && ['mercury', 'venus', 'mars'].includes(p.id)
  );
  const horoscopeParts = [sections.overall.text];
  if (personalRxAlert && PLANET_SIGNIFICATIONS[personalRxAlert.id].retrogradeNote) {
    horoscopeParts.push(
      `Note: ${personalRxAlert.name} is retrograde in your ${WHOLE_SIGN_HOUSE_FOCUS[personalRxAlert.house].name}, so ${PLANET_SIGNIFICATIONS[personalRxAlert.id].retrogradeNote}.`
    );
  }
  horoscopeParts.push(sections.guidance.text);
  const horoscope = horoscopeParts.join(' ');

  return {
    ...sign,
    reading: {
      horoscope,
      luckyNumbers: null,
      luckyColor: null,
      source: DAILY_HOROSCOPE_SOURCE,
      calculationTimestampUtc: skySnapshot.calculationTimestampUtc,
      timePolicy: skySnapshot.timePolicy,
      signRuler: {
        id: ruler.id,
        name: ruler.name,
        symbol: ruler.symbol,
        signName: ruler.signName,
        degree: ruler.formattedDegree,
        house: ruler.house,
        retrograde: ruler.retrograde,
        dignity: ruler.essentialDignity?.label || null,
      },
      lunarSummary: { ...skySnapshot.lunar },
      sections,
      supportingFactors: allFactors,
      disclaimer:
        'Positions, aspects, orbs, and lunar phases are calculated astronomically via astronomy-engine. Interpretations reflect traditional Western Whole Sign astrology for self-reflection, not guaranteed events.',
    },
  };
}

/**
 * Generates all 12 zodiac readings directly from an explicit `skySnapshot`.
 * Exposed cleanly so tests can perturb planetary positions directly.
 */
export function buildDailyHoroscopesFromSnapshot({ dateKey, skySnapshot }) {
  if (!skySnapshot || !Array.isArray(skySnapshot.placements) || skySnapshot.placements.length === 0) {
    return {
      date: dateKey || null,
      source: DAILY_HOROSCOPE_SOURCE,
      calculationTimestampUtc: null,
      timePolicy: null,
      skySnapshot: null,
      readings: [],
      missingSigns: ZODIAC_SIGNS.map((s) => s.name),
      error: 'Astronomical sky positions were unavailable for the requested date.',
    };
  }

  const readings = ZODIAC_SIGNS.map((sign) =>
    composeDailySignReading({ sign, skySnapshot })
  );

  return {
    date: skySnapshot.dateKey,
    formattedDate: formatApiReadingDate(skySnapshot.dateKey),
    source: DAILY_HOROSCOPE_SOURCE,
    calculationTimestampUtc: skySnapshot.calculationTimestampUtc,
    timePolicy: skySnapshot.timePolicy,
    timezone: skySnapshot.timezone,
    skySnapshot,
    readings,
    missingSigns: readings.filter((r) => !r?.reading).map((r) => r.name),
  };
}

// Bounded deterministic cache keyed by `${dateKey}::${utcIso}`
const DAILY_CACHE = new Map();
const MAX_CACHE_ENTRIES = 32;

export function clearDailyHoroscopeCache() {
  DAILY_CACHE.clear();
}

/**
 * Public entry point: calculates and caches all 12 transit-driven daily
 * horoscopes for any Asia/Kolkata date key (`YYYY-MM-DD`).
 */
export function getTransitDailyHoroscopes(dateKey = getKolkataDateKey(new Date())) {
  if (dateKey !== undefined && !isValidIsoDateString(dateKey)) {
    return {
      date: null,
      source: DAILY_HOROSCOPE_SOURCE,
      calculationTimestampUtc: null,
      skySnapshot: null,
      readings: [],
      missingSigns: ZODIAC_SIGNS.map((s) => s.name),
      error: `Invalid date key "${dateKey}". Expected YYYY-MM-DD.`,
    };
  }

  const resolvedDate = dateKey;
  const dateUtc = getKolkataNoonUtc(resolvedDate);
  const cacheKey = `${resolvedDate}::${dateUtc.toISOString()}`;

  if (DAILY_CACHE.has(cacheKey)) {
    return DAILY_CACHE.get(cacheKey);
  }

  const skySnapshot = computeDailySkySnapshot(dateUtc, resolvedDate);
  const result = buildDailyHoroscopesFromSnapshot({
    dateKey: resolvedDate,
    skySnapshot,
  });

  if (DAILY_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = DAILY_CACHE.keys().next().value;
    DAILY_CACHE.delete(oldestKey);
  }
  DAILY_CACHE.set(cacheKey, result);

  return result;
}
