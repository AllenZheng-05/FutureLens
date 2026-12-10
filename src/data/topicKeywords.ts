import type { TopicId } from '../types/lens';

// Wording that suggests a Lens topic in a draft the user wrote. Phrases and
// emoji match anywhere; single words must stand alone, so "vote" doesn't fire
// inside "devoted" and "party" doesn't fire inside "partition".
const topicKeywords: Record<TopicId, readonly string[]> = {
  politics: [
    'election', 'vote', 'senator', 'president', 'congress', 'campaign', 'policy',
    'protest', 'government', 'democrat', 'republican', 'ballot', 'immigration',
  ],
  jokes: [
    'lol', 'lmao', 'jk', 'joking', 'kidding', 'sarcasm', 'sarcastic', 'joke',
    'prank', '😂', '🤣', '😅',
  ],
  partying: [
    'party', 'drunk', 'beer', 'wine', 'shots', 'club', 'night out', 'hangover',
    'bar crawl', 'pregame', 'party bus',
  ],
  rants: [
    'hate', 'annoying', 'stupid', 'idiot', 'worst', 'sick of', 'fed up', 'rant',
    'unfollow', 'trash', 'ridiculous',
  ],
  location: [
    'street', 'apartment', 'address', 'neighborhood', 'downtown', 'campus',
    'my place', 'home', 'gym', 'cafe', 'coffee shop', 'trail', 'commute',
    'route', 'dorm', 'roommate',
  ],
  opinions: [
    'i think', 'in my opinion', 'i believe', 'should be banned', 'overrated',
    'underrated', 'hot take', 'unpopular opinion', 'change my mind', 'honestly',
  ],
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matches(term: string, draft: string) {
  // Letters-only terms get word boundaries and an optional plural; mixed
  // terms (phrases, emoji) are matched as written.
  if (/^[a-z ]+$/i.test(term)) {
    const pattern = escapeRegExp(term).replace(/ /g, '\\s+');
    return new RegExp(`(^|[^a-z0-9])${pattern}s?(?=[^a-z0-9]|$)`, 'i').test(draft);
  }
  return draft.toLowerCase().includes(term.toLowerCase());
}

// Picks the topic with the most keyword hits; undefined when nothing matches.
// A topic the Lens watches wins a tie or near-tie, because the Lens only
// reacts to topics the user chose.
export function detectTopic(draft: string, watched: readonly TopicId[] = []): TopicId | undefined {
  const counts = {} as Record<TopicId, number>;
  let best: TopicId | undefined;
  let bestCount = 0;
  (Object.keys(topicKeywords) as TopicId[]).forEach((topicId) => {
    const count = topicKeywords[topicId].filter(term => matches(term, draft)).length;
    counts[topicId] = count;
    if (count > bestCount) {
      best = topicId;
      bestCount = count;
    }
  });

  const watchedHit = watched
    .map(topicId => ({ topicId, count: counts[topicId] }))
    .filter(entry => entry.count > 0)
    .sort((a, b) => b.count - a.count)[0];
  if (watchedHit && watchedHit.count >= bestCount) return watchedHit.topicId;
  return best;
}
