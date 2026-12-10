import AsyncStorage from '@react-native-async-storage/async-storage';

import type { GoalId, LensAccount, PerspectiveId, SavedLens, SharingAudience, SharingRules, TopicId } from '../types/lens';
import { goalOptions } from './goalOptions';
import { accountOptions, defaultSharingRules, perspectiveOptions, sharingAudienceOptions, topicOptions } from './lensOptions';

// The saved Lens is kept on the phone so it survives an app restart (L1).
// Bump the version if SavedLens changes shape in a way the parser can't read.
const savedLensKey = 'futurelens/saved-lens/v1';

const goalIds = goalOptions.map(option => option.id);
const perspectiveIds = perspectiveOptions.map(option => option.id);
const topicIds = topicOptions.map(option => option.id);
const audienceIds = sharingAudienceOptions.map(option => option.id);

// Keeps known IDs only, in the order the options are listed, so a save from an
// older build (e.g. a removed goal) still loads instead of breaking the Lens.
function knownIds<T extends string>(value: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(value)) return [];
  return allowed.filter(id => value.includes(id));
}

function parseRules(value: unknown): SharingRules {
  const stored = (value && typeof value === 'object' ? value : {}) as Record<string, Record<string, unknown> | undefined>;
  const rules = {} as Record<LensAccount, Record<TopicId, SharingAudience>>;
  for (const { id: account } of accountOptions) {
    rules[account] = { ...defaultSharingRules[account] };
    for (const topic of topicIds) {
      const audience = stored[account]?.[topic];
      if (audienceIds.includes(audience as SharingAudience)) rules[account][topic] = audience as SharingAudience;
    }
  }
  return rules;
}

export function parseSavedLens(value: unknown): SavedLens | null {
  if (!value || typeof value !== 'object') return null;
  const stored = value as Record<string, unknown>;
  return {
    goalIds: knownIds<GoalId>(stored.goalIds, goalIds),
    perspectiveIds: knownIds<PerspectiveId>(stored.perspectiveIds, perspectiveIds),
    topicIds: knownIds<TopicId>(stored.topicIds, topicIds),
    rules: parseRules(stored.rules),
  };
}

// Resolves to null when nothing was saved or the stored value can't be read.
export async function loadSavedLens(): Promise<SavedLens | null> {
  try {
    const raw = await AsyncStorage.getItem(savedLensKey);
    return raw ? parseSavedLens(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

// Resolves to false if the phone couldn't store it; the Lens still works for this session.
export async function storeSavedLens(lens: SavedLens): Promise<boolean> {
  try {
    await AsyncStorage.setItem(savedLensKey, JSON.stringify(lens));
    return true;
  } catch {
    return false;
  }
}
