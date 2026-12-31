/**
 * Vedic D9 (Navamsa) Divisional Chart calculator — classical Parashari formula.
 *
 * Each 30° Rashi divides into 9 Navamsas of 3°20' (30/9 = 3.333333°):
 *   - Fire signs (Mesha, Simha, Dhanu):       count from Mesha (0)
 *   - Earth signs (Vrishabha, Kanya, Makara): count from Makara (9)
 *   - Air signs (Mithuna, Tula, Kumbha):      count from Tula (6)
 *   - Water signs (Karka, Vrishchika, Meena): count from Karka (3)
 *
 * Exact equivalent: navamsaRashiIndex = floor(siderealLongitude / (30 / 9)) % 12.
 * Vargottama = Graha or Lagna occupying the exact same Rashi in both D1 and D9.
 */

import { normalize360 } from '../../engine/math/angles.js';
import {
  RASHIS,
  getVedicDignity,
} from '../calculations/vedicConstants.js';
import { getBhavaFromReference } from './rashiChart.js';

export const NAVAMSA_SPAN_DEG = 30 / 9; // 3°20'

const START_INDEX_BY_MOD4 = [0, 9, 6, 3]; // Fire->Mesha, Earth->Makara, Air->Tula, Water->Karka

/**
 * Returns the D9 Navamsa Rashi index (0..11) and position inside that Navamsa [0, 30°).
 */
export function getNavamsaFromSidereal(siderealLongitude) {
  const norm = normalize360(siderealLongitude);
  const d1RashiIndex = Math.floor(norm / 30);
  const degInD1 = norm - d1RashiIndex * 30;
  const partIndex = Math.min(8, Math.floor(degInD1 / NAVAMSA_SPAN_DEG)); // 0..8
  const startRashi = START_INDEX_BY_MOD4[d1RashiIndex % 4];
  const d9RashiIndex = (startRashi + partIndex) % 12;
  const d9DegreeInRashi = (degInD1 - partIndex * NAVAMSA_SPAN_DEG) * 9;
  const rashi = RASHIS[d9RashiIndex];

  return {
    rashi,
    rashiIndex: d9RashiIndex,
    rashiId: rashi.id,
    rashiSanskrit: rashi.sanskrit,
    rashiEnglish: rashi.english,
    rashiLabel: `${rashi.sanskrit} (${rashi.english})`,
    signLord: rashi.lord,
    navamsaPart: partIndex + 1, // 1..9
    degreeInRashi: d9DegreeInRashi,
    vargottama: d9RashiIndex === d1RashiIndex,
  };
}

/**
 * Builds the complete D9 Navamsa chart strictly from a calculated D1 Rashi chart.
 * When birth time is unknown:
 * - D9 Lagna and D9 Bhavas are omitted (`null`) — never fabricated.
 * - Moon D9 is marked uncertain because D9 shifts every 3°20' (~6 hours of Moon motion).
 */
export function calculateD9NavamsaChart(d1Chart) {
  if (!d1Chart?.grahas?.length) return null;

  const timeUnknown = Boolean(d1Chart.meta?.timeUnknown);
  const lagnaD9 = d1Chart.lagna
    ? {
        id: 'lagna',
        name: 'Navamsa Lagna',
        abbr: 'La',
        ...getNavamsaFromSidereal(d1Chart.lagna.longitude),
      }
    : null;

  const grahas = d1Chart.grahas.map((g) => {
    const nav = getNavamsaFromSidereal(g.longitude);
    const navUncertain = Boolean(timeUnknown && (g.id === 'moon' || g.rashiUncertain));
    const house =
      lagnaD9 && !navUncertain
        ? getBhavaFromReference(nav.rashiIndex, lagnaD9.rashiIndex)
        : null;

    return {
      id: g.id,
      name: g.name,
      shortName: g.shortName,
      abbr: g.abbr,
      symbol: g.symbol,
      retrograde: g.retrograde,
      d1RashiIndex: g.rashiIndex,
      d1RashiSanskrit: g.rashiSanskrit,
      ...nav,
      house,
      uncertain: navUncertain,
      vargottama: navUncertain ? false : nav.vargottama,
      dignity: navUncertain ? null : getVedicDignity(g.id, nav.rashiIndex),
    };
  });

  const bhavas = lagnaD9
    ? Array.from({ length: 12 }, (_, idx) => {
        const house = idx + 1;
        const rashiIndex = (lagnaD9.rashiIndex + idx) % 12;
        const rashi = RASHIS[rashiIndex];
        return {
          house,
          rashiIndex,
          rashiId: rashi.id,
          rashiSanskrit: rashi.sanskrit,
          rashiEnglish: rashi.english,
          rashiLabel: `${rashi.sanskrit} (${rashi.english})`,
          lord: rashi.lord,
          occupants: grahas.filter((g) => g.house === house),
        };
      })
    : null;

  const vargottamaGrahas = grahas.filter((g) => g.vargottama).map((g) => g.shortName);

  return {
    chartType: 'D9 (Navamsa)',
    lagna: lagnaD9,
    grahas,
    bhavas,
    vargottamaGrahas,
    timeUnknown,
    note: timeUnknown
      ? 'Birth time is unknown: Navamsa Lagna, D9 Bhavas, and D9 Moon are omitted or marked uncertain because D9 signs change every 3°20′ (~6 hours of Moon motion).'
      : 'Calculated via classical Parashari Navamsa (3°20′ per pada; Fire→Mesha, Earth→Makara, Air→Tula, Water→Karka).',
  };
}
