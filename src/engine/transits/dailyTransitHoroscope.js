/**
 * Plain-Language Astronomy-Driven Daily Horoscope Engine.
 *
 * Uses `src/engine/` exclusively to calculate tropical longitudes, velocities,
 * retrogrades, exact aspects, lunar phase, sign ingresses, and Whole Sign houses.
 *
 * Primary `horoscope` text stays concise (~40–70 words), practical, and free of
 * degrees, orbs, house numbers, or aspect names. Full technical sky details are
 * kept cleanly inside `supportingFactors` and expandable UI drawers.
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
import { dedupeSentences } from '../interpretation/copyHelpers.js';

const HOUSE_BEST_MOVE = Object.freeze({
  1: 'set one personal boundary early so you do not spend the day reacting',
  2: 'review one recurring expense or practical commitment before approving more',
  3: 'send the short follow-up message you kept pushing to tomorrow',
  4: 'protect an uninterrupted quiet block at home tonight',
  5: 'make thirty minutes for something enjoyable that has no deadline attached',
  6: 'clear one small nagging task off your list before lunch',
  7: 'ask directly what the other person expects instead of guessing',
  8: 'keep private worries off impulse threads until you have slept on them',
  9: 'step back from tiny logistics and check whether the bigger plan still fits',
  10: 'finish one visible work priority cleanly instead of splitting focus',
  11: 'reach out to one colleague or friend whose perspective usually sharpens yours',
  12: 'drop one optional errand today and let your evening stay genuinely quiet',
});

export const DAILY_HOROSCOPE_SOURCE = 'The Cosmic Daily (Transit Engine)';
const IST_OFFSET_MS = 330 * 60 * 1000;

export function getKolkataNoonUtc(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0) - IST_OFFSET_MS);
}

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

export function computeDailySkySnapshot(dateUtc, dateKey = getKolkataDateKey(dateUtc)) {
  if (!(dateUtc instanceof Date) || Number.isNaN(dateUtc.getTime())) {
    return null;
  }

  const dayStartUtc = new Date(
    Date.UTC(...dateKey.split('-').map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))), 0, 0, 0) -
      IST_OFFSET_MS
  );
  const dayEndUtc = new Date(dayStartUtc.getTime() + 86400000 - 1000);

  const placements = NATAL_BODIES.map((def) => {
    const longitude = getBodyLongitude(def.body, dateUtc);
    const velocityDegPerDay = getBodyVelocityDegPerDay(def.body, dateUtc);
    const signInfo = longitudeToSign(longitude);
    const retrograde = isBodyRetrograde(def.body, dateUtc);
    const essentialDignity = getEssentialDignity(def.id, signInfo.signId);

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
    .map((asp) => ({ asp, score: scoreAspectForSign(asp, rulerId, houseByBody) }))
    .sort((a, b) => b.score - a.score || a.asp.orb - b.asp.orb);

  const leadAspect = rankedAspects[0]?.asp || null;
  const sections = {};
  const allFactors = [];
  const pushFactor = (f) => {
    if (!allFactors.some((x) => x.id === f.id)) allFactors.push(f);
    return f;
  };

  // --- 1. Overall Theme (plain everyday focus — zero degrees/orbs/house numbers) ---
  const overallFactors = [
    pushFactor(
      makePlacementFactor(
        sun,
        sun.house,
        `Sun in ${sun.signName} (${sun.formattedDegree}) highlights ${sunHouseInfo.name}.`
      )
    ),
    pushFactor(
      makePlacementFactor(
        ruler,
        ruler.house,
        `${ruler.name} rules ${sign.name} and activates ${rulerHouseInfo.name}${ruler.retrograde ? ' while retrograde' : ''}.`
      )
    ),
    pushFactor(
      makePlacementFactor(
        moon,
        moon.house,
        `Moon (${skySnapshot.lunar.illuminationPercent}%) highlights ${moonHouseInfo.name}.`
      )
    ),
  ];

  const primaryLine =
    sun.house === ruler.house
      ? `Attention gathers around ${sunHouseInfo.name} today, rewarding a ${rulerMode.style} approach.`
      : `Today pulls focus toward ${sunHouseInfo.name}, while your overall pace leans ${rulerMode.style} around ${rulerHouseInfo.name}.`;

  const moodLine =
    sun.house === moon.house
      ? `The overall mood leans toward ${skySnapshot.lunar.phaseEnergy}—keep the pace simple.`
      : moon.house === ruler.house
      ? `Your mood reinforces that same focus, leaning toward ${skySnapshot.lunar.phaseEnergy}.`
      : `For your mood, ${skySnapshot.lunar.phaseEnergy} works best around ${moonHouseInfo.arena}.`;
  const ingressLine =
    sun.ingressedToday || ruler.ingressedToday
      ? 'A noticeable shift in tone arrives today—pay attention to what starts feeling more urgent.'
      : null;

  if (leadAspect) {
    const dyn = ASPECT_DYNAMICS[leadAspect.aspectId];
    overallFactors.push(
      pushFactor(
        makeAspectFactor(
          leadAspect,
          houseByBody[leadAspect.bodyAId],
          houseByBody[leadAspect.bodyBId],
          `${leadAspect.bodyA} ${leadAspect.aspectName.toLowerCase()} ${leadAspect.bodyB} (${leadAspect.orb}° orb, ${leadAspect.applyingStatus || 'active'}).`
        )
      )
    );
    sections.overall = {
      title: 'Today’s Focus',
      text: dedupeSentences([
        primaryLine,
        moodLine,
        ingressLine,
        `Watch for a subtle pull ${dyn.impact}.`,
      ]),
      factors: overallFactors,
    };
  } else {
    sections.overall = {
      title: 'Today’s Focus',
      text: dedupeSentences([primaryLine, moodLine, ingressLine]),
      factors: overallFactors,
    };
  }

  // Helper for domain sections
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
          `${p.name} (${p.formattedDegree}${p.retrograde ? ' ℞' : ''}) highlights ${WHOLE_SIGN_HOUSE_FOCUS[p.house].name}.`
        )
      )
    );

    const linkedAspect = rankedAspects.find(
      ({ asp }) =>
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
            `${a.bodyA} ${a.aspectName.toLowerCase()} ${a.bodyB} (${a.orb}° orb).`
          )
        )
      );
    }

    sections[id] = {
      title,
      text: dedupeSentences(buildText(occupants, linkedAspect?.asp || null)),
      factors: sectionFactors,
    };
  };

  buildHouseSection({
    id: 'career',
    title: 'Work',
    targetHouses: [10, 6],
    relevantPlanets: ['sun', 'mercury', 'mars', 'jupiter', 'saturn', 'pluto'],
    buildText: (occ, asp) => {
      const lead = occ[0];
      const pSig = PLANET_SIGNIFICATIONS[lead.id];
      return [
        `Work puts the spotlight on ${pSig.domain} today.`,
        lead.retrograde
          ? 'Tighten unfinished tasks before taking on fresh launches.'
          : 'Finishing one concrete priority brings more relief than multitasking.',
        asp ? ASPECT_DYNAMICS[asp.aspectId].guidance + '.' : null,
      ];
    },
  });

  buildHouseSection({
    id: 'relationships',
    title: 'People & Relationships',
    targetHouses: [7, 5, 11],
    relevantPlanets: ['venus', 'moon', 'mars', 'sun', 'jupiter', 'saturn'],
    buildText: (occ, asp) => {
      const lead = occ.find((p) => p.id === 'venus' || p.id === 'moon') || occ[0];
      const mode = SIGN_EXPRESSION_MODES[lead.signId];
      return [
        `Conversations feel best today when you keep things ${mode.style}.`,
        lead.retrograde ? 'Give agreements a beat before redefining expectations.' : null,
        asp ? ASPECT_DYNAMICS[asp.aspectId].guidance + '.' : null,
      ];
    },
  });

  buildHouseSection({
    id: 'money',
    title: 'Money & Priorities',
    targetHouses: [2, 8],
    relevantPlanets: ['venus', 'jupiter', 'saturn', 'mercury', 'pluto', 'sun'],
    buildText: (occ) => {
      const lead = occ[0];
      return [
        `Practical choices around ${WHOLE_SIGN_HOUSE_FOCUS[lead.house].arena} deserve a closer look today.`,
        lead.id === 'saturn' || lead.retrograde
          ? 'Review existing commitments before agreeing to new expenses.'
          : 'Weigh convenience against what actually holds value next month.',
      ];
    },
  });

  buildHouseSection({
    id: 'growth',
    title: 'Personal Space',
    targetHouses: [1, 3, 4, 9, 12],
    relevantPlanets: ['sun', 'moon', 'mercury', 'jupiter', 'uranus', 'neptune', 'pluto'],
    buildText: (occ) => {
      const lead = occ[0];
      const mode = SIGN_EXPRESSION_MODES[lead.signId];
      return [
        `Make room for ${WHOLE_SIGN_HOUSE_FOCUS[lead.house].arena} today.`,
        `${mode.cue[0].toUpperCase()}${mode.cue.slice(1)}.`,
      ];
    },
  });

  // --- 3. Watch For (ONLY when real tense aspects or key retrogrades exist) ---
  const tenseAspects = rankedAspects
    .filter(({ asp }) => (asp.aspectId === 'square' || asp.aspectId === 'opposition') && asp.orb <= 5)
    .slice(0, 1)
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
            `${asp.bodyA} ${asp.aspectName.toLowerCase()} ${asp.bodyB} (${asp.orb}° orb).`
          )
        )
      );
      chParts.push(
        `Expect a mild tug-of-war between ${WHOLE_SIGN_HOUSE_FOCUS[houseByBody[asp.bodyAId]].arena} and ${WHOLE_SIGN_HOUSE_FOCUS[houseByBody[asp.bodyBId]].arena}—${dyn.guidance}.`
      );
    }

    for (const rx of keyRetros.slice(0, 1)) {
      chFactors.push(
        pushFactor(
          makePlacementFactor(
            rx,
            rx.house,
            `${rx.name} retrograde in ${rx.signName} encourages reviewing ${WHOLE_SIGN_HOUSE_FOCUS[rx.house].name}.`
          )
        )
      );
      if (PLANET_SIGNIFICATIONS[rx.id].retrogradeNote) {
        chParts.push(
          `Around ${WHOLE_SIGN_HOUSE_FOCUS[rx.house].arena}, ${PLANET_SIGNIFICATIONS[rx.id].retrogradeNote}.`
        );
      }
    }

    sections.challenges = {
      title: 'What to Watch For',
      text: dedupeSentences(chParts),
      factors: chFactors,
    };
  }

  // Sign-specific Best Move anchored strictly to this sign's calculated Sun house
  // (+ retrograde caution when Mercury/Venus/Mars is retrograde in this sign's chart).
  const houseMove = HOUSE_BEST_MOVE[sun.house] || 'stick to one clear priority today';
  sections.guidance = {
    title: 'Next Step',
    text: dedupeSentences([
      `${houseMove[0].toUpperCase()}${houseMove.slice(1)}.`,
      ruler.retrograde ? 'Double-check old details before changing direction.' : null,
    ]),
    factors: [overallFactors[0], overallFactors[1]].filter(Boolean),
  };

  // Concise primary horoscope (~40–70 words, natural everyday English, distinct advice per sign!)
  const personalRxAlert = placementsWithHouse.find(
    (p) => p.retrograde && ['mercury', 'venus', 'mars'].includes(p.id)
  );
  const horoscope = dedupeSentences([
    primaryLine,
    moodLine,
    personalRxAlert && PLANET_SIGNIFICATIONS[personalRxAlert.id].retrogradeNote
      ? `${PLANET_SIGNIFICATIONS[personalRxAlert.id].retrogradeNote[0].toUpperCase()}${PLANET_SIGNIFICATIONS[personalRxAlert.id].retrogradeNote.slice(1)}.`
      : null,
    `Best move: ${houseMove}.`,
  ]);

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
        'Calculated locally from current sky positions. Offered for personal reflection, not guaranteed events.',
    },
  };
}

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

const DAILY_CACHE = new Map();
const MAX_CACHE_ENTRIES = 32;

export function clearDailyHoroscopeCache() {
  DAILY_CACHE.clear();
}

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
