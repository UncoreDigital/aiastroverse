/**
 * Unified transit-to-natal calculation engine.
 * Replaces divergent transit logic between `birthChart.js` and `cosmicCalendar.js`
 * with one consistent, configurable calculator including applying/separating status
 * and Whole Sign transited natal house.
 */

import { angularSeparation, longitudeToSign } from '../math/angles.js';
import {
  NATAL_BODIES,
  getBodyLongitude,
  getBodyVelocityDegPerDay,
} from '../math/ephemeris.js';
import { MAJOR_ASPECTS, determineApplyingStatus } from '../chart/aspects.js';
import { getWholeSignHouseNumber } from '../chart/houses.js';
import { getKolkataDateKey } from '../../utils/dateUtils.js';

/**
 * Calculates transits from sky bodies at `now` against a natal chart's reliable
 * placements (and optionally Ascendant & Midheaven).
 */
export function calculateTransitsToNatal(
  natalChart,
  now = new Date(),
  {
    orbLimit = 3.5,
    includeMoonTransit = false,
    includeOuterTransits = true,
    includeOuterNatal = true,
    includeAngles = true,
    maxResults = 12,
  } = {}
) {
  if (!natalChart?.placements?.length) return [];

  const transitDefs = NATAL_BODIES.filter((def) => {
    if (!includeMoonTransit && def.id === 'moon') return false;
    if (!includeOuterTransits && ['uranus', 'neptune', 'pluto'].includes(def.id)) {
      return false;
    }
    return true;
  });

  const ascSignIndex = natalChart.angles?.ascendant?.signIndex ?? null;

  const natalTargets = natalChart.placements
    .filter((p) => {
      if (p.signUncertain) return false;
      if (!includeOuterNatal && ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].includes(p.id)) {
        return false;
      }
      return true;
    })
    .map((p) => ({
      id: p.id,
      name: p.name,
      symbol: p.symbol,
      signName: p.signName,
      longitude: p.longitude,
      approximate: Boolean(p.approximate),
    }));

  if (includeAngles && natalChart.angles?.ascendant) {
    natalTargets.push({
      id: 'ascendant',
      name: 'Ascendant',
      symbol: 'AC',
      signName: natalChart.angles.ascendant.signName,
      longitude: natalChart.angles.ascendant.longitude,
      approximate: false,
    });
  }
  if (includeAngles && natalChart.angles?.midheaven) {
    natalTargets.push({
      id: 'midheaven',
      name: 'Midheaven',
      symbol: 'MC',
      signName: natalChart.angles.midheaven.signName,
      longitude: natalChart.angles.midheaven.longitude,
      approximate: false,
    });
  }

  const dateKey = getKolkataDateKey(now);
  const hits = [];

  for (const def of transitDefs) {
    const trLon = getBodyLongitude(def.body, now);
    const trVel = getBodyVelocityDegPerDay(def.body, now);
    const trPos = longitudeToSign(trLon);
    const transitedHouse =
      ascSignIndex !== null
        ? getWholeSignHouseNumber(trPos.signIndex, ascSignIndex)
        : null;

    for (const natal of natalTargets) {
      const sep = angularSeparation(trLon, natal.longitude);

      for (const asp of MAJOR_ASPECTS) {
        const orb = Math.abs(sep - asp.angle);
        if (orb <= orbLimit) {
          const applyingStatus = determineApplyingStatus({
            lonA: trLon,
            velA: trVel,
            lonB: natal.longitude,
            velB: 0,
            targetAngle: asp.angle,
          });

          hits.push({
            id: `tr-${def.id}-${asp.id}-${natal.id}-${dateKey}`,
            transitBodyId: def.id,
            transitBody: def.name,
            transitSymbol: def.symbol,
            transitSign: trPos.signName,
            transitDegree: trPos.formattedDegree,
            transitRetrograde: trVel < 0 && !def.luminary,
            transitedHouse,
            natalBodyId: natal.id,
            natalBody: natal.name,
            natalSign: natal.signName,
            aspectId: asp.id,
            aspectName: asp.name,
            aspectSymbol: asp.symbol,
            orb: Math.round(orb * 10) / 10,
            tone: asp.tone,
            applyingStatus,
            approximate: natal.approximate,
          });
          break;
        }
      }
    }
  }

  return hits
    .sort((a, b) => a.orb - b.orb)
    .slice(0, maxResults);
}
