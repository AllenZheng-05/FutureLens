import type { PostReader } from '../types/checkPost';

// Reader card labels read fine on a card ("No Context") but not in a sentence
// ("No Context may misread this"). These are the sentence forms.
const groupNames: Partial<Record<string, string>> = {
  'no-context': 'No-context readers',
  'close-friends': 'Close friends',
  'voters-press': 'Voters and the press',
};

export function readerGroupName(reader: Pick<PostReader, 'id' | 'label'>): string {
  return groupNames[reader.id] ?? reader.label;
}

// "A", "A and B", "A, B and C".
export function joinGroupNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
