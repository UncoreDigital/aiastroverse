/**
 * Angles (Ascendant, Midheaven) & House systems (Whole Sign default + Equal helper).
 * Uses true obliquity of date and Greenwich Apparent Sidereal Time (GAST) from
 * astronomy-engine.
 */

import { ZODIAC_SIGNS } from '../../data/zodiacSigns.js';
import { DEG_TO_RAD, RAD_TO_DEG, longitudeToSign, normalize360 } from '../math/angles.js';
import { getEarthOrientation } from '../math/ephemeris.js';

/**
 * Calculates tropical Ascendant and Medium Coeli (MC) degrees from UTC instant
 * and observer geographic coordinates (latitude °N, longitude °E).
 *
 * Polar safeguard: above |latitude| > 66.5° (Arctic/Antarctic circles), the
 * ecliptic can become tangent to or invert relative to the horizon; sets
 * `highLatitudeWarning: true` and documents this explicitly.
 */
export function calculateAngles(utcDate, lat, lon) {
  const { gastHours, trueObliquityDeg } = getEarthOrientation(utcDate);
  const lstDeg = normalize360(gastHours * 15 + lon);

  const lstRad = lstDeg * DEG_TO_RAD;
  const epsRad = trueObliquityDeg * DEG_TO_RAD;
  const latRad = lat * DEG_TO_RAD;

  // Medium Coeli (Midheaven)
  const mcDeg = normalize360(
    Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(epsRad)) * RAD_TO_DEG
  );

  // Ascendant (Eastern Horizon intersection with the ecliptic)
  const ascY = Math.cos(lstRad);
  const ascX = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascDeg = normalize360(Math.atan2(ascY, ascX) * RAD_TO_DEG);

  const highLatitudeWarning = Math.abs(lat) > 66.5;

  return {
    lstDeg,
    obliquityDeg: trueObliquityDeg,
    ascendant: {
      longitude: ascDeg,
      ...longitudeToSign(ascDeg),
    },
    midheaven: {
      longitude: mcDeg,
      ...longitudeToSign(mcDeg),
    },
    highLatitudeWarning,
    highLatitudeNote: highLatitudeWarning
      ? 'At extreme polar latitudes (|lat| > 66.5°), the Ascendant can jump rapidly or invert relative to the ecliptic. Whole Sign Houses remain geometrically finite, though interpretation requires caution.'
      : null,
  };
}

/**
 * Default house system: Whole Sign Houses (Hellenistic / traditional default).
 */
export function calculateWholeSignHouses(ascSignIndex) {
  return Array.from({ length: 12 }, (_, idx) => {
    const signIndex = (ascSignIndex + idx) % 12;
    const sign = ZODIAC_SIGNS[signIndex];
    return {
      house: idx + 1,
      system: 'whole-sign',
      signId: sign.id,
      signName: sign.name,
      element: sign.element,
      cuspLongitude: signIndex * 30,
    };
  });
}

/**
 * Secondary equal-house builder (each house spans 30° starting at exact ASC).
 * Available for future optional selection without altering Whole Sign default.
 */
export function calculateEqualHouses(ascLongitude) {
  return Array.from({ length: 12 }, (_, idx) => {
    const cusp = normalize360(ascLongitude + idx * 30);
    const info = longitudeToSign(cusp);
    return {
      house: idx + 1,
      system: 'equal',
      signId: info.signId,
      signName: info.signName,
      element: info.sign.element,
      cuspLongitude: cusp,
      formattedCusp: info.formattedDegree,
    };
  });
}

/**
 * Assigns a planet sign index to its Whole Sign House (1..12).
 */
export function getWholeSignHouseNumber(planetSignIndex, ascSignIndex) {
  return ((planetSignIndex - ascSignIndex + 12) % 12) + 1;
}
