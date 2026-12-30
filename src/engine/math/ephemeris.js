/**
 * Single astronomy-engine adapter (VSOP87 / ELP-based geocentric apparent ephemeris).
 * MIT licensed, 100% offline, deterministic.
 */

import * as Astronomy from 'astronomy-engine';
import { normalize360, signedAngleDiff } from './angles.js';

export const HOUR_MS = 3600 * 1000;

export const NATAL_BODIES = Object.freeze([
  { id: 'sun', name: 'Sun', symbol: '☉', body: Astronomy.Body.Sun, luminary: true },
  { id: 'moon', name: 'Moon', symbol: '☽', body: Astronomy.Body.Moon, luminary: true },
  { id: 'mercury', name: 'Mercury', symbol: '☿', body: Astronomy.Body.Mercury, luminary: false },
  { id: 'venus', name: 'Venus', symbol: '♀', body: Astronomy.Body.Venus, luminary: false },
  { id: 'mars', name: 'Mars', symbol: '♂', body: Astronomy.Body.Mars, luminary: false },
  { id: 'jupiter', name: 'Jupiter', symbol: '♃', body: Astronomy.Body.Jupiter, luminary: false },
  { id: 'saturn', name: 'Saturn', symbol: '♄', body: Astronomy.Body.Saturn, luminary: false },
  { id: 'uranus', name: 'Uranus', symbol: '♅', body: Astronomy.Body.Uranus, luminary: false },
  { id: 'neptune', name: 'Neptune', symbol: '♆', body: Astronomy.Body.Neptune, luminary: false },
  { id: 'pluto', name: 'Pluto', symbol: '♇', body: Astronomy.Body.Pluto, luminary: false },
]);

export const NATAL_BODY_BY_ID = Object.freeze(
  Object.fromEntries(NATAL_BODIES.map((def) => [def.id, def]))
);

/**
 * Computes geocentric tropical ecliptic longitude (of date) in [0, 360).
 */
export function getBodyLongitude(body, utcDate) {
  if (body === Astronomy.Body.Sun) {
    return normalize360(Astronomy.SunPosition(utcDate).elon);
  }
  if (body === Astronomy.Body.Moon) {
    return normalize360(Astronomy.EclipticGeoMoon(utcDate).lon);
  }
  const vec = Astronomy.GeoVector(body, utcDate, true);
  return normalize360(Astronomy.Ecliptic(vec).elon);
}

/**
 * Apparent ecliptic angular velocity (degrees per day) computed via central
 * finite difference (±2 hours). Negative indicates apparent retrograde motion.
 */
export function getBodyVelocityDegPerDay(body, timeOrMs) {
  const centerMs = timeOrMs instanceof Date ? timeOrMs.getTime() : Number(timeOrMs);
  const dtHours = 2;
  const before = getBodyLongitude(body, new Date(centerMs - dtHours * HOUR_MS));
  const after = getBodyLongitude(body, new Date(centerMs + dtHours * HOUR_MS));
  return (signedAngleDiff(after, before) / (dtHours * 2)) * 24;
}

/**
 * True when a planet appears retrograde from Earth at `utcDate`.
 * Sun and Moon never move retrograde from a geocentric perspective.
 */
export function isBodyRetrograde(body, utcDate) {
  if (body === Astronomy.Body.Sun || body === Astronomy.Body.Moon) return false;
  return getBodyVelocityDegPerDay(body, utcDate) < 0;
}

/**
 * Computes Mean Ascending Lunar Node (Mean North Node / Rahu) tropical
 * ecliptic longitude using Jean Meeus, Astronomical Algorithms (2nd ed.),
 * Chapter 47 (eq. 47.7):
 *   Ω = 125.0445479 - 1934.1362891·T + 0.0020754·T² + T³/467441 - T⁴/60616000
 *
 * Note: This is the MEAN node (smoothly regresses ~0.05295°/day), which differs
 * from the oscillating True Node by up to ~1.5°.
 */
export function getMeanNorthNodeLongitude(utcDate) {
  const jd = utcDate.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;
  return normalize360(
    125.0445479 - 1934.1362891 * T + 0.0020754 * T2 + T3 / 467441 - T4 / 60616000
  );
}

/**
 * Returns tropical sidereal time & true obliquity of date from astronomy-engine.
 */
export function getEarthOrientation(utcDate) {
  const time = Astronomy.MakeTime(utcDate);
  return {
    gastHours: Astronomy.SiderealTime(time),
    trueObliquityDeg: Astronomy.e_tilt(time).tobl,
  };
}
