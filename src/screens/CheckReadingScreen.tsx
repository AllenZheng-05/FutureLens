import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BackHeader } from '../components/BackHeader';
import { riskLevelLabels } from '../components/RiskBadge';
import { FixActionSheet } from '../components/FixActionSheet';
import { HighlightedText } from '../components/HighlightedText';
import { PrimaryButton } from '../components/PrimaryButton';
import { RiskBadge } from '../components/RiskBadge';
import { SecondaryButton } from '../components/SecondaryButton';
import { TextButton } from '../components/TextButton';
import { audienceLabel, platformLabel } from '../data/checkLabels';
import { theme } from '../theme';
import type { CheckPostRequest, CheckRisk, FixKind, LensAwarePostCheckResult } from '../types/checkPost';
import { checkRiskRank } from '../types/checkPost';

type Props = {
  request: CheckPostRequest;
  result: LensAwarePostCheckResult;
  // Set when the draft's audience is wider than the Lens's sharing rule.
  lensNote?: string;
  // Explains the private fix in terms of the Lens rule; shown in the fix sheet.
  privateHint?: string;
  onBack: () => void;
  onContinueUnchanged: () => void;
  onChooseFix: (kind: FixKind) => void;
  // True when the saved Lens differs from the snapshot this check used.
  lensChanged?: boolean;
  onCheckAgain?: () => void;
};

const riskRank = checkRiskRank;

const riskLabels: Record<CheckRisk, string> = { high: 'High', medium: 'Medium', low: 'Low' };

// Used when a reader has no authored explanation, e.g. a card added by the Lens.
const riskFallbacks: Record<CheckRisk, string> = {
  high: 'A reader could take this the wrong way without more context.',
  medium: 'A reader might hesitate or ask what you meant.',
  low: 'Readers are likely to take it as intended.',
};

// Figma: Check - 5. Reader cards with the selected reader's interpretation shown
// inline (instead of Check - 5b1's popup), plus the dashed draft preview.
export function CheckReadingScreen({
  request, result, lensNote, privateHint, onBack, onContinueUnchanged, onChooseFix,
  lensChanged = false, onCheckAgain,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(
    // Open on the reader with the biggest concern.
    [...result.readers].sort((a, b) => riskRank[b.risk] - riskRank[a.risk])[0]?.id ?? 'employers',
  );
  const [showFixSheet, setShowFixSheet] = useState(false);
  const selected = result.readers.find(reader => reader.id === selectedId) ?? result.readers[0];

  return (
    <View style={styles.screen}>
      <BackHeader title="How this could be read" onBack={onBack} backLabel="Back to draft" />

      <ScrollView contentContainerStyle={styles.content}>
        {/* DP6 (C16): results keep the Lens from check time so they don't
            shift mid-review; this banner says when that Lens is out of date. */}
        {lensChanged && (
          <View accessibilityLiveRegion="polite" style={styles.staleBanner}>
            <Text style={styles.staleText}>Your Lens changed since this check.</Text>
            {onCheckAgain && (
              <TextButton
                label="Check again"
                accessibilityLabel="Check again with your current Lens"
                compact
                onPress={onCheckAgain}
              />
            )}
          </View>
        )}

        <View accessibilityRole="radiogroup" accessibilityLabel="How this could be read" style={styles.grid}>
          {result.readers.map(reader => {
            const selectedReader = reader.id === selected?.id;
            return (
              <Pressable
                key={reader.id}
                accessibilityRole="radio"
                accessibilityLabel={`${reader.label}${reader.inLens ? ', in your Lens' : ''}: ${reader.risk} concern`}
                accessibilityState={{ checked: selectedReader }}
                onPress={() => setSelectedId(reader.id)}
                style={({ pressed }) => [
                  styles.readerCard,
                  reader.inLens && styles.lensReaderCard,
                  selectedReader && styles.selectedReaderCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.readerText}>
                  <Text numberOfLines={2} style={styles.readerLabel}>{reader.label}</Text>
                  {reader.inLens && <Text style={styles.lensTag}>In your Lens</Text>}
                </View>
                <View accessible={false} style={styles.riskTag}>
                  <View style={[styles.dot, { backgroundColor: theme.colors[`${reader.risk}Dot`] }]} />
                  <Text style={[styles.riskTagLabel, { color: theme.colors[`${reader.risk}Text`] }]}>
                    {riskLevelLabels[reader.risk]}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {selected && (
          <View accessibilityLiveRegion="polite" style={styles.interpretation}>
            <View style={styles.interpretationHead}>
              <Text style={styles.readerTitle}>{selected.label}</Text>
              <RiskBadge risk={selected.risk} compact />
            </View>
            {selected.description && (
              <Text style={styles.readerDescription}>{selected.description}</Text>
            )}
            <Text style={styles.reading}>{selected.reading}</Text>
            <Text style={styles.riskWhy}>
              <Text style={[styles.riskWhyLead, { color: theme.colors[`${selected.risk}Text`] }]}>
                Why {riskLabels[selected.risk]}:
              </Text>
              {' '}
              {selected.riskReason ?? riskFallbacks[selected.risk]}
            </Text>
          </View>
        )}

        {lensNote && (
          <View accessibilityLiveRegion="polite" style={styles.lensNote}>
            <Text style={styles.lensNoteLabel}>Your Lens</Text>
            <Text style={styles.lensNoteText}>{lensNote}</Text>
          </View>
        )}

        <View style={styles.draftMeta}>
          <View style={styles.metaItem}>
            <Text style={styles.draftMetaLabel}>Platform</Text>
            <View style={styles.metaChip}>
              <Text style={styles.metaChipText}>{platformLabel(request)}</Text>
            </View>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.draftMetaLabel}>Audience</Text>
            <View style={styles.metaChip}>
              <Text style={styles.metaChipText}>
                {audienceLabel(request.platform, request.audience)}
              </Text>
            </View>
          </View>
          {result.watchedTopic && (
            <View style={styles.metaItem}>
              <Text style={styles.draftMetaLabel}>Topic</Text>
              <View style={styles.metaChip}>
                <Text style={styles.metaChipText}>{result.watchedTopic}</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.draftBox}>
          <HighlightedText
            text={request.draft}
            terms={result.flaggedWords ?? []}
            style={styles.draftText}
          />
          {result.flaggedWords && result.flaggedWords.length > 0 && (
            <Text style={styles.highlightCaption}>
              Highlighted words are the ones readers flagged.
            </Text>
          )}
        </View>

      </ScrollView>

      {/* DP6 (C13): both choices live together in the bottom bar, secondary
          directly above primary, so the unchanged path is always in the same
          place instead of floating at the end of the scroll. */}
      <View style={styles.action}>
        <SecondaryButton
          label="Continue without changes"
          accessibilityHint="Keeps your post as written. Future Lens doesn't post it for you."
          onPress={onContinueUnchanged}
        />
        <PrimaryButton label="Fix this post" onPress={() => setShowFixSheet(true)} />
      </View>

      <FixActionSheet
        visible={showFixSheet}
        hasRewrites={result.rewrites.length > 0}
        hasContexts={result.contexts.length > 0}
        descriptions={{
          rewrite: 'A fresh way to say it. Your post is replaced.',
          context: 'Your post stays as written. A clarifying line is added at the end.',
          edit: 'Back to your draft to change the words yourself, then check again.',
          private: privateHint ?? 'Same post, smaller audience.',
        }}
        onSelect={(kind) => {
          setShowFixSheet(false);
          onChooseFix(kind);
        }}
        onCancel={() => setShowFixSheet(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingHorizontal: theme.space.lg, paddingTop: theme.space.md, paddingBottom: theme.space.xl, gap: theme.space.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.sm },
  readerCard: {
    width: '48%',
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
    paddingHorizontal: theme.space.md,
    paddingVertical: 10,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 14,
  },
  selectedReaderCard: { backgroundColor: theme.colors.chipFill, borderColor: theme.colors.primary },
  lensReaderCard: { borderColor: theme.colors.primary },
  readerText: { flex: 1, minWidth: 0, gap: 1 },
  readerLabel: { color: theme.colors.ink, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  lensTag: { color: theme.colors.primary, fontSize: 10, fontWeight: '600', lineHeight: 13 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  riskTag: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  riskTagLabel: { fontSize: 12, fontWeight: '600', lineHeight: 16 },
  interpretation: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
    gap: theme.space.sm,
  },
  interpretationHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm },
  readerTitle: { color: theme.colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  readerDescription: { color: theme.colors.muted, fontSize: 13, lineHeight: 18 },
  reading: { color: theme.colors.ink600, fontSize: 14, lineHeight: 21 },
  staleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.md,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.card,
    backgroundColor: theme.colors.mediumFill,
  },
  staleText: { flex: 1, color: theme.colors.mediumText, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  riskWhy: {
    color: theme.colors.ink600,
    fontSize: 14,
    lineHeight: 21,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.space.sm,
    marginTop: theme.space.xs,
  },
  riskWhyLead: { fontWeight: '700' },
  lensNote: {
    backgroundColor: theme.colors.chipFill,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
    gap: theme.space.xs,
  },
  lensNoteLabel: { color: theme.colors.primary, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  lensNoteText: { color: theme.colors.ink, fontSize: 14, lineHeight: 20 },
  draftMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.space.lg,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  draftMetaLabel: { color: theme.colors.muted, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  metaChip: {
    minHeight: 28,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.colors.chipFill,
  },
  metaChipText: { color: theme.colors.primary, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  draftBox: {
    minHeight: 160,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: theme.colors.accountBorder,
    borderRadius: theme.radius.card,
    padding: theme.space.lg,
    gap: theme.space.sm,
  },
  draftText: { color: theme.colors.ink, fontSize: 16, lineHeight: 24 },
  highlightCaption: { color: theme.colors.muted, fontSize: 12, lineHeight: 17 },
  action: { paddingHorizontal: theme.space.lg, paddingVertical: theme.space.sm, gap: theme.space.sm },
  pressed: { opacity: 0.75 },
});
