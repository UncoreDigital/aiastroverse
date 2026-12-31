import {
  FINGER_BALANCE_NOTES,
  FINGER_LENGTH_NOTES,
  FINGER_SPREAD_NOTES,
  HAND_SHAPE_INTERPRETATIONS,
  LINE_INTERPRETATIONS,
  MOUNT_LABELS,
  PALM_ASPECT_NOTES,
  PALMISTRY_DISCLAIMER,
  PINKY_REACH_NOTES,
  THUMB_REACH_NOTES,
  THUMB_SET_NOTES,
  WIDEST_GAP_NOTES,
  getHeadHeartSynthesis,
} from '../data/palmistryKnowledgeBase.js';

function humanize(str) {
  return String(str || '').replace(/_/g, ' ');
}

function geometryConfidence(qualityDowngrade, hasIssues) {
  if (qualityDowngrade) return 'moderate';
  if (hasIssues) return 'moderate';
  return 'high';
}

/**
 * Builds structured, genuinely feature-dependent palmistry interpretations.
 *
 * Design guarantees:
 * - Zero randomness.
 * - Every finding separates `observation`, `traditionalInterpretation`, and `confidence`.
 * - Undetected lines NEVER receive invented interpretations.
 * - Every extracted geometry metric (finger ratios, pinky reach, thumb angle,
 *   splay angles, palm aspect) and crease metric (length, curvature, slope,
 *   start/end zones, continuity, gaps, genuine branching) feeds the report.
 */
export function buildPalmistryInterpretation({
  selectedHand,
  confirmedHand,
  dominantHand = 'unknown',
  handIdentity = null,
  handShape,
  mounts = [],
  lineExtraction,
  qualityReport,
  qualityDowngrade = false,
}) {
  const effectiveHand = confirmedHand || selectedHand || null;
  const safeDominant =
    dominantHand === 'right' ||
    dominantHand === 'left' ||
    dominantHand === 'ambidextrous'
      ? dominantHand
      : 'unknown';
  const lines = lineExtraction?.lines || [];
  const interpretedLines = [];
  const uncertainLines = [];
  const undetectedLines = [];
  const lineById = {};

  for (const line of lines) {
    lineById[line.id] = line;

    if (line.status === 'not_detected') {
      undetectedLines.push({
        id: line.id,
        name: line.name,
        status: 'not_detected',
        reasonIfMissing:
          line.reasonIfMissing || 'Insufficient continuous crease evidence.',
      });
      continue;
    }

    const kb = LINE_INTERPRETATIONS[line.id];
    if (!kb) continue;

    const m = line.metrics;
    const parts = [
      kb.length[m.lengthCategory] || kb.length.medium,
      kb.curvature[m.curvature] || kb.curvature.gently_curved,
    ];

    if (m.slope && kb.slope?.[m.slope]) {
      parts.push(kb.slope[m.slope]);
    }
    parts.push(kb.depth[m.depthCategory] || kb.depth.moderate);

    if (m.breaks >= 2) {
      parts.push(kb.gaps);
    }
    if (m.branching?.status === 'detected') {
      parts.push(kb.forks);
    }

    const zoneText =
      m.startZone && m.endZone ? ` from ${m.startZone} to ${m.endZone}` : '';
    const slopeText =
      m.slope && m.slope !== 'curving_arc' && m.slope !== 'vertical'
        ? `, ${m.slope} (${m.slopeDeg}°)`
        : '';
    const branchText =
      m.branching?.status === 'detected'
        ? ` Genuine secondary fork detected (${m.branching.forkCount}).`
        : m.branching?.status === 'not_assessed'
        ? ' Branching not assessed.'
        : ' No clear diverging fork observed.';

    const entry = {
      id: line.id,
      name: line.name,
      status: line.status,
      theme: kb.theme,
      confidence: line.confidenceLabel || 'low',
      confidenceLabel: line.confidenceLabel || 'low',
      observation: `Traced${zoneText} as a ${m.lengthCategory} (${Math.round(
        m.lengthRatio * 100
      )}% band span), ${m.depthCategory}-contrast, ${humanize(m.curvature)} crease${slopeText}. Continuity ${Math.round(
        m.continuity * 100
      )}% with ${m.breaks} interior gap${m.breaks === 1 ? '' : 's'}.${branchText}`,
      // Backwards-compatible aliases used by existing components/history records
      physicalObservation: `Traced${zoneText} as a ${m.lengthCategory}, ${m.depthCategory}-contrast, ${humanize(
        m.curvature
      )} crease${slopeText} (continuity ${Math.round(m.continuity * 100)}%).`,
      traditionalInterpretation: parts.join(' '),
      uncertaintyNote: line.qualityNotes,
      metrics: m,
    };

    interpretedLines.push(entry);
    if (line.status === 'uncertain') {
      uncertainLines.push(entry);
    }
  }

  // ---------- Geometry & Proportion Observations ----------
  const profile = handShape?.geometryProfile || null;
  const gConf = geometryConfidence(qualityDowngrade, (qualityReport?.issues || []).length > 0);
  const geometryObservations = [];

  if (profile?.available) {
    const r = profile.ratios;
    const a = profile.anglesDeg;

    geometryObservations.push({
      id: 'palm_proportions',
      label: 'Palm Proportions',
      observation: `Palm length-to-width ratio measured at ${r.palmLengthToWidthRatio} (${profile.palmAspectClass} silhouette).`,
      traditionalInterpretation: PALM_ASPECT_NOTES[profile.palmAspectClass],
      confidence: gConf,
    });

    geometryObservations.push({
      id: 'finger_length',
      label: 'Finger Length Profile',
      observation: `Middle finger measures ${r.middleFingerToPalmRatio}× palm length (${profile.fingerLengthClass} relative length).`,
      traditionalInterpretation: FINGER_LENGTH_NOTES[profile.fingerLengthClass],
      confidence: gConf,
    });

    geometryObservations.push({
      id: 'finger_balance',
      label: 'Index vs. Ring Balance',
      observation: `Index-to-ring ratio is ${r.indexToRingRatio} (${humanize(
        profile.fingerBalance
      )}; index ${r.indexToMiddleRatio}× and ring ${r.ringToMiddleRatio}× middle finger).`,
      traditionalInterpretation: FINGER_BALANCE_NOTES[profile.fingerBalance],
      confidence: gConf,
    });

    if (profile.pinkyReachClass !== 'unavailable') {
      geometryObservations.push({
        id: 'pinky_reach',
        label: 'Pinky Proportion',
        observation: `Pinky measures ${r.pinkyToMiddleRatio}× middle finger and terminates ${humanize(
          profile.pinkyReachClass
        )}.`,
        traditionalInterpretation: PINKY_REACH_NOTES[profile.pinkyReachClass],
        confidence: gConf,
      });
    }

    if (a.thumbSpread !== null) {
      geometryObservations.push({
        id: 'thumb_profile',
        label: 'Thumb Angle & Reach',
        observation: `Thumb spreads ${a.thumbSpread}° from the palm axis (${profile.thumbSetClass} angle; length ${r.thumbToPalmRatio}× palm length, ${humanize(
          profile.thumbReachClass
        )}).`,
        traditionalInterpretation: `${THUMB_SET_NOTES[profile.thumbSetClass]} ${
          THUMB_REACH_NOTES[profile.thumbReachClass] || ''
        }`.trim(),
        confidence: gConf,
      });
    }

    if (a.totalSpread !== null) {
      geometryObservations.push({
        id: 'finger_splay',
        label: 'Finger Spacing & Splay',
        observation: `Combined splay across adjacent fingers is ${a.totalSpread}° (${profile.fingerSpreadClass} spread; widest gap: ${humanize(
          profile.widestGap
        )}).`,
        traditionalInterpretation: `${FINGER_SPREAD_NOTES[profile.fingerSpreadClass]} ${
          WIDEST_GAP_NOTES[profile.widestGap] || ''
        }`.trim(),
        confidence: gConf,
      });
    }
  }

  // ---------- Compositional Multi-Feature Insights ----------
  const compositionInsights = [];
  const headHeart = getHeadHeartSynthesis(lineById.head, lineById.heart);
  if (headHeart) {
    const minConf =
      lineById.head.confidenceLabel === 'low' ||
      lineById.heart.confidenceLabel === 'low'
        ? 'low'
        : lineById.head.confidenceLabel === 'high' &&
          lineById.heart.confidenceLabel === 'high'
        ? 'high'
        : 'moderate';
    compositionInsights.push({
      id: 'head_heart_synthesis',
      ...headHeart,
      confidence: minConf,
    });
  }

  if (profile?.available && (lineById.head?.status === 'detected' || lineById.heart?.status === 'detected')) {
    const shapeInfo = HAND_SHAPE_INTERPRETATIONS[profile.shapeId];
    const thumbNote =
      profile.thumbSetClass === 'wide'
        ? 'wide thumb angle'
        : profile.thumbSetClass === 'close'
        ? 'close-set thumb'
        : 'moderate thumb angle';
    const spreadNote =
      profile.fingerSpreadClass === 'wide'
        ? 'open finger splay'
        : profile.fingerSpreadClass === 'close'
        ? 'gathered finger posture'
        : 'even finger spacing';

    const leadLine =
      lineById.head?.status === 'detected' ? lineById.head : lineById.heart;
    compositionInsights.push({
      id: 'shape_line_synthesis',
      title: `${shapeInfo.name} · ${humanize(leadLine.metrics.curvature).replace(
        /^./,
        (c) => c.toUpperCase()
      )} ${leadLine.name}`,
      observation: `Combines ${shapeInfo.name} proportions (${thumbNote}, ${spreadNote}) with a ${leadLine.metrics.lengthCategory}, ${humanize(
        leadLine.metrics.curvature
      )} ${leadLine.name.toLowerCase()}.`,
      traditionalInterpretation:
        profile.shapeId === 'earth' || profile.shapeId === 'fire'
          ? `Action-oriented ${shapeInfo.name} geometry paired with a ${humanize(
              leadLine.metrics.curvature
            )} ${leadLine.name.toLowerCase()} reflects blending practical immediacy with ${
              leadLine.metrics.curvature === 'straight'
                ? 'direct, uncluttered choices'
                : 'adaptable reflection'
            }.`
          : `Reflective ${shapeInfo.name} geometry paired with a ${humanize(
              leadLine.metrics.curvature
            )} ${leadLine.name.toLowerCase()} highlights pairing nuance and observation with ${
              leadLine.metrics.curvature === 'straight'
                ? 'grounded structure'
                : 'intuitive flexibility'
            }.`,
      confidence: leadLine.confidenceLabel || 'low',
    });
  }

  // ---------- Honest Mount Locations (No repetitive static paragraphs!) ----------
  const mountNotes = mounts.map((m) => ({
    id: m.id,
    name: m.name,
    locationLabel: MOUNT_LABELS[m.id] || m.name,
    point: m.point,
    note: '2D coordinate anchor only — fullness/elevation cannot be measured from a flat photograph.',
  }));

  const shapeInfo = handShape
    ? HAND_SHAPE_INTERPRETATIONS[handShape.shapeId]
    : null;

  const shapeAnalysis = shapeInfo
    ? {
        shapeId: handShape.shapeId,
        name: shapeInfo.name,
        traits: shapeInfo.traits,
        palmRatio: handShape.palmRatio,
        fingerRatio: handShape.fingerRatio,
        fingerBalanceNote: FINGER_BALANCE_NOTES[handShape.fingerBalance] || '',
        traditionalMeaning: shapeInfo.traditionalMeaning,
        geometryProfile: profile,
      }
    : null;

  // Strictly separate photographed anatomical hand from dominant-hand tradition.
  // Never assume right-handedness when dominance is unknown!
  const interpretationLimitations = [];
  let handTraditionNote = '';

  if (safeDominant === 'unknown') {
    handTraditionNote = effectiveHand
      ? `Photographed hand identified as anatomical ${effectiveHand}. Dominant hand was not specified, so traditional dominant vs. non-dominant hand framing was omitted.`
      : 'Dominant hand was not specified, so traditional dominant vs. non-dominant hand framing was omitted.';
    interpretationLimitations.push(
      'Dominant hand is unknown — dominant/non-dominant tradition notes were omitted.'
    );
  } else if (safeDominant === 'ambidextrous') {
    handTraditionNote = effectiveHand
      ? `Photographed hand identified as anatomical ${effectiveHand} (ambidextrous). In traditional palmistry, ambidextrous hands are read together as blending natural disposition and lived choices rather than assigning a single dominant role.`
      : 'Ambidextrous preference noted — traditional readings avoid assigning a single dominant or non-dominant role.';
  } else if (effectiveHand === safeDominant) {
    handTraditionNote = `Photographed ${effectiveHand} hand matches your dominant (${safeDominant}) hand—traditionally viewed in Western palmistry as reflecting lived habits, choices, and outward direction.`;
  } else if (effectiveHand === 'left' || effectiveHand === 'right') {
    handTraditionNote = `Photographed ${effectiveHand} hand is your non-dominant hand (dominant hand: ${safeDominant})—traditionally viewed in Western palmistry as reflecting inner temperament and natural tendencies.`;
  }

  if (handIdentity?.mismatchDetected) {
    interpretationLimitations.push(
      `Manual correction applied: reading uses your verified ${handIdentity.confirmedHand} hand, which differs from automatic detection (${handIdentity.detectedHand}, ${Math.round(
        (handIdentity.detectedConfidence || 0) * 100
      )}%). Image observations themselves were not altered.`
    );
  } else if (handIdentity?.uncertaintyNote) {
    interpretationLimitations.push(handIdentity.uncertaintyNote);
  }

  const detectedSolidCount = interpretedLines.filter((l) => l.status === 'detected').length;
  const uncertainCount = uncertainLines.length;

  const overallSummary = (() => {
    const pieces = [handTraditionNote];
    if (profile?.available && shapeInfo) {
      pieces.push(
        `Landmark geometry shows a ${shapeInfo.name} (${profile.ratios.palmLengthToWidthRatio} palm ratio, ${profile.anglesDeg.thumbSpread ?? '—'}° thumb spread, ${profile.fingerSpreadClass} finger spacing).`
      );
    }
    if (detectedSolidCount === 0 && uncertainCount === 0) {
      pieces.push(
        'No principal palm creases crossed the detection threshold, so no line meanings were generated.'
      );
    } else {
      const parts = [];
      if (detectedSolidCount > 0) {
        parts.push(
          `${detectedSolidCount} principal crease${detectedSolidCount === 1 ? '' : 's'} detected`
        );
      }
      if (uncertainCount > 0) {
        parts.push(`${uncertainCount} marked uncertain`);
      }
      pieces.push(`${parts.join(' and ')} via experimental ridge tracing.`);
    }
    if (headHeart) {
      pieces.push(`Key pairing: ${headHeart.title}.`);
    }
    return pieces.join(' ');
  })();

  return {
    selectedHand: effectiveHand,
    confirmedHand: effectiveHand,
    dominantHand: safeDominant,
    handTraditionNote,
    dominantHandInterpretationIncluded: safeDominant !== 'unknown',
    interpretationLimitations,
    detectedCount: detectedSolidCount,
    uncertainCount,
    totalEvaluated: lines.length,
    interpretedLines,
    uncertainLines,
    undetectedLines,
    geometryObservations,
    compositionInsights,
    shapeAnalysis,
    mountNotes,
    qualitySummary: qualityReport?.issues || [],
    qualityDowngrade,
    overallSummary,
    disclaimer: PALMISTRY_DISCLAIMER,
  };
}
