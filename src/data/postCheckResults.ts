import { perspectiveOptions, topicOptions } from './lensOptions';
import { detectTopic } from './topicKeywords';
import type { LensAccount, PerspectiveId, SavedLens, SharingAudience, TopicId } from '../types/lens';
import type {
  Audience,
  CheckRisk,
  CheckPostRequest,
  LensAwarePostCheckResult,
  PostCheckResult,
  PostReader,
} from '../types/checkPost';

type DraftResult = PostCheckResult & {
  // Readings for perspectives that have no base card: Voters & press,
  // Admissions officers, Old rivals. Keyed by perspective id.
  lensReadings?: Partial<Record<PerspectiveId, { reading: string; risk: CheckRisk }>>;
  // Alternate reading wording for a base card, used when the draft's topic is
  // one the Lens watches. Keyed by base reader id.
  lensTopicReadings?: Partial<Record<string, string>>;
};

// Preset demo results, matched by draft text. One entry per sample draft;
// every other draft falls back to a generic result with no preset fixes.
const resultsByDraft: readonly { draft: string; result: DraftResult }[] = [
  {
    draft: 'Can’t wait to take down the board at Thursday’s meeting 💣',
    result: {
      topicId: 'jokes',
      flaggedWords: ['take down', '💣'],
      readers: [
        {
          id: 'employers',
          label: 'Employers',
          reading:
            'A future employer or editor could read “take down” and 💣 as a threat of violence against a board, since nothing shows that you mean winning a debate at a student government meeting.',
          risk: 'high',
          riskReason:
            'An employer has no way to know “the board” is a student debate, so “take down” and 💣 read as a threat.',
        },
        {
          id: 'classmates',
          label: 'Classmates',
          reading:
            'They know Thursday’s meeting is the student government debate. They’ll expect the trash talk and a win.',
          risk: 'low',
          riskReason: 'They were at the meeting, so the trash talk reads as a joke rather than a threat.',
        },
        {
          id: 'no-context',
          label: 'No Context',
          reading:
            'With none of the background, “take down the board” plus a bomb emoji reads as a threat, not a joke.',
          risk: 'high',
          riskReason: 'A stranger sees only the words and the emoji, and nothing marks this as a joke.',
        },
        {
          id: 'close-friends',
          label: 'Close Friends',
          reading:
            'Inside joke — they get it instantly and might reply with trash talk of their own.',
          risk: 'low',
          riskReason: 'They know the context and will read the same trash talk you meant.',
        },
      ],
      rewrites: [
        {
          id: 'rw-1',
          text: 'Can’t wait to win the debate at Thursday’s student government meeting 🖊️',
          risk: 'low',
          why: 'Swaps “take down” and the 💣 for “win the debate” — the two things strangers read as a threat. Every reader now sees the meeting is a debate.',
        },
        {
          id: 'rw-2',
          text: 'Ready to challenge the board’s budget at Thursday’s meeting.',
          risk: 'low',
          why: 'Says exactly what you’ll do at the meeting — challenge the budget — so nobody has to guess what “take down the board” meant.',
        },
        {
          id: 'rw-3',
          text: 'Thursday’s meeting is going to be intense, and I’m ready to make my case!',
          risk: 'medium',
          why: 'More energetic, but “intense” is still vague — a stranger could still wonder what’s happening. Pairs well with a smaller audience.',
        },
      ],
      contexts: [
        {
          id: 'cx-1',
          text: 'Can’t wait to take down the board at Thursday’s meeting 💣 (debating the budget at student gov, to be clear!)',
          risk: 'low',
          why: 'Keeps your joke and adds the one missing fact — what “the board” is — so out-of-context readers get it too.',
        },
        {
          id: 'cx-2',
          text: 'Can’t wait to take down the board at Thursday’s meeting 💣 #studentgov #debate',
          risk: 'low',
          why: 'Two tags do the same work as a sentence: they mark the post as student government, not a threat.',
        },
        {
          id: 'cx-3',
          text: 'Can’t wait to take down the board at Thursday’s meeting 💣 (all in good fun!)',
          risk: 'medium',
          why: 'Labels the tone, but “all in good fun” can read as a non-apology if the post already alarmed someone.',
        },
      ],
      lensReadings: {
        'voters-press': {
          reading:
            'A screenshot travels fast. “Take down” and 💣 out of context is a headline waiting to happen.',
          risk: 'high',
        },
        admissions: {
          reading:
            'An admissions officer could read this as threatening behavior and think twice about the application.',
          risk: 'high',
        },
        rivals: {
          reading:
            'They’ll get the joke — but a rival is the last person to give you the benefit of the doubt if it spreads.',
          risk: 'medium',
        },
      },
      lensTopicReadings: {
        employers:
          'You told Lens to watch jokes and sarcasm — but this post never says it’s a joke, so an employer still reads “take down” and 💣 straight.',
        'no-context':
          'You told Lens to watch jokes and sarcasm, and this is exactly why: with no “it’s a joke” marker, a stranger reads the words as written.',
      },
    },
  },
  {
    draft: 'Starting a new chapter this summer. Looking forward to learning from the team!',
    result: {
      topicId: 'opinions',
      flaggedWords: ['new chapter'],
      readers: [
        {
          id: 'employers',
          label: 'Employers',
          reading:
            'Positive and professional. A future employer reads it as someone excited to keep growing.',
          risk: 'low',
          riskReason: 'The post is positive and professional, with nothing pointing at a past employer.',
        },
        {
          id: 'classmates',
          label: 'Classmates',
          reading:
            'They’ll congratulate you and ask for the story behind the move.',
          risk: 'low',
          riskReason: 'They’ll congratulate you; the only question is what the new chapter is.',
        },
        {
          id: 'no-context',
          label: 'No Context',
          reading:
            '“New chapter” sounds like a goodbye with no announcement to match, so people may ask what’s going on.',
          risk: 'medium',
          riskReason: '“New chapter” announces a change without saying what it is, so strangers fill the gap.',
        },
        {
          id: 'close-friends',
          label: 'Close Friends',
          reading: 'They likely already know. They’ll read it as good news.',
          risk: 'low',
          riskReason: 'They likely already know about the move.',
        },
      ],
      rewrites: [
        {
          id: 'rw-1',
          text: 'Excited to share I’m joining a new team this summer — can’t wait to learn from everyone there!',
          risk: 'low',
          why: 'Names the change — a new team — so coworkers hear news, not a goodbye.',
        },
        {
          id: 'rw-2',
          text: 'Big news: I’ve accepted a new role starting this summer. Grateful for what’s next!',
          risk: 'low',
          why: 'Says a role was accepted, closing the “what’s happening?” gap a vague post leaves open.',
        },
        {
          id: 'rw-3',
          text: 'New role, new team, starting this summer. If you’ve worked with me, I’d love to hear your tips!',
          risk: 'medium',
          why: 'Clear about the change, but asking for tips invites a busy thread your future colleagues could read first.',
        },
      ],
      contexts: [
        {
          id: 'cx-1',
          text: 'Starting a new chapter this summer. Looking forward to learning from the team! (new role, same me — details soon!)',
          risk: 'low',
          why: 'Keeps your words and answers the first question readers ask — what actually changed.',
        },
        {
          id: 'cx-2',
          text: 'Starting a new chapter this summer. Looking forward to learning from the team! I’ve accepted a new role and start this summer.',
          risk: 'low',
          why: 'States the fact plainly, so the post stands on its own when it’s shared out of context.',
        },
        {
          id: 'cx-3',
          text: 'Starting a new chapter this summer. Looking forward to learning from the team! (What I can say: it’s a step I’ve wanted for a while.)',
          risk: 'medium',
          why: 'Explains the feeling, not the fact — readers still don’t know what changed.',
        },
      ],
      lensReadings: {
        'voters-press': {
          reading:
            'Not political. At most, a local paper might pick it up as a community success story.',
          risk: 'low',
        },
        admissions: {
          reading: 'Reads as a positive next step. Nothing here to worry an admissions file.',
          risk: 'low',
        },
        rivals: {
          reading:
            'A rival might claim you’re jumping ship to copy them. Harmless, but expect a comment.',
          risk: 'medium',
        },
      },
      lensTopicReadings: {
        'no-context':
          'You told Lens to watch opinions you may change. This one is fine today — but a thread under it could turn it into a stated position.',
      },
    },
  },
  {
    draft: 'Morning run on the river trail by my apartment before class ☀️',
    result: {
      topicId: 'location',
      flaggedWords: ['river trail', 'my apartment'],
      readers: [
        {
          id: 'employers',
          label: 'Employers',
          reading:
            'Friendly and harmless on its face, but it names the area you live in and the time you’re out — details a manager doesn’t need.',
          risk: 'medium',
          riskReason:
            'A future employer learns where you live and when you leave in the morning, which is more than a resume would show.',
        },
        {
          id: 'classmates',
          label: 'Classmates',
          reading: 'They probably run the same route before class. Nothing here is surprising.',
          risk: 'low',
          riskReason: 'They share the campus routine, so this reads as an ordinary morning.',
        },
        {
          id: 'no-context',
          label: 'No Context',
          reading:
            'A stranger now knows roughly where you live and when you’re out running alone.',
          risk: 'high',
          riskReason:
            'Two details — the neighborhood and the morning routine — add up to when and where to find you.',
        },
        {
          id: 'close-friends',
          label: 'Close Friends',
          reading: 'They know your route already and may ask to join next time.',
          risk: 'low',
          riskReason: 'They know the area and the routine, so nothing here is new to them.',
        },
      ],
      rewrites: [
        {
          id: 'rw-1',
          text: 'Morning run before class ☀️',
          risk: 'low',
          why: 'Keeps the routine and drops the place — nobody can tell where you were.',
        },
        {
          id: 'rw-2',
          text: 'Six miles before my 9 a.m. class. The semester is off to a good start.',
          risk: 'low',
          why: 'Talks about the run and the morning without naming where it happened.',
        },
        {
          id: 'rw-3',
          text: 'River trail run this morning — finally a cool one ☀️',
          risk: 'medium',
          why: 'Drops your apartment, but the trail still narrows down the area if someone knows the city.',
        },
      ],
      contexts: [
        {
          id: 'cx-1',
          text: 'Morning run on the river trail by my apartment before class ☀️ (just the view — not posting my address)',
          risk: 'low',
          why: 'Keeps your words and tells readers the address isn’t included, which lowers the worry.',
        },
        {
          id: 'cx-2',
          text: 'Morning run on the river trail by my apartment before class ☀️ #running #morningroutine',
          risk: 'medium',
          why: 'Tags sort the post into running content, but they don’t remove the location detail.',
        },
      ],
      lensReadings: {
        'voters-press': {
          reading: 'Local color rather than news — though a neighborhood account might reshare it.',
          risk: 'low',
        },
        admissions: {
          reading: 'Nothing admissions officers would flag; it reads as a normal student routine.',
          risk: 'low',
        },
        rivals: {
          reading:
            'Someone who wants to find you now has an area and a time to start from.',
          risk: 'medium',
        },
      },
      lensTopicReadings: {
        employers:
          'You told Lens to watch location. This post names your apartment and your morning route — together, they point at where you live.',
        'no-context':
          'You told Lens to watch location, and this is why: a stranger could work out the area you live in and when you leave.',
      },
    },
  },
];

// Used for any draft the user wrote themselves: the four readers still give a
// read and the Lens still adds its perspectives, but there are no preset
// rewrites, contexts, or topic-specific wording.
const genericResult: DraftResult = {
  readers: [
    {
      id: 'employers',
      label: 'Employers',
      reading:
        'They’ll take the words at face value. Without your tone of voice, a line could read differently than you mean it.',
      risk: 'medium',
      riskReason: 'Without your tone of voice, a neutral line can read as blunt to a manager.',
    },
    {
      id: 'classmates',
      label: 'Classmates',
      reading: 'They know you and the context, so they’ll likely read it as intended.',
      risk: 'low',
      riskReason: 'They know you and will fill in the tone you meant.',
    },
    {
      id: 'no-context',
      label: 'No Context',
      reading:
        'A stranger sees the post alone. Nuance is easy to miss in a quick scroll — the plainest reading wins.',
      risk: 'medium',
      riskReason: 'A stranger sees one post with no background, so the plainest reading wins.',
    },
    {
      id: 'close-friends',
      label: 'Close Friends',
      reading: 'They’ll fill in the background and probably reply with support.',
      risk: 'low',
      riskReason: 'They know you well enough to read it as intended.',
    },
  ],
  rewrites: [],
  contexts: [],
  lensReadings: {
    'voters-press': {
      reading: 'If this ever reached a wider audience, how would it look quoted back to you?',
      risk: 'medium',
    },
    admissions: {
      reading: 'Admissions officers do check public posts. Anything ambiguous raises a question.',
      risk: 'medium',
    },
    rivals: {
      reading: 'A rival won’t assume good intent — the plainest reading is the one they’ll use.',
      risk: 'medium',
    },
  },
};

// Base reader cards that double as Lens perspectives.
const readerPerspective: Partial<Record<string, PerspectiveId>> = {
  employers: 'employers',
  'no-context': 'strangers',
  'close-friends': 'family',
};

// One line on who each base reader is. Perspective-only cards take their
// description from the Lens option instead.
const baseReaderDescriptions: Record<string, string> = {
  employers: 'Recruiters and managers screening applicants',
  classmates: 'People in your classes and clubs',
  'no-context': 'People who see one post without knowing you',
  'close-friends': 'People close to you who know the context',
};

// How wide each post audience and each sharing rule is, for the rule check.
// Work counts as public-level: colleagues aren't necessarily friends.
const audienceLevels: Record<Audience, number> = { Public: 2, Work: 2, Friends: 1 };
const ruleLevels: Record<SharingAudience, number> = { public: 2, friends: 1, private: 0 };
const ruleLabels: Record<SharingAudience, string> = { public: 'Public', friends: 'Friends', private: 'Private' };

const lowerRisk: Record<CheckRisk, CheckRisk> = { high: 'medium', medium: 'low', low: 'low' };

// Custom drafts have no authored readings, so a detected topic sharpens the
// readers most exposed to it. Location is the clear case: naming where you live
// and when you are out is a physical-safety concern, not just an image one.
const topicReaderOverrides: Partial<Record<TopicId, Record<string, Partial<PostReader>>>> = {
  location: {
    'no-context': {
      risk: 'high',
      reading:
        'With none of the backstory, a stranger now knows roughly where you live and when you are out.',
      riskReason:
        'The place and the routine together point at where you live and when to find you.',
    },
    employers: {
      risk: 'medium',
      reading:
        'Harmless on its face, but it shows where you live and when you leave — more than a manager needs.',
      riskReason: 'A manager learns your area and your routine, which a resume would never show.',
    },
  },
};

// Applies the detected topic's readings to a custom draft's base readers.
function withTopicReaders(result: DraftResult): DraftResult {
  const overrides = result.topicId ? topicReaderOverrides[result.topicId] : undefined;
  if (!overrides) return result;
  return {
    ...result,
    readers: result.readers.map(reader => (
      overrides[reader.id] ? { ...reader, ...overrides[reader.id] } : reader
    )),
  };
}

// A custom draft checked for Friends is seen by fewer people, so its generic
// risk rating steps down. Preset samples keep the risks authored for them.
function forAudience(result: DraftResult, audience: Audience): DraftResult {
  if (audience !== 'Friends') return result;
  const lensReadings = result.lensReadings
    ? Object.fromEntries(
        Object.entries(result.lensReadings).map(([id, reading]) => [
          id,
          reading ? { ...reading, risk: lowerRisk[reading.risk] } : reading,
        ]),
      ) as DraftResult['lensReadings']
    : undefined;
  return {
    ...result,
    readers: result.readers.map(reader => ({ ...reader, risk: lowerRisk[reader.risk] })),
    lensReadings,
  };
}

// Applies the saved Lens to the preset result: tags and reorders readers that
// match chosen perspectives, adds cards for the extra perspectives, swaps in
// topic-aware wording, and checks the draft against the Lens's sharing rules.
// Without a Lens the result is exactly the preset.
export function buildPostCheckResult(
  request: CheckPostRequest,
  lens: SavedLens | null,
): LensAwarePostCheckResult {
  const preset = resultsByDraft.find(entry => entry.draft === request.draft)?.result;
  // A custom draft still gets a topic when its wording matches one the Lens
  // watches, so the Lens note and topic-aware readings can fire. Presets win.
  const detected = preset ?? withTopicReaders({
    ...genericResult,
    topicId: detectTopic(request.draft, lens?.topicIds),
  });
  const base: DraftResult = preset ? detected : forAudience(detected, request.audience);
  if (!lens) return base;

  const topicInLens = !!base.topicId && lens.topicIds.includes(base.topicId);

  const mapped = base.readers.map(reader => {
    const perspectiveId = readerPerspective[reader.id];
    const inLens = !!perspectiveId && lens.perspectiveIds.includes(perspectiveId);
    return {
      ...reader,
      perspectiveId,
      inLens,
      description: reader.description ?? baseReaderDescriptions[reader.id],
      reading: (topicInLens && base.lensTopicReadings?.[reader.id]) || reader.reading,
    };
  });

  // Perspectives chosen in the Lens that have no base card get their own card.
  const extras: readonly PostReader[] = lens.perspectiveIds
    .filter(perspectiveId => !mapped.some(reader => reader.perspectiveId === perspectiveId))
    .map(perspectiveId => {
      const lensReading = base.lensReadings?.[perspectiveId];
      if (!lensReading) return null;
      const option = perspectiveOptions.find(entry => entry.id === perspectiveId);
      return {
        id: perspectiveId,
        label: option?.label ?? perspectiveId,
        description: option?.description,
        reading: lensReading.reading,
        risk: lensReading.risk,
        perspectiveId,
        inLens: true,
      };
    })
    .filter(Boolean) as readonly PostReader[];

  const readers = [
    ...mapped.filter(reader => reader.inLens),
    ...mapped.filter(reader => !reader.inLens),
    ...extras,
  ];

  // Rule check: is this draft's audience wider than the Lens allows for its topic?
  // Only topics the Lens actually watches can trigger the note; anything else
  // gets no note, and the private fix just says "Same post, smaller audience."
  let lensNote: string | undefined;
  let privateHint: string | undefined;
  let watchedTopic: string | undefined;
  if (base.topicId && topicInLens) {
    const topicLabel = topicOptions.find(option => option.id === base.topicId)?.label ?? 'this topic';
    watchedTopic = topicLabel;
    // Public and Work posts are governed by the public account's rules; Friends posts by the friends account.
    const account: LensAccount = request.audience === 'Friends' ? 'friends' : 'public';
    const rule = lens.rules[account][base.topicId];
    if (ruleLevels[rule] < audienceLevels[request.audience]) {
      lensNote = `Your Lens says keep ${topicLabel} to ${ruleLabels[rule]} on your ${account} account.`;
      privateHint = rule === 'friends'
        ? `Move to Friends — your Lens says keep ${topicLabel} there.`
        : `Move to Friends — closest option to your Lens's Private rule for ${topicLabel}.`;
    }
  }

  return { ...base, readers, lensNote, privateHint, watchedTopic };
}
