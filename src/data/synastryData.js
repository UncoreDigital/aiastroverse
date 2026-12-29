/**
 * Structured local knowledge base for traditional Western synastry interpretations.
 *
 * Editorial guardrails:
 * - Separate astronomical geometry (`astronomyFact`) from symbolic commentary (`interpretation`).
 * - Use balanced, reflective, non-deterministic language.
 * - Never predict marriage, divorce, infidelity, soulmates, fertility, lifespan, or guaranteed outcomes.
 */

export const BODY_DISPLAY_META = Object.freeze({
  sun: { name: 'Sun', symbol: '☉', theme: 'core identity and vitality' },
  moon: { name: 'Moon', symbol: '☽', theme: 'emotional needs and inner rhythm' },
  mercury: { name: 'Mercury', symbol: '☿', theme: 'thought patterns and communication' },
  venus: { name: 'Venus', symbol: '♀', theme: 'affection, values, and harmony' },
  mars: { name: 'Mars', symbol: '♂', theme: 'drive, desire, and assertiveness' },
  jupiter: { name: 'Jupiter', symbol: '♃', theme: 'optimism, perspective, and growth' },
  saturn: { name: 'Saturn', symbol: '♄', theme: 'boundaries, structure, and commitment' },
  uranus: { name: 'Uranus', symbol: '♅', theme: 'independence, curiosity, and change' },
  neptune: { name: 'Neptune', symbol: '♆', theme: 'imagination, empathy, and ideals' },
  pluto: { name: 'Pluto', symbol: '♇', theme: 'depth, intensity, and transformation' },
  ascendant: { name: 'Ascendant', symbol: 'AC', theme: 'outward presence and first impressions' },
});

/**
 * Unordered pair keys (sorted alphabetically) for bespoke traditional
 * interpretations covering the 7 requested domains plus cross-chart dynamics.
 */
const PAIR_GUIDES = Object.freeze({
  // --- Identity (Sun & Ascendant) ---
  'sun|sun': {
    category: 'identity',
    blended: 'Shared core rhythms can feel immediately familiar, encouraging mutual validation while inviting conscious space for two distinct paths.',
    harmonious: 'Core priorities and self-expression tend to support one another, making it easier to appreciate each other’s natural style.',
    dynamic: 'Different approaches to identity and leadership can spark growth when both people treat contrast as complementary rather than competitive.',
    reflection: 'Where do you naturally energise each other, and where does each person benefit from independent breathing room?',
  },
  'ascendant|sun': {
    category: 'identity',
    blended: 'One person’s core expression tends to resonate noticeably with how the other naturally meets the world.',
    harmonious: 'First impressions and everyday presence often feel welcoming, supporting easy rapport in social and shared settings.',
    dynamic: 'Visible style and core motivation may pull in different directions at first, inviting curiosity before assuming intent.',
    reflection: 'How did your initial impressions compare with what you learned over time?',
  },
  'ascendant|ascendant': {
    category: 'identity',
    blended: 'Similar outward temperaments and pacing can make shared routines feel instinctive.',
    harmonious: 'Social presence and day-to-day demeanor often align smoothly, easing collaboration and first meetings.',
    dynamic: 'Contrasting outward styles can create strong curiosity while occasionally requiring patience around tempo and presentation.',
    reflection: 'How do your different ways of entering a room shape the tone of your partnership?',
  },

  // --- Emotional (Moon) ---
  'moon|moon': {
    category: 'emotional',
    blended: 'Emotional habits and instincts mirror closely, fostering intuitive empathy while sometimes amplifying the same mood swings together.',
    harmonious: 'Comfort routines, emotional pacing, and unspoken cues often translate easily between both charts.',
    dynamic: 'What soothes one person may feel unfamiliar to the other; naming emotional needs plainly helps prevent quiet misunderstandings.',
    reflection: 'What simple habit helps each of you feel heard when stress runs high?',
  },
  'moon|sun': {
    category: 'emotional',
    blended: 'A classic synastry pairing linking conscious identity with emotional intuition; both people tend to feel deeply noticed by the other.',
    harmonious: 'Conscious expression and emotional temperament frequently reinforce each other, creating a steady sense of mutual support.',
    dynamic: 'Logic or self-direction can occasionally clash with emotional timing, inviting gentle translation between intent and feeling.',
    reflection: 'When one person focuses on action and the other on feeling, how do you meet in the middle?',
  },
  'ascendant|moon': {
    category: 'emotional',
    blended: 'Emotional sensitivity connects closely to outward presence, making comfort and vulnerability quickly noticeable.',
    harmonious: 'A gentle sense of ease and emotional approachability often softens everyday interactions.',
    dynamic: 'Outward tone may sometimes land more strongly than intended on the other person’s emotional radar.',
    reflection: 'What cues help you signal warmth and safety to one another?',
  },

  // --- Communication (Mercury) ---
  'mercury|mercury': {
    category: 'communication',
    blended: 'Thinking rhythms and phrasing often sync closely, which can make dialogue effortless while occasionally creating echo-chamber habits.',
    harmonious: 'Ideas tend to build naturally between both people, supporting lively conversation and practical problem-solving.',
    dynamic: 'Contrasting communication speeds or reasoning styles can widen perspective if both pause to listen before responding.',
    reflection: 'Do you both prefer talking through thoughts immediately, or taking quiet time first?',
  },
  'mercury|sun': {
    category: 'communication',
    blended: 'Conversation directly energises personal identity, encouraging frequent sharing of ideas and viewpoints.',
    harmonious: 'Clear exchange of perspectives makes mutual respect and encouragement easier to sustain.',
    dynamic: 'Debates can occasionally feel more personal than intended; separating ideas from identity keeps dialogue constructive.',
    reflection: 'Which topics light up your best conversations without turning into a contest?',
  },
  'mercury|moon': {
    category: 'communication',
    blended: 'Thought and feeling intertwine closely, inviting conversations about inner life, memories, and emotional nuances.',
    harmonious: 'Expressing feelings in words often flows more naturally, bridging intuition with clarity.',
    dynamic: 'One person may lean analytical while the other leads with feeling, rewarding slower listening during sensitive talks.',
    reflection: 'In tricky moments, do you want practical advice first or simply to feel understood?',
  },
  'ascendant|mercury': {
    category: 'communication',
    blended: 'Conversation, curiosity, and humour tend to sit right at the surface of how you connect.',
    harmonious: 'Easy banter and approachable phrasing help both people feel mentally stimulated together.',
    dynamic: 'Direct remarks or fast pacing may occasionally read sharper than meant without context.',
    reflection: 'What tone helps your everyday check-ins stay light and honest?',
  },

  // --- Romance & Affection (Venus) ---
  'venus|venus': {
    category: 'romance',
    blended: 'Shared aesthetics, affection styles, and ideas of enjoyment often blend harmoniously, though mutual indulgence can also occur.',
    harmonious: 'Giving and receiving warmth tends to feel intuitive, making shared leisure and appreciation come easily.',
    dynamic: 'Different love languages or values around money, beauty, or downtime benefit from open, curious negotiation.',
    reflection: 'What small gestures make each of you genuinely feel appreciated?',
  },
  'sun|venus': {
    category: 'romance',
    blended: 'Warmth and mutual appreciation highlight core identity, classically linked with affectionate encouragement.',
    harmonious: 'Easy warmth and social grace often support enjoyment, creativity, and kind regard.',
    dynamic: 'Differing preferences around attention, style, or compromise can surface when expectations go unspoken.',
    reflection: 'How do you balance celebrating shared tastes with honouring individual preferences?',
  },
  'moon|venus': {
    category: 'romance',
    blended: 'Tenderness and emotional care weave tightly together, fostering a gentle, nurturing relational tone.',
    harmonious: 'Emotional comfort and affection tend to reinforce one another, encouraging softness and hospitality.',
    dynamic: 'Sensitivity around appreciation or emotional reciprocity can arise if one person feels over-extended.',
    reflection: 'How do you maintain care for yourself while showing affection to the other person?',
  },
  'mercury|venus': {
    category: 'romance',
    blended: 'Affectionate phrasing, shared artistic tastes, and gracious conversation tend to flourish together.',
    harmonious: 'Kind words and playful exchange help smooth over day-to-day tensions with tact.',
    dynamic: 'Politeness can occasionally mask unresolved concerns; gentle honesty keeps rapport authentic.',
    reflection: 'Where does complimenting each other naturally shift into speaking honestly about needs?',
  },
  'ascendant|venus': {
    category: 'romance',
    blended: 'Charm, warmth, and aesthetic appreciation often stand out right from first impressions.',
    harmonious: 'Social presence feels gracious and welcoming, making shared outings and introductions comfortable.',
    dynamic: 'Differences in social presentation or personal taste invite light-hearted compromise.',
    reflection: 'How do your styles complement each other in shared spaces?',
  },

  // --- Attraction & Energy (Mars) ---
  'mars|venus': {
    category: 'attraction',
    blended: 'Traditional astrology highlights Venus–Mars blending for lively creative and romantic chemistry alongside strong emotional pacing.',
    harmonious: 'Affection and initiative tend to work in rhythm, balancing tenderness with spark and shared momentum.',
    dynamic: 'Passion and contrast often pull strongly together, yet mismatched timing or impatience can spark quick friction.',
    reflection: 'How do you channel strong energy into shared creativity, play, or constructive action?',
  },
  'mars|mars': {
    category: 'attraction',
    blended: 'Similar ambition and physical tempo can make joint action powerful while magnifying frustration if tempers flare simultaneously.',
    harmonious: 'Shared momentum makes teamwork, physical activity, and practical projects energising.',
    dynamic: 'Competing approaches to assertion and conflict can test patience without agreed cooling-off habits.',
    reflection: 'What helps you turn disagreements into teamwork rather than a deadlock?',
  },
  'mars|sun': {
    category: 'attraction',
    blended: 'Drive and vitality amplify one another, inspiring bold action, confidence, and lively enthusiasm.',
    harmonious: 'Mutual encouragement fuels initiative, making shared goals feel motivating and tangible.',
    dynamic: 'Clashing wills or impatience can emerge quickly unless leadership roles stay flexible.',
    reflection: 'Where can you take turns leading so both people feel respected?',
  },
  'mars|moon': {
    category: 'attraction',
    blended: 'Instinctive feelings meet immediate action, creating vivid emotional warmth alongside heightened sensitivity to tone.',
    harmonious: 'Emotional honesty and energetic support help protect shared priorities and turn care into action.',
    dynamic: 'Directness may inadvertently bruise tender feelings, while defensiveness can slow practical resolution.',
    reflection: 'How can you pause briefly between a strong reaction and a direct response?',
  },
  'mars|mercury': {
    category: 'attraction',
    blended: 'Quick wit, spirited debate, and decisive problem-solving keep the mental atmosphere alert.',
    harmonious: 'Direct communication helps turn bright ideas into timely plans without losing momentum.',
    dynamic: 'Fast arguments or blunt phrasing can escalate misunderstandings unless both slow the tempo.',
    reflection: 'What phrase helps both of you signal a pause when a discussion gets heated?',
  },
  'ascendant|mars': {
    category: 'attraction',
    blended: 'Dynamic physical energy and directness colour how both people experience one another’s presence.',
    harmonious: 'Motivating energy supports active outings, initiative, and lively collaboration.',
    dynamic: 'Assertiveness can feel startling or pushy unless paced with mutual awareness.',
    reflection: 'How do you balance bold initiative with checking in first?',
  },

  // --- Long-Term Dynamics (Saturn) ---
  'saturn|sun': {
    category: 'longTerm',
    blended: 'Themes of responsibility, respect, and realism link closely to core identity—grounding when balanced, heavy if overly critical.',
    harmonious: 'Steady encouragement supports discipline, dependability, and practical follow-through.',
    dynamic: 'Sensitivity around authority, approval, or differing expectations can surface; kindness keeps structure constructive.',
    reflection: 'How do you offer honest feedback without dimming each other’s confidence?',
  },
  'moon|saturn': {
    category: 'longTerm',
    blended: 'Emotional safety meets structure and duty, highlighting steadiness alongside the need for gentle reassurance.',
    harmonious: 'Reliability and quiet loyalty help deepen emotional trust at a measured pace.',
    dynamic: 'Emotional reserve or perceived coolness can sting unless warmth is expressed explicitly.',
    reflection: 'What helps duty and tenderness coexist comfortably in everyday life?',
  },
  'mercury|saturn': {
    category: 'longTerm',
    blended: 'Serious, methodical dialogue helps turn abstract ideas into durable plans.',
    harmonious: 'Structured listening and thoughtful follow-through reinforce reliability in communication.',
    dynamic: 'Excess caution or blunt skepticism can stall creative brainstorming if not balanced with curiosity.',
    reflection: 'When is a plan ready for critique, and when does an idea just need room to breathe?',
  },
  'saturn|venus': {
    category: 'longTerm',
    blended: 'Affection links closely with dependability and care for what endures, inviting steady mutual commitment.',
    harmonious: 'Practical gestures, loyalty, and consistency reinforce warmth over time.',
    dynamic: 'Differing rhythms around spontaneity, vulnerability, or emotional warmth may require conscious tenderness.',
    reflection: 'How do you protect time for simple joy alongside practical responsibilities?',
  },
  'mars|saturn': {
    category: 'longTerm',
    blended: 'Drive meets patience and discipline—productive for shared craftsmanship when paced thoughtfully.',
    harmonious: 'Sustained focus turns bursts of motivation into steady, measurable progress.',
    dynamic: 'One person’s urge to act can meet the other’s instinct to wait, triggering frustration without clear agreements.',
    reflection: 'Where does caution genuinely protect you both, and where does it slow healthy momentum?',
  },
  'saturn|saturn': {
    category: 'longTerm',
    blended: 'Common generational attitudes toward duty, structure, and timing often feel recognizable.',
    harmonious: 'Comparable views on responsibility make practical planning straightforward.',
    dynamic: 'Differing life lessons around pacing or authority invite flexibility around long-term structures.',
    reflection: 'Which shared principles anchor your commitments right now?',
  },
  'ascendant|saturn': {
    category: 'longTerm',
    blended: 'A composed, respectful tone tends to shape first impressions and shared boundaries.',
    harmonious: 'Mutual steadiness encourages dependable routines and clear personal limits.',
    dynamic: 'Initial formality or caution can soften once trust builds through consistent actions.',
    reflection: 'How do clear boundaries actually help you both relax together?',
  },

  // --- Growth & Expansion (Jupiter) ---
  'jupiter|sun': {
    category: 'growth',
    blended: 'Optimism and mutual encouragement expand confidence and curiosity around life’s broader possibilities.',
    harmonious: 'Generosity of spirit helps both people feel inspired to learn, travel, or stretch into new interests.',
    dynamic: 'Over-promising or differing philosophies can benefit from gentle grounding in practical reality.',
    reflection: 'What shared adventure or area of learning expands your worldview together?',
  },
  'jupiter|moon': {
    category: 'growth',
    blended: 'Emotional generosity and hopefulness often lift mood and foster a warm, forgiving atmosphere.',
    harmonious: 'Shared hospitality, humour, and perspective soften difficult days naturally.',
    dynamic: 'Emotional exuberance can occasionally sidestep quieter practical details that still deserve attention.',
    reflection: 'How do you celebrate big feelings while keeping daily care grounded?',
  },
  'jupiter|mercury': {
    category: 'growth',
    blended: 'Conversation stretches toward big ideas, philosophy, humour, and future possibilities.',
    harmonious: 'Teaching, learning, and brainstorming together often feel effortless and uplifting.',
    dynamic: 'Big-picture enthusiasm may overlook small details unless both agree on who checks logistics.',
    reflection: 'What idea have you explored together that changed how you see things?',
  },
  'jupiter|venus': {
    category: 'growth',
    blended: 'Warmth, celebration, and generosity combine naturally, classically associated with enjoyment and ease.',
    harmonious: 'Shared leisure, cultural curiosity, and kindness create an inviting relational climate.',
    dynamic: 'Comfort and excess can blur priorities unless mindful boundaries stay in place.',
    reflection: 'What forms of generosity feel sustainable rather than over-extended?',
  },
  'jupiter|mars': {
    category: 'growth',
    blended: 'Enthusiasm meets action, energizing shared goals, sports, travel, or creative ventures.',
    harmonious: 'Optimism and initiative reinforce one another to get ambitious projects off the ground.',
    dynamic: 'Over-confidence or impulsive leaps can benefit from measured pacing and realistic timelines.',
    reflection: 'How do you check pacing together when excitement runs high?',
  },
  'jupiter|saturn': {
    category: 'growth',
    blended: 'Expansion and caution sit side by side, creating a valuable balance between hope and realism.',
    harmonious: 'Vision and structure cooperate smoothly to build meaningful projects step by step.',
    dynamic: 'One instinct reaches outward while the other steadies the ground, rewarding mutual respect for both roles.',
    reflection: 'How do optimism and realism strengthen each other in your decisions?',
  },
  'jupiter|jupiter': {
    category: 'growth',
    blended: 'Similar beliefs around growth, generosity, and meaning often echo shared cultural or generational rhythms.',
    harmonious: 'Compatible optimism makes big-picture planning encouraging and natural.',
    dynamic: 'Contrasting worldviews invite open dialogue rather than trying to convert one another.',
    reflection: 'What values make growth feel meaningful to each of you?',
  },
  'ascendant|jupiter': {
    category: 'growth',
    blended: 'An open, encouraging presence tends to show up strongly when you meet or collaborate.',
    harmonious: 'Warm optimism eases social rapport and encourages confidence in shared settings.',
    dynamic: 'Exuberant expectations benefit from grounded clarity early on.',
    reflection: 'How do you help each other feel encouraged without raising unrealistic expectations?',
  },
});

/**
 * Fallback theme selection by body when an aspect involves outer planets
 * (Uranus, Neptune, Pluto) paired with personal/social bodies.
 */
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
  const aMeta = BODY_DISPLAY_META[bodyAId] || { name: bodyAId, theme: 'personal expression' };
  const bMeta = BODY_DISPLAY_META[bodyBId] || { name: bodyBId, theme: 'personal expression' };
  const outerId = ['uranus', 'neptune', 'pluto'].includes(bodyAId) ? bodyAId : bodyBId;
  const personalMeta = outerId === bodyAId ? bMeta : aMeta;

  const outerNotes = {
    uranus: {
      blended: `Themes of freedom and originality strongly stir ${personalMeta.theme}, keeping the connection fresh and occasionally unpredictable.`,
      harmonious: `Curiosity and openness to change gently refresh ${personalMeta.theme}, encouraging authentic individuality together.`,
      dynamic: `Sudden shifts or differing needs for autonomy can challenge routines tied to ${personalMeta.theme}, rewarding flexibility.`,
      reflection: 'Where does healthy independence actually keep your connection more vibrant?',
    },
    neptune: {
      blended: `Imagination, empathy, and idealism wrap closely around ${personalMeta.theme}—inspiring yet clearer when balanced with honest check-ins.`,
      harmonious: `Creative sympathy and gentle understanding enrich ${personalMeta.theme}, supporting compassion and artistic rapport.`,
      dynamic: `Idealised assumptions or blurred boundaries can colour ${personalMeta.theme}; grounded communication prevents disappointment.`,
      reflection: 'How do you honour tender empathy while staying clear about everyday facts?',
    },
    pluto: {
      blended: `Depth, focus, and emotional honesty intensify ${personalMeta.theme}, drawing attention toward what feels genuinely transformative.`,
      harmonious: `Quiet resilience and perceptive insight help deepen ${personalMeta.theme} over time.`,
      dynamic: `Power dynamics or strong attachment around ${personalMeta.theme} benefit from steady transparency and mutual respect for boundaries.`,
      reflection: 'Where does trust grow stronger when both people feel safe letting go of control?',
    },
  };

  if (
    ['uranus', 'neptune', 'pluto'].includes(bodyAId) &&
    ['uranus', 'neptune', 'pluto'].includes(bodyBId)
  ) {
    const generationalCopy = {
      blended: `This outer-planet contact reflects shared generational themes involving ${aMeta.theme} and ${bMeta.theme}, typically subtle at an individual level.`,
      harmonious: `Shared generational symbolism links ${aMeta.theme} and ${bMeta.theme} gently, usually forming background context rather than the main story.`,
      dynamic: `Contrasting generational currents between ${aMeta.theme} and ${bMeta.theme} tend to matter mostly when activated by closer personal planets.`,
    };
    return {
      text:
        generationalCopy[tone] ||
        `Symbolic themes linking ${aMeta.theme} and ${bMeta.theme} form subtle background context in the chart comparison.`,
      reflection:
        'Notice whether broader cultural or generational outlook shapes how you each approach change.',
    };
  }

  const chosen = outerNotes[outerId];
  if (chosen) {
    return {
      text: chosen[tone],
      reflection: chosen.reflection,
    };
  }

  return {
    text: `Traditional astrology notes a ${tone} dialogue between ${aMeta.theme} and ${bMeta.theme}.`,
    reflection: 'Consider how this theme shows up practically in your shared conversations and habits.',
  };
}

/**
 * Returns structured interpretation metadata for any cross-chart aspect.
 */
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
