/**
 * Curated collection of the 78 traditional Tarot cards (22 Major Arcana + 56 Minor Arcana).
 * Every card carries original, balanced reflection text framed for mindfulness rather
 * than guaranteed predictions.
 */

export const TAROT_SUITS = Object.freeze([
  { id: 'all', label: 'All 78 Cards' },
  { id: 'major', label: 'Major Arcana (22)' },
  { id: 'wands', label: 'Wands (14)' },
  { id: 'cups', label: 'Cups (14)' },
  { id: 'swords', label: 'Swords (14)' },
  { id: 'pentacles', label: 'Pentacles (14)' },
]);

const MAJOR_ARCANA = [
  {
    id: 'major-00-fool',
    name: 'The Fool',
    arcana: 'major',
    suit: 'major',
    number: 0,
    numeral: '0',
    element: 'Air',
    keywords: ['Beginnings', 'Curiosity', 'Trust'],
    uprightMeaning:
      'An invitation to greet the unfamiliar with an open heart, light luggage, and playful curiosity.',
    reflection:
      'Where could a small, mindful leap open space for something refreshing today?',
    affirmation: 'I welcome new chapters with curiosity and steady awareness.',
    motif: 'sun-compass',
  },
  {
    id: 'major-01-magician',
    name: 'The Magician',
    arcana: 'major',
    suit: 'major',
    number: 1,
    numeral: 'I',
    element: 'Air',
    keywords: ['Focus', 'Resourcefulness', 'Intention'],
    uprightMeaning:
      'The tools and insight you need are already within reach; focused intention turns ideas into reality.',
    reflection:
      'Which single creative effort deserves your undivided attention right now?',
    affirmation: 'I channel my energy with clarity and resourceful grace.',
    motif: 'infinity-wand',
  },
  {
    id: 'major-02-high-priestess',
    name: 'The High Priestess',
    arcana: 'major',
    suit: 'major',
    number: 2,
    numeral: 'II',
    element: 'Water',
    keywords: ['Intuition', 'Stillness', 'Inner Wisdom'],
    uprightMeaning:
      'Quiet observation reveals nuances that busy noise can easily hide. Trust your calm inner knowing.',
    reflection:
      'What subtle feeling becomes clearer when you pause before responding?',
    affirmation: 'I honour the quiet wisdom living beneath the surface.',
    motif: 'crescent-pillars',
  },
  {
    id: 'major-03-empress',
    name: 'The Empress',
    arcana: 'major',
    suit: 'major',
    number: 3,
    numeral: 'III',
    element: 'Earth',
    keywords: ['Nurture', 'Abundance', 'Creativity'],
    uprightMeaning:
      'A season of gentle growth, sensory comfort, and generous creative expression.',
    reflection:
      'How can you tend to your own energy with the kindness you offer others?',
    affirmation: 'I cultivate beauty, comfort, and steady growth around me.',
    motif: 'bloom-crown',
  },
  {
    id: 'major-04-emperor',
    name: 'The Emperor',
    arcana: 'major',
    suit: 'major',
    number: 4,
    numeral: 'IV',
    element: 'Fire',
    keywords: ['Structure', 'Boundaries', 'Steadiness'],
    uprightMeaning:
      'Clear structure and calm self-discipline turn ambition into something durable and reassuring.',
    reflection:
      'Which thoughtful boundary or routine would make your day feel calmer?',
    affirmation: 'I build strong foundations rooted in wisdom and fairness.',
    motif: 'geometric-throne',
  },
  {
    id: 'major-05-hierophant',
    name: 'The Hierophant',
    arcana: 'major',
    suit: 'major',
    number: 5,
    numeral: 'V',
    element: 'Earth',
    keywords: ['Tradition', 'Learning', 'Guidance'],
    uprightMeaning:
      'Shared wisdom, mentorship, and time-tested practices offer steadying insight on your path.',
    reflection:
      'What tradition or lesson still feels genuinely meaningful to you today?',
    affirmation: 'I learn from enduring wisdom while honouring my own path.',
    motif: 'triple-key',
  },
  {
    id: 'major-06-lovers',
    name: 'The Lovers',
    arcana: 'major',
    suit: 'major',
    number: 6,
    numeral: 'VI',
    element: 'Air',
    keywords: ['Alignment', 'Harmony', 'Choice'],
    uprightMeaning:
      'Meaningful connection flourishes when your choices align with your deepest personal values.',
    reflection:
      'Does your next commitment reflect what truly matters to your heart?',
    affirmation: 'I choose connections and actions aligned with my truth.',
    motif: 'twin-stars',
  },
  {
    id: 'major-07-chariot',
    name: 'The Chariot',
    arcana: 'major',
    suit: 'major',
    number: 7,
    numeral: 'VII',
    element: 'Water',
    keywords: ['Momentum', 'Resolve', 'Direction'],
    uprightMeaning:
      'Progress comes from harmonizing opposing impulses and steering steadily toward one clear horizon.',
    reflection:
      'How can you bring patience and determination into alignment today?',
    affirmation: 'I move forward with calm focus and steady purpose.',
    motif: 'star-arch',
  },
  {
    id: 'major-08-strength',
    name: 'Strength',
    arcana: 'major',
    suit: 'major',
    number: 8,
    numeral: 'VIII',
    element: 'Fire',
    keywords: ['Courage', 'Compassion', 'Composure'],
    uprightMeaning:
      'True resilience is gentle rather than forceful—steadying intense feelings with patient kindness.',
    reflection:
      'Where would a softer, more patient response serve you better than urgency?',
    affirmation: 'My quiet composure is a deep and enduring strength.',
    motif: 'leo-infinity',
  },
  {
    id: 'major-09-hermit',
    name: 'The Hermit',
    arcana: 'major',
    suit: 'major',
    number: 9,
    numeral: 'IX',
    element: 'Earth',
    keywords: ['Reflection', 'Solitude', 'Lantern'],
    uprightMeaning:
      'Stepping briefly away from outside noise lets your own lantern illuminate the next sensible step.',
    reflection:
      'What question becomes gentler and clearer when given ten quiet minutes?',
    affirmation: 'I trust moments of solitude to restore my inner clarity.',
    motif: 'lantern-star',
  },
  {
    id: 'major-10-wheel-of-fortune',
    name: 'Wheel of Fortune',
    arcana: 'major',
    suit: 'major',
    number: 10,
    numeral: 'X',
    element: 'Fire',
    keywords: ['Cycles', 'Timing', 'Adaptability'],
    uprightMeaning:
      'Life moves in turning seasons; meeting change with grace opens doors hidden in the moment.',
    reflection:
      'How can you stay centred while a chapter around you gently shifts?',
    affirmation: 'I flow with life’s turning cycles with openness and poise.',
    motif: 'celestial-wheel',
  },
  {
    id: 'major-11-justice',
    name: 'Justice',
    arcana: 'major',
    suit: 'major',
    number: 11,
    numeral: 'XI',
    element: 'Air',
    keywords: ['Balance', 'Integrity', 'Clarity'],
    uprightMeaning:
      'Fair judgment blends clear facts with honest accountability, restoring equilibrium to daily choices.',
    reflection:
      'Where can you bring a little more balance or transparency today?',
    affirmation: 'I act with integrity, fairness, and thoughtful clarity.',
    motif: 'scales-sword',
  },
  {
    id: 'major-12-hanged-man',
    name: 'The Hanged Man',
    arcana: 'major',
    suit: 'major',
    number: 12,
    numeral: 'XII',
    element: 'Water',
    keywords: ['Perspective', 'Pause', 'Surrender'],
    uprightMeaning:
      'An intentional pause offers a fresh vantage point that hurried effort cannot force.',
    reflection:
      'What might look completely different if viewed from a calmer angle?',
    affirmation: 'In stillness, I discover fresh perspective and ease.',
    motif: 'halo-triangle',
  },
  {
    id: 'major-13-death',
    name: 'Death',
    arcana: 'major',
    suit: 'major',
    number: 13,
    numeral: 'XIII',
    element: 'Water',
    keywords: ['Renewal', 'Release', 'Transition'],
    uprightMeaning:
      'Symbolic of natural endings that clear fertile ground for renewal, growth, and honest transformation.',
    reflection:
      'Which outdated habit or expectation are you gently ready to set down?',
    affirmation: 'I release what has run its course and welcome gentle renewal.',
    motif: 'eclipse-rose',
  },
  {
    id: 'major-14-temperance',
    name: 'Temperance',
    arcana: 'major',
    suit: 'major',
    number: 14,
    numeral: 'XIV',
    element: 'Fire',
    keywords: ['Moderation', 'Harmony', 'Patience'],
    uprightMeaning:
      'Measured blending of pace, rest, and ambition brings sustainable calm and creative harmony.',
    reflection:
      'Which two parts of your day would benefit from a gentler balance?',
    affirmation: 'I move at a harmonious pace that honours my whole self.',
    motif: 'pouring-chalice',
  },
  {
    id: 'major-15-devil',
    name: 'The Devil',
    arcana: 'major',
    suit: 'major',
    number: 15,
    numeral: 'XV',
    element: 'Earth',
    keywords: ['Awareness', 'Attachments', 'Freedom'],
    uprightMeaning:
      'Illuminating unhelpful loops or distractions reminds you that small conscious choices restore freedom.',
    reflection:
      'Is there a comforting habit that quietly drains more energy than it gives?',
    affirmation: 'Awareness empowers me to choose freedom and balance.',
    motif: 'broken-chain',
  },
  {
    id: 'major-16-tower',
    name: 'The Tower',
    arcana: 'major',
    suit: 'major',
    number: 16,
    numeral: 'XVI',
    element: 'Fire',
    keywords: ['Breakthrough', 'Truth', 'Rebuilding'],
    uprightMeaning:
      'Sudden clarity can shake loose fragile assumptions, creating space to rebuild on honest ground.',
    reflection:
      'What truth has become easier to embrace now that illusion has cleared?',
    affirmation: 'I meet unexpected shifts with resilience and grounded courage.',
    motif: 'lightning-spire',
  },
  {
    id: 'major-17-star',
    name: 'The Star',
    arcana: 'major',
    suit: 'major',
    number: 17,
    numeral: 'XVII',
    element: 'Air',
    keywords: ['Hope', 'Renewal', 'Inspiration'],
    uprightMeaning:
      'Quiet optimism returns like steady starlight—inviting healing, creative wonder, and calm faith.',
    reflection:
      'What small sign of hope or beauty stands out in your life today?',
    affirmation: 'I trust my quiet light and allow hope to guide my steps.',
    motif: 'eight-point-star',
  },
  {
    id: 'major-18-moon',
    name: 'The Moon',
    arcana: 'major',
    suit: 'major',
    number: 18,
    numeral: 'XVIII',
    element: 'Water',
    keywords: ['Dreams', 'Mystery', 'Intuition'],
    uprightMeaning:
      'Not every answer arrives in sharp daylight; move gently with uncertainty and listen to subtle cues.',
    reflection:
      'Can you separate today’s real facts from late-night imagination?',
    affirmation: 'I walk patiently through mystery, guided by steady breath.',
    motif: 'full-crescent-moon',
  },
  {
    id: 'major-19-sun',
    name: 'The Sun',
    arcana: 'major',
    suit: 'major',
    number: 19,
    numeral: 'XIX',
    element: 'Fire',
    keywords: ['Joy', 'Vitality', 'Warmth'],
    uprightMeaning:
      'Radiant clarity, warmth, and simple delight illuminate what is going well right now.',
    reflection:
      'How can you share a moment of genuine warmth or gratitude today?',
    affirmation: 'I welcome warmth, clarity, and uncomplicated joy.',
    motif: 'radiant-sun',
  },
  {
    id: 'major-20-judgement',
    name: 'Judgement',
    arcana: 'major',
    suit: 'major',
    number: 20,
    numeral: 'XX',
    element: 'Fire',
    keywords: ['Awakening', 'Reflection', 'Calling'],
    uprightMeaning:
      'Looking back with compassion clarifies what you have outgrown and invites a truer next chapter.',
    reflection:
      'What lesson from the past year deserves gratitude instead of regret?',
    affirmation: 'I honour my growth and step into what calls me forward.',
    motif: 'rising-herald',
  },
  {
    id: 'major-21-world',
    name: 'The World',
    arcana: 'major',
    suit: 'major',
    number: 21,
    numeral: 'XXI',
    element: 'Earth',
    keywords: ['Completion', 'Wholeness', 'Integration'],
    uprightMeaning:
      'A meaningful cycle reaches fulfilment, celebrating how far you have travelled before the next horizon.',
    reflection:
      'Which accomplishment—big or modest—deserves a moment of celebration?',
    affirmation: 'I pause to celebrate wholeness and the miles I have travelled.',
    motif: 'laurel-globe',
  },
];

const SUIT_META = {
  wands: { label: 'Wands', element: 'Fire' },
  cups: { label: 'Cups', element: 'Water' },
  swords: { label: 'Swords', element: 'Air' },
  pentacles: { label: 'Pentacles', element: 'Earth' },
};

const MINOR_ENTRIES = {
  wands: [
    ['Ace', 'Inspiration', 'Spark', 'A fresh creative spark or motivated idea invites eager first steps.', 'Which new idea feels energizing enough to sketch out today?', 'I welcome bright sparks of creative momentum.'],
    ['Two', 'Planning', 'Horizon', 'Look past immediate routines to map out bold yet realistic next steps.', 'What future possibility excites you when you zoom out?', 'I envision bold horizons and plan wisely toward them.'],
    ['Three', 'Expansion', 'Progress', 'Earlier efforts begin showing promise as your outlook widens.', 'Where can patience let your ongoing work travel further?', 'I trust my steady efforts to expand in good time.'],
    ['Four', 'Celebration', 'Harmony', 'Warm milestones and joyful company create grounding reassurance.', 'What small victory can you celebrate with someone today?', 'I pause to savour warmth, stability, and shared joy.'],
    ['Five', 'Friction', 'Energy', 'Lively differences in approach call for playful curiosity over stubborn pride.', 'How can healthy debate refine an idea instead of draining energy?', 'I meet differing views with openness and poised confidence.'],
    ['Six', 'Recognition', 'Momentum', 'Encouragement and quiet accomplishment lift your confidence naturally.', 'Whose encouragement helped you reach this point?', 'I accept progress gracefully and celebrate shared wins.'],
    ['Seven', 'Resolve', 'Boundaries', 'Stand warmly yet firmly for priorities that genuinely matter to you.', 'Which commitment deserves calm protection from distraction?', 'I hold my ground with poise and thoughtful clarity.'],
    ['Eight', 'Swiftness', 'Flow', 'Ideas and messages move quickly; align priorities before leaping ahead.', 'Where can clear focus keep swift energy working for you?', 'I move swiftly while staying thoughtfully anchored.'],
    ['Nine', 'Resilience', 'Endurance', 'Almost there—pace yourself and honour how much strength you have built.', 'What restorative break will help you finish strong?', 'I rest wisely and trust my enduring resilience.'],
    ['Ten', 'Burden', 'Delegation', 'Carrying too much alone dims enthusiasm; simplify or share the load.', 'Which task could be simplified, postponed, or delegated?', 'I release unnecessary weight and prioritise what matters.'],
    ['Page', 'Curiosity', 'Discovery', 'Enthusiastic exploration and fresh news rekindle playful passion.', 'What new skill or subject sparks childlike curiosity?', 'I learn boldly and keep my spirit playfully open.'],
    ['Knight', 'Adventure', 'Drive', 'Daring momentum encourages action balanced with thoughtful steering.', 'Where does courage pair best with a quick pause to check the map?', 'I pursue inspiration with brave yet mindful focus.'],
    ['Queen', 'Warmth', 'Magnetism', 'Vibrant confidence and generous presence uplift everyone around you.', 'How can you lead through warmth and authenticity today?', 'I radiate calm confidence and generous creative energy.'],
    ['King', 'Vision', 'Leadership', 'Seasoned creativity pairs bold direction with encouraging leadership.', 'Which long-term goal deserves your steady, inspiring guidance?', 'I lead my vision with warmth, courage, and wisdom.'],
  ],
  cups: [
    ['Ace', 'Openness', 'Compassion', 'A gentle wave of emotional renewal invites warmth, artistry, and gratitude.', 'Where can kindness soften the tone of your day?', 'My heart remains open to tenderness and quiet joy.'],
    ['Two', 'Partnership', 'Reciprocity', 'Mutual respect and heartfelt listening deepen meaningful connections.', 'How can you offer balanced presence in a close relationship?', 'I nurture connections built on respect and mutual care.'],
    ['Three', 'Community', 'Joy', 'Friendship, laughter, and creative camaraderie nourish the spirit.', 'Who brings lightness to your week—and can you reach out today?', 'I celebrate joyful belonging and supportive friendship.'],
    ['Four', 'Reflection', 'Reappraisal', 'A quiet lull invites you to notice subtle blessings right beside you.', 'Is there a gentle opportunity waiting just outside routine?', 'I greet quiet moments with gratitude and fresh eyes.'],
    ['Five', 'Acceptance', 'Healing', 'Honouring disappointment makes room to notice what still remains strong.', 'What comforting support is still standing beside you today?', 'I hold space for feeling while gently noticing what endures.'],
    ['Six', 'Nostalgia', 'Kindness', 'Warm memories and simple gestures reconnect you with heartfelt sincerity.', 'What cherished memory brings gentle perspective right now?', 'I welcome innocence, kindness, and fond reflection.'],
    ['Seven', 'Imagination', 'Discernment', 'Abundant dreams inspire wonder; choose one grounded option to explore.', 'Which desire still shines brightest when stripped of fantasy?', 'I enjoy imagination while choosing with calm discernment.'],
    ['Eight', 'Renewal', 'Honesty', 'Outgrowing what once fit creates respectful room for deeper fulfilment.', 'What gentle shift aligns better with who you are becoming?', 'I honour my growth and step calmly toward deeper meaning.'],
    ['Nine', 'Contentment', 'Gratitude', 'Savouring present comfort turns modest moments into genuine abundance.', 'What already feels quietly fulfilling in your life today?', 'I appreciate the beauty and ease present in this moment.'],
    ['Ten', 'Belonging', 'Peace', 'Lasting harmony grows through shared care, forgiveness, and simple gratitude.', 'What everyday gesture strengthens peace in your circle?', 'I cultivate lasting harmony rooted in love and gratitude.'],
    ['Page', 'Sensitivity', 'Wonder', 'Gentle intuition and artistic curiosity bring fresh emotional insight.', 'What creative outlet helps express what words cannot?', 'I listen to subtle inspiration with a tender, curious heart.'],
    ['Knight', 'Romance', 'Idealism', 'Sincere sentiment and graceful follow-through turn dreams into gestures.', 'How can you pair heartfelt intention with gentle reliability?', 'I offer my feelings thoughtfully and with steady warmth.'],
    ['Queen', 'Empathy', 'Calm', 'Deep compassion balanced by healthy boundaries restores emotional peace.', 'How can you listen deeply without absorbing another’s storm?', 'I balance compassionate presence with calm inner boundaries.'],
    ['King', 'Equanimity', 'Wisdom', 'Steady emotional maturity brings reassurance during changing tides.', 'Where does composed warmth help ease a tense conversation?', 'I remain steady, kind, and clear-hearted in every tide.'],
  ],
  swords: [
    ['Ace', 'Clarity', 'Truth', 'A crisp breakthrough cuts through fog, revealing honest perspective.', 'What simple truth feels easier to articulate clearly today?', 'I welcome sharp clarity paired with compassionate honesty.'],
    ['Two', 'Pause', 'Balance', 'Taking time before deciding honours both heart and thoughtful reason.', 'What extra piece of information would help resolve uncertainty?', 'I allow calm pauses to guide wise, balanced choices.'],
    ['Three', 'Release', 'Tenderness', 'Naming emotional aches honestly is the first gentle step toward mending.', 'What reassuring kindness can you offer yourself during tender times?', 'I meet difficult feelings with honesty and patient self-care.'],
    ['Four', 'Rest', 'Restoration', 'Quiet mental recovery replenishes insight far better than constant hustle.', 'Where can you carve out true quiet away from screens today?', 'Rest restores my mind and sharpens gentle clarity.'],
    ['Five', 'Perspective', 'Discernment', 'Choosing peace over hollow victories protects energy and relationships.', 'Is winning an argument truly worth losing harmony right now?', 'I choose thoughtful resolution over unnecessary friction.'],
    ['Six', 'Transition', 'Ease', 'Gradually calmer waters lie ahead as you step away from mental clutter.', 'What small step carries you toward a lighter frame of mind?', 'I release yesterday’s turbulence and move toward calmer shores.'],
    ['Seven', 'Strategy', 'Honesty', 'Thoughtful planning works best when paired with transparency and integrity.', 'Is there a simpler, more direct way to handle this task?', 'I pair clever thinking with clear and honest action.'],
    ['Eight', 'Reframing', 'Perspective', 'Questioning self-imposed limits uncovers quiet room to move again.', 'Which worry is smaller in reality than it feels in thought?', 'I gently question limiting thoughts and rediscover freedom.'],
    ['Nine', 'Compassion', 'Grounding', 'Overthinking magnifies shadows; grounding breath brings night worries back to scale.', 'What fact can reassure your mind right now in this room?', 'I exhale heavy thoughts and return to gentle steadiness.'],
    ['Ten', 'Closure', 'Dawn', 'An exhausting chapter draws to its close, clearing space for a softer dawn.', 'What lesson lets you turn this page without carrying heaviness?', 'With every ending comes space for a quieter, brighter dawn.'],
    ['Page', 'Inquiry', 'Alertness', 'Quick curiosity and open questioning bring lively fresh insights.', 'Which assumption would benefit from a thoughtful second look?', 'I stay curious, observant, and receptive to new ideas.'],
    ['Knight', 'Directness', 'Focus', 'Swift intellect sparks progress best when tempered by gentle tact.', 'How can you pair decisive energy with attentive listening?', 'I speak clearly and move decisively with thoughtful tact.'],
    ['Queen', 'Discernment', 'Poise', 'Clear boundaries and candid grace create mutual respect and insight.', 'Where does loving honesty serve better than silent guessing?', 'I communicate with lucid honesty and gracious composure.'],
    ['King', 'Reason', 'Fairness', 'Balanced intellect and ethical judgment illuminate complex decisions.', 'What calm principle helps untangle today’s biggest question?', 'I decide with fairness, composure, and steady insight.'],
  ],
  pentacles: [
    ['Ace', 'Opportunity', 'Grounding', 'A practical seed of stability, craft, or wellbeing awaits patient care.', 'What modest, realistic step can you plant today?', 'I welcome grounded opportunities and tend them patiently.'],
    ['Two', 'Juggling', 'Flexibility', 'Playful rhythm keeps shifting responsibilities feeling light and manageable.', 'What small adjustment makes your daily schedule breathe easier?', 'I balance changing priorities with steady, flexible grace.'],
    ['Three', 'Craft', 'Collaboration', 'Shared expertise and pride in details elevate work into lasting quality.', 'Whose perspective or skill would strengthen what you are building?', 'I value thoughtful teamwork and pride in meaningful craft.'],
    ['Four', 'Stability', 'Stewardship', 'Wise security feels reassuring; keep room for generous flow alongside saving.', 'Where does mindful security support freedom rather than rigidity?', 'I care for my resources wisely while welcoming generous flow.'],
    ['Five', 'Support', 'Belonging', 'Tough patches feel lighter when you allow community and help inside.', 'Who or what resource offers steady warmth when things feel lean?', 'I stay open to support, kindness, and steady recovery.'],
    ['Six', 'Generosity', 'Reciprocity', 'Balanced giving and gracious receiving enrich everyone involved.', 'How can you give—or gracefully accept—support today?', 'I participate in generous, balanced exchange with gratitude.'],
    ['Seven', 'Patience', 'Harvest', 'Pause to assess steady growth; meaningful work ripens in its own season.', 'Which long-term effort simply needs patience and light tending?', 'I trust consistent care to bring worthwhile growth in time.'],
    ['Eight', 'Mastery', 'Dedication', 'Devoted attention to craft quietly builds confidence and genuine skill.', 'Which single skill feels rewarding to refine one step further?', 'I take calm pride in patient learning and mindful craft.'],
    ['Nine', 'Self-Sufficiency', 'Ease', 'Enjoying the sanctuary you built honours your patience and discernment.', 'What small luxury or peaceful moment can you savour guilt-free?', 'I appreciate my independence and enjoy the fruits of my care.'],
    ['Ten', 'Legacy', 'Continuity', 'Enduring comfort grows from shared values, thoughtful planning, and care.', 'What lasting value do you wish to nurture for the future?', 'I build steady foundations that enrich today and tomorrow.'],
    ['Page', 'Study', 'Diligence', 'Eager, practical curiosity lays sturdy groundwork for future mastery.', 'What grounded habit or course merits a curious first try?', 'I approach new skills with humble focus and steady patience.'],
    ['Knight', 'Consistency', 'Reliability', 'Unhurried perseverance outperforms bursts of rushed perfectionism.', 'Which small steady habit keeps your goals moving today?', 'I progress reliably, one thoughtful step at a time.'],
    ['Queen', 'Abundance', 'Care', 'Warm practicality creates a welcoming, grounded rhythm for daily life.', 'How can you make your home or workspace feel more restorative?', 'I nurture warmth, practicality, and grounded comfort.'],
    ['King', 'Stewardship', 'Prosperity', 'Patient wisdom and calm responsibility sustain enduring abundance.', 'Which long-term commitment benefits from your steady stewardship?', 'I manage my time and craft with patient, steady wisdom.'],
  ],
};

function buildMinorArcana() {
  const cards = [];

  for (const [suit, entries] of Object.entries(MINOR_ENTRIES)) {
    const meta = SUIT_META[suit];
    entries.forEach(([rank, primaryKeyword, secondaryKeyword, uprightMeaning, reflection, affirmation], idx) => {
      const number = idx + 1;
      cards.push({
        id: `${suit}-${String(number).padStart(2, '0')}-${rank.toLowerCase()}`,
        name: `${rank} of ${meta.label}`,
        arcana: 'minor',
        suit,
        number,
        numeral: number <= 10 ? String(number) : rank,
        rank,
        element: meta.element,
        keywords: [primaryKeyword, secondaryKeyword, meta.element],
        uprightMeaning,
        reflection,
        affirmation,
        motif: `${suit}-${number}`,
      });
    });
  }

  return cards;
}

export const TAROT_DECK = Object.freeze([
  ...MAJOR_ARCANA,
  ...buildMinorArcana(),
]);

export const TAROT_BY_ID = new Map(TAROT_DECK.map((card) => [card.id, card]));
