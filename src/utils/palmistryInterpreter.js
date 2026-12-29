import {
  FINGER_BALANCE_NOTES,
  HAND_SHAPE_INTERPRETATIONS,
  LINE_INTERPRETATIONS,
  MOUNT_GUIDE,
  PALMISTRY_DISCLAIMER,
} from '../data/palmistryKnowledgeBase.js';

/**
 * Generates a structured local palmistry interpretation strictly from
 * detected physical features. Never invents interpretations for undetected lines.
 */
export function buildPalmistryInterpretation({
  selectedHand,
  handShape,
  mounts = [],
  lineExtraction,
  qualityReport,
}) {
  const lines = lineExtraction?.lines || [];
  const interpretedLines = [];
  const undetectedLines = [];

  for (const line of lines) {
    if (line.status !== 'detected') {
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

    const { lengthCategory, curvature, depthCategory, breaks, branchingHint } =
      line.metrics;

    const parts = [
      kb.length[lengthCategory] || kb.length.medium,
      kb.curvature[curvature] || kb.curvature.gently_curved,
      kb.depth[depthCategory] || kb.depth.moderate,
    ];

    if (breaks >= 2) {
      parts.push(kb.breaks);
    }
    if (branchingHint === 'possible_branches_or_forks') {
      parts.push(kb.branches);
    }

    interpretedLines.push({
      id: line.id,
      name: line.name,
      theme: kb.theme,
      confidenceLabel: line.confidenceLabel,
      physicalObservation: `Detected as a ${lengthCategory}, ${depthCategory}-contrast ${curvature.replace(
        '_',
        ' '
      )} crease (qualitative estimate: ${line.confidenceLabel}; continuity ${Math.round(
        line.metrics.continuity * 100
      )}%).`,
      traditionalInterpretation: parts.join(' '),
      uncertaintyNote: line.qualityNotes,
    });
  }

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
      }
    : null;

  const mountNotes = mounts.map((m) => ({
    id: m.id,
    name: m.name,
    description: MOUNT_GUIDE[m.id] || '',
    note: 'Landmark coordinates approximate the mount location only; 2D photographs cannot reliably measure mount elevation/fullness.',
  }));

  const handTraditionNote =
    selectedHand === 'left'
      ? 'In many traditional Western palmistry readings, the left hand is viewed as reflecting inner temperament and natural potential.'
      : 'In many traditional Western palmistry readings, the right hand is viewed as reflecting lived habits, choices, and outward direction.';

  const detectedCount = interpretedLines.length;
  const overallSummary =
    detectedCount === 0
      ? 'No principal palm creases crossed the minimum clarity threshold in this photograph. Rather than inventing meanings, try retaking the photo in bright, even side lighting with your palm held flat and steady.'
      : `${handTraditionNote} Based on ${detectedCount} detected principal crease${
          detectedCount === 1 ? '' : 's'
        }${
          shapeAnalysis ? ` and ${shapeAnalysis.name} landmark proportions` : ''
        }, this reading offers gentle prompts for self-reflection alongside honest notes about experimental detection limits.`;

  return {
    selectedHand,
    handTraditionNote,
    detectedCount,
    totalEvaluated: lines.length,
    interpretedLines,
    undetectedLines,
    shapeAnalysis,
    mountNotes,
    qualitySummary: qualityReport?.issues || [],
    overallSummary,
    disclaimer: PALMISTRY_DISCLAIMER,
  };
}
