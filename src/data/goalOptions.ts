import type { GoalId, GoalOption } from '../types/lens';

// Fixed choices: the first four come from the Lens - 2 Figma frame; the next four
// were added in DP6 because testers found the list too narrow (L10). "Something
// else" stays last. Custom typed goals are out of scope (see DP6_TASKS.md).
export const goalOptions: readonly GoalOption[] = [
  { id: 'public-office', label: 'Run for office someday', description: 'Elected roles, campaigns or public service' },
  { id: 'career', label: 'Land an internship or job', description: 'Applications, interviews and background checks' },
  { id: 'education', label: 'Get into a program or school', description: 'College, grad school, scholarships or programs' },
  { id: 'creator', label: 'Build a creator brand', description: 'Growing an audience, sponsors and partnerships' },
  { id: 'background-check', label: 'Pass a background check', description: 'Government jobs, the military or a security clearance' },
  { id: 'license', label: 'Earn a professional license', description: 'Law, medicine, nursing, teaching or finance' },
  { id: 'business', label: 'Start a business', description: 'Customers, clients and investors' },
  { id: 'athletics', label: 'Play sports at the next level', description: 'College recruiters, teams and sponsors' },
  { id: 'other', label: 'Something else', description: 'Any other future you want to protect' },
];

// How each goal reads in "Checks now focus on ...".
const goalFocus: Record<GoalId, string> = {
  'public-office': 'running for office',
  career: 'landing an internship or job',
  education: 'getting into a program or school',
  creator: 'building a creator brand',
  'background-check': 'passing a background check',
  license: 'earning a professional license',
  business: 'starting a business',
  athletics: 'playing sports at the next level',
  other: 'what matters to you',
};

export function describeLensFocus(goalIds: readonly GoalId[]) {
  const phrases = goalOptions.filter(goal => goalIds.includes(goal.id)).map(goal => goalFocus[goal.id]);
  if (phrases.length === 0) return 'what matters to you';
  if (phrases.length === 1) return phrases[0];
  return `${phrases.slice(0, -1).join(', ')} and ${phrases[phrases.length - 1]}`;
}
