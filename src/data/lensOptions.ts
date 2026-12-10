import type { LensAccount, LensOption, PerspectiveId, SharingAudience, SharingRules, TopicId } from '../types/lens';

// Fixed choices from the Lens setup Step 2 and Step 3 frames on the Figma board.
export const perspectiveOptions: readonly LensOption<PerspectiveId>[] = [
  { id: 'employers', label: 'Future employers', description: 'Recruiters and managers screening applicants' },
  { id: 'voters-press', label: 'Voters & press', description: 'Voters and reporters looking into your past' },
  { id: 'admissions', label: 'Admissions officers', description: 'Schools and programs reviewing applications' },
  { id: 'strangers', label: 'Strangers with no context', description: 'People who see one post without knowing you' },
  { id: 'family', label: 'Family', description: 'Parents, relatives and others close to home' },
  { id: 'rivals', label: 'Old rivals', description: 'People who might use old posts against you' },
];

export const topicOptions: readonly LensOption<TopicId>[] = [
  { id: 'politics', label: 'Politics', description: 'Elections, candidates, policies and protests' },
  { id: 'jokes', label: 'Jokes & sarcasm', description: 'Humor that could read as serious out of context' },
  { id: 'partying', label: 'Partying', description: 'Drinking, nightlife and party photos' },
  { id: 'rants', label: 'Rants about people', description: 'Complaints that name or point at someone' },
  { id: 'location', label: 'Location', description: 'Places you live, work or visit often' },
  { id: 'opinions', label: 'Opinions that may change', description: 'Strong takes you might not hold in a few years' },
];

// Step 4 ("Who should see what?") choices. The descriptions say what each
// account is and which checks use its rules (L5): Public and Work posts are
// checked against the public account, Friends posts against the friends account.
export const accountOptions: readonly LensOption<LensAccount>[] = [
  {
    id: 'public',
    label: 'Public account',
    description: 'A profile anyone can find, like a public Instagram or LinkedIn. Used when you check a Public or Work post.',
  },
  {
    id: 'friends',
    label: 'Friends account',
    description: 'A private profile only people you approve can see. Used when you check a Friends post.',
  },
];

// Legend for the Public / Friends / Private rule on each topic (L5).
export const sharingAudienceOptions: readonly LensOption<SharingAudience>[] = [
  { id: 'public', label: 'Public', description: 'Fine for anyone to see' },
  { id: 'friends', label: 'Friends', description: 'Only for people you approve' },
  { id: 'private', label: 'Private', description: 'Keep it to yourself. Lens warns before you share it anywhere' },
];

// Topics that can follow someone for years, named as they read in a sentence.
// Setting one of these to Public shows a caution on Step 4 (L6).
export const sensitiveTopicPhrases: Partial<Record<TopicId, string>> = {
  politics: 'Political posts',
  partying: 'Party posts',
  rants: 'Rants about people',
  location: 'Posts that show where you are',
};

// Fixed starting suggestions. No topic starts at Public; Politics and Partying
// start at Friends on both accounts (L6). The friends account allows a little more.
export const defaultSharingRules: SharingRules = {
  public: { politics: 'friends', jokes: 'friends', partying: 'friends', rants: 'private', location: 'private', opinions: 'friends' },
  friends: { politics: 'friends', jokes: 'friends', partying: 'friends', rants: 'private', location: 'private', opinions: 'friends' },
};
