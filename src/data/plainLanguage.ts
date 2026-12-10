// Plain-language subtitles for app terms that DP5 testers found to be jargon (G2):
// "Lens", "Footprint", "Perspectives", "Watching for". Kept in one place so the
// wording stays the same on every screen.

export const screenSubtitles = {
  check: 'See how different people could read your post before you share it.',
  myLens: 'Your goals and worries. Future Lens uses them to decide what to flag.',
  footprintResults: 'Old posts and details about you that anyone can find online.',
  lensSummary: 'Your Lens tells Future Lens what to flag for you. Check your choices — you can change them any time.',
} as const;

export const lensSectionDescriptions = {
  goals: 'What you’re working toward',
  perspectives: 'People whose view of your posts matters to you',
  topics: 'Topics Lens warns you about',
  sharing: 'Who should see posts on each topic',
} as const;

// What each part of the Lens changes, so its effect is clear (L8).
export const lensSectionEffects = {
  goals: 'Affects which Footprint items are marked as tied to your goals.',
  perspectives: 'Affects which readers a check shows first, and adds their cards.',
  topics: 'Affects which topics a check warns you about.',
  sharing: 'Affects the warning when a post reaches more people than your rule allows.',
} as const;

// When the Lens is used (L8) and what it never does (L5).
export const lensUsage = 'Used when you check a post or scan your footprint. Nothing runs in the background.';
export const lensOnlyWarns = 'Lens only warns you. It never changes your privacy settings.';
