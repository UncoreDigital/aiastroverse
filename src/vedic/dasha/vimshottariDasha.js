/**
 * Exact 120-Year Vimshottari Dasha & Antardasha Calculator.
 *
 * Uses the Moon's actual sidereal (Lahiri) Nakshatra position at birth:
 *   Order & Durations (sum = 120 years):
 *     Ketu 7 · Venus 20 · Sun 6 · Moon 10 · Mars 7 · Rahu 18 · Jupiter 16 · Saturn 19 · Mercury 17
 *
 *   Birth balance = lordDurationYears × fractionRemainingInNakshatra
 *   Antardasha duration = (MahadashaYears × AntardashaYears) / 120 years
 *
 * Year length convention: 365.25 days (standard Julian year used widely in Jyotish software).
 * If birth time is unknown and the Moon crossed a Nakshatra boundary on the birth date,
 * Dasha is marked unavailable rather than inventing an incorrect starting lord.
 */

import { GRAHA_BY_ID } from '../calculations/vedicConstants.js';
import { getNakshatraInfo } from '../nakshatra/nakshatras.js';

export const VIMSHOTTARI_ORDER = Object.freeze([
  { id: 'ketu', years: 7 },
  { id: 'venus', years: 20 },
  { id: 'sun', years: 6 },
  { id: 'moon', years: 10 },
  { id: 'mars', years: 7 },
  { id: 'rahu', years: 18 },
  { id: 'jupiter', years: 16 },
  { id: 'saturn', years: 19 },
  { id: 'mercury', years: 17 },
]);

const MS_PER_YEAR = 365.25 * 86400000;

function formatYmdFromYears(years) {
  const wholeYears = Math.floor(years);
  const remMonths = (years - wholeYears) * 12;
  const wholeMonths = Math.floor(remMonths);
  const wholeDays = Math.round((remMonths - wholeMonths) * 30.4375);
  return `${wholeYears}y ${wholeMonths}m ${wholeDays}d`;
}

function buildAntardashas(mdId, mdFullYears, mdFullStartMs) {
  const startIdx = VIMSHOTTARI_ORDER.findIndex((x) => x.id === mdId);
  let cursorMs = mdFullStartMs;
  const list = [];

  for (let i = 0; i < 9; i += 1) {
    const ad = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const adYears = (mdFullYears * ad.years) / 120;
    const endMs = cursorMs + adYears * MS_PER_YEAR;
    list.push({
      lordId: ad.id,
      lordName: GRAHA_BY_ID[ad.id].shortName,
      lordFullName: GRAHA_BY_ID[ad.id].name,
      durationYears: adYears,
      startDate: new Date(cursorMs),
      endDate: new Date(endMs),
    });
    cursorMs = endMs;
  }

  return list;
}

/**
 * Calculates the full 9-period Vimshottari Mahadasha + Antardasha sequence
 * anchored to the exact birth UTC instant and Moon's sidereal longitude.
 */
export function calculateVimshottariDasha(d1Chart, asOfUtc = new Date()) {
  const moon = d1Chart?.grahaMap?.moon;
  if (!moon) return null;

  if (d1Chart.meta?.timeUnknown && moon.nakshatraUncertain) {
    return {
      available: false,
      reason:
        'Birth time is unknown and the Moon crossed a Nakshatra boundary on the birth date, so the starting Vimshottari Dasha lord cannot be determined reliably.',
      mahadashas: [],
      currentMahadasha: null,
      currentAntardasha: null,
    };
  }

  const nak = getNakshatraInfo(moon.longitude);
  const startIdx = VIMSHOTTARI_ORDER.findIndex((x) => x.id === nak.lord);
  if (startIdx < 0) return null;

  const birthMs = d1Chart.utcDate.getTime();
  const birthMd = VIMSHOTTARI_ORDER[startIdx];
  const balanceYears = birthMd.years * nak.fractionRemaining;
  const elapsedYears = birthMd.years * nak.fractionElapsed;

  // Back-calculate theoretical start of the birth Mahadasha so Antardashas align cleanly
  const firstTheoreticalStartMs = birthMs - elapsedYears * MS_PER_YEAR;

  const mahadashas = [];
  let cursorStartMs = firstTheoreticalStartMs;

  for (let i = 0; i < 9; i += 1) {
    const item = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const fullEndMs = cursorStartMs + item.years * MS_PER_YEAR;
    const rawAntardashas = buildAntardashas(item.id, item.years, cursorStartMs);

    // For the birth Mahadasha, clamp visible start to birthMs (preserving theoretical boundaries)
    const displayStartMs = i === 0 ? birthMs : cursorStartMs;
    const antardashas = rawAntardashas
      .filter((ad) => ad.endDate.getTime() > displayStartMs)
      .map((ad) => ({
        ...ad,
        startDate: ad.startDate.getTime() < displayStartMs ? new Date(displayStartMs) : ad.startDate,
        startIso: (ad.startDate.getTime() < displayStartMs ? new Date(displayStartMs) : ad.startDate)
          .toISOString()
          .slice(0, 10),
        endIso: ad.endDate.toISOString().slice(0, 10),
      }));

    mahadashas.push({
      lordId: item.id,
      lordName: GRAHA_BY_ID[item.id].shortName,
      lordFullName: GRAHA_BY_ID[item.id].name,
      fullDurationYears: item.years,
      balanceYears: i === 0 ? balanceYears : item.years,
      isBirthMahadasha: i === 0,
      startDate: new Date(displayStartMs),
      endDate: new Date(fullEndMs),
      startIso: new Date(displayStartMs).toISOString().slice(0, 10),
      endIso: new Date(fullEndMs).toISOString().slice(0, 10),
      antardashas,
    });

    cursorStartMs = fullEndMs;
  }

  const targetMs = asOfUtc.getTime();
  const currentMahadasha =
    mahadashas.find(
      (md) => targetMs >= md.startDate.getTime() && targetMs < md.endDate.getTime()
    ) || null;
  const currentAntardasha =
    currentMahadasha?.antardashas.find(
      (ad) => targetMs >= ad.startDate.getTime() && targetMs < ad.endDate.getTime()
    ) || null;

  return {
    available: true,
    approximate: Boolean(d1Chart.meta?.timeUnknown),
    yearLengthDays: 365.25,
    birthNakshatra: nak.name,
    birthPada: nak.pada,
    birthNakshatraLord: GRAHA_BY_ID[nak.lord].shortName,
    birthMahadasha: mahadashas[0],
    balanceAtBirthYears: Math.round(balanceYears * 1000) / 1000,
    balanceAtBirthFormatted: formatYmdFromYears(balanceYears),
    asOfIso: asOfUtc.toISOString().slice(0, 10),
    currentMahadasha,
    currentAntardasha,
    mahadashas,
    note: d1Chart.meta?.timeUnknown
      ? 'Birth time is unknown: Dasha dates use local noon (~±6.6° Moon variation) and are approximate.'
      : '120-year Vimshottari cycle using sidereal Lahiri Moon Nakshatra and 365.25-day Julian years.',
  };
}
