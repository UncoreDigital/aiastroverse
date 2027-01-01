/**
 * Plain-language Western synastry interpretations.
 * Keeps `astronomyFact` strictly factual (for technical chart details) while
 * making `interpretation` and `reflection` sharp, everyday, and jargon-free.
 */

export const BODY_DISPLAY_META = Object.freeze({
  sun: { name: 'Sun', symbol: '☉', theme: 'how you each show up and want to lead' },
  moon: { name: 'Moon', symbol: '☽', theme: 'emotional habits and daily comfort' },
  mercury: { name: 'Mercury', symbol: '☿', theme: 'how you talk things through' },
  venus: { name: 'Venus', symbol: '♀', theme: 'affection, taste, and fairness' },
  mars: { name: 'Mars', symbol: '♂', theme: 'pace, frustration, and initiative' },
  jupiter: { name: 'Jupiter', symbol: '♃', theme: 'optimism and bigger plans' },
  saturn: { name: 'Saturn', symbol: '♄', theme: 'limits, duty, and patience' },
  uranus: { name: 'Uranus', symbol: '♅', theme: 'independence and sudden shifts' },
  neptune: { name: 'Neptune', symbol: '♆', theme: 'empathy and expectations' },
  pluto: { name: 'Pluto', symbol: '♇', theme: 'trust and deeper power dynamics' },
  ascendant: { name: 'Ascendant', symbol: 'AC', theme: 'first impressions and everyday manner' },
});

const PAIR_GUIDES = Object.freeze({
  'sun|sun': {
    category: 'identity',
    blended: 'You recognize each other’s instincts fast—easy camaraderie, as long as neither tries to outshine the other.',
    harmonious: 'Your core priorities line up naturally, making everyday decisions feel less like a negotiation.',
    dynamic: 'You handle leadership differently; respect the contrast instead of treating it as a contest.',
    reflection: 'Where do you naturally back each other up, and where do you each need your own lane?',
  },
  'ascendant|sun': {
    category: 'identity',
    blended: 'One person’s everyday energy clicks quickly with how the other naturally approaches new rooms.',
    harmonious: 'First impressions feel warm and uncomplicated, helping trust build early.',
    dynamic: 'Your outward manners may read differently at first—ask before assuming what the other meant.',
    reflection: 'How did your first impression compare with who you actually turned out to be together?',
  },
  'ascendant|ascendant': {
    category: 'identity',
    blended: 'Similar pacing and outward style make shared social settings feel natural.',
    harmonious: 'Day-to-day rhythm comes easily without either person constantly adjusting.',
    dynamic: 'Different social tempos can catch you off guard—agree on arrival and exit plans early.',
    reflection: 'Do you handle unfamiliar rooms at the same speed, or does one jump in while the other observes?',
  },
  'moon|moon': {
    category: 'emotional',
    blended: 'You read each other’s moods instantly—comforting on calm days, heavy when both pull back at the same time.',
    harmonious: 'What settles one person usually settles the other too, making downtime genuinely restful.',
    dynamic: 'What calms one can feel jarring to the other; say what you need out loud instead of hinting.',
    reflection: 'When stress hits, does one want quiet space while the other wants reassurance?',
  },
  'moon|sun': {
    category: 'emotional',
    blended: 'One person’s direct focus strongly affects the other’s mood—closeness feels obvious, and small slights land loudly.',
    harmonious: 'Day-to-day habits and emotional needs back each other up without forced effort.',
    dynamic: 'Action and feeling run on different clocks here; slow down when one wants solutions and the other wants empathy.',
    reflection: 'How do you handle moments where one wants to fix it and the other just wants to vent?',
  },
  'ascendant|moon': {
    category: 'emotional',
    blended: 'Feelings sit close to the surface between you—warmth reads clearly, and sharp tones sting fast.',
    harmonious: 'It usually feels easy to relax around each other without putting on a front.',
    dynamic: 'A blunt outward tone may land harder than intended—check intent before retreating.',
    reflection: 'What small cue helps each of you know things are actually okay?',
  },
  'mercury|mercury': {
    category: 'communication',
    blended: 'You finish each other’s thoughts easily—great flow, though you can reinforce the same blind spots too.',
    harmonious: 'Brainstorming and practical problem-solving usually stay light and fast.',
    dynamic: 'One speeds ahead while the other checks details; slow down so important points do not get skipped.',
    reflection: 'Do you both prefer talking through an issue immediately, or sleeping on it first?',
  },
  'mercury|sun': {
    category: 'communication',
    blended: 'Good conversation fuels mutual respect—sharing ideas keeps things feeling alive.',
    harmonious: 'Explaining yourself rarely feels like an uphill battle here.',
    dynamic: 'Debates can start sounding personal faster than meant; separate the idea from the ego.',
    reflection: 'Which topics spark your best talks without turning into a score-keeping debate?',
  },
  'mercury|moon': {
    category: 'communication',
    blended: 'Talking about personal memories and honest feelings comes up naturally.',
    harmonious: 'Putting emotions into clear words feels easier between you than with most people.',
    dynamic: 'One leans factual while the other leads with tone—listen twice before replying on sensitive topics.',
    reflection: 'During tense talks, what helps you hear each other without getting defensive?',
  },
  'ascendant|mercury': {
    category: 'communication',
    blended: 'Banter, curiosity, and quick questions drive how you connect right from the start.',
    harmonious: 'Everyday check-ins stay warm and easy instead of feeling like chores.',
    dynamic: 'Fast phrasing can sound sharper than intended without a bit of context.',
    reflection: 'What keeps your daily check-ins light instead of rushed?',
  },
  'venus|venus': {
    category: 'romance',
    blended: 'You tend to enjoy the same comforts and ways of showing care—easy warmth, occasional over-indulgence.',
    harmonious: 'Affection lands naturally without constantly translating what the other meant.',
    dynamic: 'Different habits around spending, aesthetics, or downtime need plain negotiation.',
    reflection: 'What simple, everyday gesture makes each of you feel genuinely valued?',
  },
  'sun|venus': {
    category: 'romance',
    blended: 'Warm appreciation comes easily—each brings out a softer, more encouraging side of the other.',
    harmonious: 'Shared downtime and mutual respect flow naturally.',
    dynamic: 'Unspoken expectations around attention can quietly build tension if left unnamed.',
    reflection: 'How do you make sure both preferences get equal air time?',
  },
  'moon|venus': {
    category: 'romance',
    blended: 'Gentle care and everyday kindness anchor this bond closely.',
    harmonious: 'Small gestures go a long way; warmth tends to feel sincere and restful.',
    dynamic: 'One may give slightly too much just to keep things smooth, then feel quietly drained.',
    reflection: 'How do you look after your own batteries while showing up warmly?',
  },
  'mercury|venus': {
    category: 'romance',
    blended: 'Thoughtful phrasing, shared taste, and kind humour smooth over rough patches.',
    harmonious: 'It feels easy to say nice things and mean them.',
    dynamic: 'Politeness can hide real irritation—gentle honesty clears the air faster.',
    reflection: 'Where could polite smoothing give way to a kinder, plainer truth?',
  },
  'ascendant|venus': {
    category: 'romance',
    blended: 'Warmth and easy charm stand out right away when you spend time together.',
    harmonious: 'Shared outings and introductions usually feel comfortable and relaxed.',
    dynamic: 'Different social tastes benefit from trading off choices lightly.',
    reflection: 'How do you keep your shared spaces feeling inviting to both of you?',
  },
  'mars|venus': {
    category: 'attraction',
    blended: 'Noticeable spark and contrast—affection and impatience sit right next to each other here.',
    harmonious: 'Warmth and momentum work in step, balancing playfulness with genuine follow-through.',
    dynamic: 'Strong pull can flip into sharp friction when timing or temper clashes.',
    reflection: 'How do you channel big energy into shared plans instead of quick arguments?',
  },
  'mars|mars': {
    category: 'attraction',
    blended: 'High shared drive gets things done fast, though frustration flares simultaneously too.',
    harmonious: 'Teaming up on active projects or goals feels genuinely energizing.',
    dynamic: 'Two competing paces need clear cooling-off habits before debates turn loud.',
    reflection: 'What helps you reset quickly instead of escalating a stalemate?',
  },
  'mars|sun': {
    category: 'attraction',
    blended: 'Drive and confidence fire each other up—great motivation, noisy when wills collide.',
    harmonious: 'You naturally nudge each other toward taking bold, useful action.',
    dynamic: 'Patience runs thin if neither person steps back to let the other lead.',
    reflection: 'Where can you split ownership so neither feels micromanaged?',
  },
  'mars|moon': {
    category: 'attraction',
    blended: 'Strong reactions hit fast here—passion runs warm, yet hurt feelings flare just as quickly.',
    harmonious: 'You back up care with practical action instead of empty reassurance.',
    dynamic: 'Directness can sting deeper than intended; take a breath before replying when ruffled.',
    reflection: 'What helps you pause between feeling triggered and firing off a sharp reply?',
  },
  'mars|mercury': {
    category: 'attraction',
    blended: 'Quick wit and lively debates keep things sharp—just watch tone during tired evenings.',
    harmonious: 'You turn rough ideas into concrete next steps faster than most pairs.',
    dynamic: 'Sharp wording can escalate tiny disagreements unnecessarily.',
    reflection: 'What phrase signals "let us slow this down" before voices rise?',
  },
  'ascendant|mars': {
    category: 'attraction',
    blended: 'Immediate physical energy and directness colour how you read each other.',
    harmonious: 'Motivating company for tackling active plans and fresh goals.',
    dynamic: 'Bluntness can come off pushy unless paced with quick check-ins.',
    reflection: 'How do you balance bold initiative with checking the other person’s tempo?',
  },
  'saturn|sun': {
    category: 'longTerm',
    blended: 'Accountability and respect anchor this dynamic—steadying when kind, heavy if overly critical.',
    harmonious: 'Steady encouragement turns big plans into real long-term progress.',
    dynamic: 'Watch for unspoken criticism or feeling constantly evaluated by the other.',
    reflection: 'How do you offer honest feedback without dimming each other’s confidence?',
  },
  'moon|saturn': {
    category: 'longTerm',
    blended: 'Reliability runs strong, though warmth sometimes needs to be shown explicitly rather than assumed.',
    harmonious: 'Quiet consistency helps deep emotional trust settle in over time.',
    dynamic: 'Emotional reserve can feel like distance unless reassurance is spoken plainly.',
    reflection: 'How do you balance practical responsibility with simple tenderness?',
  },
  'mercury|saturn': {
    category: 'longTerm',
    blended: 'Serious, methodical talks help turn vague wishes into real plans.',
    harmonious: 'Listening carefully and following through builds real dependability.',
    dynamic: 'Heavy scepticism can kill good ideas too early—save critique for step two.',
    reflection: 'When does an idea need honest testing, and when does it just need room?',
  },
  'saturn|venus': {
    category: 'longTerm',
    blended: 'Affection links tightly with dependability and showing up when it counts.',
    harmonious: 'Loyal, practical care holds steady well past the early spark.',
    dynamic: 'Busy duties can crowd out simple playfulness if you do not protect time for it.',
    reflection: 'How do you keep room for light fun alongside real commitments?',
  },
  'mars|saturn': {
    category: 'longTerm',
    blended: 'Urgency meets patience—frustrating if rushed, unstoppable once paced together.',
    harmonious: 'Steady focus turns bursts of drive into lasting results.',
    dynamic: 'One pushes forward while the other taps the brakes, sparking quick resentment if unspoken.',
    reflection: 'Where is caution actually protecting you both, and where is it stalling momentum?',
  },
  'saturn|saturn': {
    category: 'longTerm',
    blended: 'Similar ideas about responsibility and realistic limits come easily.',
    harmonious: 'Practical planning usually lands on the same page quickly.',
    dynamic: 'Different views on rules or pacing call for flexible long-term habits.',
    reflection: 'Which shared principles matter most in how you build life right now?',
  },
  'ascendant|saturn': {
    category: 'longTerm',
    blended: 'A measured, respectful tone shapes your shared boundaries from the start.',
    harmonious: 'Dependable routines help both of you relax around each other.',
    dynamic: 'Early formality softens once consistency proves itself.',
    reflection: 'How do clear limits help you both feel safer?',
  },
  'jupiter|sun': {
    category: 'growth',
    blended: 'Mutual encouragement widens confidence and keeps curiosity lively.',
    harmonious: 'You push each other to try bigger experiences without feeling pressured.',
    dynamic: 'Big enthusiasm needs a quick reality check before over-committing.',
    reflection: 'What shared plan or skill stretches you both in a good way?',
  },
  'jupiter|moon': {
    category: 'growth',
    blended: 'Generous humour and optimism usually soften tough days quickly.',
    harmonious: 'Hospitality and forgiving perspective make home feel open.',
    dynamic: 'Cheery optimism can occasionally skip past quieter details that need fixing.',
    reflection: 'How do you celebrate big moments while still handling everyday basics?',
  },
  'jupiter|mercury': {
    category: 'growth',
    blended: 'Conversations swing wide—big ideas, good laughs, and fresh perspective.',
    harmonious: 'Learning or planning together rarely feels heavy.',
    dynamic: 'Agree on who handles fine details so big talk still turns into action.',
    reflection: 'What idea changed how you both look at something recently?',
  },
  'jupiter|venus': {
    category: 'growth',
    blended: 'Warm generosity and shared enjoyment come naturally.',
    harmonious: 'Shared downtime feels easy and welcoming.',
    dynamic: 'Comfort and excess benefit from clear, simple limits.',
    reflection: 'What kinds of generosity feel genuinely sustainable for both of you?',
  },
  'jupiter|mars': {
    category: 'growth',
    blended: 'High enthusiasm meets fast action—great for ambitious projects.',
    harmonious: 'Encouragement turns vague goals into real motion quickly.',
    dynamic: 'Over-confidence can skip realistic pacing; check timelines twice.',
    reflection: 'How do you check speed together when excitement runs high?',
  },
  'jupiter|saturn': {
    category: 'growth',
    blended: 'Optimism sits beside realism—solid balance once both roles are respected.',
    harmonious: 'Vision and patience cooperate well to build durable results.',
    dynamic: 'One reaches out while the other holds steady—name both instincts clearly.',
    reflection: 'How do your hopes and your caution make each other smarter?',
  },
  'jupiter|jupiter': {
    category: 'growth',
    blended: 'Shared outlook on growth and fairness feels familiar.',
    harmonious: 'Big-picture planning usually clicks easily.',
    dynamic: 'Different beliefs invite curious dialogue, not convincing.',
    reflection: 'What values make progress feel genuinely worthwhile to each of you?',
  },
  'ascendant|jupiter': {
    category: 'growth',
    blended: 'An open, upbeat tone stands out whenever you spend time together.',
    harmonious: 'Warm energy eases social settings and lifts confidence.',
    dynamic: 'Keep early expectations grounded so optimism stays honest.',
    reflection: 'How do you encourage each other without raising unrealistic pressure?',
  },
});

function inferCategory(bodyAId, bodyBId) {
  const pair = [bodyAId, bodyBId].sort();
  if (pair.includes('moon')) return 'emotional';
  if (pair.includes('mercury')) return 'communication';
  if (pair.includes('venus')) return 'romance';
  if (pair.includes('mars')) return 'attraction';
  if (pair.includes('saturn')) return 'longTerm';
  if (pair.includes('jupiter')) return 'growth';
  return 'identity';
}

function buildOuterPlanetInterpretation(bodyAId, bodyBId, tone) {
  const aMeta = BODY_DISPLAY_META[bodyAId] || { name: bodyAId, theme: 'how you express yourself' };
  const bMeta = BODY_DISPLAY_META[bodyBId] || { name: bodyBId, theme: 'how you express yourself' };
  const outerId = ['uranus', 'neptune', 'pluto'].includes(bodyAId) ? bodyAId : bodyBId;
  const personalMeta = outerId === bodyAId ? bMeta : aMeta;

  const outerNotes = {
    uranus: {
      blended: `Freedom and unpredictability keep ${personalMeta.theme} lively and occasionally surprising.`,
      harmonious: `Curiosity refreshes ${personalMeta.theme} without forcing unnecessary upheaval.`,
      dynamic: `Sudden changes or different needs for space test routines tied to ${personalMeta.theme}.`,
      reflection: 'Where does healthy independence actually keep you closer?',
    },
    neptune: {
      blended: `Strong empathy wraps around ${personalMeta.theme}—warm when grounded, blurry if expectations stay unspoken.`,
      harmonious: `Gentle understanding enriches ${personalMeta.theme} naturally.`,
      dynamic: `Wishful assumptions can colour ${personalMeta.theme}; clear check-ins prevent disappointment.`,
      reflection: 'How do you keep empathy intact while staying clear on plain facts?',
    },
    pluto: {
      blended: `Intensity and honesty sharpen ${personalMeta.theme}, leaving little room for polite masks.`,
      harmonious: `Quiet resilience deepens ${personalMeta.theme} over time.`,
      dynamic: `Control habits around ${personalMeta.theme} soften fastest through plain transparency.`,
      reflection: 'Where does trust grow when neither person pushes to control the outcome?',
    },
  };

  if (
    ['uranus', 'neptune', 'pluto'].includes(bodyAId) &&
    ['uranus', 'neptune', 'pluto'].includes(bodyBId)
  ) {
    return {
      text: 'This reflects shared background outlook rather than the main personal dynamic between you.',
      reflection: 'Notice whether broader habits around change shape how you both respond to big shifts.',
    };
  }

  const chosen = outerNotes[outerId];
  if (chosen) {
    return { text: chosen[tone], reflection: chosen.reflection };
  }

  return {
    text: `Your patterns around ${aMeta.theme} and ${bMeta.theme} interact closely here.`,
    reflection: 'Watch how this shows up in practical everyday choices.',
  };
}

export function getSynastryAspectInterpretation({
  bodyAId,
  bodyBId,
  aspectDef,
  exactSeparation,
  orb,
  signAName,
  signBName,
  personALabel,
  personBLabel,
}) {
  const pairKey = [bodyAId, bodyBId].sort().join('|');
  const guide = PAIR_GUIDES[pairKey];
  const aMeta = BODY_DISPLAY_META[bodyAId] || { name: bodyAId, theme: 'expression' };
  const bMeta = BODY_DISPLAY_META[bodyBId] || { name: bodyBId, theme: 'expression' };

  const astronomyFact = `${personALabel}’s ${aMeta.name} (${signAName}) and ${personBLabel}’s ${bMeta.name} (${signBName}) are separated by ${exactSeparation.toFixed(1)}° in tropical ecliptic longitude — within ${orb.toFixed(1)}° of an exact ${aspectDef.angle}° ${aspectDef.name.toLowerCase()}.`;

  if (guide) {
    return {
      category: guide.category,
      interpretation: guide[aspectDef.tone],
      reflection: guide.reflection,
      astronomyFact,
    };
  }

  const outer = buildOuterPlanetInterpretation(bodyAId, bodyBId, aspectDef.tone);
  return {
    category: inferCategory(bodyAId, bodyBId),
    interpretation: outer.text,
    reflection: outer.reflection,
    astronomyFact,
  };
}
