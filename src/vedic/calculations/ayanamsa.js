/**
 * Lahiri / Chitrapaksha Ayanamsa calculation (Indian Astronomical Ephemeris convention).
 *
 * Reference anchor at J2000.0 (JD 2451545.0, 2000-01-01 12:00 TT):
 *   Ayanamsa_0 = 23° 51' 25.53" = 23.8570917°
 *
 * General precession in longitude (IAU 1976 / Lieske):
 *   Δψ(t) = (50.290966" · t + 0.0001112" · t²) / 3600
 *   where t = (JD - 2451545.0) / 365.25  (Julian years since J2000.0)
 *
 * Validation:
 *   - 2000-01-01 12:00 UTC -> 23°51'26" (IAE J2000 mean baseline: 23°51'25.53")
 *   - 2026-01-01 00:00 UTC -> ~24°13'13" (Swiss Ephemeris SIDM_LAHIRI: ~24°13'19", Δ ≈ 6")
 *
 * Accuracy disclosure:
 *   Mean precession omits short-term nutation in longitude (±~17" over an 18.6-year cycle).
 *   For general Kundli, D1, D9 (3°20' segments), Nakshatra (13°20'), and Vimshottari Dasha
 *   timing, ~0.005° is well within standard astronomical practice; cusp births within <1'
 *   of a boundary are noted as sensitive.
 */

import { normalize360 } from '../../engine/math/angles.js';

export const LAHIRI_J2000_DEG = 23 + 51 / 60 + 25.53 / 3600; // 23.8570916667°
export const J2000_JD = 2451545.0;

export function dateToJulianDay(utcDate) {
  return utcDate.getTime() / 86400000 + 2440587.5;
}

/**
 * Returns the Lahiri (Chitrapaksha) ayanamsa in decimal degrees for a given UTC Date.
 */
export function getLahiriAyanamsa(utcDate) {
  const jd = dateToJulianDay(utcDate);
  const yearsSinceJ2000 = (jd - J2000_JD) / 365.25;
  const precessionDeg =
    (50.290966 * yearsSinceJ2000 + 0.0001112 * yearsSinceJ2000 * yearsSinceJ2000) /
    3600;
  return LAHIRI_J2000_DEG + precessionDeg;
}

/**
 * Formats an ayanamsa angle as DD°MM'SS".
 */
export function formatDms(deg) {
  const abs = Math.abs(deg);
  let d = Math.floor(abs);
  const remMin = (abs - d) * 60;
  let m = Math.floor(remMin);
  let s = Math.round((remMin - m) * 60);
  if (s === 60) {
    s = 0;
    m += 1;
  }
  if (m === 60) {
    m = 0;
    d += 1;
  }
  return `${d}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
}

/**
 * Converts a tropical geocentric longitude (of date) into a sidereal Nirayana longitude
 * using the Lahiri (Chitrapaksha) ayanamsa.
 */
export function tropicalToSidereal(tropicalLongitude, utcDate, ayanamsaOverride = null) {
  const ayanamsa =
    typeof ayanamsaOverride === 'number'
      ? ayanamsaOverride
      : getLahiriAyanamsa(utcDate);
  return normalize360(tropicalLongitude - ayanamsa);
}
