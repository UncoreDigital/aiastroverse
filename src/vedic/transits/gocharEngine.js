/**
 * Dedicated Vedic Gochar (Sidereal Transit) Engine.
 *
 * Strictly uses Parashari rules — zero Western orb-degree aspects!
 * - Sidereal (Lahiri) positions for all 9 Grahas.
 * - House counted from Janma Rashi (natal Moon) AND from Lagna (when birth time is known).
 * - Parashari special Drishti (7th all, 4/8 Mars, 5/9 Jupiter/Rahu/Ketu, 3/10 Saturn).
 * - Classical Sade Sati detection (Saturn transiting 12th, 1st, or 2nd house from natal Moon).
 */

import { getKolkataDateKey, isValidIsoDateString } from '../../utils/dateUtils.js';
import { getKolkataNoonUtc } from '../../engine/transits/dailyTransitHoroscope.js';
import { formatDms, getLahiriAyanamsa } from '../calculations/ayanamsa.js';
import { calculateSiderealGrahas } from '../calculations/grahaPositions.js';
import { BHAVA_THEMES } from '../calculations/vedicConstants.js';
import { getBhavaFromReference, getDrishtiHouses } from '../charts/rashiChart.js';

const MOON_GOCHAR_TONE = Object.freeze({
  1: { tone: 'aligned', note: 'personal focus, presence & emotional reset' },
  2: { tone: 'mixed', note: 'mindful speech, spending & family matters' },
  3: { tone: 'favorable', note: 'initiative, short trips & clear communication' },
  4: { tone: 'sensitive', note: 'rest, domestic comfort & emotional pacing' },
  5: { tone: 'mixed', note: 'creative reflection & thoughtful planning' },
  6: { tone: 'favorable', note: 'practical effort, routines & resolving tasks' },
  7: { tone: 'favorable', note: 'partnerships, dialogue & collaboration' },
  8: { tone: 'sensitive', note: 'patience, quiet review & avoiding rushed decisions' },
  9: { tone: 'mixed', note: 'learning, perspective & mentors' },
  10: { tone: 'favorable', note: 'steady progress in work & responsibility' },
  11: { tone: 'favorable', note: 'gains, community support & fulfilled plans' },
  12: { tone: 'sensitive', note: 'rest, letting go & conservation of energy' },
});

/**
 * Calculates Sade Sati status from Saturn's Gochar house relative to Janma Rashi (natal Moon).
 */
export function evaluateSadeSati(saturnHouseFromMoon) {
  if (typeof saturnHouseFromMoon !== 'number' || saturnHouseFromMoon < 1 || saturnHouseFromMoon > 12) {
    return { active: null, status: 'unknown', phase: null, houseFromMoon: null };
  }
  if (saturnHouseFromMoon === 12) {
    return { active: true, status: 'active', phase: 'Rising (1st Phase)', houseFromMoon: 12 };
  }
  if (saturnHouseFromMoon === 1) {
    return { active: true, status: 'active', phase: 'Peak (2nd Phase)', houseFromMoon: 1 };
  }
  if (saturnHouseFromMoon === 2) {
    return { active: true, status: 'active', phase: 'Setting (3rd Phase)', houseFromMoon: 2 };
  }
  return { active: false, status: 'inactive', phase: null, houseFromMoon: saturnHouseFromMoon };
}

/**
 * Evaluates current sidereal Gochar against a calculated D1 Rashi chart.
 */
export function calculateVedicGochar(
  d1Chart,
  dateKey = getKolkataDateKey(new Date())
) {
  if (!d1Chart?.grahaMap || !isValidIsoDateString(dateKey)) return null;

  const utcDate = getKolkataNoonUtc(dateKey);
  const ayanamsa = getLahiriAyanamsa(utcDate);
  const transitGrahas = calculateSiderealGrahas(utcDate, ayanamsa);

  const moonRashiIdx = d1Chart.janmaRashi ? d1Chart.janmaRashi.index : null;
  const lagnaRashiIdx = d1Chart.lagna ? d1Chart.lagna.rashiIndex : null;

  const placements = transitGrahas.map((g) => {
    const houseFromMoon =
      moonRashiIdx !== null ? getBhavaFromReference(g.rashiIndex, moonRashiIdx) : null;
    const houseFromLagna =
      lagnaRashiIdx !== null ? getBhavaFromReference(g.rashiIndex, lagnaRashiIdx) : null;
    const drishtiOnMoon =
      houseFromMoon !== null
        ? getDrishtiHouses(g.id, houseFromMoon).includes(1)
        : false;
    const drishtiOnLagna =
      houseFromLagna !== null
        ? getDrishtiHouses(g.id, houseFromLagna).includes(1)
        : false;

    return {
      ...g,
      houseFromMoon,
      houseFromLagna,
      houseThemeFromMoon: houseFromMoon ? BHAVA_THEMES[houseFromMoon].theme : null,
      houseThemeFromLagna: houseFromLagna ? BHAVA_THEMES[houseFromLagna].theme : null,
      drishtiOnMoon,
      drishtiOnLagna,
    };
  });

  const byId = Object.fromEntries(placements.map((p) => [p.id, p]));
  const saturn = byId.saturn;
  const jupiter = byId.jupiter;
  const rahu = byId.rahu;
  const ketu = byId.ketu;
  const moonTransit = byId.moon;

  const sadeSati =
    saturn?.houseFromMoon !== null
      ? evaluateSadeSati(saturn.houseFromMoon)
      : { active: null, status: 'unknown', phase: null, houseFromMoon: null };

  return {
    dateKey,
    calculationTimestampUtc: utcDate.toISOString(),
    timePolicy: '12:00 IST (06:30 UTC) canonical daily snapshot',
    ayanamsaDeg: ayanamsa,
    ayanamsaFormatted: formatDms(ayanamsa),
    hasReliableLagna: lagnaRashiIdx !== null,
    hasReliableMoonRashi: moonRashiIdx !== null,
    placements,
    byId,
    majorTransits: {
      saturn,
      jupiter,
      rahu,
      ketu,
      moon: moonTransit,
    },
    sadeSati,
    moonTone: moonTransit?.houseFromMoon
      ? MOON_GOCHAR_TONE[moonTransit.houseFromMoon] || null
      : null,
  };
}
