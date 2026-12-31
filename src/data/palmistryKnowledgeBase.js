/**
 * Structured traditional palmistry knowledge base (Stage C upgrade).
 *
 * Every entry maps strictly to an observed/measured geometric feature or
 * detected crease characteristic. Framed strictly for self-reflection and
 * entertainment — zero medical, financial, lifespan, marriage, or career guarantees.
 */

export const LINE_INTERPRETATIONS = Object.freeze({
  heart: {
    name: 'Heart Line',
    theme: 'Emotional expression, warmth & relational style',
    length: {
      long: 'A longer heart line is traditionally associated with expansive emotional attentiveness and investing deeply in close bonds.',
      medium: 'A medium-length heart line traditionally reflects balancing warm engagement with steady personal boundaries.',
      short: 'A shorter heart line is symbolically linked with direct, uncluttered affection and valuing personal simplicity.',
    },
    curvature: {
      curved: 'A pronounced curve is traditionally read as expressive emotional warmth and comfort sharing feelings openly.',
      gently_curved: 'A gentle arc reflects adaptable warmth—receptive to connection while staying composed.',
      straight: 'A straighter trajectory is traditionally linked with steady, pragmatic loyalty and measured emotional decisions.',
    },
    slope: {
      rising: 'An upward slope toward the fingers is traditionally read as optimistic, outward-reaching affection.',
      level: 'A level path reflects even-tempered emotional pacing and thoughtful consistency.',
      sloping: 'A downward drift suggests blending heartfelt feeling with grounded, reflective realism.',
    },
    depth: {
      clear: 'High local crease contrast is classically associated with consistent emotional focus.',
      moderate: 'Moderate local contrast suggests balanced sensitivity that adapts to context.',
      faint: 'Lower crease contrast traditionally invites reflection on keeping emotional energy flexible (or checking photo lighting).',
    },
    gaps:
      'Interior pauses in the traced ridge can reflect skin texture or lighting shifts; symbolically, palmistry links them with evolving chapters in how care is expressed.',
    forks:
      'A genuine diverging secondary ridge beside the heart line is traditionally read as holding both warmth and analytical perspective at once.',
  },
  head: {
    name: 'Head Line',
    theme: 'Thinking style, curiosity & focus',
    length: {
      long: 'A longer head line is traditionally linked with thorough deliberation and broad intellectual curiosity.',
      medium: 'A medium head line suggests balancing brisk practicality with thoughtful reflection.',
      short: 'A shorter head line is symbolically associated with decisive, focused problem-solving.',
    },
    curvature: {
      curved: 'A noticeable sweeping curve is traditionally read as imaginative, associative thinking.',
      gently_curved: 'A mild curve blends practical reasoning with creative flexibility.',
      straight: 'A straighter head line is classically associated with structured, linear analysis.',
    },
    slope: {
      rising: 'A slight upward tilt suggests pragmatic, goal-oriented mental framing.',
      level: 'A level path is traditionally linked with steady, methodical reasoning.',
      sloping: 'A downward slope toward the lower palm is traditionally associated with vivid imagination and reflective storytelling.',
    },
    depth: {
      clear: 'Clear ridge definition is classically linked with sustained concentration.',
      moderate: 'Moderate definition reflects adaptable mental pacing.',
      faint: 'A lighter ridge trace suggests wide-ranging curiosity—or soft lighting across the central palm.',
    },
    gaps:
      'Interrupted contrast along the head line can come from photography shadows or, symbolically, fresh pivots in interests and focus.',
    forks:
      'A diverging secondary ridge near the head line is traditionally associated with weighing two viewpoints comfortably at the same time.',
  },
  life: {
    name: 'Life Line',
    theme: 'Vitality themes, daily energy & grounding',
    length: {
      long: 'Line length never indicates lifespan. In reflective palmistry, a longer visible arc symbolizes enthusiastic engagement with routines and experiences.',
      medium: 'Line length never indicates lifespan. A moderate visible arc symbolically highlights mindful pacing between effort and rest.',
      short: 'Line length never predicts lifespan. A shorter traced arc simply reflects partial visibility or valuing focused bursts of energy.',
    },
    curvature: {
      curved: 'A wider, rounded sweep around the thumb base is traditionally associated with curiosity and openness to new environments.',
      gently_curved: 'A gentle arc suggests adaptable balance between familiar comfort and exploration.',
      straight: 'A tighter, straighter arc traditionally reflects valuing calm structure and restorative home routines.',
    },
    slope: {
      curving_arc: 'The curving radial arc frames how palmistry symbolically connects grounded routine with outward momentum.',
    },
    depth: {
      clear: 'Strong ridge clarity is traditionally linked with steady everyday grounding.',
      moderate: 'Moderate clarity suggests responsive pacing attuned to shifting priorities.',
      faint: 'A fainter trace is common under diffuse lighting and symbolically invites restorative habits.',
    },
    gaps:
      'Apparent pauses along the life-line trace carry no medical meaning; in traditional lore they symbolize changing routines or new chapters.',
    forks:
      'A secondary ridge branching outward from the life arc is traditionally read as curiosity toward travel, novelty, or expanding routines.',
  },
  fate: {
    name: 'Fate Line',
    theme: 'Direction, craft & evolving purpose',
    length: {
      long: 'A longer central vertical line is traditionally associated with a steady sense of craft and continuity over time.',
      medium: 'A mid-palm vertical segment suggests evolving direction clarified through experience.',
      short: 'A shorter vertical segment reflects flexible exploration across interests and roles.',
    },
    curvature: {
      curved: 'Subtle curve along the vertical path traditionally mirrors an organic, non-linear journey.',
      gently_curved: 'Gentle variation blends structure with openness to redirection.',
      straight: 'A straighter central line is symbolically linked with focused commitment.',
    },
    slope: {
      vertical: 'Its upward orientation anchors palmistry themes around purpose, effort, and timing.',
    },
    depth: {
      clear: 'Strong definition is traditionally linked with distinct motivation around meaningful craft.',
      moderate: 'Moderate visibility reflects adaptable priorities across seasons.',
      faint: 'A softer Fate line is common on many hands and traditionally suggests freedom to chart an unconventional path.',
    },
    gaps:
      'Breaks in the vertical ridge are classically read as learning pivots or shifts in creative focus.',
    forks:
      'Diverging vertical branches are traditionally associated with balancing multiple roles or creative pursuits.',
  },
  sun: {
    name: 'Sun Line',
    theme: 'Creative expression, joy & craftsmanship',
    length: {
      long: 'A clearly traced Sun line is traditionally associated with pride in creative craft and joyful self-expression.',
      medium: 'A moderate Sun line highlights steady moments of artistic flow.',
      short: 'Even a brief visible crease beneath the ring finger is celebrated in palmistry lore as a spark of expressive curiosity.',
    },
    curvature: {
      curved: 'Subtle curve symbolically reflects intuitive, expressive artistry.',
      gently_curved: 'A gentle arc blends originality with thoughtful refinement.',
      straight: 'A straighter vertical trace is traditionally linked with disciplined craftsmanship.',
    },
    slope: {
      vertical: 'Rising toward the ring finger ties this crease to Apollo symbolism around play and creativity.',
    },
    depth: {
      clear: 'Clear definition reflects visible enthusiasm for sharing creative work.',
      moderate: 'Moderate visibility suggests quiet, grounded appreciation for artistic craft.',
      faint: 'A faint trace is very common and simply indicates subtle, understated creative expression.',
    },
    gaps:
      'Interruptions may come from camera angle or, symbolically, seasonal waves of inspiration.',
    forks:
      'Branching marks symbolize finding satisfaction across varied creative outlets.',
  },
  mercury: {
    name: 'Mercury Line',
    theme: 'Communication, curiosity & adaptability',
    length: {
      long: 'A longer Mercury trace is linked with lively curiosity, clear expression, and practical problem-solving.',
      medium: 'A moderate Mercury crease points to balanced communication habits and adaptable thinking.',
      short: 'A shorter Mercury segment highlights focused, situational attention to detail and dialogue.',
    },
    curvature: {
      curved: 'A curved path reflects expressive, intuitive communication.',
      gently_curved: 'A gentle curve pairs thoughtful tone with flexibility.',
      straight: 'A straighter trace is associated with concise, direct communication.',
    },
    slope: {
      vertical: 'Rising along the outer pinky side ties this line to communication and commercial insight.',
    },
    depth: {
      clear: 'Clear definition points to confident, engaged articulation.',
      moderate: 'Moderate visibility reflects calm, steady communication style.',
      faint: 'A faint Mercury trace is common—often absent entirely on clear palms.',
    },
    gaps:
      'Segmented marks often reflect shifting routines or evolving communication priorities.',
    forks:
      'Branching traces are associated with juggling varied ideas, projects, or conversations.',
  },
});

export const HAND_SHAPE_INTERPRETATIONS = Object.freeze({
  earth: {
    name: 'Earth Hand',
    traits: 'Squarer palm with shorter fingers',
    traditionalMeaning:
      'Traditionally associated with grounded practicality, patience, reliability, and comfort with tangible craft.',
  },
  air: {
    name: 'Air Hand',
    traits: 'Squarer palm with longer fingers',
    traditionalMeaning:
      'Traditionally linked with lively curiosity, communication, analytical perspective, and enthusiasm for ideas.',
  },
  fire: {
    name: 'Fire Hand',
    traits: 'Longer palm with shorter fingers',
    traditionalMeaning:
      'Traditionally associated with spontaneity, warm initiative, enthusiasm, and kinetic energy.',
  },
  water: {
    name: 'Water Hand',
    traits: 'Longer palm with longer fingers',
    traditionalMeaning:
      'Traditionally linked with empathy, imagination, aesthetic sensitivity, and reflective depth.',
  },
});

export const PALM_ASPECT_NOTES = Object.freeze({
  square: 'A broader, squarer palm silhouette traditionally emphasizes steadiness, hands-on focus, and tangible grounding.',
  balanced: 'A balanced palm length-to-width proportion traditionally suggests versatility between practical action and reflection.',
  elongated: 'An elongated palm silhouette traditionally highlights emotional responsiveness, imagination, and expressive pacing.',
});

export const FINGER_LENGTH_NOTES = Object.freeze({
  short: 'Relatively shorter fingers are classically associated with big-picture instinct and decisive momentum.',
  balanced: 'Balanced finger-to-palm proportions traditionally reflect shifting smoothly between quick action and careful review.',
  long: 'Relatively longer fingers are classically linked with patience for nuance, detail orientation, and thoughtful craftsmanship.',
});

export const FINGER_BALANCE_NOTES = Object.freeze({
  index_dominant:
    'Index finger extends noticeably farther than the ring finger—traditionally associated with initiative, guiding roles, and self-direction.',
  ring_dominant:
    'Ring finger extends noticeably farther than the index finger—traditionally linked with creative expression, curiosity, and daring flair.',
  balanced:
    'Index and ring fingers sit closely in length—traditionally associated with equilibrium between ambition and artistic expression.',
});

export const PINKY_REACH_NOTES = Object.freeze({
  above_ring_crease:
    'Pinky tip reaches above the ring finger’s upper crease—traditionally associated with articulate phrasing and ease navigating social dialogue.',
  near_ring_crease:
    'Pinky tip meets close to the ring finger’s upper crease—traditionally linked with balanced listening and straightforward expression.',
  below_ring_crease:
    'Pinky tip sits below the ring finger’s upper crease—traditionally reflecting thoughtful pacing before speaking and valuing quiet authenticity.',
});

export const THUMB_SET_NOTES = Object.freeze({
  wide: 'A wide thumb spread angle traditionally reflects openness, independence, and willingness to explore unfamiliar territory.',
  moderate: 'A moderate thumb spread angle traditionally balances self-reliance with steady consideration of others.',
  close: 'A closer thumb angle suggests deliberate caution, measured trust, and thoughtful energy conservation.',
});

export const THUMB_REACH_NOTES = Object.freeze({
  high_reach:
    'A longer thumb reach relative to the index base is classically linked with strong follow-through and intentional decision-making.',
  mid_reach:
    'A mid-range thumb reach traditionally reflects adaptable willpower paired with openness to compromise.',
  low_reach:
    'A shorter thumb reach relative to the index base is symbolically linked with leading through intuition and collaboration.',
});

export const FINGER_SPREAD_NOTES = Object.freeze({
  wide: 'Wide spacing across the fingers is traditionally read as curiosity, spontaneity, and enjoying room to think freely.',
  moderate: 'Moderate finger spacing traditionally suggests comfortable adaptability between independence and collaboration.',
  close: 'Closer finger alignment is classically linked with careful focus, discretion, and structured thinking.',
});

export const WIDEST_GAP_NOTES = Object.freeze({
  index_middle:
    'The widest visible gap lies between the index and middle fingers—traditionally associated with independent judgment.',
  middle_ring:
    'The widest visible gap lies between the middle and ring fingers—traditionally reflecting unconventional curiosity and creative spirit.',
  ring_pinky:
    'The widest visible gap lies between the ring and pinky fingers—traditionally linked with valuing freedom of expression in conversation.',
  even:
    'Spacing between adjacent fingers appears fairly even, reflecting measured consistency across ideas and expression.',
});

export const MOUNT_LABELS = Object.freeze({
  jupiter: 'Mount of Jupiter (below index)',
  saturn: 'Mount of Saturn (below middle)',
  apollo: 'Mount of Apollo (below ring)',
  mercury: 'Mount of Mercury (below pinky)',
  venus: 'Mount of Venus (base of thumb)',
  moon: 'Mount of Moon (outer lower palm)',
});

/**
 * Deterministic compositional insights for Head × Heart line pairings so
 * distinct combinations yield meaningfully distinct reflective narratives.
 */
export function getHeadHeartSynthesis(headLine, heartLine) {
  if (
    !headLine ||
    !heartLine ||
    headLine.status === 'not_detected' ||
    heartLine.status === 'not_detected'
  ) {
    return null;
  }

  const headCurved = headLine.metrics.curvature === 'curved' || headLine.metrics.slope === 'sloping';
  const headStraight = headLine.metrics.curvature === 'straight' && headLine.metrics.slope !== 'sloping';
  const heartCurved = heartLine.metrics.curvature === 'curved' || heartLine.metrics.slope === 'rising';
  const heartStraight = heartLine.metrics.curvature === 'straight' && heartLine.metrics.slope !== 'rising';

  if (headCurved && heartStraight) {
    return {
      title: 'Imaginative Mind · Steady Heart',
      observation: `Your Head line shows ${headLine.metrics.lengthCategory} ${headLine.metrics.curvature.replace(
        '_',
        ' '
      )} motion (${headLine.metrics.slope}) while your Heart line runs comparatively ${heartLine.metrics.curvature.replace(
        '_',
        ' '
      )} (${heartLine.metrics.slope}).`,
      traditionalInterpretation:
        'Traditional palmistry reads this contrast as vivid, intuitive thinking anchored by calm, pragmatic steadiness in close relationships—dreaming broadly while expressing care reliably.',
    };
  }

  if (headStraight && heartCurved) {
    return {
      title: 'Structured Mind · Expressive Heart',
      observation: `Your Head line runs relatively ${headLine.metrics.curvature.replace(
        '_',
        ' '
      )} (${headLine.metrics.lengthCategory}) alongside a more ${heartLine.metrics.curvature.replace(
        '_',
        ' '
      )}, ${heartLine.metrics.slope} Heart line.`,
      traditionalInterpretation:
        'In classical palmistry, this pairing highlights crisp analytical clarity paired with warm, demonstrative affection—thinking carefully before deciding, yet caring openly once trust is built.',
    };
  }

  if (headCurved && heartCurved) {
    return {
      title: 'Intuitive Mind · Warm Heart',
      observation: `Both Head (${headLine.metrics.lengthCategory}) and Heart (${heartLine.metrics.lengthCategory}) lines trace noticeable curving paths across the palm.`,
      traditionalInterpretation:
        'Traditional readings associate paired curves with empathy, creative intuition, and making choices that resonate emotionally as much as mentally.',
    };
  }

  if (headStraight && heartStraight) {
    return {
      title: 'Direct Mind · Pragmatic Heart',
      observation: `Both Head (${headLine.metrics.lengthCategory}) and Heart (${heartLine.metrics.lengthCategory}) lines appear comparatively straight.`,
      traditionalInterpretation:
        'Palmistry lore links dual straight lines with clear communication, steadiness under pressure, and preferring honest actions over dramatic gestures.',
    };
  }

  const lenContrast =
    headLine.metrics.lengthCategory === 'long' && heartLine.metrics.lengthCategory === 'short'
      ? 'With a longer Head line than Heart line, traditional readings highlight thoughtful reflection alongside concise, straightforward affection.'
      : headLine.metrics.lengthCategory === 'short' && heartLine.metrics.lengthCategory === 'long'
      ? 'With a longer Heart line than Head line, traditional readings point toward expansive warmth paired with swift, decisive thinking.'
      : 'Both lines show moderate balance between analysis and feeling, adapting style based on context.';

  return {
    title: 'Balanced Head & Heart Dialogue',
    observation: `Head line traced as ${headLine.metrics.lengthCategory}, ${headLine.metrics.curvature.replace(
      '_',
      ' '
    )}; Heart line traced as ${heartLine.metrics.lengthCategory}, ${heartLine.metrics.curvature.replace(
      '_',
      ' '
    )}.`,
    traditionalInterpretation: lenContrast,
  };
}

export const PALMISTRY_DISCLAIMER =
  'Palmistry is a traditional interpretive practice presented strictly for self-reflection and entertainment. Line tracing uses an experimental client-side classical computer-vision algorithm (multi-scale Hessian ridge filter + dynamic programming) and is not a trained segmentation model. This reading makes no scientific, medical, financial, lifespan, marriage, or career predictions.';
