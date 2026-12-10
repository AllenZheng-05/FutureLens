import type { GoalId } from './lens';

export type DemoAccountId ='public' | 'friends' | 'video' | 'photos' | 'career';

export type DemoAccount = {
  id: DemoAccountId;
  label: string;
  subtitle: string;
  available: boolean;
  initiallySelected: boolean;
};

// UI preview settings only; this does not grant access to any external service.
export type DemoScanRequest = {
  accountIds: readonly DemoAccountId[];
  access: 'read-only';
};

export type FindingRisk = 'high' | 'medium' | 'low';
export type FindingCategory = 'posts' | 'tagged' | 'mentions' | 'directories';
export type FindingFilter = 'all' | FindingCategory;

// Review item content (Figma: Footprint - 6 for posts, tags and mentions; Footprint - 10 for listings).
export type PostFindingDetail = {
  kind: 'post';
  text: string;
  date: string;
  visibility: string;
  whyFlagged: string;
  quote?: string;
  whereFound: string;
  // Set for mentions on other sites: where Ask for removal sends its request.
  removal?: { site: string; page: string };
};

export type ListingFindingDetail = {
  kind: 'listing';
  site: string;
  page: string;
  fields: readonly { label: string; value: string }[];
  whyFlagged: string;
  whereFound: string;
};

export type FindingDetail = PostFindingDetail | ListingFindingDetail;

// Choices listed on Review item (Figma: Footprint - 7 and 11, moved inline from the action sheet).
export type FindingAction = 'edit' | 'private' | 'delete' | 'keep' | 'untag' | 'ask-removal' | 'ignore' | 'request-removal';

export type FindingActionOption = {
  id: FindingAction;
  label: string;
  description: string;
  destructive?: boolean;
};

// What happened to a finding once the user acted on it. Kept in app state only.
// Kept, ignored and dismissed findings are reviewed but still out there; the rest are fixed.
export type Resolution = 'private' | 'deleted' | 'kept' | 'ignored' | 'dismissed' | 'edited' | 'untagged' | 'removal-requested';

export type ResolutionNotice = { findingId: string; resolution: Resolution };

export type DemoFootprintFinding = {
  id: string;
  title: string;
  source: string;
  // One line shown on the results card, so the reason is visible before opening it.
  reason: string;
  category: FindingCategory;
  // The connected account it was found on; undefined for the open web (always scanned).
  accountId?: DemoAccountId;
  risk: FindingRisk;
  // Shown on the results card and marked on Review item.
  suggestedAction: FindingAction;
  // Lens goals this finding matters for; the Review item chip names the first active one.
  goalIds: readonly GoalId[];
  detail: FindingDetail;
};
