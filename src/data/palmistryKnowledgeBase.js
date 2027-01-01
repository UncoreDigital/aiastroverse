/**
 * Plain-language palmistry knowledge base.
 * Every entry maps strictly to an observed geometric proportion or detected crease
 * metric — written in short, direct, everyday English with zero filler.
 * Strictly for self-reflection; zero medical, financial, lifespan, or event guarantees.
 */

export const LINE_INTERPRETATIONS = Object.freeze({
  heart: {
    name: 'Heart Line',
    theme: 'Closeness, trust & emotional habits',
    length: {
      long: 'You take close bonds seriously and remember small acts of care long after they happen.',
      medium: 'You stay warm with people you trust without losing track of your own limits.',
      short: 'You prefer straightforward affection over big emotional displays.',
    },
    curvature: {
      curved: 'When someone matters to you, it tends to show clearly in your voice and effort.',
      gently_curved: 'You adjust your warmth to the room—open with trusted people, measured with strangers.',
      straight: 'You show care through steady reliability rather than loud speeches.',
    },
    slope: {
      rising: 'You usually reach out first instead of waiting passively for someone else to check in.',
      level: 'You prefer calm, predictable emotional pacing.',
      sloping: 'You keep practical reality in mind even when feelings run strong.',
    },
    depth: {
      clear: 'Your feelings about loyalty and fairness tend to stay consistent over time.',
      moderate: 'You adapt smoothly when a relationship shifts pace.',
      faint: 'This line reads softly—lighting can affect visibility, and feelings may stay fairly private.',
    },
    gaps: 'You may notice your approach to closeness changing sharply after key experiences.',
    forks: 'You often hold warmth and cool logic side by side—caring deeply while still noticing red flags.',
  },
  head: {
    name: 'Head Line',
    theme: 'Decision-making & thinking habits',
    length: {
      long: 'You think decisions through thoroughly before speaking—occasionally circling back once too often.',
      medium: 'You balance quick practicality with enough pause to avoid obvious mistakes.',
      short: 'You decide fast and would rather fix a small error later than stall over endless options.',
    },
    curvature: {
      curved: 'Your mind connects dots sideways—great for creative angles, less patient with rigid checklists.',
      gently_curved: 'You mix clear logic with flexible instincts when rules run thin.',
      straight: 'You trust concrete evidence and clear steps over vague guesswork.',
    },
    slope: {
      rising: 'You stay focused on practical outcomes that actually work in real life.',
      level: 'You break big problems down steadily into manageable pieces.',
      sloping: 'You daydream and test ideas mentally well before saying anything out loud.',
    },
    depth: {
      clear: 'When a topic genuinely holds your interest, it is hard to pull your focus away.',
      moderate: 'You switch gears easily between different kinds of tasks.',
      faint: 'Softer visibility here can reflect photo lighting or wide-ranging, restless curiosity.',
    },
    gaps: 'Your interests tend to pivot cleanly from one chapter to the next.',
    forks: 'You are good at arguing both sides of a choice—sometimes delaying your own pick.',
  },
  life: {
    name: 'Life Line',
    theme: 'Energy, stamina & daily pace',
    length: {
      long: 'This never predicts lifespan. It points toward steady stamina for full, active routines.',
      medium: 'This never predicts lifespan. You do best balancing hard pushes with real downtime.',
      short: 'This never predicts lifespan. Partial visibility is common; your energy often runs in focused bursts.',
    },
    curvature: {
      curved: 'Restlessness creeps in when days start looking identical—variety keeps you energized.',
      gently_curved: 'You enjoy new places as long as you have a comfortable home base to return to.',
      straight: 'Predictable routines and quiet evenings recharge you far faster than nonstop social plans.',
    },
    slope: {
      curving_arc: 'Your pace responds directly to how steady your everyday routine feels.',
    },
    depth: {
      clear: 'Once you find a workable rhythm, you stick with it consistently.',
      moderate: 'Your energy adjusts flexibly depending on what the week demands.',
      faint: 'Lighter visibility is common in soft photos; simple sleep and rest habits pay off quickly.',
    },
    gaps: 'Big shifts in routine often mark fresh starts rather than setbacks.',
    forks: 'Travel, novelty, or a change of scene refreshes your drive faster than pushing through fatigue.',
  },
  fate: {
    name: 'Fate Line',
    theme: 'Direction, work & turning points',
    length: {
      long: 'You like seeing steady effort build up toward something durable over years.',
      medium: 'Your sense of direction sharpens through hands-on experience rather than early plans.',
      short: 'You resist locking into one narrow track forever.',
    },
    curvature: {
      curved: 'Your path rarely looks straight on paper—it adjusts as your priorities mature.',
      gently_curved: 'You keep structure intact while staying open to smart detours.',
      straight: 'Once you pick a lane, you stay stubbornly focused on mastering it.',
    },
    slope: {
      vertical: 'Work and personal direction tend to shape a big part of how you measure progress.',
    },
    depth: {
      clear: 'Clear goals keep you motivated far better than drifting.',
      moderate: 'Your focus shifts smoothly across different seasons of work.',
      faint: 'A light line is very common and simply fits a flexible, self-directed path.',
    },
    gaps: 'Career or priority shifts tend to come in distinct chapters rather than one straight climb.',
    forks: 'You handle juggling two interests or roles better than doing one identical task all week.',
  },
  sun: {
    name: 'Sun Line',
    theme: 'Craft, expression & pride in work',
    length: {
      long: 'Doing work you genuinely respect matters to you more than just collecting a paycheck.',
      medium: 'Creative or personal projects lift your mood quickly when routine gets dull.',
      short: 'A distinct creative streak shows up best in small, focused bursts.',
    },
    curvature: {
      curved: 'You trust personal taste over rigid formulas.',
      gently_curved: 'You blend originality with polished execution.',
      straight: 'Clean, disciplined craft gives you real satisfaction.',
    },
    slope: {
      vertical: 'Visible pride in what you build keeps motivation strong.',
    },
    depth: {
      clear: 'You feel energized when people notice real quality in your work.',
      moderate: 'Quiet satisfaction matters more to you than loud applause.',
      faint: 'A faint mark is completely normal—your best work often speaks softly.',
    },
    gaps: 'Inspiration tends to arrive in waves rather than on a fixed schedule.',
    forks: 'Multiple creative outlets keep you from burning out on just one.',
  },
  mercury: {
    name: 'Mercury Line',
    theme: 'Communication & practical agility',
    length: {
      long: 'You explain messy ideas clearly and pick up practical skills quickly.',
      medium: 'You adapt your tone smoothly depending on who you are speaking with.',
      short: 'You prefer brief, purposeful talks over rambling conversations.',
    },
    curvature: {
      curved: 'Stories and examples come more naturally to you than dry scripts.',
      gently_curved: 'You balance warmth with crisp phrasing.',
      straight: 'You get straight to the point without unnecessary padding.',
    },
    slope: {
      vertical: 'Spotting practical trade-offs quickly helps in negotiations and planning.',
    },
    depth: {
      clear: 'Clear communication tends to be one of your steadier everyday tools.',
      moderate: 'You choose your words carefully rather than talking just to fill silence.',
      faint: 'Many palms show a faint or absent Mercury line—it simply means less emphasis here.',
    },
    gaps: 'Communication habits shift noticeably across busy vs. quiet weeks.',
    forks: 'You bounce comfortably between varied topics and side conversations.',
  },
});

export const HAND_SHAPE_INTERPRETATIONS = Object.freeze({
  earth: {
    name: 'Earth Hand',
    traits: 'Squarer palm, shorter fingers',
    traditionalMeaning:
      'You trust practical proof over hype, and prefer building things you can actually see work.',
  },
  air: {
    name: 'Air Hand',
    traits: 'Squarer palm, longer fingers',
    traditionalMeaning:
      'You stay mentally restless—curious about how things work, quick to spot flaws in sloppy logic.',
  },
  fire: {
    name: 'Fire Hand',
    traits: 'Longer palm, shorter fingers',
    traditionalMeaning:
      'You move on instinct and lose patience fast when plans get stuck in endless discussion.',
  },
  water: {
    name: 'Water Hand',
    traits: 'Longer palm, longer fingers',
    traditionalMeaning:
      'You pick up subtle moods effortlessly and need quiet space to keep other people’s stress off you.',
  },
});

export const PALM_ASPECT_NOTES = Object.freeze({
  square: 'You prefer concrete, hands-on footing over abstract promises.',
  balanced: 'You shift smoothly between practical action and quiet thinking.',
  elongated: 'You respond strongly to tone, mood, and creative breathing room.',
});

export const FINGER_LENGTH_NOTES = Object.freeze({
  short: 'You trust fast big-picture instinct over obsessing over tiny steps.',
  balanced: 'You alternate comfortably between moving briskly and double-checking.',
  long: 'You notice small details fast—great for quality, easy to over-analyse.',
});

export const FINGER_BALANCE_NOTES = Object.freeze({
  index_dominant: 'You naturally step up to steer a plan rather than waiting to be told what to do.',
  ring_dominant: 'You lean toward originality, flair, and calculated leaps over safe routine.',
  balanced: 'You split smoothly between taking charge and letting someone else lead.',
});

export const PINKY_REACH_NOTES = Object.freeze({
  above_ring_crease: 'You think quickly in conversation and put awkward points into clear words.',
  near_ring_crease: 'You listen properly before speaking and keep dialogue straightforward.',
  below_ring_crease: 'You prefer knowing someone well before sharing your real opinion.',
});

export const THUMB_SET_NOTES = Object.freeze({
  wide: 'You guard your freedom closely and dislike being micromanaged.',
  moderate: 'You balance self-reliance with listening to trusted advice.',
  close: 'You trust slowly and prefer testing the ground before opening up.',
});

export const THUMB_REACH_NOTES = Object.freeze({
  high_reach: 'Once committed, you push through stubbornly rather than quitting halfway.',
  mid_reach: 'You stay flexible—firm on priorities, open to smarter routes.',
  low_reach: 'You persuade through timing and rapport rather than sheer force.',
});

export const FINGER_SPREAD_NOTES = Object.freeze({
  wide: 'You like space to think for yourself and chafe under rigid oversight.',
  moderate: 'You work cleanly alone or alongside a team.',
  close: 'You keep thoughts close until you are sure they hold up.',
});

export const WIDEST_GAP_NOTES = Object.freeze({
  index_middle: 'You form opinions independently instead of echoing the loudest voice.',
  middle_ring: 'You enjoy bending stale conventions when a smarter path makes sense.',
  ring_pinky: 'You dislike being censored in conversation and prize honest phrasing.',
  even: 'Your pace across work, ideas, and speech stays unusually consistent.',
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
 * Compositional Head × Heart pairings yielding sharp, distinctive summaries.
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
      title: 'Imaginative Head · Steady Heart',
      observation: `Head line: ${headLine.metrics.lengthCategory}, ${headLine.metrics.curvature.replace('_', ' ')} (${headLine.metrics.slope}). Heart line: ${heartLine.metrics.curvature.replace('_', ' ')} (${heartLine.metrics.slope}).`,
      traditionalInterpretation:
        'Your ideas wander wide, yet you stay calm and dependable in close bonds—dreaming freely while showing up reliably.',
    };
  }

  if (headStraight && heartCurved) {
    return {
      title: 'Practical Head · Warm Heart',
      observation: `Head line: ${headLine.metrics.curvature.replace('_', ' ')} (${headLine.metrics.lengthCategory}). Heart line: ${heartLine.metrics.curvature.replace('_', ' ')}, ${heartLine.metrics.slope}.`,
      traditionalInterpretation:
        'You weigh choices logically before jumping in, yet care openly and warmly once you decide someone belongs in your circle.',
    };
  }

  if (headCurved && heartCurved) {
    return {
      title: 'Intuitive Head · Expressive Heart',
      observation: `Both Head (${headLine.metrics.lengthCategory}) and Heart (${headLine.metrics.lengthCategory}) lines curve clearly.`,
      traditionalInterpretation:
        'Instinct guides both your choices and your relationships—logic matters, yet something has to feel right before you commit.',
    };
  }

  if (headStraight && heartStraight) {
    return {
      title: 'Direct Head · Pragmatic Heart',
      observation: `Both Head (${headLine.metrics.lengthCategory}) and Heart (${headLine.metrics.lengthCategory}) lines run comparatively straight.`,
      traditionalInterpretation:
        'You stay remarkably level-headed under pressure and trust plain actions over dramatic promises.',
    };
  }

  const lenContrast =
    headLine.metrics.lengthCategory === 'long' && heartLine.metrics.lengthCategory === 'short'
      ? 'You analyse choices thoroughly, while keeping affection simple and direct.'
      : headLine.metrics.lengthCategory === 'short' && heartLine.metrics.lengthCategory === 'long'
      ? 'You invest deeply in people while making everyday decisions briskly.'
      : 'You shift smoothly between logic and feeling depending on what the moment calls for.';

  return {
    title: 'Balanced Head & Heart',
    observation: `Head line: ${headLine.metrics.lengthCategory}, ${headLine.metrics.curvature.replace('_', ' ')}. Heart line: ${heartLine.metrics.lengthCategory}, ${heartLine.metrics.curvature.replace('_', ' ')}.`,
    traditionalInterpretation: lenContrast,
  };
}

export const PALMISTRY_DISCLAIMER =
  'Traditional palmistry for personal reflection and entertainment. Makes no scientific, medical, financial, lifespan, or guaranteed future claims.';
