/**
 * Computes sidereal (Lahiri / Chitrapaksha) positions for all 9 traditional Vedic
 * Grahas (Surya, Chandra, Mangal, Budha, Guru, Shukra, Shani, Rahu, Ketu) and Lagna.
 *
 * Reuses the verified offline geocentric apparent ephemeris in `src/engine/math/`
 * (astronomy-engine, MIT) and applies the Lahiri ayanamsa BEFORE assigning Rashis,
 * Nakshatras, Padas, or dignities.
 */

import * as Astronomy from 'astronomy-engine';
import {
  getBodyLongitude,
  getBodyVelocityDegPerDay,
  getMeanNorthNodeLongitude,
  isBodyRetrograde,
} from '../../engine/math/ephemeris.js';
import { calculateAngles } from '../../engine/chart/houses.js';
import { normalize360 } from '../../engine/math/angles.js';
import { getLahiriAyanamsa, tropicalToSidereal } from './ayanamsa.js';
import {
  GRAHAS,
  getVedicDignity,
  siderealLongitudeToRashi,
} from './vedicConstants.js';
import { getNakshatraInfo } from '../nakshatra/nakshatras.js';

const PLANET_BODY_MAP = {
  sun: Astronomy.Body.Sun,
  moon: Astronomy.Body.Moon,
  mars: Astronomy.Body.Mars,
  mercury: Astronomy.Body.Mercury,
  jupiter: Astronomy.Body.Jupiter,
  venus: Astronomy.Body.Venus,
  saturn: Astronomy.Body.Saturn,
};

/**
 * Returns sidereal (Lahiri) Lagna / Ascendant and Madhya Lagna (MC) for a UTC instant
 * and observer coordinates.
 */
export function calculateSiderealLagna(utcDate, lat, lon, ayanamsaOverride = null) {
  const ayanamsa =
    typeof ayanamsaOverride === 'number'
      ? ayanamsaOverride
      : getLahiriAyanamsa(utcDate);
  const tropicalAngles = calculateAngles(utcDate, lat, lon);
  const ascSiderealLon = tropicalToSidereal(
    tropicalAngles.ascendant.longitude,
    utcDate,
    ayanamsa
  );
  const mcSiderealLon = tropicalToSidereal(
    tropicalAngles.midheaven.longitude,
    utcDate,
    ayanamsa
  );

  const ascRashi = siderealLongitudeToRashi(ascSiderealLon);
  const mcRashi = siderealLongitudeToRashi(mcSiderealLon);

  return {
    ayanamsa,
    highLatitudeWarning: tropicalAngles.highLatitudeWarning,
    highLatitudeNote: tropicalAngles.highLatitudeNote,
    lagna: {
      id: 'lagna',
      name: 'Lagna (Ascendant)',
      abbr: 'La',
      longitude: ascSiderealLon,
      tropicalLongitude: tropicalAngles.ascendant.longitude,
      ...ascRashi,
      nakshatra: getNakshatraInfo(ascSiderealLon),
    },
    madhyaLagna: {
      id: 'madhyaLagna',
      name: 'Madhya Lagna (MC)',
      abbr: 'MC',
      longitude: mcSiderealLon,
      tropicalLongitude: tropicalAngles.midheaven.longitude,
      ...mcRashi,
      nakshatra: getNakshatraInfo(mcSiderealLon),
    },
  };
}

/**
 * Calculates all 9 sidereal Grahas (using Mean Node for Rahu & exact +180° for Ketu)
 * for any UTC Date.
 */
export function calculateSiderealGrahas(utcDate, ayanamsaOverride = null) {
  const ayanamsa =
    typeof ayanamsaOverride === 'number'
      ? ayanamsaOverride
      : getLahiriAyanamsa(utcDate);

  const rahuTrop = getMeanNorthNodeLongitude(utcDate);
  const ketuTrop = normalize360(rahuTrop + 180);

  return GRAHAS.map((meta) => {
    let tropLon;
    let retrograde = false;
    let velocityDegPerDay = 0;

    if (meta.id === 'rahu') {
      tropLon = rahuTrop;
      retrograde = true;
      velocityDegPerDay = -0.05295;
    } else if (meta.id === 'ketu') {
      tropLon = ketuTrop;
      retrograde = true;
      velocityDegPerDay = -0.05295;
    } else {
      const body = PLANET_BODY_MAP[meta.id];
      tropLon = getBodyLongitude(body, utcDate);
      velocityDegPerDay = getBodyVelocityDegPerDay(body, utcDate);
      retrograde = isBodyRetrograde(body, utcDate);
    }

    const siderealLon = tropicalToSidereal(tropLon, utcDate, ayanamsa);
    const rashiInfo = siderealLongitudeToRashi(siderealLon);
    const nakshatra = getNakshatraInfo(siderealLon);
    const dignity = getVedicDignity(meta.id, rashiInfo.rashiIndex);

    return {
      ...meta,
      tropicalLongitude: tropLon,
      longitude: siderealLon,
      velocityDegPerDay,
      retrograde,
      ...rashiInfo,
      nakshatra,
      dignity,
    };
  });
}
