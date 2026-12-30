/**
 * Lunar calendar & phase utilities backed by the unified `src/engine/chart/lunar.js`
 * (`astronomy-engine`) implementation.
 *
 * Preserves all existing exported function names and return shapes while replacing
 * hand-coded Meeus ΔT approximations with `astronomy-engine`'s `SearchMoonPhase` and
 * `Illumination` APIs (verified against independent USNO / Timeanddate 2026 data).
 */

import { MOON_PHASE_BY_ID } from '../data/moonPhasesData.js';
import {
  SYNODIC_MONTH_DAYS,
  findSurroundingMoonPhase,
  fromJulianDay,
  getLunarEventsInRange,
  getLunarState,
  searchNextMoonPhase,
  toJulianDay,
} from '../engine/chart/lunar.js';
import { normalize360 } from '../engine/math/angles.js';
import { INDIA_TIME_ZONE, getKolkataDateKey } from './dateUtils.js';

export { SYNODIC_MONTH_DAYS, fromJulianDay, toJulianDay };

/**
 * Computes the UTC Date of the principal lunar phase for lunation index `kInteger`
 * and `phaseOffset` (0 = New, 0.25 = First Q, 0.5 = Full, 0.75 = Last Q).
 */
export function getPrincipalPhaseDate(kInteger, phaseOffset) {
  const k = kInteger + phaseOffset;
  const approxJd = 2451550.09766 + SYNODIC_MONTH_DAYS * k;
  const windowStart = fromJulianDay(approxJd - 5);
  const targetDeg = normalize360(phaseOffset * 360);
  return searchNextMoonPhase(targetDeg, windowStart, 15);
}

/**
 * Finds the immediately preceding and immediately upcoming principal event
 * of a given phase offset (0 = New, 0.25 = First Quarter, 0.5 = Full, 0.75 = Last Quarter).
 */
export function findSurroundingPhaseEvent(referenceDate, phaseOffset) {
  return findSurroundingMoonPhase(referenceDate, phaseOffset);
}

/**
 * Lists all principal lunar phase events (New, First Quarter, Full, Last Quarter)
 * occurring between startDate and endDate inclusive.
 */
export function getPrincipalEventsInRange(startDate, endDate) {
  return getLunarEventsInRange(startDate, endDate).map((ev) => ({
    ...ev,
    dateKey: getKolkataDateKey(ev.date),
  }));
}

/**
 * Computes astronomical lunar state at any instant using `astronomy-engine`.
 */
export function getMoonPhaseDetails(date = new Date()) {
  const state = getLunarState(date);
  const { illumination, illuminationPercent, ageDays, waxing, elongationDeg } = state;

  let phaseId;
  if (ageDays < 1.0 || ageDays > SYNODIC_MONTH_DAYS - 1.0) {
    phaseId = 'new-moon';
  } else if (Math.abs(ageDays - SYNODIC_MONTH_DAYS / 2) < 1.0) {
    phaseId = 'full-moon';
  } else if (waxing) {
    if (illumination < 0.45) phaseId = 'waxing-crescent';
    else if (illumination <= 0.55) phaseId = 'first-quarter';
    else phaseId = 'waxing-gibbous';
  } else {
    if (illumination > 0.55) phaseId = 'waning-gibbous';
    else if (illumination >= 0.45) phaseId = 'last-quarter';
    else phaseId = 'waning-crescent';
  }

  const phaseMeta = MOON_PHASE_BY_ID.get(phaseId);

  return {
    date,
    dateKey: getKolkataDateKey(date),
    phaseId,
    phaseName: phaseMeta.name,
    illumination,
    illuminationPercent,
    ageDays,
    waxing,
    elongationDeg: Math.round(elongationDeg * 10) / 10,
    phaseInfo: phaseMeta,
    previousNewMoon: state.previousNewMoon,
    nextNewMoon: state.nextNewMoon,
    nextFullMoon: state.nextFullMoon,
  };
}

/**
 * Formats a Date into IST date + time string for lunar event display.
 */
export function formatIstDateTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: INDIA_TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Builds a complete month calendar grid (Sunday–Saturday) for the given year &
 * month (0-indexed) anchored at 12:00 IST (06:30 UTC) each day.
 */
export function buildLunarMonthCalendar(year, monthIndex) {
  const firstDayUtc = new Date(Date.UTC(year, monthIndex, 1));
  const startWeekday = firstDayUtc.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const rangeStart = new Date(Date.UTC(year, monthIndex, 1) - 86400000);
  const rangeEnd = new Date(Date.UTC(year, monthIndex + 1, 1) + 86400000);
  const events = getPrincipalEventsInRange(rangeStart, rangeEnd);

  const eventByDateKey = new Map();
  for (const ev of events) {
    if (!eventByDateKey.has(ev.dateKey)) {
      eventByDateKey.set(ev.dateKey, ev);
    }
  }

  const cells = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push({ empty: true, key: `pad-start-${i}` });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const noonIst = new Date(Date.UTC(year, monthIndex, day, 6, 30, 0));
    const dateKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(
      day
    ).padStart(2, '0')}`;
    const details = getMoonPhaseDetails(noonIst);
    const exactEvent = eventByDateKey.get(dateKey) ?? null;

    cells.push({
      empty: false,
      key: dateKey,
      day,
      dateKey,
      date: noonIst,
      details,
      exactEvent,
    });
  }

  return cells;
}

/**
 * Returns the year and 0-indexed month currently active in Asia/Kolkata.
 */
export function getKolkataYearMonth(date = new Date()) {
  const key = getKolkataDateKey(date);
  const [year, month] = key.split('-').map(Number);
  return { year, monthIndex: month - 1 };
}
