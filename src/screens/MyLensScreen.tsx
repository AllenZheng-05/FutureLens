import { Image, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabs } from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import { PrimaryButton } from '../components/PrimaryButton';
import { Snackbar } from '../components/Snackbar';
import { SuccessBadge } from '../components/SuccessBadge';
import { TagPill } from '../components/TagPill';
import { lensOnlyWarns, lensSectionDescriptions, lensSectionEffects, lensUsage, screenSubtitles } from '../data/plainLanguage';
import { theme } from '../theme';

// Display-ready labels for a saved Lens.
export type SavedLensSummary = {
  focus: string;
  goals: readonly string[];
  perspectives: readonly string[];
  topics: readonly string[];
  // One row per watched topic: who it's OK for on each account.
  rules: readonly { topic: string; publicAccount: string; friendsAccount: string }[];
};

type Props = {
  savedLens?: SavedLensSummary;
  // Edits opened from the summary that haven't been saved yet (L7).
  hasUnsavedChanges?: boolean;
  // Confirmation after saving, e.g. "Lens saved" (L7).
  notice?: string;
  onDismissNotice?: () => void;
  onStartSetup: () => void;
  onEditLens?: () => void;
  onTabPress: (tab: Tab) => void;
  availableTabs: readonly Tab[];
};

type SectionProps = { title: string; description: string; effect: string; first?: boolean; children: ReactNode };

// One part of the saved Lens: what it is, what it affects (L8), then its choices.
function SavedSection({ title, description, effect, first = false, children }: SectionProps) {
  return (
    <View style={[styles.savedSection, !first && styles.savedSectionDivider]}>
      <View>
        <Text accessibilityRole="header" style={styles.savedSectionTitle}>{title}</Text>
        <Text style={styles.savedSectionDescription}>{description}</Text>
        <Text style={styles.savedSectionEffect}>{effect}</Text>
      </View>
      {children}
    </View>
  );
}

function SavedTags({ labels }: { labels: readonly string[] }) {
  if (labels.length === 0) return <Text style={styles.savedEmpty}>Skipped</Text>;
  return (
    <View style={styles.tags}>
      {labels.map(label => <TagPill key={label} label={label} />)}
    </View>
  );
}

function SavedRules({ rules }: { rules: SavedLensSummary['rules'] }) {
  if (rules.length === 0) return <Text style={styles.savedEmpty}>No topics to set rules for</Text>;
  return (
    <View style={styles.rulesTable}>
      <View style={styles.ruleRow} accessible={false} importantForAccessibility="no-hide-descendants">
        <Text style={[styles.ruleTopic, styles.ruleHead]}>Topic</Text>
        <Text style={[styles.ruleCell, styles.ruleHead]}>Public acct</Text>
        <Text style={[styles.ruleCell, styles.ruleHead]}>Friends acct</Text>
      </View>
      {rules.map(rule => (
        <View
          key={rule.topic}
          accessible
          accessibilityLabel={`${rule.topic}: ${rule.publicAccount} on your public account, ${rule.friendsAccount} on your friends account`}
          style={styles.ruleRow}
        >
          <Text style={styles.ruleTopic}>{rule.topic}</Text>
          <Text style={styles.ruleCell}>{rule.publicAccount}</Text>
          <Text style={styles.ruleCell}>{rule.friendsAccount}</Text>
        </View>
      ))}
    </View>
  );
}

// Original layers from Figma's Lens - 1 frame (26:458), in their design order.
// Absolute positioning is limited to this fixed-size decorative illustration.
function LensIllustration() {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={styles.illustration}
    >
      <Image source={require('../../assets/illustrations/lens-disc.png')} style={styles.disc} />
      <Image source={require('../../assets/illustrations/lens-center.png')} style={styles.center} />
      <Image source={require('../../assets/illustrations/lens-yellow.png')} style={styles.yellow} />
      <Image source={require('../../assets/illustrations/lens-green.png')} style={styles.greenTop} />
      <Image source={require('../../assets/illustrations/lens-orange.png')} style={styles.orange} />
      <Image source={require('../../assets/illustrations/lens-red.png')} style={styles.red} />
      <Image source={require('../../assets/illustrations/lens-green.png')} style={styles.greenBottom} />
      <Image source={require('../../assets/illustrations/lens-ring.png')} style={styles.ring} />
    </View>
  );
}

export function MyLensScreen({
  savedLens, hasUnsavedChanges = false, notice, onDismissNotice, onStartSetup, onEditLens, onTabPress, availableTabs,
}: Props) {
  const insets = useSafeAreaInsets();

  if (savedLens) {
    return (
      <View style={styles.screen}>
        <StatusBar barStyle="dark-content" />
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 48) + 14 }]}>
          <Text accessibilityRole="header" style={styles.title}>My Future Lens</Text>
          <Text style={styles.subtitle}>{screenSubtitles.myLens}</Text>
        </View>

        <ScrollView contentContainerStyle={styles.savedContent}>
          {/* L8: says when the Lens is used instead of the vague "Your Lens is on". */}
          <View style={styles.statusCard}>
            <SuccessBadge size={32} />
            <View style={styles.statusText}>
              <Text style={styles.statusTitle}>{`Checks focus on ${savedLens.focus}`}</Text>
              <Text style={styles.statusFocus}>{lensUsage}</Text>
            </View>
          </View>
          {hasUnsavedChanges && (
            <View accessibilityLiveRegion="polite" style={styles.unsaved}>
              <Text style={styles.unsavedText}>
                You have unsaved changes. Open Edit my Lens to save or discard them.
              </Text>
            </View>
          )}
          <View style={styles.sectionsCard}>
            <SavedSection first title="Goals" description={lensSectionDescriptions.goals} effect={lensSectionEffects.goals}>
              <SavedTags labels={savedLens.goals} />
            </SavedSection>
            <SavedSection title="Perspectives" description={lensSectionDescriptions.perspectives} effect={lensSectionEffects.perspectives}>
              <SavedTags labels={savedLens.perspectives} />
            </SavedSection>
            <SavedSection title="Watching for" description={lensSectionDescriptions.topics} effect={lensSectionEffects.topics}>
              <SavedTags labels={savedLens.topics} />
            </SavedSection>
            <SavedSection title="Sharing rules" description={lensSectionDescriptions.sharing} effect={lensSectionEffects.sharing}>
              <SavedRules rules={savedLens.rules} />
            </SavedSection>
          </View>
        </ScrollView>

        {notice && onDismissNotice && (
          <View style={styles.notice}>
            <Snackbar message={notice} onDismiss={onDismissNotice} duration={4000} />
          </View>
        )}
        <View style={styles.action}>
          <PrimaryButton label="Edit my Lens" onPress={onEditLens ?? onStartSetup} style={styles.savedSetupButton} />
        </View>
        <BottomTabs activeTab="My Lens" onTabPress={onTabPress} availableTabs={availableTabs} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 48) + 14 }]}>
        <Text accessibilityRole="header" style={styles.title}>Set up my Future Lens</Text>
        <Text style={styles.subtitle}>{screenSubtitles.myLens}</Text>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.content}>
        <LensIllustration />
        <Text accessibilityRole="header" style={styles.introTitle}>
          Tell Future Lens what matters to you
        </Text>
        <Text style={styles.description}>
          Your goals decide what gets flagged, so every check fits your future.
        </Text>
        <Text style={styles.description}>
          Your Lens changes what Check and Footprint flag.
        </Text>
        <Text style={[styles.description, styles.emphasis]}>{lensOnlyWarns}</Text>
      </ScrollView>

      <View style={styles.introAction}>
        <PrimaryButton
          label="Set up my Lens"
          onPress={onStartSetup}
          style={styles.setupButton}
        />
      </View>
      <BottomTabs activeTab="My Lens" onTabPress={onTabPress} availableTabs={availableTabs} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  header: { paddingHorizontal: theme.space.lg, paddingBottom: theme.space.lg },
  title: { color: theme.colors.ink, ...theme.type.title },
  subtitle: { marginTop: theme.space.xs, color: theme.colors.ink600, ...theme.type.small },

  // Center the introductory illustration and text like Footprint.
  body: { flex: 1 },
  content: {
    flexGrow: 1,
    minHeight: 340,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.xl,
    paddingVertical: 20,
  },

  illustration: { width: 160, height: 160 },
  disc: { position: 'absolute', left: 0, top: 0, width: 160, height: 160 },
  center: { position: 'absolute', left: 52, top: 52, width: 56, height: 56 },
  yellow: { position: 'absolute', left: 112.5, top: 33.5, width: 14, height: 14 },
  greenTop: { position: 'absolute', left: 0.5, top: 1, width: 20, height: 20 },
  orange: { position: 'absolute', left: 139.5, top: 1, width: 20, height: 20 },
  red: { position: 'absolute', left: 0.5, top: 139, width: 20, height: 20 },
  greenBottom: { position: 'absolute', left: 139.5, top: 139, width: 20, height: 20 },
  ring: { position: 'absolute', left: 24, top: 24, width: 112, height: 112 },

  // Match the main text styling of Footprint.
  introTitle: {
    width: '100%',
    maxWidth: 320,
    marginTop: 16,
    color: theme.colors.heading,
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 30,
    textAlign: 'center',
  },
  description: {
    maxWidth: 329,
    marginTop: 14,
    color: theme.colors.secondaryText,
    fontSize: 15,
    lineHeight: 19,
    textAlign: 'center',
  },
  emphasis: { color: theme.colors.ink, fontWeight: '600' },

  // Original action styling retained for the saved Lens screen.
  action: { paddingHorizontal: theme.space.sm, paddingVertical: theme.space.sm },
  savedSetupButton: { minHeight: 54 },

  // Match Footprint's button size and positioning on the intro screen.
  introAction: {
    paddingHorizontal: theme.space.xl,
    paddingTop: theme.space.sm,
    paddingBottom: 10,
  },
  setupButton: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 287,
    minHeight: 54,
  },

  // L8: one card with dividers instead of loose sections, so there is less empty space.
  savedContent: { paddingHorizontal: theme.space.lg, paddingBottom: theme.space.lg, gap: theme.space.md },
  statusCard: { flexDirection: 'row', alignItems: 'center', gap: theme.space.md, paddingHorizontal: theme.space.lg, paddingVertical: theme.space.md, borderWidth: 1, borderColor: theme.colors.primary, borderRadius: theme.radius.card, backgroundColor: theme.colors.chipFill },
  statusText: { flex: 1 },
  statusTitle: { color: theme.colors.ink, ...theme.type.cardTitle },
  statusFocus: { marginTop: 2, color: theme.colors.ink600, ...theme.type.small },
  unsaved: { borderRadius: 12, backgroundColor: theme.colors.mediumFill, paddingHorizontal: theme.space.lg, paddingVertical: theme.space.md },
  unsavedText: { color: theme.colors.mediumText, ...theme.type.small, fontWeight: '600' },
  sectionsCard: { paddingHorizontal: theme.space.lg, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface },
  savedSection: { gap: theme.space.sm, paddingVertical: theme.space.md },
  savedSectionDivider: { borderTopWidth: 1, borderTopColor: theme.colors.border },
  savedSectionTitle: { color: theme.colors.ink, ...theme.type.cardTitle },
  savedSectionDescription: { color: theme.colors.secondaryText, ...theme.type.small },
  savedSectionEffect: { marginTop: 2, color: theme.colors.accentText, ...theme.type.small },
  savedEmpty: { color: theme.colors.secondaryText, fontSize: 15, lineHeight: 20 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.sm },
  rulesTable: { gap: theme.space.xs },
  ruleRow: { flexDirection: 'row', gap: theme.space.sm },
  ruleHead: { color: theme.colors.muted, fontSize: 12, fontWeight: '600', lineHeight: 16 },
  ruleTopic: { flex: 1.4, color: theme.colors.ink, ...theme.type.small },
  ruleCell: { flex: 1, color: theme.colors.primary, ...theme.type.small, fontWeight: '600' },
  notice: { paddingHorizontal: theme.space.lg, paddingBottom: theme.space.xs },
});
