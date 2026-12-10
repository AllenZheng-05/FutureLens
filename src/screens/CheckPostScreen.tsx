
import { useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabs } from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PrimaryButton } from '../components/PrimaryButton';
import { Snackbar } from '../components/Snackbar';
import { audienceLabel } from '../data/checkLabels';
import { sampleDrafts } from '../data/sampleDrafts';
import { screenSubtitles } from '../data/plainLanguage';
import { theme } from '../theme';
import { audiences, platforms } from '../types/checkPost';
import type { Audience, CheckPostRequest, Platform as SharingPlatform } from '../types/checkPost';

type Props = {
  onCheck: (request: CheckPostRequest) => void;
  // Seed for a remount, e.g. when a rewrite from the results page replaces the draft.
  initialRequest?: CheckPostRequest;
  onTabPress?: (tab: Tab) => void;
  availableTabs?: readonly Tab[];
};

type Notice = { message: string; undo: () => void };
type Sample = (typeof sampleDrafts)[number];

function ChoiceGroup<T extends string>({
  label, options, value, onChange, optionLabel,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  // Display name when the platform uses different wording from the stored value.
  optionLabel?: (value: T) => string;
}) {
  return (
    <View style={styles.choiceSection}>
      <Text accessibilityRole="header" style={styles.sectionLabel}>{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.choices}>
        {options.map((option) => {
          const selected = option === value;
          const text = optionLabel ? optionLabel(option) : option;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={`${label}: ${text}`}
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(option)}
              style={({ pressed }) => [
                styles.chip,
                selected && styles.selectedChip,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.chipLabel, selected && styles.selectedChipLabel]}>
                {text}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function CheckPostScreen({ onCheck, initialRequest, onTabPress, availableTabs }: Props) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(initialRequest?.draft ?? '');
  const [platform, setPlatform] = useState<SharingPlatform>(initialRequest?.platform ?? 'LinkedIn');
  const [platformOther, setPlatformOther] = useState(initialRequest?.platformOther ?? '');
  const [audience, setAudience] = useState<Audience>(initialRequest?.audience ?? 'Public');
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pendingSample, setPendingSample] = useState<Sample | null>(null);
  const needsPlatformName = platform === 'Other' && platformOther.trim().length === 0;
  const canCheck = draft.trim().length > 0 && !needsPlatformName;

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  function loadSample(sample: Sample) {
    const previous = { draft, platform, audience };
    setDraft(sample.draft);
    setPlatform(sample.platform);
    setAudience(sample.audience);
    setNotice({
      message: `${sample.title} sample loaded`,
      undo: () => {
        setDraft(previous.draft);
        setPlatform(previous.platform);
        setAudience(previous.audience);
      },
    });
  }

  // A sample never wipes a non-empty draft without asking first.
  function requestSample(sample: Sample) {
    const changesDraft = sample.draft !== draft;
    const changesChoices = sample.platform !== platform || sample.audience !== audience;
    if (!changesDraft && !changesChoices) return;
    if (draft.trim().length > 0 && changesDraft) {
      setPendingSample(sample);
      return;
    }
    loadSample(sample);
  }

  function replaceWithPendingSample() {
    if (!pendingSample) return;
    loadSample(pendingSample);
    setPendingSample(null);
  }

  function checkDraft() {
    if (!canCheck) return;
    setNotice(null);
    Keyboard.dismiss();
    onCheck({
      draft: draft.trim(),
      platform,
      platformOther: platform === 'Other' ? platformOther.trim() : undefined,
      audience,
    });
  }

  // Short reason beside the disabled Check button, matching what is missing.
  const checkHelper = draft.trim().length === 0
    ? 'Write or paste a post above to check it.'
    : needsPlatformName
      ? 'Name the platform above to check it.'
      : null;

  // Clearing is immediate; the snackbar puts the draft back if it was a mistake.
  function clearDraft() {
    if (draft.length === 0) return;
    const previous = draft;
    setDraft('');
    setNotice({ message: 'Draft cleared', undo: () => setDraft(previous) });
  }

  function undoNotice() {
    if (!notice) return;
    notice.undo();
    setNotice(null);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <StatusBar barStyle="dark-content" />
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 48) + 14 }]}>
        <Text accessibilityRole="header" style={styles.title}>Check a post</Text>
        <Text style={styles.subtitle}>{screenSubtitles.check}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        automaticallyAdjustKeyboardInsets={false}
      >
        <View style={styles.composer}>
          <View style={styles.composerHeading}>
            <View style={styles.headingIcon}>
              <Text style={styles.headingIconText}>✎</Text>
            </View>
            <View style={styles.headingText}>
              <Text style={styles.sectionLabel}>Your draft</Text>
              <Text style={styles.helper}>See how your words could land before you share.</Text>
            </View>
          </View>

          <View style={styles.inputCard}>
            <TextInput
              accessibilityLabel="Post draft"
              accessibilityHint="Write or paste the post you want to check"
              placeholder="Write or paste a post, comment, or caption…"
              placeholderTextColor={theme.colors.muted}
              multiline
              textAlignVertical="top"
              value={draft}
              onChangeText={setDraft}
              style={styles.input}
            />
            <View style={styles.composerFooter}>
              <Text style={styles.caption}>{draft.length} characters</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear draft"
                disabled={draft.length === 0}
                accessibilityState={{ disabled: draft.length === 0 }}
                onPress={clearDraft}
                style={styles.clearButton}
              >
                <Text style={[styles.clearLabel, draft.length === 0 && styles.inactive]}>Clear</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.settingsCard}>
          <View style={styles.settingsSection}>
            <ChoiceGroup label="Platform" options={platforms} value={platform} onChange={setPlatform} />
            {platform === 'Other' && (
              <View style={styles.otherField}>
                <Text style={styles.otherLabel}>Platform name</Text>
                <TextInput
                  accessibilityLabel="Platform name"
                  placeholder="e.g. Threads, X, TikTok"
                  placeholderTextColor={theme.colors.muted}
                  autoCapitalize="words"
                  value={platformOther}
                  onChangeText={setPlatformOther}
                  style={styles.otherInput}
                />
              </View>
            )}
            <Text style={styles.helper}>
              Every platform runs the same check. The audience you pick is who Lens assumes can see it.
            </Text>
          </View>
          <View style={styles.settingsDivider} />
          <ChoiceGroup
            label="Audience"
            options={audiences}
            value={audience}
            onChange={setAudience}
            optionLabel={(option) => audienceLabel(platform, option)}
          />
        </View>

        <View style={styles.samples}>
          <Text accessibilityRole="header" style={styles.sectionLabel}>Try a sample</Text>
          <Text style={styles.helper}>Fictional drafts to explore the preview.</Text>
          <View style={styles.sampleChips}>
            {sampleDrafts.map((sample) => (
              <Pressable
                key={sample.id}
                accessibilityRole="button"
                accessibilityLabel={`Use sample: ${sample.title}`}
                accessibilityHint="Replaces your current draft and sharing choices"
                onPress={() => requestSample(sample)}
                style={({ pressed }) => [styles.sampleChip, pressed && styles.pressed]}
              >
                <Text style={styles.sampleChipLabel}>{sample.title}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {notice && (
        <View style={styles.snackbarSlot}>
          <Snackbar
            message={notice.message}
            onAction={undoNotice}
            onDismiss={() => setNotice(null)}
          />
        </View>
      )}

      <View style={styles.action}>
        {!canCheck && checkHelper && (
          <Text style={styles.checkHelper}>{checkHelper}</Text>
        )}
        <PrimaryButton label="Check with Lens" disabled={!canCheck} onPress={checkDraft} />
      </View>
      {!keyboardVisible && (
        <BottomTabs activeTab="Check" onTabPress={onTabPress} availableTabs={availableTabs} />
      )}

      <ConfirmDialog
        visible={pendingSample !== null}
        title="Replace your draft?"
        body={pendingSample
          ? `“${pendingSample.title}” replaces your current draft and sharing choices. You can undo right after.`
          : undefined}
        confirmLabel="Replace"
        cancelLabel="Keep editing"
        onConfirm={replaceWithPendingSample}
        onCancel={() => setPendingSample(null)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  header: { paddingHorizontal: theme.space.lg, paddingBottom: theme.space.lg },
  title: { color: theme.colors.ink, ...theme.type.title },
  subtitle: { marginTop: theme.space.xs, color: theme.colors.ink600, ...theme.type.small },

  content: {
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.xl * 2,
    gap: theme.space.lg,
  },

  composer: {
    backgroundColor: theme.colors.tintSubtle,
    borderWidth: 1,
    borderColor: theme.colors.tintBorder,
    borderRadius: theme.radius.card,
    padding: theme.space.md,
    gap: theme.space.md,
  },
  composerHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  headingIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: theme.colors.tintStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headingIconText: {
    color: theme.colors.primary,
    fontSize: 21,
    fontWeight: '700',
  },
  headingText: { flex: 1 },
  sectionLabel: {
    color: theme.colors.ink,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  helper: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: theme.space.xs,
  },

  inputCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 14,
    paddingHorizontal: theme.space.md,
    paddingTop: theme.space.sm,
  },
  input: {
    minHeight: 140,
    color: theme.colors.ink,
    fontSize: 17,
    lineHeight: 25,
    paddingHorizontal: 0,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.sm,
  },
  composerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  caption: { color: theme.colors.muted, fontSize: 12, lineHeight: 18 },
  clearButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  clearLabel: { color: theme.colors.primary, fontSize: 13, fontWeight: '600' },
  inactive: { color: theme.colors.inactive },

  settingsCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.card,
    padding: theme.space.md,
    gap: theme.space.md,
  },
  settingsSection: { gap: theme.space.sm },
  otherField: { gap: theme.space.xs },
  otherLabel: {
    color: theme.colors.ink,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  otherInput: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: theme.space.md,
    color: theme.colors.ink,
    fontSize: 15,
    backgroundColor: theme.colors.surface,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
  },
  choiceSection: { gap: theme.space.sm },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  chip: {
    minHeight: 40,
    borderRadius: theme.radius.chip,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipLabel: {
    color: theme.colors.ink,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
  },
  selectedChipLabel: { color: theme.colors.surface },

  samples: { gap: theme.space.sm },
  sampleChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  sampleChip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.chip,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  sampleChipLabel: {
    color: theme.colors.ink,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
  },

  action: {
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.sm,
    backgroundColor: theme.colors.background,
  },
  snackbarSlot: {
    marginHorizontal: theme.space.lg,
    marginBottom: theme.space.sm,
  },
  checkHelper: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: theme.space.sm,
  },
  pressed: { opacity: 0.75 },
});
