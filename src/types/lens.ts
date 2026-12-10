export type GoalId =
  | 'public-office' | 'career' | 'education' | 'creator'
  | 'background-check' | 'license' | 'business' | 'athletics'
  | 'other';

export type PerspectiveId = 'employers' | 'voters-press' | 'admissions' | 'strangers' | 'family' | 'rivals';

export type TopicId = 'politics' | 'jokes' | 'partying' | 'rants' | 'location' | 'opinions';

export type LensAccount = 'public' | 'friends';

export type SharingAudience = 'public' | 'friends' | 'private';

// Who should see each topic, kept separately for each account.
export type SharingRules = Record<LensAccount, Record<TopicId, SharingAudience>>;

export type LensOption<T extends string> = {
  id: T;
  label: string;
  // Short plain-language hint shown under the label on setup cards.
  description?: string;
};

export type GoalOption = LensOption<GoalId>;

// A Lens the user has saved from the summary.
export type SavedLens = {
  goalIds: readonly GoalId[];
  perspectiveIds: readonly PerspectiveId[];
  topicIds: readonly TopicId[];
  rules: SharingRules;
};
