/**
 * Structured traditional palmistry knowledge base.
 * Framed strictly for reflection and entertainment — contains zero medical,
 * financial, lifespan, or guaranteed predictive claims.
 */

export const LINE_INTERPRETATIONS = Object.freeze({
  heart: {
    name: 'Heart Line',
    theme: 'Emotional expression, warmth & relational style',
    length: {
      long: 'In traditional palmistry, a longer heart line is associated with generous emotional openness and attentiveness toward close bonds.',
      medium: 'A medium-length heart line traditionally reflects a thoughtful balance between feeling deeply and keeping calm personal boundaries.',
      short: 'A shorter heart line is symbolically linked with direct, uncluttered affection and valuing quiet independence.',
    },
    curvature: {
      curved: 'A noticeable upward curve is often read as expressive warmth and ease sharing feelings openly.',
      gently_curved: 'A gentle arc suggests adaptable warmth—open to connection while staying composed.',
      straight: 'A straighter line is traditionally associated with steady, pragmatic loyalty and measured emotional decisions.',
    },
    depth: {
      clear: 'A clearly defined crease is traditionally viewed as consistent emotional focus.',
      moderate: 'Moderate definition suggests balanced sensitivity shaped by context.',
      faint: 'A lighter visible line traditionally invites reflection on keeping emotional energy flexible.',
    },
    breaks:
      'Apparent breaks or gaps in the ridge trace can reflect lighting shifts or, symbolically in palmistry, evolving chapters in how you express care.',
    branches:
      'Subtle forks or secondary creases may suggest blending heart-led warmth with practical perspective.',
  },
  head: {
    name: 'Head Line',
    theme: 'Thinking style, curiosity & focus',
    length: {
      long: 'A longer head line is traditionally linked with thorough reflection and curiosity across wide topics.',
      medium: 'A medium head line suggests balancing quick practicality with thoughtful analysis.',
      short: 'A shorter head line is symbolically associated with decisive, streamlined problem-solving.',
    },
    curvature: {
      curved: 'A gently sweeping curve is traditionally read as imaginative, intuitive thinking.',
      gently_curved: 'A balanced slight curve blends practical logic with creative perspective.',
      straight: 'A straighter head line is associated in lore with structured, analytical reasoning.',
    },
    depth: {
      clear: 'Clear ridge visibility is classically linked with steady concentration.',
      moderate: 'Moderate definition reflects adaptable focus depending on interest.',
      faint: 'A softer visible trace can reflect broad, shifting curiosity—or faint photographic lighting.',
    },
    breaks:
      'Apparent interruptions may stem from skin lighting or, symbolically, fresh shifts in interests and mindset.',
    branches:
      'Potential branching traces are classically read as holding two complementary viewpoints at once.',
  },
  life: {
    name: 'Life Line',
    theme: 'Vitality themes, daily energy & grounding',
    length: {
      long: 'Contrary to myth, line length is never tied to lifespan. In reflective palmistry, a sweeping visible arc symbolizes enthusiastic engagement with life and steady routines.',
      medium: 'A moderately traced arc symbolically highlights mindful pacing between effort and restoration.',
      short: 'Line length never predicts lifespan. A shorter visible segment simply reflects partial photographic visibility or, symbolically, valuing focused bursts of energy.',
    },
    curvature: {
      curved: 'A wide, rounded arc around the thumb area is traditionally associated with curiosity and openness to new experiences.',
      gently_curved: 'A gentle arc suggests steady adaptability between familiar comfort and exploration.',
      straight: 'A closer, straighter arc traditionally reflects appreciation for restorative home routines and calm focus.',
    },
    depth: {
      clear: 'Clear definition is traditionally linked with grounded daily vitality.',
      moderate: 'Moderate clarity suggests responsive pacing attuned to your season of life.',
      faint: 'A faint trace often reflects diffuse lighting—symbolically inviting gentle rest and replenishment.',
    },
    breaks:
      'Apparent breaks in the trace never carry medical meaning; in storytelling palmistry they symbolize changing routines or fresh chapters.',
    branches:
      'Secondary diagonal creases are traditionally read as curiosity about new environments and routines.',
  },
  fate: {
    name: 'Fate Line',
    theme: 'Direction, craft & sense of purpose',
    length: {
      long: 'A longer central vertical line is traditionally associated with a steady sense of direction and dedication to craft.',
      medium: 'A mid-palm vertical line suggests evolving priorities that clarify through hands-on experience.',
      short: 'A shorter visible trace reflects flexible exploration across different roles and creative pursuits.',
    },
    curvature: {
      curved: 'Subtle movement in the vertical line traditionally mirrors an organic, evolving path.',
      gently_curved: 'A gentle drift reflects balancing structured plans with openness to change.',
      straight: 'A straighter central line is symbolically linked with focused commitment.',
    },
    depth: {
      clear: 'Strong clarity is traditionally read as clear motivation around work or calling.',
      moderate: 'Moderate visibility reflects adaptability across interests.',
      faint: 'A softer trace is common on many palms and traditionally invites exploring curiosity freely.',
    },
    breaks:
      'Interruptions in this line are classically linked with changing goals, learning pivots, or renewed purpose.',
    branches:
      'Branching marks can reflect wearing multiple creative or practical hats.',
  },
  sun: {
    name: 'Sun Line',
    theme: 'Creative expression, joy & recognition themes',
    length: {
      long: 'A clearly traced Sun line is traditionally associated with pride in creative craft and joyful self-expression.',
      medium: 'A moderate Sun line highlights moments of bright creative flow.',
      short: 'Even a brief crease under the ring finger is celebrated in palmistry lore as a spark of artistic curiosity.',
    },
    curvature: {
      curved: 'Gentle curve symbolically reflects expressive, intuitive artistry.',
      gently_curved: 'A poised arc suggests blending originality with thoughtful polish.',
      straight: 'A straighter vertical trace is traditionally tied to focused craftsmanship.',
    },
    depth: {
      clear: 'Clear definition is associated with visible enthusiasm for sharing what you create.',
      moderate: 'Moderate visibility suggests quiet, steady pride in creative projects.',
      faint: 'A faint Sun line is very common and simply means creative strengths may express subtly.',
    },
    breaks:
      'Apparent pauses may reflect camera angle or, symbolically, seasonal bursts of inspiration.',
    branches:
      'Forked accents symbolize drawing joy from varied creative outlets.',
  },
});

export const HAND_SHAPE_INTERPRETATIONS = Object.freeze({
  earth: {
    name: 'Earth Hand',
    traits: 'Shorter fingers paired with a squarer palm',
    traditionalMeaning:
      'Traditionally associated with grounded practicality, patience, reliability, and comfort with tangible craft.',
  },
  air: {
    name: 'Air Hand',
    traits: 'Longer fingers paired with a squarer palm',
    traditionalMeaning:
      'Traditionally linked with lively curiosity, clear communication, analysis, and love for ideas.',
  },
  fire: {
    name: 'Fire Hand',
    traits: 'Shorter fingers paired with a longer palm',
    traditionalMeaning:
      'Traditionally associated with enthusiasm, spontaneity, warm leadership, and kinetic energy.',
  },
  water: {
    name: 'Water Hand',
    traits: 'Longer fingers paired with a longer palm',
    traditionalMeaning:
      'Traditionally linked with empathy, imagination, aesthetic sensitivity, and reflective depth.',
  },
});

export const FINGER_BALANCE_NOTES = Object.freeze({
  index_dominant:
    'Index finger appears slightly longer than ring finger in landmark ratios—traditionally linked with initiative, teaching, and quiet self-direction.',
  ring_dominant:
    'Ring finger appears slightly longer than index finger in landmark ratios—traditionally linked with creative expression, curiosity, and daring flair.',
  balanced:
    'Index and ring fingers appear closely balanced in length—traditionally associated with even-handed poise between ambition and expression.',
});

export const MOUNT_GUIDE = Object.freeze({
  jupiter: 'Mount of Jupiter (below index finger): traditionally linked with aspiration and curiosity.',
  saturn: 'Mount of Saturn (below middle finger): traditionally linked with patience and reflection.',
  apollo: 'Mount of Apollo (below ring finger): traditionally linked with artistry and joy.',
  mercury: 'Mount of Mercury (below pinky finger): traditionally linked with dialogue and wit.',
  venus: 'Mount of Venus (base of thumb): traditionally linked with warmth and vitality.',
  moon: 'Mount of Moon (outer lower palm): traditionally linked with imagination and dreams.',
});

export const PALMISTRY_DISCLAIMER =
  'Palmistry is a traditional interpretive practice presented strictly for reflection and entertainment. Hand-line detection uses an experimental classical computer-vision pipeline rather than a clinically validated model. This reading makes no medical, financial, lifespan, or guaranteed future predictions.';
