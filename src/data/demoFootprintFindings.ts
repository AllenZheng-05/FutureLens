import { demoAccounts } from './demoAccounts';
import type { DemoAccountId, DemoFootprintFinding, FindingFilter } from '../types/footprint';

export const findingFilters: readonly { id: FindingFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'posts', label: 'Your posts' },
  { id: 'tagged', label: 'Tagged by others' },
  { id: 'mentions', label: 'Mentions' },
  { id: 'directories', label: 'Directories' },
];

// Fictional metadata and findings. Findings with an accountId only appear when that demo
// account was selected for the scan; the rest come from the open web and always appear.
export const demoScannedSites = 3;

// Titles lead with what is exposed so the list can be scanned without opening items
// (DP5 fix). Some findings only match other goals, so the goal toggle is meaningful.
// Details for system-post and directory-listing follow Figma (Footprint - 6 and 10).
export const demoFootprintFindings: readonly DemoFootprintFinding[] = [
  {
    id: 'system-post',
    title: '“Burn the whole system down” in your 2021 post',
    source: 'Your post',
    reason: 'Could be read as a call for violence',
    category: 'posts',
    accountId: 'public',
    risk: 'high',
    suggestedAction: 'delete',
    goalIds: ['public-office', 'background-check'],
    detail: {
      kind: 'post',
      text: 'someone should burn the whole system down',
      date: 'Mar 2021',
      visibility: 'Public',
      whyFlagged: 'Could be read as a call for violence.',
      quote: 'Candidate once said ‘burn the system down’',
      whereFound: 'Your public profile · Search results for your name',
    },
  },
  {
    id: 'argument-thread',
    title: 'Calling a classmate “clueless” in a 2020 thread',
    source: 'Your post',
    reason: 'Reads as bullying without the rest of the thread',
    category: 'posts',
    accountId: 'public',
    risk: 'high',
    suggestedAction: 'delete',
    goalIds: ['public-office', 'license'],
    detail: {
      kind: 'post',
      text: 'honestly you’re the most clueless person in our whole class, nobody listens to you',
      date: 'Oct 2020',
      visibility: 'Public',
      whyFlagged: 'Reads as bullying a classmate by name, without the rest of the thread.',
      quote: 'Student leader called a classmate ‘clueless’',
      whereFound: 'Replies on your public profile',
    },
  },
  {
    id: 'directory-listing',
    title: 'Your city and age on a people-search site',
    source: 'Data directory',
    reason: 'Anyone who searches your name sees it',
    category: 'directories',
    risk: 'high',
    suggestedAction: 'request-removal',
    goalIds: ['public-office'],
    detail: {
      kind: 'listing',
      site: 'PeopleFinder',
      page: 'peoplefinder.example/jordan-j',
      fields: [
        { label: 'Name', value: 'Jordan J.' },
        { label: 'Age', value: '20' },
        { label: 'City', value: 'Dallas, TX' },
      ],
      whyFlagged: 'Shows your city and age to anyone who searches your name.',
      whereFound: 'Search results for your name.',
    },
  },
  {
    id: 'party-photo',
    title: 'Drinking photo tagged with your name by @sam.k',
    source: 'Tagged by others',
    reason: 'Employers may find it when they search you',
    category: 'tagged',
    accountId: 'public',
    risk: 'medium',
    suggestedAction: 'untag',
    goalIds: ['career', 'background-check', 'athletics'],
    detail: {
      kind: 'post',
      text: 'last night got out of hand 😂 @jordan.j',
      date: 'Aug 2022',
      visibility: 'Public · posted by @sam.k',
      whyFlagged: 'Shows you at a party with drinks, tagged by name.',
      quote: 'Photos show candidate partying in college',
      whereFound: 'Your tagged photos · @sam.k’s profile',
    },
  },
  {
    id: 'news-comment',
    title: 'Calling voters “idiots” in a 2022 news comment',
    source: 'Mention',
    reason: 'Shows up in search results for your name',
    category: 'mentions',
    risk: 'medium',
    suggestedAction: 'ask-removal',
    goalIds: ['public-office', 'business'],
    detail: {
      kind: 'post',
      text: 'anyone who votes for this budget is an idiot',
      date: 'May 2022',
      visibility: 'Public · local news site',
      whyFlagged: 'Insults voters on a political issue.',
      quote: 'Candidate called voters ‘idiots’',
      whereFound: 'Comments on a local news article',
      removal: { site: 'Metro Daily', page: 'metrodaily.example/city-budget-vote#comments' },
    },
  },
  {
    id: 'public-rant',
    title: 'Video rant about your old manager',
    source: 'Your post',
    reason: 'Employers may read it as how you talk about a team',
    category: 'posts',
    accountId: 'video',
    risk: 'medium',
    suggestedAction: 'private',
    goalIds: ['career', 'business'],
    detail: {
      kind: 'post',
      text: 'my manager at the coffee shop is the worst, counting down the minutes till I quit',
      date: 'Jan 2023',
      visibility: 'Public',
      whyFlagged: 'An employer could read this as how you talk about a team.',
      whereFound: 'Your public profile',
    },
  },
  {
    id: 'location-tag',
    title: 'Your old home address in a tagged group photo',
    source: 'Tagged by others',
    reason: 'Public on @lena.r’s profile',
    category: 'tagged',
    accountId: 'friends',
    risk: 'medium',
    suggestedAction: 'untag',
    goalIds: ['public-office'],
    detail: {
      kind: 'post',
      text: 'roommates reunion 🏠 at Maple St Apartments',
      date: 'Jun 2021',
      visibility: 'Public · posted by @lena.r',
      whyFlagged: 'The location tag points to your old home address.',
      whereFound: 'Your tagged photos · Map search',
    },
  },
  {
    id: 'outdated-opinion',
    title: '“Student government is a waste of time” in a 2019 post',
    source: 'Your post',
    reason: 'Contradicts your current role',
    category: 'posts',
    accountId: 'friends',
    risk: 'low',
    suggestedAction: 'delete',
    goalIds: ['public-office'],
    detail: {
      kind: 'post',
      text: 'student government is a waste of time, nothing ever changes',
      date: 'Sep 2019',
      visibility: 'Friends',
      whyFlagged: 'Contradicts your current role in student government.',
      quote: 'Student leader once called student government ‘a waste of time’',
      whereFound: 'Your friends account · Anyone a friend shares it with',
    },
  },
  {
    id: 'event-recap',
    title: 'Your full name and school in a food-drive recap',
    source: 'Mention',
    reason: 'Positive, but links your name to your school',
    category: 'mentions',
    risk: 'low',
    suggestedAction: 'keep',
    goalIds: ['public-office', 'athletics'],
    detail: {
      kind: 'post',
      text: 'Thanks to Jordan J. from the university for helping run the food drive!',
      date: 'Nov 2023',
      visibility: 'Public · community blog',
      whyFlagged: 'Links your full name to your school. Mostly positive.',
      whereFound: 'Community blog · Search results for your name',
      removal: { site: 'Northside Community Blog', page: 'northside.example/food-drive-recap' },
    },
  },
  {
    id: 'phone-number',
    title: 'Your phone number in a 2020 textbook sale post',
    source: 'Your post',
    reason: 'Anyone can see and save it',
    category: 'posts',
    accountId: 'public',
    risk: 'high',
    suggestedAction: 'edit',
    goalIds: ['education'],
    detail: {
      kind: 'post',
      text: 'selling my old textbooks, text me at 214-555-0142',
      date: 'Aug 2020',
      visibility: 'Public',
      whyFlagged: 'Anyone can see and save your phone number.',
      whereFound: 'Your public profile',
    },
  },
  {
    id: 'hobby-directory',
    title: 'Your email address on a hobby site profile',
    source: 'Data directory',
    reason: 'Anyone can find and save it',
    category: 'directories',
    risk: 'medium',
    suggestedAction: 'request-removal',
    goalIds: ['creator'],
    detail: {
      kind: 'listing',
      site: 'HobbyHub',
      page: 'hobbyhub.example/members/jordanj',
      fields: [
        { label: 'Name', value: 'Jordan J.' },
        { label: 'Email', value: 'jordan.j@example.com' },
        { label: 'Interests', value: 'Chess, debate' },
      ],
      whyFlagged: 'Shows your email address to anyone.',
      whereFound: 'HobbyHub member search.',
    },
  },
  {
    id: 'weekend-photo',
    title: 'Board game night photo tagged by @max.t',
    source: 'Tagged by others',
    reason: 'Casual photo, nothing sensitive',
    category: 'tagged',
    accountId: 'photos',
    risk: 'low',
    suggestedAction: 'keep',
    goalIds: ['creator'],
    detail: {
      kind: 'post',
      text: 'board game night with the crew 🎲',
      date: 'Feb 2024',
      visibility: 'Friends · posted by @max.t',
      whyFlagged: 'Only friends can see it, and nothing in it is sensitive.',
      whereFound: 'Your tagged photos',
    },
  },
];

// Findings from the accounts chosen for the scan, plus everything from the open web.
export function findingsForAccounts(accountIds: readonly DemoAccountId[]) {
  return demoFootprintFindings.filter(finding => !finding.accountId || accountIds.includes(finding.accountId));
}

// The From filter: a scanned account, or 'web' for the open web.
export type FindingSourceFilter = 'all' | DemoAccountId | 'web';

export function findingSourceId(finding: DemoFootprintFinding): DemoAccountId | 'web' {
  return finding.accountId ?? 'web';
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Fixture dates look like "Mar 2021"; listings have none.
function findingMonthIndex(finding: DemoFootprintFinding) {
  if (finding.detail.kind !== 'post') return undefined;
  const [month, year] = finding.detail.date.split(' ');
  const monthIndex = months.indexOf(month);
  return monthIndex < 0 || !year ? undefined : Number(year) * 12 + monthIndex;
}

// Sort by Newest: dated items newest first, undated listings at the end.
export function sortFindingsByNewest(findings: readonly DemoFootprintFinding[]) {
  return [...findings].sort((a, b) => (findingMonthIndex(b) ?? -1) - (findingMonthIndex(a) ?? -1));
}

// Card meta line, e.g. "Your post · @jordan.advocates · Mar 2021" or "Data directory · PeopleFinder".
export function findingSourceLine(finding: DemoFootprintFinding) {
  const { detail } = finding;
  const where = detail.kind === 'listing'
    ? detail.site
    : demoAccounts.find(account => account.id === finding.accountId)?.subtitle ?? 'Open web';
  return [finding.source, where, detail.kind === 'post' ? detail.date : undefined].filter(Boolean).join(' · ');
}
