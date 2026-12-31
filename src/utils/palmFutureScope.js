/**
 * Feature-driven "Future Scope" generator for Palm Reading reports.
 *
 * Strictly grounded in actual extracted geometry & crease metrics:
 * - Zero randomness.
 * - Zero fabricated lines or unsupported themes (omits domains without evidence).
 * - Avoids repeating the Major Palm Lines or Hand Geometry descriptions verbatim.
 * - Frames forward-looking themes as reflective possibilities—never exact dates,
 *   marriage predictions, wealth guarantees, or medical/health claims.
 */

function minConfidence(levels = []) {
  const valid = levels.filter((l) => l === 'high' || l === 'moderate' || l === 'low');
  if (valid.length === 0) return 'low';
  if (valid.includes('low')) return 'low';
  if (valid.includes('moderate')) return 'moderate';
  return 'high';
}

function summarizeLineBasis(line) {
  if (!line?.metrics) return '';
  const m = line.metrics;
  const traits = [m.lengthCategory];
  if (m.curvature) traits.push(String(m.curvature).replace(/_/g, ' '));
  if (m.branching?.status === 'detected') traits.push('forked');
  else if (m.breaks >= 2) traits.push('segmented');
  return `${line.name} (${traits.join(', ')})`;
}

/**
 * Generates up to 5 forward-looking Future Scope areas strictly from observed features.
 */
export function buildPalmFutureScope({
  handShape,
  lineExtraction,
  qualityDowngrade = false,
}) {
  const lines = lineExtraction?.lines || [];
  const byId = Object.fromEntries(lines.map((l) => [l.id, l]));
  const profile = handShape?.geometryProfile || null;

  const isUsable = (line) =>
    Boolean(line && (line.status === 'detected' || line.status === 'uncertain') && line.metrics);

  const head = isUsable(byId.head) ? byId.head : null;
  const heart = isUsable(byId.heart) ? byId.heart : null;
  const life = isUsable(byId.life) ? byId.life : null;
  const fate = isUsable(byId.fate) ? byId.fate : null;
  const sun = isUsable(byId.sun) ? byId.sun : null;
  const mercury = isUsable(byId.mercury) ? byId.mercury : null;

  const geoConf = qualityDowngrade ? 'moderate' : 'high';
  const items = [];

  // 1. Career and professional development
  if (fate || sun || (profile?.available && (profile.fingerBalance || profile.thumbSetClass))) {
    const basis = [];
    const confs = [];
    let body = '';

    if (fate) {
      basis.push(summarizeLineBasis(fate));
      confs.push(fate.confidenceLabel);
      if (fate.metrics.continuity >= 0.72 && fate.metrics.breaks < 2) {
        body =
          'Your career direction appears well suited to steady, cumulative building—roles where deep competence compounds over time rather than abrupt restarts.';
      } else if (fate.metrics.breaks >= 2) {
        body =
          'Your path points toward evolving chapters rather than a single linear track; deliberate pivots, portfolio projects, or cross-functional roles may feel most energizing.';
      } else {
        body =
          'Your work trajectory benefits from clear milestones paired with room to adjust priorities as your interests mature.';
      }
      if (sun) {
        basis.push(summarizeLineBasis(sun));
        confs.push(sun.confidenceLabel);
        body +=
          ' Visible Sun-line contrast adds potential for creative visibility, mentoring, or work tied closely to personal expression.';
      }
    } else if (sun) {
      basis.push(summarizeLineBasis(sun));
      confs.push(sun.confidenceLabel);
      body =
        'Professional growth may come through recognition, creative problem-solving, or specializing in a craft that sets your work apart.';
    } else {
      basis.push(
        `Index/ring ratio (${profile.ratios.indexToRingRatio})`,
        `${profile.thumbSetClass} thumb angle`
      );
      confs.push(geoConf);
      body =
        profile.fingerBalance === 'index_longer'
          ? 'Leadership, coordination, and initiative-driven roles tend to align naturally with your hand proportions—consider taking visible ownership of new projects.'
          : profile.fingerBalance === 'ring_longer'
          ? 'Roles combining aesthetic judgment, strategic risk-taking, or independent craftsmanship may support stronger momentum than rigid routine.'
          : 'Balanced finger proportions favour collaborative, adaptable environments where you can bridge planning and execution.';
    }

    items.push({
      id: 'career',
      title: 'Career & Professional Development',
      text: body,
      basedOn: basis.join(' · '),
      confidence: minConfidence(confs),
    });
  }

  // 2. Relationships and personal life
  if (heart || (profile?.available && profile.fingerSpreadClass)) {
    const basis = [];
    const confs = [];
    let text = '';

    if (heart) {
      basis.push(summarizeLineBasis(heart));
      confs.push(heart.confidenceLabel);
      if (heart.metrics.curvature === 'straight') {
        text =
          'Going forward, clarity and dependable actions are likely to matter more than dramatic gestures; setting calm, honest expectations early can strengthen close bonds.';
      } else if (heart.metrics.branching?.status === 'detected') {
        text =
          'Your relational theme points to balancing warmth with healthy perspective—navigating differing viewpoints constructively can deepen trust over time.';
      } else if (heart.metrics.breaks >= 2) {
        text =
          'Personal connections may evolve in distinct phases; taking space to process change before making long-term commitments can keep communication grounded.';
      } else {
        text =
          'Expressive engagement and shared curiosity can help relationships stay resilient, especially when you intentionally balance giving care with personal boundaries.';
      }
      if (profile?.available) {
        basis.push(`${profile.fingerSpreadClass} finger spacing`);
        confs.push(geoConf);
      }
    } else {
      basis.push(`${profile.fingerSpreadClass} finger spacing`, `${profile.widestGap.replace(/_/g, ' ')} widest gap`);
      confs.push(geoConf);
      text =
        profile.fingerSpreadClass === 'wide'
          ? 'Preserving independence inside close relationships may stay important—look for connections that respect personal pace and open dialogue.'
          : 'Consistency, quiet loyalty, and selective inner circles are likely to bring the greatest sense of ease in your personal life.';
    }

    items.push({
      id: 'relationships',
      title: 'Relationships & Personal Life',
      text,
      basedOn: basis.join(' · '),
      confidence: minConfidence(confs),
    });
  }

  // 3. Financial growth and stability (strictly habits/planning — zero wealth guarantees!)
  if (fate || life || (profile?.available && profile.palmAspectClass)) {
    const basis = [];
    const confs = [];
    let text = '';

    if (fate && life) {
      basis.push(summarizeLineBasis(fate), summarizeLineBasis(life));
      confs.push(fate.confidenceLabel, life.confidenceLabel);
      if (fate.metrics.depthCategory === 'deep' && life.metrics.continuity >= 0.7) {
        text =
          'Long-horizon planning, steady savings habits, and structured commitments fit your profile well—slow, disciplined compounding tends to outperform impulsive bets.';
      } else {
        text =
          'Flexibility and buffered reserves may serve you especially well; diversifying income skills or keeping adaptable budgets helps turn periods of change into stability.';
      }
    } else if (fate) {
      basis.push(summarizeLineBasis(fate));
      confs.push(fate.confidenceLabel);
      text =
        fate.metrics.breaks >= 2
          ? 'Income streams or financial priorities may shift across chapters—building emergency cushions during steady periods supports smoother transitions.'
          : 'Steady effort and clear budgeting goals align best with the continuity visible in your career line.';
    } else if (profile?.available) {
      basis.push(`${profile.palmAspectClass} palm`, `${profile.thumbReachClass.replace(/_/g, ' ')} thumb reach`);
      confs.push(geoConf);
      text =
        profile.palmAspectClass === 'square' || profile.palmAspectClass === 'broad'
          ? 'Practical, tangible resource planning—tracking concrete milestones and minimizing unnecessary risk—supports gradual stability over time.'
          : 'Pairing creative ambition with simple automated saving structures helps keep future plans grounded during busy phases.';
    }

    if (text) {
      items.push({
        id: 'finance',
        title: 'Financial Growth & Stability',
        text,
        basedOn: basis.join(' · '),
        confidence: minConfidence(confs),
      });
    }
  }

  // 4. Personal development
  if (head || mercury || (profile?.available && profile.pinkyReachClass !== 'unavailable')) {
    const basis = [];
    const confs = [];
    let text = '';

    if (head) {
      basis.push(summarizeLineBasis(head));
      confs.push(head.confidenceLabel);
      if (head.metrics.slope === 'sloping' || head.metrics.curvature === 'strongly_curved') {
        text =
          'Creative synthesis, storytelling, or reflective study can unlock major personal growth—pair big ideas with concrete deadlines so insights become finished work.';
      } else if (head.metrics.lengthCategory === 'long') {
        text =
          'Structured deep dives, research, or mastering complex systems suit your future growth; watch out only for over-analyzing when small experiments teach faster.';
      } else {
        text =
          'Hands-on learning, crisp decision loops, and focused skill sprints are likely to accelerate your confidence more than prolonged theory.';
      }
      if (mercury) {
        basis.push(summarizeLineBasis(mercury));
        confs.push(mercury.confidenceLabel);
        text +=
          ' Visible Mercury-line evidence reinforces growth through writing, clear negotiation, or teaching what you learn.';
      }
    } else if (mercury) {
      basis.push(summarizeLineBasis(mercury));
      confs.push(mercury.confidenceLabel);
      text =
        'Sharpening everyday communication, structured planning, and adaptable problem-solving offers a strong avenue for ongoing growth.';
    } else {
      basis.push(`Pinky reach (${profile.pinkyReachClass.replace(/_/g, ' ')})`);
      confs.push(geoConf);
      text =
        profile.pinkyReachClass === 'above_crease'
          ? 'Developing communication, teaching, writing, or negotiation skills offers a strong avenue for ongoing personal growth.'
          : 'Practicing clear verbal check-ins and documenting key ideas can help turn quiet insight into wider influence.';
    }

    items.push({
      id: 'personal_development',
      title: 'Personal Development',
      text,
      basedOn: basis.join(' · '),
      confidence: minConfidence(confs),
    });
  }

  // 5. Opportunities and possible changes (only when branching, breaks, sun line, or wide thumb spread exist)
  const forkedLines = [head, heart, life, fate, sun].filter(
    (l) => l && l.metrics.branching?.status === 'detected'
  );
  const segmentedLines = [head, heart, life, fate].filter(
    (l) => l && l.metrics.breaks >= 2
  );

  if (
    forkedLines.length > 0 ||
    segmentedLines.length > 0 ||
    sun ||
    (profile?.available && profile.thumbSetClass === 'wide')
  ) {
    const basis = [];
    const confs = [];
    const notes = [];

    if (forkedLines.length > 0) {
      basis.push(`Branching on ${forkedLines.map((l) => l.name).join(', ')}`);
      confs.push(...forkedLines.map((l) => l.confidenceLabel));
      notes.push(
        'Diverging crease paths point to moments where exploring a second interest or parallel option could open fresh directions.'
      );
    }
    if (segmentedLines.length > 0) {
      basis.push(`Segments on ${segmentedLines.map((l) => l.name).join(', ')}`);
      confs.push(...segmentedLines.map((l) => l.confidenceLabel));
      notes.push(
        'Breaks along major lines suggest treating transitions as deliberate resets rather than setbacks.'
      );
    }
    if (sun && forkedLines.length === 0) {
      basis.push(summarizeLineBasis(sun));
      confs.push(sun.confidenceLabel);
      notes.push(
        'Visibility around personal projects may grow when you share unfinished drafts or collaborate openly.'
      );
    }
    if (profile?.available && profile.thumbSetClass === 'wide' && notes.length < 2) {
      basis.push(`Wide thumb spread (${profile.anglesDeg.thumbSpread}°)`);
      confs.push(geoConf);
      notes.push(
        'Openness to unconventional choices can create unexpected opportunities—weigh them against your long-term energy before committing.'
      );
    }

    items.push({
      id: 'opportunities',
      title: 'Opportunities & Possible Changes',
      text: notes.join(' '),
      basedOn: basis.join(' · '),
      confidence: minConfidence(confs),
    });
  }

  return items;
}
