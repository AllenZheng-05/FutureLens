import { useEffect, useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import { BackHeader } from '../components/BackHeader';
import { InfoChip } from '../components/InfoChip';
import { PrimaryButton } from '../components/PrimaryButton';
import { SecondaryButton } from '../components/SecondaryButton';
import { TextButton } from '../components/TextButton';
import { theme } from '../theme';
import type { CheckPostRequest } from '../types/checkPost';

type Props = {
  post: CheckPostRequest;
  // True when the private-share fix moved the post to a smaller audience.
  audienceChanged: boolean;
  // True when a rewrite or context changed the words, so the original can come back.
  canRestore: boolean;
  // True while the original wording is shown in place of the fix.
  restored: boolean;
  onToggleOriginal: () => void;
  onBack: () => void;
  onDone: () => void;
};

// Figma: Check - 7 (Option 1). DP6 (C17): the post sits in a card with its
// platform and audience chips, so you can see exactly what you are about to
// paste and where. Copy is the one primary action; Done is secondary, stacked
// above it like Continue without changes / Fix this post on the reading page.
export function ReadyToShareScreen({
  post, audienceChanged, canRestore, restored, onToggleOriginal, onBack, onDone,
}: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copyPost() {
    await Clipboard.setStringAsync(post.draft);
    setCopied(true);
    AccessibilityInfo.announceForAccessibility('Post copied');
  }

  return (
    <View style={styles.screen}>
      <BackHeader title="Ready to share" onBack={onBack} backLabel="Back to the reading" />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <Text accessibilityRole="header" style={styles.title}>Ready to share</Text>
          {/* C12: say plainly that nothing is posted for you. */}
          <Text style={styles.subtitle}>
            Future Lens doesn’t post for you. Copy your post, then paste it into {post.platform}.
          </Text>
        </View>

        <View style={styles.postCard}>
          <View style={styles.chips}>
            <InfoChip label="Platform" value={post.platform} />
            <InfoChip label="Audience" value={post.audience} />
          </View>
          <Text style={styles.postLabel}>{restored ? 'Your original post' : 'Your post'}</Text>
          <Text selectable style={styles.postText}>{post.draft}</Text>
        </View>

        {/* C10: a rewrite replaced the post with no way back. This is a
            toggle, not a one-way undo, so the fix can be reapplied too. */}
        {canRestore && (
          <TextButton
            label={restored ? 'Use the fixed version again' : 'Restore my original'}
            accessibilityLabel={restored ? 'Use the fixed version again' : 'Restore my original post'}
            onPress={onToggleOriginal}
          />
        )}

        {audienceChanged && (
          <Text accessibilityLiveRegion="polite" style={styles.note}>
            Sharing with {post.audience} now, instead of the wider group you started with.
          </Text>
        )}
      </ScrollView>

      <View style={styles.action}>
        <SecondaryButton label="Done" accessibilityLabel="Done and back to your draft" onPress={onDone} />
        <PrimaryButton label={copied ? 'Copied ✓' : 'Copy post'} onPress={copyPost} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingHorizontal: theme.space.lg, paddingTop: theme.space.lg, paddingBottom: theme.space.xl, gap: theme.space.lg },
  intro: { gap: theme.space.sm },
  title: { color: theme.colors.heading, fontSize: 28, fontWeight: '700', lineHeight: 34, textAlign: 'center' },
  subtitle: { color: theme.colors.muted, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  postCard: {
    gap: theme.space.sm,
    padding: theme.space.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.md, marginBottom: theme.space.xs },
  postLabel: { color: theme.colors.primary, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  postText: { color: theme.colors.ink, fontSize: 16, lineHeight: 24 },
  note: { color: theme.colors.ink600, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  action: { paddingHorizontal: theme.space.lg, paddingVertical: theme.space.sm, gap: theme.space.sm },
});
