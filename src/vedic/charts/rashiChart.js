/**
 * Vedic D1 (Rashi / Janma Kundli) chart builder.
 * Strictly sidereal (Lahiri / Chitrapaksha). Completely independent of Western Whole Sign engine.
 */

import { getKolkataDateKey, isValidIsoDateString } from '../../utils/dateUtils.js';
import { localDateTimeToUtc } from '../../utils/timezoneUtils.js';
import { formatDms, getLahiriAyanamsa } from '../calculations/ayanamsa.js';
import {
  calculateSiderealGrahas,
  calculateSiderealLagna,
} from '../calculations/grahaPositions.js';
import {
  BHAVA_THEMES,
  RASHIS,
  VEDIC_DRISHTI_OFFSETS,
  getVedicDignity,
} from '../calculations/vedicConstants.js';

export function getBhavaFromReference(rashiIndex, refRashiIndex) {
  return ((rashiIndex - refRashiIndex + 12) % 12) + 1;
}

/**
 * Computes Parashari house-based Drishti (aspects) cast by a Graha placed in `house`.
 */
export function getDrishtiHouses(grahaId, fromHouse) {
  const offsets = VEDIC_DRISHTI_OFFSETS[grahaId] || [7];
  return offsets.map((off) => ((fromHouse - 1 + off - 1) % 12) + 1);
}

/**
 * Validates Vedic birth input (reuses identical calendar/coordinate/timezone rules).
 */
export function validateVedicBirthInput(
  { dateOfBirth, timeOfBirth, timeUnknown, city, country, lat, lon, timeZone },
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
      errors.dateOfBirth = 'Birth date cannot be in the future.';
    }
  }
  if (!timeUnknown) {
    if (!timeOfBirth || !/^\d{2}:\d{2}$/.test(timeOfBirth)) {
      errors.timeOfBirth = 'Enter a valid birth time (HH:MM) or choose unknown birth time.';
    } else {
      const [h, m] = timeOfBirth.split(':').map(Number);
      if (h < 0 || h > 23 || m < 0 || m > 59) {
        errors.timeOfBirth = 'Birth time must be between 00:00 and 23:59.';
      }
    }
  }
  if (!city || !city.trim()) errors.city = 'City of birth is required.';
  if (!country || !country.trim()) errors.country = 'Country of birth is required.';
  if (typeof lat !== 'number' || !Number.isFinite(lat) || lat < -90 || lat > 90) {
    errors.location = 'Select a verified city or enter valid coordinates.';
  }
  if (typeof lon !== 'number' || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    errors.location = 'Select a verified city or enter valid coordinates.';
  }
  if (!timeZone || typeof timeZone !== 'string') {
    errors.location = 'Timezone could not be resolved for this birthplace.';
  }
  return errors;
}

/**
 * Calculates the complete sidereal D1 Rashi Kundli.
 *
 * When `timeUnknown` is true:
 * - Lagna, Madhya Lagna, Bhavas, and Bhava-based Drishti are omitted (`null`) — never fabricated.
 * - Samples 00:00, 12:00, and 23:59 local time to detect Moon Rashi / Nakshatra crossings.
 */
export function calculateD1RashiChart(input) {
  const {
    name = '',
    dateOfBirth,
    timeOfBirth = '12:00',
    timeUnknown = false,
    city,
    state = '',
    country,
    lat,
    lon,
    timeZone,
    preferLaterOccurrence = false,
  } = input;

  const errors = validateVedicBirthInput(input);
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors)[0]);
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

  const ayanamsa = getLahiriAyanamsa(tzInfo.utcDate);
  const lagnaData = timeUnknown
    ? null
    : calculateSiderealLagna(tzInfo.utcDate, lat, lon, ayanamsa);
  const rawGrahas = calculateSiderealGrahas(tzInfo.utcDate, ayanamsa);

  // Sample start, mid, end of local birth day when birth time is unknown
  let moonRashiUncertain = false;
  let moonNakshatraUncertain = false;
  let possibleMoonRashis = [];
  let possibleMoonNakshatras = [];

  if (timeUnknown) {
    const samples = [
      localDateTimeToUtc({ year, month, day, hour: 0, minute: 0, timeZone }).utcDate,
      tzInfo.utcDate,
      localDateTimeToUtc({ year, month, day, hour: 23, minute: 59, timeZone }).utcDate,
    ];
    const rashiSet = new Set();
    const nakSet = new Set();
    for (const sDate of samples) {
      const m = calculateSiderealGrahas(sDate).find((g) => g.id === 'moon');
      if (m) {
        if (!rashiSet.has(m.rashiId)) {
          rashiSet.add(m.rashiId);
          possibleMoonRashis.push(m.rashiLabel);
        }
        if (!nakSet.has(m.nakshatra.name)) {
          nakSet.add(m.nakshatra.name);
          possibleMoonNakshatras.push(m.nakshatra.name);
        }
      }
    }
    moonRashiUncertain = rashiSet.size > 1;
    moonNakshatraUncertain = nakSet.size > 1;
  }

  const grahas = rawGrahas.map((g) => {
    const isMoon = g.id === 'moon';
    const rashiUncertain = Boolean(timeUnknown && isMoon && moonRashiUncertain);
    const nakshatraUncertain = Boolean(timeUnknown && isMoon && moonNakshatraUncertain);
    const house = lagnaData
      ? getBhavaFromReference(g.rashiIndex, lagnaData.lagna.rashiIndex)
      : null;
    const drishtiHouses = house ? getDrishtiHouses(g.id, house) : [];

    return {
      ...g,
      house,
      drishtiHouses,
      rashiUncertain,
      nakshatraUncertain,
      possibleRashis: rashiUncertain ? possibleMoonRashis : [g.rashiLabel],
      possibleNakshatras: nakshatraUncertain ? possibleMoonNakshatras : [g.nakshatra.name],
      approximate: Boolean(timeUnknown && isMoon && !rashiUncertain),
      dignity: rashiUncertain ? null : getVedicDignity(g.id, g.rashiIndex),
    };
  });

  const grahaMap = Object.fromEntries(grahas.map((g) => [g.id, g]));

  // Build 12 Bhavas (whole-sign from Lagna — standard Parashari Rashi chart layout)
  const bhavas = lagnaData
    ? Array.from({ length: 12 }, (_, idx) => {
        const house = idx + 1;
        const rashiIndex = (lagnaData.lagna.rashiIndex + idx) % 12;
        const rashi = RASHIS[rashiIndex];
        const occupants = grahas.filter((g) => g.house === house);
        return {
          house,
          rashiIndex,
          rashiId: rashi.id,
          rashiSanskrit: rashi.sanskrit,
          rashiEnglish: rashi.english,
          rashiLabel: `${rashi.sanskrit} (${rashi.english})`,
          lord: rashi.lord,
          lordGraha: grahaMap[rashi.lord],
          ...BHAVA_THEMES[house],
          occupants,
        };
      })
    : null;

  const lagnaLord = lagnaData ? grahaMap[lagnaData.lagna.signLord] : null;
  const moon = grahaMap.moon;

  return {
    meta: {
      system: 'Vedic (Jyotish — Parashari)',
      zodiacSystem: 'Sidereal (Nirayana)',
      ayanamsaName: 'Lahiri / Chitrapaksha (IAE J2000 mean)',
      ayanamsaDeg: ayanamsa,
      ayanamsaFormatted: formatDms(ayanamsa),
      nodeType: 'Mean Rahu / Ketu (Meeus Ch. 47)',
      houseSystem: lagnaData ? 'Whole-Sign Bhavas from Lagna' : null,
      ephemerisSource: 'astronomy-engine (VSOP87 / ELP-based) minus Lahiri ayanamsa',
      name: String(name || '').trim(),
      dateOfBirth,
      timeOfBirth: timeUnknown ? null : timeOfBirth,
      timeUnknown: Boolean(timeUnknown),
      city: city.trim(),
      state: String(state || '').trim(),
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
    },
    utcDate: tzInfo.utcDate,
    lagna: lagnaData?.lagna || null,
    madhyaLagna: lagnaData?.madhyaLagna || null,
    lagnaLord,
    highLatitudeWarning: Boolean(lagnaData?.highLatitudeWarning),
    highLatitudeNote: lagnaData?.highLatitudeNote || null,
    janmaRashi: moon.rashiUncertain ? null : moon.rashi,
    janmaNakshatra: moon.nakshatraUncertain ? null : moon.nakshatra,
    grahas,
    grahaMap,
    bhavas,
  };
}
