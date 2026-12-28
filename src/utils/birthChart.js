import * as Astronomy from 'astronomy-engine';
import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import { isValidIsoDateString } from './dateUtils.js';
import { localDateTimeToUtc } from './timezoneUtils.js';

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

export const MAJOR_ASPECTS = Object.freeze([
  { id: 'conjunction', name: 'Conjunction', symbol: '☌', angle: 0, orb: 8, tone: 'Harmonious / Intense' },
  { id: 'sextile', name: 'Sextile', symbol: '⚹', angle: 60, orb: 5, tone: 'Supportive' },
  { id: 'square', name: 'Square', symbol: '□', angle: 90, orb: 7, tone: 'Dynamic' },
  { id: 'trine', name: 'Trine', symbol: '△', angle: 120, orb: 7, tone: 'Flowing' },
  { id: 'opposition', name: 'Opposition', symbol: '☍', angle: 180, orb: 8, tone: 'Polarizing' },
]);

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function normalize360(deg) {
  return ((deg % 360) + 360) % 360;
}

/**
 * Signed angular difference in [-180, 180).
 */
function signedDelta(a, b) {
  return ((((a - b) % 360) + 540) % 360) - 180;
}

/**
 * Converts a tropical ecliptic longitude [0, 360) to zodiac sign & degree-within-sign.
 */
export function longitudeToSign(longitude) {
  const norm = normalize360(longitude);
  const signIndex = Math.floor(norm / 30);
  const degreeInSign = norm - signIndex * 30;
  const wholeDegrees = Math.floor(degreeInSign);
  const minutes = Math.round((degreeInSign - wholeDegrees) * 60);
  const sign = ZODIAC_SIGNS[signIndex];

  return {
    sign,
    signId: sign.id,
    signName: sign.name,
    signIndex,
    degreeInSign,
    formattedDegree: `${minutes === 60 ? wholeDegrees + 1 : wholeDegrees}°${String(
      minutes === 60 ? 0 : minutes
    ).padStart(2, '0')}'`,
  };
}

/**
 * Computes exact geocentric tropical ecliptic longitude (of date) for any body
 * using astronomy-engine (VSOP87 / ELP-based planetary ephemeris).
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
 * Determines whether a planet appears retrograde from Earth at `utcDate`
 * by comparing apparent ecliptic longitude ±1 hour around the instant.
 */
function isBodyRetrograde(body, utcDate) {
  if (body === Astronomy.Body.Sun || body === Astronomy.Body.Moon) return false;
  const oneHourMs = 3600000;
  const before = getBodyLongitude(body, new Date(utcDate.getTime() - oneHourMs));
  const after = getBodyLongitude(body, new Date(utcDate.getTime() + oneHourMs));
  return signedDelta(after, before) < 0;
}

/**
 * Calculates tropical Ascendant and Medium Coeli (MC) degrees from UTC instant
 * and observer geographic coordinates (latitude °N, longitude °E).
 *
 * Uses Meeus / standard spherical astronomy equations with Greenwich Apparent
 * Sidereal Time (GAST) and true obliquity of date from astronomy-engine.
 */
export function calculateAngles(utcDate, lat, lon) {
  const time = Astronomy.MakeTime(utcDate);
  const gastHours = Astronomy.SiderealTime(time);
  const lstDeg = normalize360(gastHours * 15 + lon);
  const obliquityDeg = Astronomy.e_tilt(time).tobl;

  const lstRad = lstDeg * DEG_TO_RAD;
  const epsRad = obliquityDeg * DEG_TO_RAD;
  const latRad = lat * DEG_TO_RAD;

  // Medium Coeli (Midheaven)
  const mcDeg = normalize360(
    Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(epsRad)) * RAD_TO_DEG
  );

  // Ascendant (Eastern Horizon Intersection with Ecliptic)
  // Note: standard astronomical formula gives ASC = atan2(cos(LST), -(sin(LST)*cos(eps) + tan(lat)*sin(eps)))
  const ascY = Math.cos(lstRad);
  const ascX = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascDeg = normalize360(Math.atan2(ascY, ascX) * RAD_TO_DEG);

  return {
    lstDeg,
    obliquityDeg,
    ascendant: {
      longitude: ascDeg,
      ...longitudeToSign(ascDeg),
    },
    midheaven: {
      longitude: mcDeg,
      ...longitudeToSign(mcDeg),
    },
    highLatitudeWarning: Math.abs(lat) > 66.5,
  };
}

/**
 * Builds the 12 Whole Sign Houses from the Ascendant's zodiac sign.
 * House 1 spans the entire sign containing the Ascendant; each subsequent house
 * occupies the following sign in zodiac order.
 */
export function calculateWholeSignHouses(ascSignIndex) {
  return Array.from({ length: 12 }, (_, idx) => {
    const signIndex = (ascSignIndex + idx) % 12;
    const sign = ZODIAC_SIGNS[signIndex];
    return {
      house: idx + 1,
      signId: sign.id,
      signName: sign.name,
      element: sign.element,
      cuspLongitude: signIndex * 30,
    };
  });
}

/**
 * Assigns a planet longitude to its Whole Sign House (1..12).
 */
function getWholeSignHouseNumber(planetSignIndex, ascSignIndex) {
  return ((planetSignIndex - ascSignIndex + 12) % 12) + 1;
}

/**
 * Detects major Ptolemaic aspects between a list of calculated placements.
 */
export function calculateAspects(placements) {
  const aspects = [];

  for (let i = 0; i < placements.length; i += 1) {
    for (let j = i + 1; j < placements.length; j += 1) {
      const a = placements[i];
      const b = placements[j];

      // Skip uncertain bodies when birth time is unknown so we never show false aspects.
      if (a.signUncertain || b.signUncertain) continue;

      const separation = Math.abs(signedDelta(a.longitude, b.longitude));

      for (const def of MAJOR_ASPECTS) {
        const orbBonus = a.luminary || b.luminary ? 1 : 0;
        const maxOrb = def.orb + orbBonus;
        const orb = Math.abs(separation - def.angle);

        if (orb <= maxOrb) {
          aspects.push({
            id: `${a.id}-${def.id}-${b.id}`,
            bodyA: a.name,
            bodyAId: a.id,
            bodyB: b.name,
            bodyBId: b.id,
            aspectId: def.id,
            aspectName: def.name,
            aspectSymbol: def.symbol,
            angle: def.angle,
            tone: def.tone,
            orb: Math.round(orb * 10) / 10,
          });
          break;
        }
      }
    }
  }

  return aspects.sort((a, b) => a.orb - b.orb);
}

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
 */
export function validateBirthInput({
  dateOfBirth,
  timeOfBirth,
  timeUnknown,
  city,
  country,
  lat,
  lon,
  timeZone,
}) {
  const errors = {};

  if (!isValidIsoDateString(dateOfBirth)) {
    errors.dateOfBirth = 'Please enter a valid birth date (YYYY-MM-DD).';
  } else {
    const year = Number(dateOfBirth.slice(0, 4));
    if (year < 1800 || year > 2100) {
      errors.dateOfBirth = 'Please choose a birth year between 1800 and 2100.';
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
 * Calculates a complete tropical natal birth chart using astronomy-engine.
 * When `timeUnknown` is true, time-sensitive points (Ascendant, MC, houses) are
 * strictly omitted (`null`) and planets that change signs during the birth day
 * are marked `signUncertain: true` with both possible signs.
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
  } = input;

  const errors = validateBirthInput(input);
  if (Object.keys(errors).length > 0) {
    const firstMsg = Object.values(errors)[0];
    throw new Error(firstMsg);
  }

  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const [hour, minute] = timeUnknown
    ? [12, 0]
    : timeOfBirth.split(':').map(Number);

  const tzInfo = localDateTimeToUtc({
    year,
    month,
    day,
    hour,
    minute,
    timeZone,
  });

  // For unknown birth times, also sample start & end of local calendar day to detect sign changes.
  const dayStartUtc = timeUnknown
    ? localDateTimeToUtc({ year, month, day, hour: 0, minute: 0, timeZone }).utcDate
    : null;
  const dayEndUtc = timeUnknown
    ? localDateTimeToUtc({ year, month, day, hour: 23, minute: 59, timeZone }).utcDate
    : null;

  const angles = timeUnknown
    ? null
    : calculateAngles(tzInfo.utcDate, lat, lon);

  const houses = angles
    ? calculateWholeSignHouses(angles.ascendant.signIndex)
    : null;

  const placements = NATAL_BODIES.map((def) => {
    const longitude = getBodyLongitude(def.body, tzInfo.utcDate);
    const signInfo = longitudeToSign(longitude);
    const retrograde = isBodyRetrograde(def.body, tzInfo.utcDate);

    let signUncertain = false;
    let possibleSigns = [signInfo.signName];

    if (timeUnknown && dayStartUtc && dayEndUtc) {
      const startSign = longitudeToSign(getBodyLongitude(def.body, dayStartUtc));
      const endSign = longitudeToSign(getBodyLongitude(def.body, dayEndUtc));
      if (startSign.signId !== endSign.signId) {
        signUncertain = true;
        possibleSigns = [startSign.signName, endSign.signName];
      }
    }

    const house =
      angles && !signUncertain
        ? getWholeSignHouseNumber(signInfo.signIndex, angles.ascendant.signIndex)
        : null;

    return {
      id: def.id,
      name: def.name,
      symbol: def.symbol,
      luminary: def.luminary,
      longitude,
      ...signInfo,
      retrograde,
      signUncertain,
      possibleSigns,
      house,
    };
  });

  const placementMap = Object.fromEntries(placements.map((p) => [p.id, p]));
  const aspects = calculateAspects(placements);
  const balance = calculateBalance(placements);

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
      zodiacSystem: 'Tropical (Western)',
      houseSystem: angles ? 'Whole Sign Houses' : null,
      ephemerisSource: 'astronomy-engine (VSOP87 / ELP-based)',
    },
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
        }
      : null,
    houses,
    placements,
    placementMap,
    aspects,
    balance,
  };
}

/**
 * Calculates real astronomical transits between current planetary positions at
 * `now` and a visitor's calculated natal placements (Sun through Saturn).
 */
export function calculateCurrentTransits(natalChart, now = new Date()) {
  if (!natalChart?.placements?.length) return [];

  const transitBodies = NATAL_BODIES.slice(0, 7); // Sun..Saturn
  const keyNatal = natalChart.placements.filter(
    (p) => ['sun', 'moon', 'mercury', 'venus', 'mars'].includes(p.id) && !p.signUncertain
  );

  const transitPositions = transitBodies.map((def) => {
    const lon = getBodyLongitude(def.body, now);
    return {
      ...def,
      longitude: lon,
      ...longitudeToSign(lon),
    };
  });

  const hits = [];
  for (const transit of transitPositions) {
    for (const natal of keyNatal) {
      const separation = Math.abs(signedDelta(transit.longitude, natal.longitude));
      for (const def of MAJOR_ASPECTS) {
        const orb = Math.abs(separation - def.angle);
        if (orb <= 3.5) {
          hits.push({
            id: `tr-${transit.id}-${def.id}-${natal.id}`,
            transitBody: transit.name,
            transitSymbol: transit.symbol,
            transitSign: transit.signName,
            aspectName: def.name,
            aspectSymbol: def.symbol,
            natalBody: natal.name,
            natalSign: natal.signName,
            orb: Math.round(orb * 10) / 10,
            tone: def.tone,
          });
          break;
        }
      }
    }
  }

  return hits.sort((a, b) => a.orb - b.orb).slice(0, 6);
}
