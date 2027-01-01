/**
 * Feature-driven "Future Scope" generator for Palm Reading reports.
 *
 * Strictly grounded in observed geometry & crease metrics:
 * - Zero randomness, zero fabricated lines, omits domains lacking evidence.
 * - Direct, practical, conversational possibilities (~25–45 words each).
 * - Zero exact dates, marriage predictions, wealth guarantees, or medical claims.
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

  // 1. Career
  if (fate || sun || (profile?.available && (profile.fingerBalance || profile.thumbSetClass))) {
    const basis = [];
    const confs = [];
    let body = '';

    if (fate) {
      basis.push(summarizeLineBasis(fate));
      confs.push(fate.confidenceLabel);
      if (fate.metrics.continuity >= 0.72 && fate.metrics.breaks < 2) {
        body =
          'Roles where deep skill compounds over years suit you far better than chasing quick title jumps.';
      } else if (fate.metrics.breaks >= 2) {
        body =
          'Expect work to unfold in distinct chapters—deliberate pivots or cross-functional projects will likely fit better than one rigid ladder.';
      } else {
        body =
          'Clear milestones paired with room to adjust course keep your career momentum steady.';
      }
      if (sun) {
        basis.push(summarizeLineBasis(sun));
        confs.push(sun.confidenceLabel);
        body += ' Visible creative drive also favours mentoring or work you can put your name on.';
      }
    } else if (sun) {
      basis.push(summarizeLineBasis(sun));
      confs.push(sun.confidenceLabel);
      body =
        'Growth is more likely through specialising in a craft people recognise than taking generic management roles.';
    } else {
      basis.push(
        `Index/ring ratio (${profile.ratios.indexToRingRatio})`,
        `${profile.thumbSetClass} thumb angle`
      );
      confs.push(geoConf);
      body =
        profile.fingerBalance === 'index_longer'
          ? 'Taking direct ownership of messy projects fits you better than waiting quietly in the wings.'
          : profile.fingerBalance === 'ring_longer'
          ? 'Work rewarding sharp taste, experimentation, or independent craft fits better than strict routine.'
          : 'Adaptable roles bridging planning and execution match your natural rhythm well.';
    }

    items.push({
      id: 'career',
      title: 'Work & Direction',
      text: body,
      basedOn: basis.join(' · '),
      confidence: minConfidence(confs),
    });
  }

  // 2. Relationships
  if (heart || (profile?.available && profile.fingerSpreadClass)) {
    const basis = [];
    const confs = [];
    let text = '';

    if (heart) {
      basis.push(summarizeLineBasis(heart));
      confs.push(heart.confidenceLabel);
      if (heart.metrics.curvature === 'straight') {
        text =
          'Plain, dependable follow-through will matter far more to you going forward than dramatic gestures.';
      } else if (heart.metrics.branching?.status === 'detected') {
        text =
          'Balancing warmth with honest boundaries keeps close bonds steady when views clash.';
      } else if (heart.metrics.breaks >= 2) {
        text =
          'Personal ties may shift in clear stages; take time to reset before locking into new long-term promises.';
      } else {
        text =
          'Direct warmth works best—just watch you are not quietly over-giving without stating your own needs.';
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
          ? 'Relationships that respect solo breathing room will wear best over time.'
          : 'Small, loyal circles will likely feel better than chasing broad social approval.';
    }

    items.push({
      id: 'relationships',
      title: 'Relationships',
      text,
      basedOn: basis.join(' · '),
      confidence: minConfidence(confs),
    });
  }

  // 3. Money & Stability (habits only — zero wealth guarantees)
  if (fate || life || (profile?.available && profile.palmAspectClass)) {
    const basis = [];
    const confs = [];
    let text = '';

    if (fate && life) {
      basis.push(summarizeLineBasis(fate), summarizeLineBasis(life));
      confs.push(fate.confidenceLabel, life.confidenceLabel);
      text =
        fate.metrics.depthCategory === 'deep' && life.metrics.continuity >= 0.7
          ? 'Steady savings habits and patient long-term plans outperform impatient bets for you.'
          : 'Keeping a flexible cash cushion makes career or lifestyle pivots far less stressful.';
    } else if (fate) {
      basis.push(summarizeLineBasis(fate));
      confs.push(fate.confidenceLabel);
      text =
        fate.metrics.breaks >= 2
          ? 'Income priorities may shift across chapters—build buffers during steady stretches.'
          : 'Simple, consistent budgeting fits the steadier direction shown here.';
    } else if (profile?.available) {
      basis.push(`${profile.palmAspectClass} palm`, `${profile.thumbReachClass.replace(/_/g, ' ')} thumb reach`);
      confs.push(geoConf);
      text =
        profile.palmAspectClass === 'square' || profile.palmAspectClass === 'broad'
          ? 'Concrete milestones and skipping flashy risks build lasting stability faster for you.'
          : 'Automated saving keeps bigger ambitions grounded during busy months.';
    }

    if (text) {
      items.push({
        id: 'finance',
        title: 'Money & Stability',
        text,
        basedOn: basis.join(' · '),
        confidence: minConfidence(confs),
      });
    }
  }

  // 4. Personal Growth
  if (head || mercury || (profile?.available && profile.pinkyReachClass !== 'unavailable')) {
    const basis = [];
    const confs = [];
    let text = '';

    if (head) {
      basis.push(summarizeLineBasis(head));
      confs.push(head.confidenceLabel);
      if (head.metrics.slope === 'sloping' || head.metrics.curvature === 'strongly_curved') {
        text =
          'Creative projects thrive when you pair big ideas with firm finish dates.';
      } else if (head.metrics.lengthCategory === 'long') {
        text =
          'Deep research suits you well—just test small steps sooner instead of over-thinking every risk.';
      } else {
        text =
          'Hands-on experiments teach you far faster than reading more theory.';
      }
      if (mercury) {
        basis.push(summarizeLineBasis(mercury));
        confs.push(mercury.confidenceLabel);
        text += ' Writing, teaching, or clear negotiation could sharpen your next step noticeably.';
      }
    } else if (mercury) {
      basis.push(summarizeLineBasis(mercury));
      confs.push(mercury.confidenceLabel);
      text =
        'Sharpening clear, concise communication offers one of your quickest paths to growth.';
    } else {
      basis.push(`Pinky reach (${profile.pinkyReachClass.replace(/_/g, ' ')})`);
      confs.push(geoConf);
      text =
        profile.pinkyReachClass === 'above_crease'
          ? 'Speaking up clearly in writing or mentoring opens real leverage for you.'
          : 'Putting ideas down before meetings turns quiet insight into stronger influence.';
    }

    items.push({
      id: 'personal_development',
      title: 'Personal Growth',
      text,
      basedOn: basis.join(' · '),
      confidence: minConfidence(confs),
    });
  }

  // 5. Possible Changes (only when actual forks, breaks, sun line, or wide thumb exist)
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
      notes.push('A side interest or second path may open worthwhile options alongside your main focus.');
    }
    if (segmentedLines.length > 0) {
      basis.push(`Segments on ${segmentedLines.map((l) => l.name).join(', ')}`);
      confs.push(...segmentedLines.map((l) => l.confidenceLabel));
      notes.push('Treat sudden resets as clean adjustments rather than starting from zero.');
    }
    if (sun && forkedLines.length === 0) {
      basis.push(summarizeLineBasis(sun));
      confs.push(sun.confidenceLabel);
      notes.push('Sharing unfinished drafts early tends to attract useful feedback.');
    }
    if (profile?.available && profile.thumbSetClass === 'wide' && notes.length < 2) {
      basis.push(`Wide thumb spread (${profile.anglesDeg.thumbSpread}°)`);
      confs.push(geoConf);
      notes.push('Unconventional invitations may appeal—weigh whether they fit your real energy first.');
    }

    items.push({
      id: 'opportunities',
      title: 'Possible Changes',
      text: notes.join(' '),
      basedOn: basis.join(' · '),
      confidence: minConfidence(confs),
    });
  }

  return items;
}
