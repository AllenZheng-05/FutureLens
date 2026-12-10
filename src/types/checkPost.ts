import type { PerspectiveId, TopicId } from './lens';

export const platforms = ['LinkedIn', 'Instagram', 'Other'] as const;
export const audiences = ['Public', 'Friends', 'Work'] as const;

export type Platform = (typeof platforms)[number];
export type Audience = (typeof audiences)[number];

// UI-to-feature boundary. The UI does not generate interpretations or store posts.
export type CheckPostRequest = {
  draft: string;
  platform: Platform;
  // Name typed when the platform is "Other"; shown on the results.
  platformOther?: string;
  audience: Audience;
};

export type CheckRisk = 'high' | 'medium' | 'low';

// One reader card on the "How this could be read" page. Cards that map to a
// perspective chosen in My Lens are tagged inLens and sorted to the front.
export type PostReader = {
  id: string;
  label: string;
  // One line on who this reader is, shown under their name.
  description?: string;
  reading: string;
  risk: CheckRisk;
  // Why this reader landed on their rating, shown under the reading.
  riskReason?: string;
  perspectiveId?: PerspectiveId;
  inLens?: boolean;
};

// A preset fix: a rewrite, or the draft with context added. Options carry the
// risk the post is left at, and why explains the problem the option solves.
export type FixOption = {
  id: string;
  text: string;
  risk?: CheckRisk;
  why?: string;
};

// Which fix the user picked from the sheet.
// 'edit' returns to the composer with the draft so the user rewords it themselves.
export type FixKind = 'rewrite' | 'context' | 'edit' | 'private';

// Severity ordering, for comparing the original draft against a fix option.
export const checkRiskRank: Record<CheckRisk, number> = { high: 2, medium: 1, low: 0 };

// Preset demo analysis. Real analysis is owned by the check/results flow, not the UI.
export type PostCheckResult = {
  readers: readonly PostReader[];
  rewrites: readonly FixOption[];
  contexts: readonly FixOption[];
  // The sharing-rules topic this draft falls under, if any.
  topicId?: TopicId;
  // Words readers flagged, highlighted in the draft on the reading page.
  flaggedWords?: readonly string[];
};

// Result after the saved Lens has been applied to it.
export type LensAwarePostCheckResult = PostCheckResult & {
  // Shown on the reading page when the draft's audience is wider than the
  // Lens's sharing rule for its topic.
  lensNote?: string;
  // Explains the "Share somewhere more private" fix in terms of the Lens rule.
  privateHint?: string;
  // Label of the draft's topic when the saved Lens watches it, so detection is
  // visible even when the audience already fits the rule.
  watchedTopic?: string;
};
