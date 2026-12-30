/**
 * Natal birth chart façade delegating all mathematical calculations to the
 * unified `src/engine/` layer while preserving backwards-compatible exports.
 */

import {
  MAJOR_ASPECTS,
  NATAL_BODIES,
  calculateAngles,
  calculateAspects,
  calculateEqualHouses,
  calculateLunarNodes,
  calculatePartOfFortune,
  calculateTransitsToNatal,
  calculateWholeSignHouses,
  getBodyLongitude,
  getBodyVelocityDegPerDay,
  getChartSect,
  getEssentialDignity,
  getWholeSignHouseNumber,
  isBodyRetrograde,
  longitudeToSign,
  normalize360,
} from '../engine/index.js';
import { getKolkataDateKey, isValidIsoDateString } from './dateUtils.js';
import { localDateTimeToUtc } from './timezoneUtils.js';

export {
  MAJOR_ASPECTS,
  NATAL_BODIES,
  calculateAngles,
  calculateAspects,
  calculateEqualHouses,
  calculateWholeSignHouses,
  getBodyLongitude,
  longitudeToSign,
  normalize360,
};

/**
 * Counts element & modality distributions across known planetary placements.
 */
export function calculateBalance(placements) {
  const elements = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const modalities = { Cardinal: 0, Fixed: 0, Mutable: 0 };

  for (const p of placements) {
    if (p.signUncertain) continue;
    elements[p.sign.element] += 1;
    modalities[p.sign.modality] += 1;
  }

  return { elements, modalities };
}

/**
 * Validates raw birth input fields and returns structured error messages.
 * Rejects impossible dates, future birth dates (relative to Asia/Kolkata today),
 * invalid times, and missing coordinates/timezones.
 */
export function validateBirthInput(
  {
    dateOfBirth,
    timeOfBirth,
    timeUnknown,
    city,
    country,
    lat,
    lon,
    timeZone,
  },
  todayKey = getKolkataDateKey(new Date())
) {
  const errors = {};

  if (!isValidIsoDateString(dateOfBirth)) {
    errors.dateOfBirth = 'Please enter a valid birth date (YYYY-MM-DD).';
  } else {
    const year = Number(dateOfBirth.slice(0, 4));
    if (year < 1800 || year > 2100) {
      errors.dateOfBirth = 'Please choose a birth year between 1800 and 2100.';
    } else if (todayKey && dateOfBirth > todayKey) {
      errors.dateOfBirth = 'Birth date cannot be in the future. Please enter an existing birth date.';
    }
  }

  if (!timeUnknown) {
    if (!timeOfBirth || !/^\d{2}:\d{2}$/.test(timeOfBirth)) {
      errors.timeOfBirth =
        'Enter a valid birth time (HH:MM) or select “I don’t know my birth time”.';
    } else {
      const [h, m] = timeOfBirth.split(':').map(Number);
      if (h < 0 || h > 23 || m < 0 || m > 59) {
        errors.timeOfBirth = 'Birth time must be between 00:00 and 23:59.';
      }
    }
  }

  if (!city || !city.trim()) {
    errors.city = 'City of birth is required.';
  }
  if (!country || !country.trim()) {
    errors.country = 'Country of birth is required.';
  }
  if (typeof lat !== 'number' || !Number.isFinite(lat) || lat < -90 || lat > 90) {
    errors.location = 'Please select a verified city or enter valid latitude/longitude coordinates.';
  }
  if (typeof lon !== 'number' || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    errors.location = 'Please select a verified city or enter valid latitude/longitude coordinates.';
  }
  if (!timeZone || typeof timeZone !== 'string') {
    errors.location = 'Timezone could not be resolved for this birthplace.';
  }

  return errors;
}

/**
 * Calculates a complete tropical natal birth chart using `src/engine/`.
 * When `timeUnknown` is true:
 * - Ascendant, Midheaven, Whole Sign Houses, Sect, and Part of Fortune are omitted (`null`).
 * - Samples 00:00, 12:00, and 23:59 local time to catch sign crossings (including rare
 *   stationary midday dips).
 * - Flags non-cusp unknown-time Moon placements with `approximate: true`.
 */
export function calculateNatalChart(input) {
  const {
    name = '',
    dateOfBirth,
    timeOfBirth = '12:00',
    timeUnknown = false,
    city,
    country,
    lat,
    lon,
    timeZone,
    preferLaterOccurrence = false,
  } = input;

  const errors = validateBirthInput(input);
  if (Object.keys(errors).length > 0) {
    const firstMsg = Object.values(errors)[0];
    throw new Error(firstMsg);
  }

  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const [hour, minute] = timeUnknown ? [12, 0] : timeOfBirth.split(':').map(Number);

  const tzInfo = localDateTimeToUtc({
    year,
    month,
    day,
    hour,
    minute,
    timeZone,
    preferLaterOccurrence,
  });

  const sampleTimesUtc = timeUnknown
    ? [
        localDateTimeToUtc({ year, month, day, hour: 0, minute: 0, timeZone }).utcDate,
        tzInfo.utcDate,
        localDateTimeToUtc({ year, month, day, hour: 23, minute: 59, timeZone }).utcDate,
      ]
    : null;

  const angles = timeUnknown ? null : calculateAngles(tzInfo.utcDate, lat, lon);
  const houses = angles ? calculateWholeSignHouses(angles.ascendant.signIndex) : null;

  const placements = NATAL_BODIES.map((def) => {
    const longitude = getBodyLongitude(def.body, tzInfo.utcDate);
    const velocityDegPerDay = getBodyVelocityDegPerDay(def.body, tzInfo.utcDate);
    const signInfo = longitudeToSign(longitude);
    const retrograde = isBodyRetrograde(def.body, tzInfo.utcDate);

    let signUncertain = false;
    let possibleSigns = [signInfo.signName];

    if (timeUnknown && sampleTimesUtc) {
      const seenNames = [];
      const seenIds = new Set();
      for (const sampleDate of sampleTimesUtc) {
        const s = longitudeToSign(getBodyLongitude(def.body, sampleDate));
        if (!seenIds.has(s.signId)) {
          seenIds.add(s.signId);
          seenNames.push(s.signName);
        }
      }
      if (seenIds.size > 1) {
        signUncertain = true;
        possibleSigns = seenNames;
      }
    }

    const house =
      angles && !signUncertain
        ? getWholeSignHouseNumber(signInfo.signIndex, angles.ascendant.signIndex)
        : null;

    const approximate = Boolean(timeUnknown && def.id === 'moon' && !signUncertain);
    const essentialDignity = signUncertain
      ? null
      : getEssentialDignity(def.id, signInfo.signId);

    return {
      id: def.id,
      name: def.name,
      symbol: def.symbol,
      luminary: def.luminary,
      longitude,
      velocityDegPerDay,
      ...signInfo,
      retrograde,
      signUncertain,
      possibleSigns,
      approximate,
      house,
      essentialDignity,
    };
  });

  const placementMap = Object.fromEntries(placements.map((p) => [p.id, p]));
  const aspects = calculateAspects(placements);
  const balance = calculateBalance(placements);
  const nodes = calculateLunarNodes(tzInfo.utcDate);
  const sect = angles
    ? getChartSect(angles.ascendant.longitude, placementMap.sun.longitude)
    : null;
  const partOfFortune = angles
    ? calculatePartOfFortune({
        ascLongitude: angles.ascendant.longitude,
        sunLongitude: placementMap.sun.longitude,
        moonLongitude: placementMap.moon.longitude,
      })
    : null;

  return {
    meta: {
      name: String(name || '').trim(),
      dateOfBirth,
      timeOfBirth: timeUnknown ? null : timeOfBirth,
      timeUnknown: Boolean(timeUnknown),
      city: city.trim(),
      country: country.trim(),
      lat,
      lon,
      timeZone: tzInfo.timeZone,
      utcOffsetLabel: tzInfo.offsetLabel,
      utcIso: tzInfo.utcDate.toISOString(),
      dstTransitionWarning: tzInfo.dstTransitionWarning,
      dstAmbiguous: tzInfo.dstAmbiguous,
      dstOccurrences: tzInfo.dstOccurrences,
      historicalTimeZoneWarning: tzInfo.historicalTimeZoneWarning,
      zodiacSystem: 'Tropical (Western)',
      houseSystem: angles ? 'Whole Sign Houses' : null,
      ephemerisSource: 'astronomy-engine (VSOP87 / ELP-based)',
    },
    sect,
    bigThree: {
      sun: placementMap.sun,
      moon: placementMap.moon,
      ascendant: angles ? angles.ascendant : null,
    },
    angles: angles
      ? {
          ascendant: angles.ascendant,
          midheaven: angles.midheaven,
          highLatitudeWarning: angles.highLatitudeWarning,
          highLatitudeNote: angles.highLatitudeNote,
        }
      : null,
    houses,
    nodes,
    partOfFortune,
    placements,
    placementMap,
    aspects,
    balance,
  };
}

/**
 * Calculates real astronomical transits between current sky positions at `now`
 * and a visitor's calculated natal chart via the unified transit engine.
 */
export function calculateCurrentTransits(natalChart, now = new Date(), options = {}) {
  return calculateTransitsToNatal(natalChart, now, {
    orbLimit: 3.5,
    includeOuterTransits: true,
    includeOuterNatal: false,
    includeAngles: Boolean(natalChart?.angles),
    maxResults: 8,
    ...options,
  });
}
