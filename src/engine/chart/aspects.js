/**
 * Single configurable aspect engine supporting applying vs. separating status
 * (computed from actual apparent ecliptic velocities) and approximate-orb flags
 * for unknown-birth-time Moon contacts.
 */

import { angularSeparation, signedAngleDiff } from '../math/angles.js';

export const MAJOR_ASPECTS = Object.freeze([
  { id: 'conjunction', name: 'Conjunction', symbol: '☌', angle: 0, orb: 8, tone: 'Harmonious / Intense' },
  { id: 'sextile', name: 'Sextile', symbol: '⚹', angle: 60, orb: 5, tone: 'Supportive' },
  { id: 'square', name: 'Square', symbol: '□', angle: 90, orb: 7, tone: 'Dynamic' },
  { id: 'trine', name: 'Trine', symbol: '△', angle: 120, orb: 7, tone: 'Flowing' },
  { id: 'opposition', name: 'Opposition', symbol: '☍', angle: 180, orb: 8, tone: 'Polarizing' },
]);

/**
 * Determines whether an aspect between body A (longitude `lonA`, deg/day `velA`)
 * and body B (`lonB`, `velB` — pass `0` for fixed natal targets) is moving
 * closer (`'applying'`), moving apart (`'separating'`), or essentially exact (`'exact'`).
 */
export function determineApplyingStatus({ lonA, velA, lonB, velB = 0, targetAngle }) {
  if (
    !Number.isFinite(lonA) ||
    !Number.isFinite(lonB) ||
    !Number.isFinite(velA) ||
    !Number.isFinite(velB)
  ) {
    return null;
  }

  const currentOrb = Math.abs(Math.abs(signedAngleDiff(lonA, lonB)) - targetAngle);
  if (currentOrb <= 0.05) {
    return 'exact';
  }

  // Project forward by 1 hour (1/24 day) using instantaneous apparent velocities
  const dtDays = 1 / 24;
  const futureSep = Math.abs(
    signedAngleDiff(lonA + velA * dtDays, lonB + velB * dtDays)
  );
  const futureOrb = Math.abs(futureSep - targetAngle);

  return futureOrb < currentOrb ? 'applying' : 'separating';
}

/**
 * Detects major Ptolemaic aspects between a list of calculated natal placements.
 * Backwards compatible with existing `birthChart.js` `calculateAspects(placements)`.
 */
export function calculateAspects(placements, { aspectsDef = MAJOR_ASPECTS } = {}) {
  const aspects = [];

  for (let i = 0; i < placements.length; i += 1) {
    for (let j = i + 1; j < placements.length; j += 1) {
      const a = placements[i];
      const b = placements[j];

      // Skip uncertain cusp-crossing bodies so we never show false aspects.
      if (a.signUncertain || b.signUncertain) continue;

      const separation = angularSeparation(a.longitude, b.longitude);

      for (const def of aspectsDef) {
        const orbBonus = a.luminary || b.luminary ? 1 : 0;
        const maxOrb = def.orb + orbBonus;
        const orb = Math.abs(separation - def.angle);

        if (orb <= maxOrb) {
          const applyingStatus =
            Number.isFinite(a.velocityDegPerDay) && Number.isFinite(b.velocityDegPerDay)
              ? determineApplyingStatus({
                  lonA: a.longitude,
                  velA: a.velocityDegPerDay,
                  lonB: b.longitude,
                  velB: b.velocityDegPerDay,
                  targetAngle: def.angle,
                })
              : null;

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
            exactSeparation: Math.round(separation * 100) / 100,
            applyingStatus,
            approximate: Boolean(a.approximate || b.approximate),
          });
          break;
        }
      }
    }
  }

  return aspects.sort((a, b) => a.orb - b.orb);
}
