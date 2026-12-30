/**
 * Calculated chart points: Mean Lunar Nodes, Sect (Day/Night), and Part of Fortune.
 * Pure functions backed by `src/engine/math/`.
 */

import { longitudeToSign, normalize360, signedAngleDiff } from '../math/angles.js';
import { getMeanNorthNodeLongitude } from '../math/ephemeris.js';

/**
 * Computes Mean North Node (Rahu) and Mean South Node (Ketu) for a UTC instant.
 * Both nodes regress smoothly at ~0.05295°/day (retrograde: true).
 */
export function calculateLunarNodes(utcDate) {
  const northLon = getMeanNorthNodeLongitude(utcDate);
  const southLon = normalize360(northLon + 180);

  return {
    nodeType: 'mean',
    northNode: {
      id: 'northNode',
      name: 'Mean North Node',
      symbol: '☊',
      longitude: northLon,
      ...longitudeToSign(northLon),
      retrograde: true,
      note: 'Mean lunar ascending node (Meeus Ch. 47). Smoothly differs from True Node by up to ~1.5°.',
    },
    southNode: {
      id: 'southNode',
      name: 'Mean South Node',
      symbol: '☋',
      longitude: southLon,
      ...longitudeToSign(southLon),
      retrograde: true,
      note: 'Exact 180° opposite point to the Mean North Node.',
    },
  };
}

/**
 * Determines traditional chart sect (diurnal / nocturnal) from Ascendant and Sun
 * ecliptic longitudes.
 *
 * When Sun sits in the upper visible hemisphere (above the ASC–DSC horizon axis),
 * `signedAngleDiff(sun, asc)` lies in (-180, 0), indicating a day (diurnal) chart.
 */
export function getChartSect(ascLongitude, sunLongitude) {
  if (!Number.isFinite(ascLongitude) || !Number.isFinite(sunLongitude)) return null;
  const rel = signedAngleDiff(sunLongitude, ascLongitude);
  return rel < 0 && rel > -180 ? 'diurnal' : 'nocturnal';
}

/**
 * Calculates the traditional Hellenistic/Ptolemaic Part of Fortune (Lot of Fortune):
 *   - Day (diurnal) chart:   ASC + Moon − Sun
 *   - Night (nocturnal) chart: ASC + Sun − Moon
 *
 * Strictly requires a known birth time (valid Ascendant longitude).
 */
export function calculatePartOfFortune({ ascLongitude, sunLongitude, moonLongitude }) {
  if (
    !Number.isFinite(ascLongitude) ||
    !Number.isFinite(sunLongitude) ||
    !Number.isFinite(moonLongitude)
  ) {
    return null;
  }

  const sect = getChartSect(ascLongitude, sunLongitude);
  const isDayChart = sect === 'diurnal';
  const lon = isDayChart
    ? normalize360(ascLongitude + moonLongitude - sunLongitude)
    : normalize360(ascLongitude + sunLongitude - moonLongitude);

  return {
    id: 'partOfFortune',
    name: 'Part of Fortune',
    symbol: '⊗',
    longitude: lon,
    ...longitudeToSign(lon),
    sect,
    isDayChart,
    formula: isDayChart ? 'ASC + Moon - Sun (day chart)' : 'ASC + Sun - Moon (night chart)',
  };
}
