/**
 * Canonical angular & zodiac math helpers for The Cosmic Daily engine.
 * Pure, deterministic, zero framework dependencies.
 */

import { ZODIAC_SIGNS } from '../../data/zodiacSigns.js';

export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;

/**
 * Normalizes any degree value into the half-open interval [0, 360).
 */
export function normalize360(deg) {
  return ((deg % 360) + 360) % 360;
}

/**
 * Signed angular difference (a - b) wrapped into [-180, 180).
 */
export function signedAngleDiff(a, b) {
  return ((((a - b) % 360) + 540) % 360) - 180;
}

/**
 * Shortest unsigned angular separation between two longitudes in [0, 180].
 */
export function angularSeparation(a, b) {
  return Math.abs(signedAngleDiff(a, b));
}

/**
 * Converts a tropical ecliptic longitude [0, 360) to zodiac sign & formatted degree.
 *
 * Rollover-safe: when minutes round to 60 (e.g. 29°59'35"), degree carries cleanly
 * into 0°00' of the FOLLOWING sign instead of outputting an invalid 30°00'.
 */
export function longitudeToSign(longitude) {
  const norm = normalize360(longitude);
  let signIndex = Math.floor(norm / 30);
  const rawDegreeInSign = norm - signIndex * 30;
  let wholeDegrees = Math.floor(rawDegreeInSign);
  let minutes = Math.round((rawDegreeInSign - wholeDegrees) * 60);

  if (minutes === 60) {
    minutes = 0;
    wholeDegrees += 1;
  }
  if (wholeDegrees === 30) {
    wholeDegrees = 0;
    signIndex = (signIndex + 1) % 12;
  }

  const sign = ZODIAC_SIGNS[signIndex];

  return {
    sign,
    signId: sign.id,
    signName: sign.name,
    signIndex,
    degreeInSign: rawDegreeInSign,
    formattedDegree: `${wholeDegrees}°${String(minutes).padStart(2, '0')}'`,
  };
}
