import { MOON_PHASE_BY_ID } from '../data/moonPhasesData.js';
import { INDIA_TIME_ZONE, getKolkataDateKey } from './dateUtils.js';

export const SYNODIC_MONTH_DAYS = 29.530588861;

const DEG_TO_RAD = Math.PI / 180;
const UNIX_EPOCH_JD = 2440587.5;

function normalize360(deg) {
  return ((deg % 360) + 360) % 360;
}

function sinDeg(deg) {
  return Math.sin(deg * DEG_TO_RAD);
}

function cosDeg(deg) {
  return Math.cos(deg * DEG_TO_RAD);
}

/**
 * Converts a JavaScript Date to Julian Day (UT).
 */
export function toJulianDay(date) {
  return date.getTime() / 86400000 + UNIX_EPOCH_JD;
}

/**
 * Converts a Julian Day (UT) to a JavaScript Date.
 */
export function fromJulianDay(jd) {
  return new Date((jd - UNIX_EPOCH_JD) * 86400000);
}

/**
 * Approximate ΔT = TT − UT in seconds for modern years (2000–2050 ≈ 64–70s).
 * Good enough for minute-level lunar phase event conversion to UTC/IST.
 */
function approxDeltaTSeconds(year) {
  if (year >= 2005 && year <= 2050) {
    const t = year - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  return 65;
}

/**
 * Jean Meeus, Astronomical Algorithms (2nd ed.), Chapter 49.
 * Computes the UTC Date of the principal lunar phase for lunation index k:
 *   phase = 0.00 -> New Moon
 *   phase = 0.25 -> First Quarter
 *   phase = 0.50 -> Full Moon
 *   phase = 0.75 -> Last Quarter
 * Accurate to roughly ±1–2 minutes for modern dates.
 */
export function getPrincipalPhaseDate(kInteger, phaseOffset) {
  const k = kInteger + phaseOffset;
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  let jde =
    2451550.09766 +
    SYNODIC_MONTH_DAYS * k +
    0.00015437 * T2 -
    0.00000015 * T3 +
    0.00000000073 * T4;

  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const E2 = E * E;

  const M = normalize360(
    2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3
  );
  const Mp = normalize360(
    201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4
  );
  const F = normalize360(
    160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4
  );
  const Omega = normalize360(
    124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3
  );

  let corr = 0;

  if (phaseOffset === 0) {
    // New Moon corrections (Meeus Ch. 49)
    corr +=
      -0.4072 * sinDeg(Mp) +
      0.17241 * E * sinDeg(M) +
      0.01608 * sinDeg(2 * Mp) +
      0.01039 * sinDeg(2 * F) +
      0.00739 * E * sinDeg(Mp - M) -
      0.00514 * E * sinDeg(Mp + M) +
      0.00208 * E2 * sinDeg(2 * M) -
      0.00111 * sinDeg(Mp - 2 * F) -
      0.00057 * sinDeg(Mp + 2 * F) +
      0.00056 * E * sinDeg(2 * Mp + M) -
      0.00042 * sinDeg(3 * Mp) +
      0.00042 * E * sinDeg(M + 2 * F) +
      0.00038 * E * sinDeg(M - 2 * F) -
      0.00024 * E * sinDeg(2 * Mp - M) -
      0.00017 * sinDeg(Omega) -
      0.00007 * sinDeg(Mp + 2 * M) +
      0.00004 * sinDeg(2 * Mp - 2 * F) +
      0.00004 * sinDeg(3 * M) +
      0.00003 * sinDeg(Mp + M - 2 * F) +
      0.00003 * sinDeg(2 * Mp + 2 * F) -
      0.00003 * sinDeg(Mp + M + 2 * F) +
      0.00003 * sinDeg(Mp - M + 2 * F) -
      0.00002 * sinDeg(Mp - M - 2 * F) -
      0.00002 * sinDeg(3 * Mp + M) +
      0.00002 * sinDeg(4 * Mp);
  } else if (phaseOffset === 0.5) {
    // Full Moon corrections (Meeus Ch. 49)
    corr +=
      -0.40614 * sinDeg(Mp) +
      0.17302 * E * sinDeg(M) +
      0.01614 * sinDeg(2 * Mp) +
      0.01043 * sinDeg(2 * F) +
      0.00734 * E * sinDeg(Mp - M) -
      0.00515 * E * sinDeg(Mp + M) +
      0.00209 * E2 * sinDeg(2 * M) -
      0.00111 * sinDeg(Mp - 2 * F) -
      0.00057 * sinDeg(Mp + 2 * F) +
      0.00056 * E * sinDeg(2 * Mp + M) -
      0.00042 * sinDeg(3 * Mp) +
      0.00042 * E * sinDeg(M + 2 * F) +
      0.00038 * E * sinDeg(M - 2 * F) -
      0.00024 * E * sinDeg(2 * Mp - M) -
      0.00017 * sinDeg(Omega) -
      0.00007 * sinDeg(Mp + 2 * M) +
      0.00004 * sinDeg(2 * Mp - 2 * F) +
      0.00004 * sinDeg(3 * M) +
      0.00003 * sinDeg(Mp + M - 2 * F) +
      0.00003 * sinDeg(2 * Mp + 2 * F) -
      0.00003 * sinDeg(Mp + M + 2 * F) +
      0.00003 * sinDeg(Mp - M + 2 * F) -
      0.00002 * sinDeg(Mp - M - 2 * F) -
      0.00002 * sinDeg(3 * Mp + M) +
      0.00002 * sinDeg(4 * Mp);
  } else {
    // First / Last Quarter corrections (Meeus Ch. 49)
    corr +=
      -0.62801 * sinDeg(Mp) +
      0.17172 * E * sinDeg(M) -
      0.01183 * E * sinDeg(Mp + M) +
      0.00862 * sinDeg(2 * Mp) +
      0.00804 * sinDeg(2 * F) +
      0.00454 * E * sinDeg(Mp - M) +
      0.00204 * E2 * sinDeg(2 * M) -
      0.0018 * sinDeg(Mp - 2 * F) -
      0.0007 * sinDeg(Mp + 2 * F) -
      0.0004 * sinDeg(3 * Mp) -
      0.00034 * E * sinDeg(2 * Mp - M) +
      0.00032 * E * sinDeg(M + 2 * F) +
      0.00032 * E * sinDeg(M - 2 * F) -
      0.00028 * E2 * sinDeg(Mp + 2 * M) +
      0.00027 * E * sinDeg(2 * Mp + M) -
      0.00017 * sinDeg(Omega) -
      0.00005 * sinDeg(Mp - M - 2 * F) +
      0.00004 * sinDeg(2 * Mp + 2 * F) -
      0.00004 * sinDeg(Mp + M + 2 * F) +
      0.00004 * sinDeg(Mp - 2 * M) +
      0.00003 * sinDeg(Mp + M - 2 * F) +
      0.00003 * sinDeg(3 * M) +
      0.00002 * sinDeg(2 * Mp - 2 * F) +
      0.00002 * sinDeg(Mp - M + 2 * F) -
      0.00002 * sinDeg(3 * Mp + M);

    const W =
      0.00306 -
      0.00038 * E * cosDeg(M) +
      0.00026 * cosDeg(Mp) -
      0.00002 * cosDeg(Mp - M) +
      0.00002 * cosDeg(Mp + M) +
      0.00002 * cosDeg(2 * F);

    corr += phaseOffset === 0.25 ? W : -W;
  }

  // Planetary argument additions (Meeus Ch. 49)
  const A = [
    299.77 + 0.107408 * k - 0.009173 * T2,
    251.88 + 0.016321 * k,
    251.83 + 26.651886 * k,
    349.42 + 36.412478 * k,
    84.66 + 18.206239 * k,
    141.74 + 53.303771 * k,
    207.14 + 2.453732 * k,
    154.84 + 7.30686 * k,
    34.52 + 27.261239 * k,
    207.19 + 0.121824 * k,
    291.34 + 1.844379 * k,
    161.72 + 24.198154 * k,
    239.56 + 25.513099 * k,
    331.55 + 3.592518 * k,
  ];

  const aCoeffs = [
    0.000325, 0.000165, 0.000164, 0.000126, 0.00011, 0.000062, 0.00006,
    0.000056, 0.000047, 0.000042, 0.00004, 0.000037, 0.000035, 0.000023,
  ];

  for (let i = 0; i < A.length; i += 1) {
    corr += aCoeffs[i] * sinDeg(A[i]);
  }

  jde += corr;

  const approxYear = 2000 + k / 12.3685;
  const jdUt = jde - approxDeltaTSeconds(approxYear) / 86400;
  return fromJulianDay(jdUt);
}

/**
 * Estimates lunation index k around a JavaScript Date.
 */
function estimateLunationK(date) {
  const jd = toJulianDay(date);
  return Math.floor((jd - 2451550.09766) / SYNODIC_MONTH_DAYS);
}

/**
 * Finds the immediately preceding and immediately upcoming principal event
 * of a given phase offset (0 = New, 0.25 = First Quarter, 0.5 = Full, 0.75 = Last Quarter).
 */
export function findSurroundingPhaseEvent(referenceDate, phaseOffset) {
  const refMs = referenceDate.getTime();
  const baseK = estimateLunationK(referenceDate);

  let previous = null;
  let next = null;

  for (let k = baseK - 2; k <= baseK + 3; k += 1) {
    const eventDate = getPrincipalPhaseDate(k, phaseOffset);
    if (eventDate.getTime() <= refMs) {
      previous = eventDate;
    } else if (!next) {
      next = eventDate;
      break;
    }
  }

  return { previous, next };
}

/**
 * Lists all principal lunar phase events (New, First Quarter, Full, Last Quarter)
 * occurring between startDate and endDate inclusive.
 */
export function getPrincipalEventsInRange(startDate, endDate) {
  const startMs = startDate.getTime();
  const endMs = endDate.getTime();
  const minK = estimateLunationK(startDate) - 1;
  const maxK = estimateLunationK(endDate) + 1;

  const phaseDefs = [
    { offset: 0, id: 'new-moon', name: 'New Moon' },
    { offset: 0.25, id: 'first-quarter', name: 'First Quarter' },
    { offset: 0.5, id: 'full-moon', name: 'Full Moon' },
    { offset: 0.75, id: 'last-quarter', name: 'Last Quarter' },
  ];

  const events = [];

  for (let k = minK; k <= maxK; k += 1) {
    for (const def of phaseDefs) {
      const date = getPrincipalPhaseDate(k, def.offset);
      const ms = date.getTime();
      if (ms >= startMs && ms <= endMs) {
        events.push({
          id: def.id,
          name: def.name,
          date,
          dateKey: getKolkataDateKey(date),
        });
      }
    }
  }

  return events.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Computes astronomical lunar state at any instant using Meeus Ch. 48 & 49.
 * Returns illumination fraction (0..1), percentage (0..100), elongation (0..360°),
 * lunar age in days since the preceding New Moon, phase name & metadata.
 */
export function getMoonPhaseDetails(date = new Date()) {
  const jd = toJulianDay(date);
  const T = (jd - 2451545.0) / 36525;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  const D = normalize360(
    297.8501921 +
      445267.1114034 * T -
      0.0018819 * T2 +
      T3 / 545868 -
      T4 / 113065000
  );
  const M = normalize360(
    357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000
  );
  const Mp = normalize360(
    134.9633964 +
      477198.8675055 * T +
      0.0087414 * T2 +
      T3 / 69699 -
      T4 / 14712000
  );

  // Meeus Ch. 48 eq. 48.4: true elongation E (0°=New, 90°=1st Q, 180°=Full, 270°=Last Q)
  // and geocentric phase angle i = |180 - E| (0°=Full, 180°=New).
  const trueElongation = normalize360(
    D +
      6.289 * sinDeg(Mp) -
      2.1 * sinDeg(M) +
      1.274 * sinDeg(2 * D - Mp) +
      0.658 * sinDeg(2 * D) +
      0.214 * sinDeg(2 * Mp) +
      0.11 * sinDeg(D)
  );

  const clampedPhaseAngle = Math.min(180, Math.abs(180 - trueElongation));
  const illumination = Math.max(0, Math.min(1, (1 + cosDeg(clampedPhaseAngle)) / 2));
  const illuminationPercent = Math.round(illumination * 1000) / 10;

  const { previous: prevNewMoon, next: nextNewMoon } =
    findSurroundingPhaseEvent(date, 0);
  const { next: nextFullMoon } = findSurroundingPhaseEvent(date, 0.5);

  const ageDays = prevNewMoon
    ? Math.max(0, (date.getTime() - prevNewMoon.getTime()) / 86400000)
    : 0;

  const waxing = trueElongation < 180;

  // Determine astronomical phase label from age/illumination.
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
    ageDays: Math.round(ageDays * 10) / 10,
    waxing,
    elongationDeg: Math.round(trueElongation * 10) / 10,
    phaseInfo: phaseMeta,
    previousNewMoon: prevNewMoon,
    nextNewMoon,
    nextFullMoon,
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
  const startWeekday = firstDayUtc.getUTCDay(); // 0 = Sunday
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  // Compute principal events spanning the visible month (with small margin for IST midnight boundaries).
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
    // 06:30 UTC === 12:00 IST (noon India Standard Time)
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
