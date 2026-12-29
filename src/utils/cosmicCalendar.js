import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import {
  ASPECT_EVENT_COPY,
  LUNAR_EVENT_COPY,
  PLANET_THEMES,
  RETROGRADE_COPY,
} from '../data/cosmicCalendarData.js';
import {
  MAJOR_ASPECTS,
  NATAL_BODIES,
  getBodyLongitude,
  longitudeToSign,
  normalize360,
} from './birthChart.js';
import {
  formatIstDateTime,
  getPrincipalEventsInRange,
} from './moonCalculations.js';
import { getKolkataDateKey } from './dateUtils.js';

const IST_OFFSET_MS = 330 * 60 * 1000; // Asia/Kolkata is strictly UTC+05:30 (no DST)
const HOUR_MS = 3600 * 1000;

/**
 * Signed angular difference in [-180, 180).
 */
export function signedAngleDiff(a, b) {
  return ((((a - b) % 360) + 540) % 360) - 180;
}

/**
 * Returns exact UTC start/end timestamps corresponding to a full calendar month
 * in Asia/Kolkata (UTC+05:30). Prevents midnight IST boundary misses.
 */
export function getKolkataMonthUtcBounds(year, monthIndex) {
  const startUtcMs = Date.UTC(year, monthIndex, 1, 0, 0, 0) - IST_OFFSET_MS;
  const endUtcMs = Date.UTC(year, monthIndex + 1, 1, 0, 0, 0) - IST_OFFSET_MS - 1;
  return {
    startDate: new Date(startUtcMs),
    endDate: new Date(endUtcMs),
    startUtcMs,
    endUtcMs,
  };
}

/**
 * Binary-searches the exact timestamp inside [t0Ms, t1Ms] where scalar function
 * `fn(ms)` crosses zero (assumes opposite signs at endpoints).
 */
function bisectZero(fn, t0Ms, t1Ms, iterations = 18) {
  let lo = t0Ms;
  let hi = t1Ms;
  let fLo = fn(lo);

  for (let i = 0; i < iterations; i += 1) {
    const mid = (lo + hi) / 2;
    const fMid = fn(mid);
    if (fMid === 0) return mid;
    if ((fLo < 0 && fMid < 0) || (fLo > 0 && fMid > 0)) {
      lo = mid;
      fLo = fMid;
    } else {
      hi = mid;
    }
  }

  return Math.round((lo + hi) / 2);
}

/**
 * Calculates apparent ecliptic angular velocity (deg/day) for a planet.
 * Negative velocity indicates apparent retrograde motion from Earth.
 */
export function getBodyVelocityDegPerDay(body, timeMs) {
  const dtHours = 2;
  const before = getBodyLongitude(body, new Date(timeMs - dtHours * HOUR_MS));
  const after = getBodyLongitude(body, new Date(timeMs + dtHours * HOUR_MS));
  return (signedAngleDiff(after, before) / (dtHours * 2)) * 24;
}

/**
 * Finds all planetary sign ingresses inside [startUtcMs, endUtcMs].
 * Uses 6-hour stepping for the fast Moon and 12-hour stepping for Sun & planets,
 * refining each crossing via bisection to under 1 minute precision.
 */
export function findSignIngressesInRange(startUtcMs, endUtcMs, bodies = NATAL_BODIES) {
  const events = [];

  for (const def of bodies) {
    const stepMs = def.id === 'moon' ? 6 * HOUR_MS : 12 * HOUR_MS;
    let tPrev = startUtcMs;
    let prevLon = getBodyLongitude(def.body, new Date(tPrev));
    let prevSign = Math.floor(prevLon / 30);

    while (tPrev < endUtcMs) {
      const tNext = Math.min(endUtcMs, tPrev + stepMs);
      const nextLon = getBodyLongitude(def.body, new Date(tNext));
      const nextSign = Math.floor(nextLon / 30);

      if (nextSign !== prevSign) {
        // Choose the boundary crossed (forward or backward during retrograde)
        const diff = signedAngleDiff(nextLon, prevLon);
        const boundaryIndex = diff >= 0 ? nextSign : prevSign;
        const boundaryDeg = normalize360(boundaryIndex * 30);

        const exactMs = bisectZero(
          (ms) => signedAngleDiff(getBodyLongitude(def.body, new Date(ms)), boundaryDeg),
          tPrev,
          tNext
        );

        const exactDate = new Date(exactMs);
        const enteredSign = ZODIAC_SIGNS[nextSign];
        const prevSignMeta = ZODIAC_SIGNS[prevSign];
        const planetMeta = PLANET_THEMES[def.id];
        const isRetroIngress = diff < 0;

        events.push({
          id: `ingress-${def.id}-${enteredSign.id}-${getKolkataDateKey(exactDate)}-${exactDate.getUTCHours()}`,
          category: 'ingress',
          subtype: 'sign-ingress',
          title: `${def.name} enters ${enteredSign.name}`,
          dateUtcIso: exactDate.toISOString(),
          dateKey: getKolkataDateKey(exactDate),
          timeIst: formatIstDateTime(exactDate),
          planets: [def.id],
          planetLabels: [def.name],
          sign: {
            id: enteredSign.id,
            name: enteredSign.name,
            symbol: enteredSign.symbol,
            element: enteredSign.element,
            modality: enteredSign.modality,
            degree: "0°00'",
          },
          aspect: null,
          astronomyFact: `${def.name} crosses ${boundaryDeg}° tropical ecliptic longitude, moving from ${prevSignMeta.name} into ${enteredSign.name}${isRetroIngress ? ' while retrograde' : ''}.`,
          astrologyMeaning: `${def.name} (${planetMeta.theme}) shifts into ${enteredSign.name} (${enteredSign.element} · ${enteredSign.modality}), colouring collective focus with ${enteredSign.keyword}.`,
          reflection: planetMeta.reflection,
          source: 'astronomy-engine',
        });
      }

      tPrev = tNext;
      prevLon = nextLon;
      prevSign = nextSign;
    }
  }

  return events;
}

/**
 * Finds retrograde and direct stations (velocity zero crossings) inside
 * [startUtcMs, endUtcMs] for Mercury through Pluto.
 */
export function findRetrogradeStationsInRange(startUtcMs, endUtcMs) {
  const events = [];
  const planets = NATAL_BODIES.filter((b) => !b.luminary);
  const stepMs = 24 * HOUR_MS;

  for (const def of planets) {
    let tPrev = startUtcMs;
    let vPrev = getBodyVelocityDegPerDay(def.body, tPrev);

    while (tPrev < endUtcMs) {
      const tNext = Math.min(endUtcMs, tPrev + stepMs);
      const vNext = getBodyVelocityDegPerDay(def.body, tNext);

      if ((vPrev > 0 && vNext <= 0) || (vPrev < 0 && vNext >= 0)) {
        const isRetroStart = vPrev > 0 && vNext <= 0;
        const exactMs = bisectZero(
          (ms) => getBodyVelocityDegPerDay(def.body, ms),
          tPrev,
          tNext,
          16
        );
        const exactDate = new Date(exactMs);
        const lon = getBodyLongitude(def.body, exactDate);
        const pos = longitudeToSign(lon);
        const copy = isRetroStart ? RETROGRADE_COPY.start : RETROGRADE_COPY.end;
        const planetMeta = PLANET_THEMES[def.id];

        events.push({
          id: `station-${def.id}-${isRetroStart ? 'rx' : 'direct'}-${getKolkataDateKey(exactDate)}`,
          category: 'retrograde',
          subtype: isRetroStart ? 'retrograde-start' : 'retrograde-end',
          title: `${def.name} ${copy.label}`,
          dateUtcIso: exactDate.toISOString(),
          dateKey: getKolkataDateKey(exactDate),
          timeIst: formatIstDateTime(exactDate),
          planets: [def.id],
          planetLabels: [def.name],
          sign: {
            id: pos.signId,
            name: pos.signName,
            symbol: pos.sign.symbol,
            element: pos.sign.element,
            modality: pos.sign.modality,
            degree: pos.formattedDegree,
          },
          aspect: null,
          astronomyFact: `${def.name} stations at ${pos.formattedDegree} ${pos.signName}. ${copy.astronomy}`,
          astrologyMeaning: `${copy.interpretation} Focus areas: ${planetMeta.theme}.`,
          reflection: copy.reflection,
          source: 'astronomy-engine',
        });
      }

      tPrev = tNext;
      vPrev = vNext;
    }
  }

  return events;
}

/**
 * Computes which planets (Mercury–Pluto) are currently retrograde at `date`.
 */
export function getActiveRetrogrades(date = new Date()) {
  const ms = date.getTime();
  return NATAL_BODIES.filter((b) => !b.luminary)
    .map((def) => {
      const velocity = getBodyVelocityDegPerDay(def.body, ms);
      if (velocity >= 0) return null;
      const pos = longitudeToSign(getBodyLongitude(def.body, date));
      return {
        id: def.id,
        name: def.name,
        symbol: def.symbol,
        signName: pos.signName,
        formattedDegree: pos.formattedDegree,
      };
    })
    .filter(Boolean);
}

/**
 * Finds exact major planetary aspects (Conjunction, Sextile, Square, Trine, Opposition)
 * between Sun and Mercury–Pluto inside [startUtcMs, endUtcMs].
 * Moon micro-aspects are intentionally omitted here because principal lunar phases
 * already track Sun–Moon major angles cleanly without overwhelming the calendar.
 */
export function findMajorAspectsInRange(startUtcMs, endUtcMs) {
  const events = [];
  const bodies = NATAL_BODIES.filter((b) => b.id !== 'moon');
  const stepMs = 12 * HOUR_MS;

  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) {
      const a = bodies[i];
      const b = bodies[j];

      const sepAt = (ms) => {
        const la = getBodyLongitude(a.body, new Date(ms));
        const lb = getBodyLongitude(b.body, new Date(ms));
        return Math.abs(signedAngleDiff(la, lb));
      };

      let tPrev = startUtcMs;
      let sPrev = sepAt(tPrev);

      while (tPrev < endUtcMs) {
        const tNext = Math.min(endUtcMs, tPrev + stepMs);
        const sNext = sepAt(tNext);

        for (const asp of MAJOR_ASPECTS) {
          let crossed = false;
          let zeroFn = null;

          if (asp.angle === 0) {
            // Conjunction uses signed angular diff crossing 0° when bodies are close (< 20°)
            if (sPrev < 20 && sNext < 20) {
              const dPrev = signedAngleDiff(
                getBodyLongitude(a.body, new Date(tPrev)),
                getBodyLongitude(b.body, new Date(tPrev))
              );
              const dNext = signedAngleDiff(
                getBodyLongitude(a.body, new Date(tNext)),
                getBodyLongitude(b.body, new Date(tNext))
              );
              if ((dPrev < 0 && dNext >= 0) || (dPrev > 0 && dNext <= 0)) {
                crossed = true;
                zeroFn = (ms) =>
                  signedAngleDiff(
                    getBodyLongitude(a.body, new Date(ms)),
                    getBodyLongitude(b.body, new Date(ms))
                  );
              }
            }
          } else if (asp.angle === 180) {
            if (sPrev > 160 && sNext > 160) {
              const dPrev = signedAngleDiff(
                getBodyLongitude(a.body, new Date(tPrev)) + 180,
                getBodyLongitude(b.body, new Date(tPrev))
              );
              const dNext = signedAngleDiff(
                getBodyLongitude(a.body, new Date(tNext)) + 180,
                getBodyLongitude(b.body, new Date(tNext))
              );
              if ((dPrev < 0 && dNext >= 0) || (dPrev > 0 && dNext <= 0)) {
                crossed = true;
                zeroFn = (ms) =>
                  signedAngleDiff(
                    getBodyLongitude(a.body, new Date(ms)) + 180,
                    getBodyLongitude(b.body, new Date(ms))
                  );
              }
            }
          } else {
            const fPrev = sPrev - asp.angle;
            const fNext = sNext - asp.angle;
            if ((fPrev < 0 && fNext >= 0) || (fPrev > 0 && fNext <= 0)) {
              crossed = true;
              zeroFn = (ms) => sepAt(ms) - asp.angle;
            }
          }

          if (crossed && zeroFn) {
            const exactMs = bisectZero(zeroFn, tPrev, tNext, 16);
            const exactDate = new Date(exactMs);
            const posA = longitudeToSign(getBodyLongitude(a.body, exactDate));
            const posB = longitudeToSign(getBodyLongitude(b.body, exactDate));
            const copy = ASPECT_EVENT_COPY[asp.id];

            events.push({
              id: `aspect-${a.id}-${asp.id}-${b.id}-${getKolkataDateKey(exactDate)}`,
              category: 'aspect',
              subtype: asp.id,
              title: `${a.name} ${asp.name} ${b.name}`,
              dateUtcIso: exactDate.toISOString(),
              dateKey: getKolkataDateKey(exactDate),
              timeIst: formatIstDateTime(exactDate),
              planets: [a.id, b.id],
              planetLabels: [a.name, b.name],
              sign: {
                id: posA.signId,
                name: `${posA.formattedDegree} ${posA.signName} / ${posB.formattedDegree} ${posB.signName}`,
                symbol: asp.symbol,
                element: posA.sign.element,
                modality: posA.sign.modality,
                degree: `${asp.angle}°`,
              },
              aspect: {
                id: asp.id,
                name: asp.name,
                symbol: asp.symbol,
                angle: asp.angle,
                orb: 0,
                tone: asp.tone,
              },
              astronomyFact: `Exact ${asp.angle}° geocentric ecliptic angle between ${a.name} (${posA.formattedDegree} ${posA.signName}) and ${b.name} (${posB.formattedDegree} ${posB.signName}).`,
              astrologyMeaning: `${copy.meaning} Connects ${PLANET_THEMES[a.id].theme} with ${PLANET_THEMES[b.id].theme}.`,
              reflection: copy.reflection,
              source: 'astronomy-engine',
            });
          }
        }

        tPrev = tNext;
        sPrev = sNext;
      }
    }
  }

  return events;
}

/**
 * Converts principal lunar phase events from existing moonCalculations into
 * unified Cosmic Calendar event records.
 */
function buildLunarEvents(startDate, endDate) {
  return getPrincipalEventsInRange(startDate, endDate).map((ev) => {
    const moonLon = getBodyLongitude(NATAL_BODIES[1].body, ev.date);
    const pos = longitudeToSign(moonLon);
    const copy = LUNAR_EVENT_COPY[ev.id] || LUNAR_EVENT_COPY['new-moon'];

    return {
      id: `lunar-${ev.id}-${ev.dateKey}`,
      category: 'lunar',
      subtype: ev.id,
      title: `${ev.name} in ${pos.signName}`,
      dateUtcIso: ev.date.toISOString(),
      dateKey: ev.dateKey,
      timeIst: formatIstDateTime(ev.date),
      planets: ['sun', 'moon'],
      planetLabels: ['Sun', 'Moon'],
      sign: {
        id: pos.signId,
        name: pos.signName,
        symbol: pos.sign.symbol,
        element: pos.sign.element,
        modality: pos.sign.modality,
        degree: pos.formattedDegree,
      },
      aspect: null,
      astronomyFact: `${ev.name} at ${pos.formattedDegree} ${pos.signName}. ${copy.astronomy}`,
      astrologyMeaning: copy.interpretation,
      reflection: copy.reflection,
      source: 'meeus-ch49',
    };
  });
}

/**
 * Computes tight transits (<= 2.5° orb) from sky planets on a chosen date
 * to a signed-in user's calculated natal placements (omits uncertain Moon/Rising).
 */
export function findPersonalTransitsForDate(natalChart, dateUtc) {
  if (!natalChart?.placements?.length) return [];

  const transiting = NATAL_BODIES.filter((b) => b.id !== 'moon');
  const natalTargets = natalChart.placements.filter(
    (p) => ['sun', 'moon', 'mercury', 'venus', 'mars'].includes(p.id) && !p.signUncertain
  );

  const hits = [];

  for (const tr of transiting) {
    const trLon = getBodyLongitude(tr.body, dateUtc);
    const trPos = longitudeToSign(trLon);

    for (const natal of natalTargets) {
      const sep = Math.abs(signedAngleDiff(trLon, natal.longitude));
      for (const asp of MAJOR_ASPECTS) {
        const orb = Math.abs(sep - asp.angle);
        if (orb <= 2.5) {
          hits.push({
            id: `personal-${tr.id}-${asp.id}-${natal.id}-${getKolkataDateKey(dateUtc)}`,
            transitBody: tr.name,
            transitSymbol: tr.symbol,
            transitSign: trPos.signName,
            natalBody: natal.name,
            natalSign: natal.signName,
            aspectName: asp.name,
            aspectSymbol: asp.symbol,
            tone: asp.tone,
            orb: Math.round(orb * 10) / 10,
            interpretation: ASPECT_EVENT_COPY[asp.id].meaning,
          });
          break;
        }
      }
    }
  }

  return hits.sort((a, b) => a.orb - b.orb).slice(0, 6);
}

// Lightweight in-memory month cache to avoid recomputing unchanged months.
const monthCache = new Map();

export function clearCosmicCalendarCache() {
  monthCache.clear();
}

/**
 * Generates and caches all Cosmic Calendar events for a given India-timezone month.
 */
export function getCosmicCalendarMonth(year, monthIndex) {
  const cacheKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  if (monthCache.has(cacheKey)) {
    return monthCache.get(cacheKey);
  }

  const { startDate, endDate, startUtcMs, endUtcMs } = getKolkataMonthUtcBounds(
    year,
    monthIndex
  );

  const lunar = buildLunarEvents(startDate, endDate);
  const ingresses = findSignIngressesInRange(startUtcMs, endUtcMs);
  const retrogrades = findRetrogradeStationsInRange(startUtcMs, endUtcMs);
  const aspects = findMajorAspectsInRange(startUtcMs, endUtcMs);

  const events = [...lunar, ...ingresses, ...retrogrades, ...aspects].sort(
    (a, b) => Date.parse(a.dateUtcIso) - Date.parse(b.dateUtcIso)
  );

  const eventsByDate = new Map();
  for (const ev of events) {
    if (!eventsByDate.has(ev.dateKey)) {
      eventsByDate.set(ev.dateKey, []);
    }
    eventsByDate.get(ev.dateKey).push(ev);
  }

  const monthData = {
    year,
    monthIndex,
    cacheKey,
    events,
    eventsByDate,
    activeRetrogradesStart: getActiveRetrogrades(startDate),
    activeRetrogradesMid: getActiveRetrogrades(
      new Date(Date.UTC(year, monthIndex, 15, 6, 30, 0))
    ),
  };

  monthCache.set(cacheKey, monthData);
  return monthData;
}
